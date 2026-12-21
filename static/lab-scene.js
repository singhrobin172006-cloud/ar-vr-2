import * as T from './vendor/three/build/three.module.min.js';
import {OrbitControls} from './vendor/three/examples/jsm/controls/OrbitControls.js';
import {buildShowcaseMotor} from './showcase-motor.js';
import {createModelExploder} from './model-exploder.js';
import {finishMaterial} from './model-finish.js';
import {pendulum,circuit} from './lab-physics.js';
import {buildExtraLab} from './extra-lab-scenes.js';
import {buildInvestigation} from './investigation-models.js';

export function createLabScene(container,onPick){
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
 const scene=new T.Scene();scene.background=new T.Color(0xe9f0f5);
 const camera=new T.PerspectiveCamera(42,1,.1,100);camera.position.set(0,1,9);
 container.append(renderer.domElement);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=3;controls.maxDistance=25;
 scene.add(new T.HemisphereLight(0xffffff,0x748390,1.8));
 for(const [p,i] of [[[-4,6,5],3],[[4,2,-3],2]]){const l=new T.DirectionalLight(0xffffff,i);l.position.set(...p);scene.add(l);}
 const studio=new T.Scene();studio.background=new T.Color(0x454e58);
 for(const p of [[-3,4,3],[3,3,-2]]){const m=new T.Mesh(new T.PlaneGeometry(3,5),new T.MeshBasicMaterial({color:0xffffff}));m.position.set(...p);m.lookAt(0,0,0);studio.add(m);}
 const generator=new T.PMREMGenerator(renderer),environment=generator.fromScene(studio,.08);scene.environment=environment.texture;generator.dispose();studio.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
 let root=new T.Group();scene.add(root);let kind='',parts=new Map(),meshes=[],ghosts=[],originals=new Map(),slotFor={north:'A',coil:'B',south:'C'},exploder=null,rotor=null,updateModel=()=>{};
 let selected=null,assembly=false,paused=false,time=0,params={},examMode=false,playback=1;
 const names={north:'North pole',south:'South pole',coil:'Armature coil',shaft:'Drive shaft',commutator:'Split-ring commutator',brushes:'Carbon brushes',frame:'Frame and bearings',field:'Magnetic field'};
 function register(mesh,id){mesh.userData.part=id;mesh.userData.structure=id;(Array.isArray(mesh.material)?mesh.material:[mesh.material]).forEach(finishMaterial);if(!parts.has(id))parts.set(id,[]);parts.get(id).push(mesh);meshes.push(mesh);return mesh;}
 function mesh(geometry,color,id,p=[0,0,0],parent=root,metalness=.3){const m=new T.Mesh(geometry,new T.MeshPhysicalMaterial({color,roughness:.32,metalness,clearcoat:.25}));m.position.set(...p);parent.add(register(m,id));return m;}
 function rod(a,b,r,c,id,parent=root){const start=new T.Vector3(...a),end=new T.Vector3(...b),d=end.clone().sub(start);const m=mesh(new T.CylinderGeometry(r,r,d.length(),24),c,id,[0,0,0],parent);m.position.copy(start).add(end).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;}
 function label(text){const c=document.createElement('canvas');c.width=512;c.height=100;const ctx=c.getContext('2d');ctx.fillStyle='#f9fcff';ctx.fillRect(0,0,512,100);ctx.fillStyle='#294b61';ctx.font='600 66px sans-serif';ctx.textAlign='center';ctx.fillText(text,256,73,480);const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;return new T.Sprite(new T.SpriteMaterial({map:texture,depthTest:false,transparent:true,toneMapped:false}));}
 function disposeRoot(){root.traverse(o=>{o.geometry?.dispose();const mats=Array.isArray(o.material)?o.material:[o.material];mats.filter(Boolean).forEach(m=>{if(o.isSprite)m.map?.dispose();m.dispose();});});scene.remove(root);}
 function fit(){root.updateWorldMatrix(true,true);const b=new T.Box3().setFromObject(root);if(b.isEmpty())return;const s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());const distance=Math.max(s.y/(2*Math.tan(T.MathUtils.degToRad(21))),s.x/(2*Math.tan(T.MathUtils.degToRad(21))*camera.aspect))*1.3+s.z;if(assembly||exploder?.expanded)c.y-=s.y*.07;camera.position.copy(c).add(new T.Vector3(0,.15,Math.max(5,distance)));controls.target.copy(c);controls.update();}
 function clearGhosts(){for(const g of ghosts){root.remove(g);if(g.isSprite)g.material.map?.dispose();g.material.dispose();}ghosts=[];}
 function restore(){for(const [m,p] of originals)m.position.copy(p);originals.clear();clearGhosts();assembly=false;selected=null;}
 function build(next,p){restore();exploder?.reset();disposeRoot();root=new T.Group();scene.add(root);parts=new Map();meshes=[];kind=next;params={...p};time=0;paused=false;examMode=false;rotor=null;
  if(kind==='motor'){const motor=buildShowcaseMotor(T,root,register);rotor=motor.rotor;updateModel=t=>motor.animate(t*(params.speed||1));}
  const extra=buildInvestigation(T,root,register,kind,()=>params)||buildExtraLab(T,root,register,kind,()=>params);if(extra)updateModel=extra;
  if(kind==='pendulum'){
   const swing=new T.Group();swing.position.y=1.25;root.add(swing);
   mesh(new T.BoxGeometry(3,.13,.35),0x354d60,'support',[0,1.5,0]);for(const x of [-1.4,1.4])mesh(new T.BoxGeometry(.12,3,.3),0x4d6474,'support',[x,0,0]);
   mesh(new T.SphereGeometry(.13,32,24),0x9e8059,'pivot',[0,1.25,0]);
   const string=mesh(new T.CylinderGeometry(.025,.025,1,20),0x596c7e,'string',[0,-.5,0],swing);
   const bob=mesh(new T.SphereGeometry(.23,48,32),0x3b718e,'bob',[0,-1,0],swing,.65);
   updateModel=t=>{const value=pendulum(params,t);string.scale.y=params.length;string.position.y=-params.length/2;bob.position.y=-params.length;swing.rotation.z=value.angle;};
  }
  if(kind==='circuit'){
   const points=[[-1.5,.7,0],[0,.7,0],[1.5,.7,0],[1.5,-.7,0],[0,-.7,0],[-1.5,-.7,0],[-1.5,.7,0]].map(p=>new T.Vector3(...p));
   const path=new T.CatmullRomCurve3(points,false,'centripetal');
   const wirePath=new T.CatmullRomCurve3([[.25,.7,0],[1.5,.7,0],[1.5,-.7,0],[0,-.7,0],[-1.5,-.7,0],[-1.5,.7,0],[-.25,.7,0]].map(p=>new T.Vector3(...p)),false,'centripetal');
   mesh(new T.TubeGeometry(wirePath,140,.035,12,false),0x547e83,'wire');
   const battery=mesh(new T.CylinderGeometry(.21,.21,1,40),0x435b70,'battery',[-1.5,0,.05]);mesh(new T.CylinderGeometry(.21,.21,.18,40),0xa66d3c,'battery',[-1.5,.42,.05]);
   const resistor=mesh(new T.CylinderGeometry(.17,.17,.7,40),0xac894d,'resistor',[1.5,0,.06]);
   for(const y of [-.2,0,.2])mesh(new T.CylinderGeometry(.174,.174,.05,40),y===0?0x583b2e:0x314c5d,'resistor',[1.5,y,.06]);
   const switchPivot=new T.Group();switchPivot.position.set(-.25,.7,0);root.add(switchPivot);
   mesh(new T.BoxGeometry(.5,.065,.08),0x6f8391,'switch',[.25,0,0],switchPivot);
   const markers=Array.from({length:10},()=>mesh(new T.SphereGeometry(.055,20,16),0xd49b3f,'current'));
   updateModel=t=>{const r=circuit(params);switchPivot.rotation.z=params.closed?0:.7;resistor.material.emissive.setRGB(Math.min(r.power/60,.35),.04,0);markers.forEach((m,i)=>{m.visible=params.closed;m.position.copy(path.getPointAt((t*Math.min(r.current*.08,.8)+i/10)%1));});};
  }
  updateModel(0);exploder=createModelExploder(T,root,()=>meshes,label,Object.fromEntries(Object.entries(names).map(([id,name])=>[id,{name}])),()=>camera.aspect>1.4?4:2);fit();
 }
 function highlight(id){for(const [key,items] of parts)for(const m of items){m.material.emissive.setHex(key===id?0x235360:0);m.material.emissiveIntensity=key===id ? .32 : 0;}}
 function inspect(){if(assembly)return false;const expanded=exploder.setExpanded(!exploder.expanded);if(expanded){exploder.update(2);fit();}else{exploder.reset();fit();}return expanded;}
 function startExam(){restore();exploder.reset();examMode=true;time=0;updateModel(0);highlight(null);fit();}
 function startAssembly(){restore();assembly=true;rotor.rotation.y=0;root.updateWorldMatrix(true,true);
  const ids=['north','coil','south'];
  ids.forEach((id,index)=>{
   const items=parts.get(id),bounds=new T.Box3();items.forEach(m=>bounds.expandByObject(m));const centre=bounds.getCenter(new T.Vector3()),destination=new T.Vector3((index-1)*2.5,-3,0),offset=destination.sub(centre);
   const slotLabel=label('Slot '+slotFor[id]);slotLabel.position.set(centre.x,bounds.max.y+.3,centre.z);slotLabel.scale.set(1,.38,1);slotLabel.userData.slot=slotFor[id];root.add(slotLabel);ghosts.push(slotLabel);
   for(const m of items){
    const ghost=new T.Mesh(m.geometry,new T.MeshBasicMaterial({color:0x428c9b,wireframe:true,transparent:true,opacity:.28,depthWrite:false}));m.matrixWorld.decompose(ghost.position,ghost.quaternion,ghost.scale);ghost.userData.slot=slotFor[id];root.add(ghost);ghosts.push(ghost);
    originals.set(m,m.position.clone());const origin=m.parent.worldToLocal(new T.Vector3()),end=m.parent.worldToLocal(offset.clone());m.position.add(end.sub(origin));
   }
  });fit();
 }
 function choose(id){if(!assembly||!['north','coil','south'].includes(id)||!parts.get(id).some(m=>originals.has(m)))return false;selected=id;highlight(id);return true;}
 function place(slot){if(!selected)return null;const id=selected,correct=slotFor[id]===slot;if(correct){for(const m of parts.get(id)){m.position.copy(originals.get(m));originals.delete(m);}for(const g of ghosts)if(g.userData.slot===slot)g.visible=false;selected=null;highlight(null);}return {target:id,slot,correct};}
 const ray=new T.Raycaster(),pointer=new T.Vector2();let down=null;
 renderer.domElement.addEventListener('pointerdown',e=>down={x:e.clientX,y:e.clientY});
 renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>7){down=null;return;}down=null;const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);
  if(assembly){const hit=ray.intersectObjects(ghosts.filter(g=>g.visible),false)[0];if(hit){onPick(null,hit.object.userData.slot);return;}}
  const hit=ray.intersectObjects(meshes.filter(m=>m.visible),false)[0];if(hit)onPick(hit.object.userData.part,null);
 });
 const observer=new ResizeObserver(()=>{renderer.setSize(container.clientWidth,container.clientHeight);camera.aspect=container.clientWidth/container.clientHeight;camera.updateProjectionMatrix();fit();});observer.observe(container);
 const clock=new T.Clock();let onFrame=()=>{};
 renderer.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05);if(!document.hidden&&!paused&&!examMode&&!exploder?.moving)time+=dt*playback;if(!examMode&&!exploder?.moving)updateModel(time);exploder?.update(dt);controls.update();renderer.render(scene,camera);onFrame(time);});
 return {build,setParams:p=>{params={...p};time=0;if(!examMode&&!exploder?.moving)updateModel(0);if(kind==='volume')fit();},pause:v=>paused=v,setPlayback:v=>playback=v,resetTime:()=>time=0,fit,highlight,inspect,startExam,startAssembly,choose,place,endExam:()=>{restore();examMode=false;fit();},onFrame:callback=>onFrame=callback,get time(){return time;},get selected(){return selected;},get names(){return names;},get expanded(){return exploder?.expanded;}};
}
