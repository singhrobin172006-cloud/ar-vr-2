import {modelKit} from './course-model-kit.js';
export function buildAssemblyCircuit(T,root,register){
 const k=modelKit(T,root,register),{rod,box,ball,label}=k;
 const wire=(a,b)=>rod(a,b,.035,0x688c9f,'wires');
 wire([-1.3,-.8,0],[-1.3,-.35,0]);wire([-1.3,.35,0],[-1.3,.8,0]);wire([-1.3,.8,0],[-.85,.8,0]);wire([-.25,.8,0],[.35,.8,0]);wire([.95,.8,0],[1.3,.8,0]);wire([1.3,.8,0],[1.3,.3,0]);wire([1.3,-.3,0],[1.3,-.8,0]);wire([1.3,-.8,0],[-1.3,-.8,0]);
 box([.4,.65,.35],0x5c7990,'battery',[-1.3,0,0]);box([.23,.08,.15],0xd5b270,'battery',[-1.3,.36,0]);
 box([.6,.15,.32],0x718c8c,'switch',[-.55,.8,0]);rod([-.8,.92,.05],[-.3,.92,.05],.035,0xc5ab68,'switch');
 ball(.3,0xd9bd78,'lamp',[.65,.88,0],[.85,1,.8]);box([.32,.2,.3],0x69808e,'lamp',[.65,.61,0]);
 box([.28,.58,.32],0xb69a6d,'resistor',[1.3,0,0]);for(const y of [-.15,0,.15])box([.3,.045,.34],0x665c57,'resistor',[1.3,y,0]);
 return k.done();
}
export function createAssemblyView(T,root,meshes,ids,slots){
 root.updateWorldMatrix(true,true);
 const inverse=root.matrixWorld.clone().invert(),groups=new Map(ids.map(id=>[id,meshes.filter(m=>m.userData.structure===id)]));
 for(const [id,items] of groups)if(!items.length)throw new Error('No assembly geometry for '+id);
 const original=new Map(),moves=new Map(),ghosts=[],labels=[];
 const boundsOf=items=>{const b=new T.Box3();items.forEach(m=>b.expandByObject(m));return b.applyMatrix4(inverse);};
 const bounds=boundsOf(meshes),size=bounds.getSize(new T.Vector3()),centre=bounds.getCenter(new T.Vector3());
 const groupBounds=ids.map(id=>boundsOf(groups.get(id))),largest=new T.Vector3();groupBounds.forEach(b=>largest.max(b.getSize(new T.Vector3())));
 const extras=new T.Group();root.add(extras);const kit=modelKit(T,extras,()=>{}),slotMeshes=[];
 ids.forEach((id,i)=>{
  const items=groups.get(id),box=groupBounds[i],mid=box.getCenter(new T.Vector3());
  const tray=new T.Vector3(centre.x+(i%2?-1:1)*(size.x/2+largest.x/2+1.45),centre.y+(Math.floor(i/2)?-1:1)*(largest.y/2+.65),centre.z);
  const offset=tray.clone().sub(mid);
  items.forEach(m=>{
   original.set(m,m.position.clone());m.userData.assemblyPiece=id;
   const ghost=new T.Mesh(m.geometry,new T.MeshBasicMaterial({color:0x6d9da9,wireframe:true,transparent:true,opacity:.12,depthWrite:false}));
   ghost.applyMatrix4(inverse.clone().multiply(m.matrixWorld));ghost.raycast=()=>{};extras.add(ghost);ghosts.push({id,mesh:ghost});
   const origin=m.parent.worldToLocal(root.localToWorld(new T.Vector3())),destination=m.parent.worldToLocal(root.localToWorld(offset.clone()));m.position.add(destination.sub(origin));
  });
  const slot=Object.keys(slots).find(s=>slots[s]===id);
  // Labels sit outside the assembly with leaders, including overlapping flower organs.
  const position=new T.Vector3(centre.x+(i%2?1:-1)*(size.x/2+.45),centre.y+(i<2?1:-1)*(size.y/2+.25),bounds.max.z+.35);
  const marker=kit.ball(.18,0x537e91,'slot',position.toArray());marker.userData.assemblySlot=slot;slotMeshes.push(marker);
  kit.rod(position.toArray(),mid.clone().setZ(bounds.max.z+.05).toArray(),.012,0x90b4be,'leader');
  if(typeof document!=='undefined'){const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const context=canvas.getContext('2d');context.fillStyle='#265d75';context.beginPath();context.arc(64,64,60,0,Math.PI*2);context.fill();context.fillStyle='#fff';context.font='700 82px sans-serif';context.textAlign='center';context.textBaseline='middle';context.fillText(slot,64,69);const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;const caption=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,toneMapped:false}));caption.position.copy(position).add(new T.Vector3(0,0,.2));caption.scale.set(.48,.48,1);caption.raycast=()=>{};extras.add(caption);labels.push({id,mesh:caption});}
 });
 const finishes=new Map();meshes.forEach(m=>{for(const mat of Array.isArray(m.material)?m.material:[m.material])if(mat.emissive)finishes.set(mat,{color:mat.emissive.clone(),intensity:mat.emissiveIntensity});});
 return{
  slotMeshes,groups,
  select(id){for(const m of meshes)for(const mat of Array.isArray(m.material)?m.material:[m.material]){const old=finishes.get(mat);if(!old)continue;mat.emissive.copy(m.userData.assemblyPiece===id?new T.Color(0x3a9eb1):old.color);mat.emissiveIntensity=m.userData.assemblyPiece===id?.25:old.intensity;}},
  place(id){groups.get(id).forEach(m=>moves.set(m,{from:m.position.clone(),to:original.get(m).clone(),time:0}));ghosts.filter(x=>x.id===id).forEach(x=>x.mesh.visible=false);labels.filter(x=>x.id===id).forEach(x=>x.mesh.visible=false);slotMeshes.filter(m=>slots[m.userData.assemblySlot]===id).forEach(m=>m.visible=false);},
  update(dt){for(const [m,state] of moves){state.time=Math.min(1,state.time+dt*3);const t=state.time*state.time*(3-2*state.time);m.position.lerpVectors(state.from,state.to,t);if(state.time===1){m.position.copy(state.to);moves.delete(m);}}},
  get bounds(){root.updateWorldMatrix(true,true);return new T.Box3().setFromObject(root);}
 };
}
