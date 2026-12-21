import {modelKit} from './course-model-kit.js';
import {bohrElements} from './bohr-elements.js';
export function buildCourseScience(T,type,root,register){
 const supported=['reflection-laws','candle-flame','motion-graphs','spherical-mirrors','electric-generator','copper-electroplating','coal-distillation','sublimation','chromatography','particle-states','steam-metal','soap-micelle','ph-scale','distillation-lab','electric-circuits','magnetism','atomic-structure','optics-basics'];
 if(!supported.includes(type))return null;
 const k=modelKit(T,root,register),{mesh,ball,box,rod,tube,stream,ring,label,arrow,glass,animations}=k;
 const red=0xb15b6c,blue=0x4b8fa9,gold=0xc79e4c;
 function flame(p,id,r=.25,h=.8,c=0xd19b4b){return mesh(new T.SphereGeometry(1,32,24),c,id,p,[r,h,r*.55],{transparent:true,opacity:.75,depthWrite:false});}
 function vessel(p,id,r=.4,h=.9,c=0x7da5b8){const m=mesh(new T.CylinderGeometry(r,r,h,40,1,true),c,id,p,undefined,{...glass,opacity:.28});const rim=ring(r,c,id,[p[0],p[1]+h/2,p[2]],.025);rim.rotation.x=Math.PI/2;return m;}
 if(type==='optics-basics'){
  for(const [y,id,diverges] of [[.95,'converging',false],[-1,'diverging',true]]){
   if(!diverges)ball(.65,0x78a8bc,id,[0,y,0],[.25,1,.65],{...glass,opacity:.75});
   else{const shape=new T.Shape();shape.moveTo(-.2,-.65);shape.quadraticCurveTo(.02,0,-.2,.65);shape.lineTo(.2,.65);shape.quadraticCurveTo(-.02,0,.2,-.65);shape.closePath();mesh(new T.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2}),0x78a8bc,id,[0,y,-.09],undefined,{...glass,opacity:.75});}
   for(const dy of [-.3,0,.3]){arrow([-1.8,y+dy,.1],[0,y+dy,.1],gold,id,.012);const end=[1.8,y+(diverges?1:-1)*dy*(diverges?2.8:.8),.1];arrow([0,y+dy,.1],end,blue,id,.012);if(diverges&&dy)for(let j=0;j<9;j++){const a=j/9,b=(j+.45)/9;rod([-a,y+dy*(1-a),.08],[-b,y+dy*(1-b),.08],.007,0xa18aae,'virtual');}const route=new T.CurvePath();route.add(new T.LineCurve3(new T.Vector3(-1.8,y+dy,.12),new T.Vector3(0,y+dy,.12)));route.add(new T.LineCurve3(new T.Vector3(0,y+dy,.12),new T.Vector3(...end)));stream(route,0xe3c174,id,2,.12);}
   ball(.055,diverges?0xa18aae:0xbc7f66,diverges?'virtual':'real',[diverges?-1:1,y,.15]);label(diverges?'DIVERGING':'CONVERGING',[0,y+.9,0],1.8);
  }
 }else if(type==='reflection-laws'){
  box([3,.08,.7],0x698795,'mirror',[0,-.2,0]);for(let i=0;i<9;i++)rod([0,-.1+i*.19,.08],[0,-.02+i*.19,.08],.012,0x687b89,'normal');
  arrow([-1.4,1.3,.1],[0,-.15,.1],gold,'incident');arrow([0,-.15,.1],[1.4,1.3,.1],blue,'reflected');
  const path=new T.CurvePath();path.add(new T.LineCurve3(new T.Vector3(-1.4,1.3,.13),new T.Vector3(0,-.15,.13)));path.add(new T.LineCurve3(new T.Vector3(0,-.15,.13),new T.Vector3(1.4,1.3,.13)));stream(path,0xf0ce75,'incident',5,.12);label('i = r · ANGLES FROM THE NORMAL',[0,-.7,0],3.3);
 }else if(type==='candle-flame'){
  mesh(new T.CylinderGeometry(.3,.3,1,32),0xd4c6aa,'wick',[0,-1.1,0]);rod([0,-.6,0],[0,-.2,0],.025,0x4c4240,'wick');
  const outer=flame([0,.45,0],'outer',.6,1.12,0x5f9dbc),middle=flame([0,.3,.16],'middle',.43,.8,0xe3b14e),inner=flame([0,-.02,.3],'inner',.19,.45,0x665966);
  animations.push(t=>{outer.scale.x=.6*(1+.04*Math.sin(t*7));middle.scale.y=.8*(1+.025*Math.sin(t*6));});label('FLAME ZONES · CUTAWAY',[0,1.9,0],2.8);
 }else if(type==='motion-graphs'){
  for(const [x,id] of [[-1.55,'distance'],[1.45,'velocity']]){arrow([x-1,-.8,0],[x+1,-.8,0],0x687b8a,'axes',.012);arrow([x-1,-.8,0],[x-1,1.1,0],0x687b8a,'axes',.012);rod([x-1,-.8,.04],[x+.8,.9,.04],.025,id==='distance'?blue:red,id);label(id==='distance'?'DISTANCE / TIME':'VELOCITY / TIME',[x,1.4,0],2.5);label('TIME (s)',[x,-1.2,0],1.3);}
  const shape=new T.Shape();shape.moveTo(.45,-.8);shape.lineTo(2.25,-.8);shape.lineTo(2.25,.9);shape.closePath();mesh(new T.ShapeGeometry(shape),0xcbaa64,'area',[0,0,-.02],undefined,{...glass,opacity:.35});
  const dots=[ball(.06,0xe8c165,'distance'),ball(.06,0xe8c165,'velocity')];animations.push(t=>dots.forEach((d,i)=>{const q=t*.15%1;d.position.set((i? .45:-2.55)+q*1.8,-.8+q*1.7,.12);}));
 }else if(type==='spherical-mirrors'){
  // Paraxial ray constructions; the two mirrors are separate demonstrations.
  for(const [y,id,convex] of [[.9,'concave',false],[-1.1,'convex',true]]){
   const points=[];for(let i=0;i<=30;i++){const v=-.65+i/30*1.3;points.push([.2+(convex?1:-1)*v*v*.35,y+v,0]);}tube(points,0x8da7b7,id,.05);
   for(const dy of [-.35,.35]){arrow([-1.8,y+dy,.05],[.2,y+dy,.05],gold,id,.015);const focusX=convex?1.05:-.65;
    if(convex){arrow([.2,y+dy,.05],[-1.6,y+dy*3.1,.05],blue,id,.015);for(let j=0;j<8;j++){const a=j/8,b=(j+.45)/8;rod([.2+(focusX-.2)*a,y+dy*(1-a),.04],[.2+(focusX-.2)*b,y+dy*(1-b),.04],.008,0xa494ad,'virtual-focus');}}
    else arrow([.2,y+dy,.05],[-1.6,y-dy*1.12,.05],blue,id,.015);
   }ball(.07,convex?0xa88cb9:0xc17865,convex?'virtual-focus':'real-focus',[convex?1.05:-.65,y,.12]);label(convex?'CONVEX · VIRTUAL FOCUS':'CONCAVE · REAL FOCUS',[0,y+.95,0],3);}
 }else if(type==='electric-generator'){
  box([.5,1.5,.8],red,'magnet',[-1.1,0,0]);box([.5,1.5,.8],blue,'magnet',[1.1,0,0]);const rotor=new T.Group();root.add(rotor);const coil=tube([[-.6,-.6,0],[.6,-.6,0],[.6,.6,0],[-.6,.6,0]],gold,'coil',.055,true);
  const coilMesh=root.children.find(m=>m.isMesh&&m.geometry.type==='TubeGeometry');if(coilMesh)rotor.attach(coilMesh);
  rod([0,-1.1,0],[0,1.1,0],.045,0x8195a4,'coil');for(const y of [-.8,-1.05]){const r=ring(.2,gold,'rings',[0,y,0],.045);r.rotation.x=Math.PI/2;rotor.attach(r);box([.2,.08,.18],0x475563,'rings',[.28,y,0]);}
  const wave=[];for(let i=0;i<=80;i++)wave.push([-1.1+i/80*2.2,-1.65+Math.sin(i/80*Math.PI*4)*.2,0]);const path=tube(wave,0x7c70aa,'output',.015);stream(path,0xd4b15a,'output',1,.1);animations.push(t=>rotor.rotation.y=t*.8);label('AC GENERATOR',[0,1.4,0],2.2);
 }else if(type==='copper-electroplating'){
  vessel([0,-.1,0],'solution',1,1.5);mesh(new T.CylinderGeometry(.96,.96,1,48),0x3b9ebe,'solution',[0,-.3,0],undefined,{...glass,opacity:.4});box([.25,1.1,.15],0xb17445,'anode',[-.55,.35,0]);const cathode=box([.35,1.1,.15],0x889ba8,'cathode',[.55,.35,0]);
  box([.6,.35,.35],0x465e73,'supply',[0,1.5,0]);tube([[-.55,.9,0],[-.55,1.5,0],[-.3,1.5,0]],red,'supply');tube([[.55,.9,0],[.55,1.5,0],[.3,1.5,0]],blue,'supply');
  for(let i=0;i<3;i++){const curve=tube([[-.4,.2-i*.25,.2],[0,.1-i*.25,.3],[.4,.2-i*.25,.2]],0x7fadb5,'solution',.008);stream(curve,0xc9925a,'solution',3,.14);}animations.push(t=>cathode.material.color.lerpColors(new T.Color(0x889ba8),new T.Color(0xb17445),(.5-.5*Math.cos(t*.4))));label('+ COPPER',[-.8,1.05,0],1.2);label('− OBJECT',[.8,1.05,0],1.2);
 }else if(type==='coal-distillation'||type==='steam-metal'||type==='distillation-lab'){
  const coal=type==='coal-distillation',steam=type==='steam-metal';
  if(coal){const chamber=vessel([-1.25,.2,0],'coal',.32,1.4);chamber.rotation.z=Math.PI/2;for(let i=0;i<7;i++)ball(.12,0x3d4146,'coal',[-1.7+i*.15,.12,.05]);box([.5,.15,.3],0x51545a,'coke',[-1.2,.05,.15]);flame([-1.25,-.65,0],'heat',.18,.35);tube([[-.55,.2,0],[-.1,.2,0],[.3,-.5,0]],0x8ca8b4,'tar',.055);vessel([.4,-.7,0],'tar',.38,.65);mesh(new T.CylinderGeometry(.34,.34,.18,32),0x5d5048,'tar',[.4,-.9,0]);const path=tube([[.65,-.5,0],[1.1,-.5,0],[1.1,.4,0],[1.65,.4,0]],blue,'gas',.045);stream(path,0xd0c09a,'gas',5,.1);vessel([1.65,.65,0],'gas',.28,.7);}
  else if(steam){ball(.42,0x8fb8c8,'steam',[-1.5,-.3,0],[1,1,.7],glass);flame([-1.5,-.95,0],'steam',.15,.3);tube([[-1.5,.05,0],[-1.5,.6,0],[-.75,.6,0]],0x91aaba,'steam',.055);rod([-.7,.6,0],[.6,.6,0],.16,0x697079,'iron');for(let i=0;i<6;i++)ball(.09,0x4b4547,'oxide',[-.5+i*.18,.65,.12]);flame([0,-.05,0],'iron',.17,.4);const path=tube([[.65,.6,0],[1.2,.6,0],[1.4,-.4,0]],blue,'hydrogen',.045);stream(path,0xcdbf86,'hydrogen',5,.12);vessel([1.4,-.65,0],'hydrogen',.3,.75);}
  else{ball(.48,0x79a7b7,'flask',[-1.2,-.6,0],[1,1,.75],glass);mesh(new T.CylinderGeometry(.4,.4,.2,32),0x729cae,'flask',[-1.2,-.8,0]);vessel([-1.2,.4,0],'column',.16,1.6);for(let i=0;i<7;i++)ring(.12,0xa9b8b9,'column',[-1.2,-.2+i*.18,0]);const curve=tube([[-1.2,1.2,0],[-.65,1.2,0],[.65,.4,0],[1.3,-.2,0]],0x96bdc8,'condenser',.08);Object.assign(rod([-.55,1.15,0],[.7,.4,0],.15,0x77adc0,'condenser').material,{transparent:true,opacity:.25,depthWrite:false});stream(curve,0xe2c77b,'condenser',5,.12);vessel([1.3,-.6,0],'receiver',.4,.8);label('FRACTIONATING COLUMN',[-1.3,1.6,0],2.5);}
 }else if(type==='sublimation'){
  mesh(new T.CylinderGeometry(.65,.6,.12,40),0x8b9baa,'mixture',[0,-.55,0]);for(let i=0;i<12;i++)ball(.07,0xb6a38b,'mixture',[(i*.618%1-.5)*.9,-.44,(i*.37%1-.5)*.6]);flame([0,-1.05,0],'heat',.2,.35);
  mesh(new T.ConeGeometry(.72,.9,48,1,true),0x8fb3c2,'funnel',[0,0,0],undefined,glass);vessel([0,.65,0],'funnel',.1,.55);for(let i=0;i<9;i++)ball(.055,0xd3dde3,'funnel',[Math.cos(i*2.4)*.37,.08,Math.sin(i*2.4)*.37]);box([.4,.07,.3],0xb29d7d,'residue',[0,-.43,.1]);const path=tube([[.2,-.4,.1],[.15,-.05,.2],[.3,.15,.2]],0x91b5c0,'mixture',.008);stream(path,0xe1c680,'mixture',3,.12);
 }else if(type==='chromatography'){
  vessel([0,-.1,0],'solvent',.8,1.8);mesh(new T.CylinderGeometry(.75,.75,.25,48),0x6fa4b9,'solvent',[0,-.83,0],undefined,{...glass,opacity:.45});box([.85,1.7,.035],0xdce3d5,'paper',[0,.05,0]);rod([-.4,-.5,.04],[.4,-.5,.04],.009,0x555e65,'spot');ball(.06,0x67556f,'spot',[0,-.5,.08],[1,.6,.25]);const bands=[-.15,.2,.55].map((y,i)=>ball(.08,[0xb9778b,0x8f9b48,0x527ca0][i],'bands',[0,y,.08],[1.8,.5,.2]));animations.push(t=>bands.forEach((m,i)=>m.position.y=-.5+([.35,.7,1.05][i])*Math.min(t/8,1)));label('BASELINE ABOVE SOLVENT',[0,1.3,0],2.8);
 }else if(type==='particle-states'){
  for(let group=0;group<3;group++){const id=['solid','liquid','gas'][group],x=(group-1)*1.6;box([1.3,1.7,.9],0x88aaba,id,[x,0,0],{...glass,opacity:.1});const dots=[];for(let i=0;i<18;i++){const p=group===0?[(i%3-1)*.25+x,Math.floor(i/6)*.3-.4,(Math.floor(i/3)%2-.5)*.3]:[x+(i*.618%1-.5)*1.05,(i*.37%1-.5)*(group===1?.8:1.4)-(group===1?.35:0),(i*.23%1-.5)*.6];const m=ball(.075,[0x6a8eae,0x639c99,0xb38965][group],id,p);dots.push([m,p]);}animations.push(t=>dots.forEach(([m,p],i)=>{const amount=group===0?.025:group===1?.09:.2;m.position.set(p[0]+Math.sin(t*(group+1)+i)*amount,p[1]+Math.cos(t*(group+1)+i)*amount,p[2]);}));label(id.toUpperCase(),[x,1.15,0],1.25);}
 }else if(type==='soap-micelle'){
  ball(.65,0xb99a58,'grease',[0,0,0]);ball(1.55,0x8ab9cc,'water',[0,0,0],undefined,{...glass,opacity:.08});
  for(let i=0;i<36;i++){const y=1-2*(i+.5)/36,a=i*2.39996,r=Math.sqrt(1-y*y),u=new T.Vector3(r*Math.cos(a),y,r*Math.sin(a));rod(u.clone().multiplyScalar(.62).toArray(),u.clone().multiplyScalar(1.05).toArray(),.025,0xbca06c,'tails');ball(.075,0x4f91ac,'heads',u.clone().multiplyScalar(1.12).toArray());}animations.push(t=>root.rotation.y=Math.sin(t*.2)*.3);
 }else if(type==='ph-scale'){
  for(let i=0;i<15;i++){const c=new T.Color().setHSL(i/14*.76,.55,.45),id=i<7?'acid':i===7?'neutral':'alkali';mesh(new T.CylinderGeometry(.12,.12,1.1,24),c,id,[(i-7)*.28,0,0]);label(String(i),[(i-7)*.28,-.8,0],.3);}label('ACID',[-1.2,1,0],1);label('NEUTRAL',[0,1,0],1);label('ALKALINE',[1.4,1,0],1.3);
 }else if(type==='electric-circuits'){
  for(const [x,id] of [[-1.45,'series'],[1.45,'parallel']]){
   box([.22,.5,.3],0x597188,'source',[x-.9,0,0]);
   if(id==='series'){
    const path=tube([[x-.9,-.7,0],[x-.9,.7,0],[x+.9,.7,0],[x+.9,-.7,0],[x-.9,-.7,0]],0x647e8a,id,.03);stream(path,0xd1ad53,id,6,.1);
    for(const dx of [-.35,.35])box([.3,.18,.22],0xad8e61,'load',[x+dx,.7,0]);
   }else{
    // Two resistor branches share the same upper and lower rails; no bypass wire.
    rod([x-.9,-.7,0],[x-.9,.7,0],.025,0x647e8a,id);
    for(const y of [-.7,.7])rod([x-.9,y,0],[x+.55,y,0],.025,0x647e8a,id);
    for(const dx of [-.2,.55]){rod([x+dx,-.7,0],[x+dx,.7,0],.025,0x647e8a,id);box([.18,.38,.22],0xad8e61,'load',[x+dx,0,0]);const path=new T.CurvePath(),pts=[[x-.9,-.7,.05],[x-.9,.7,.05],[x+dx,.7,.05],[x+dx,-.7,.05],[x-.9,-.7,.05]];for(let i=1;i<pts.length;i++)path.add(new T.LineCurve3(new T.Vector3(...pts[i-1]),new T.Vector3(...pts[i])));stream(path,0xd1ad53,id,4,.1);}
   }
   label(id.toUpperCase(),[x,1.1,0],1.7);
  }
 }else if(type==='magnetism'){
  box([1,.4,.4],red,'north',[-.5,.8,0]);box([1,.4,.4],blue,'south',[.5,.8,0]);
  for(let i=0;i<4;i++){const h=.5+i*.25;const path=tube([[-1,.8,0],[-1.2,1+h,0],[0,1.25+h,0],[1.2,1+h,0],[1,.8,0]],0x6b9fab,'field',.012);stream(path,0xd8bc6c,'field',3,.12);tube([[-1,.8,0],[-1.2,.5-h*.45,0],[0,.3-h*.45,0],[1.2,.5-h*.45,0],[1,.8,0]],0x6b9fab,'field',.012);}
  const pts=[];for(let i=0;i<200;i++){const x=-1.3+i/199*2.6,a=i/199*Math.PI*20;pts.push([x,-1.1+Math.cos(a)*.35,Math.sin(a)*.35]);}tube(pts,0xad8052,'electromagnet',.025);arrow([-1.5,-1.1,0],[1.5,-1.1,0],0x779da7,'electromagnet',.015);label('SOLENOID',[0,-1.8,0],1.8);
 }else if(type==='atomic-structure'){
  bohrElements.forEach(([id,name,z,shells],index)=>{const x=(index%6-2.5)*1.45,y=(1-Math.floor(index/6))*1.65;ball(.09,red,id,[x,y,0]);shells.forEach((count,s)=>{const r=.2+s*.15;ring(r,0x7997a5,id,[x,y,0],.008);for(let e=0;e<count;e++){const dot=ball(.027,0xc7ae65,id);animations.push(t=>{const a=e/count*Math.PI*2+t*.45/(s+1);dot.position.set(x+Math.cos(a)*r,y+Math.sin(a)*r,.02);});}});label(z+' '+name,[x,y-.65,0],1.25);});
 }
 return k.done();
}
