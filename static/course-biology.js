import {modelKit} from './course-model-kit.js';
export function buildCourseBiology(T,type,root,register){
 const supported=['cell-comparison','male-reproduction','female-reproduction','amoeba-fission','nitrogen-cycle','plant-cell-detail','plant-tissues','animal-tissues','water-cycle','carbon-cycle','digestive-system','reflex-arc','heart-section','animal-cell-detail'];
 if(!supported.includes(type))return null;
 const k=modelKit(T,root,register),{mesh,ball,box,rod,tube,stream,ring,label,arrow,glass,animations}=k;
 const red=0xb45c6d,blue=0x467d9e,green=0x699b68,yellow=0xd3ad58;
 if(type==='cell-comparison'){
  box([1.7,2,.65],green,'plant',[-1.15,0,0],glass);ball(.95,0xc38896,'animal',[1.15,0,0],[1,1.1,.55],glass);
  for(const x of [-1.97,-.33])box([.07,2,.7],0x567d42,'wall',[x,0,0]);for(const y of [-1,1])box([1.7,.07,.7],0x567d42,'wall',[-1.15,y,0]);
  box([.85,1.1,.35],0x64abc3,'vacuole',[-1.15,0,.15],{transparent:true,opacity:.55});
  ball(.24,0x8666a5,'plant',[-1.65,.6,.2]);ball(.25,0x8666a5,'animal',[1.05,.1,.25]);
  for(let i=0;i<5;i++)ball(.13,0x47875a,'plant',[-1.75+(i%2)*1.15,-.65+Math.floor(i/2)*.55,.2],[1,.6,.6]);
  label('PLANT CELL',[-1.15,1.35,0],1.8);label('ANIMAL CELL',[1.15,1.35,0],1.8);
 }else if(type==='plant-cell-detail'||type==='animal-cell-detail'){
  const plant=type==='plant-cell-detail';
  if(plant){box([2.8,2.8,.8],0x638c50,'wall',[0,0,0],{...glass,opacity:.13});box([2.55,2.55,.72],0x91b7a1,'membrane',[0,0,.02],glass);box([1.45,1.55,.4],0x65a9c5,'vacuole',[.25,-.15,.1],{...glass,opacity:.45});}
  else{ball(1.5,0xbd899b,'membrane',[0,0,0],[1.2,1,.55],glass);ball(1.4,0xd9b1a0,'cytoplasm',[0,0,0],[1.2,1,.5],{...glass,opacity:.08});}
  ball(.38,0x896aab,'nucleus',[-.8,.6,.2]);ball(.12,0x5f457c,'nucleus',[-.75,.65,.53]);
  for(let i=0;i<4;i++){const m=ball(.2,0xb77b52,'mitochondria',[-.9+i*.55,-.85+(i%2)*.2,.3],[1.2,.55,.65]);m.rotation.z=i*.7;}
  if(plant)for(let i=0;i<5;i++){ball(.17,0x41875e,'chloroplast',[1.03,-.85+i*.43,.2],[.55,1.2,.6]);for(let j=0;j<3;j++)rod([.99,-.92+i*.43+j*.07,.31],[1.08,-.92+i*.43+j*.07,.31],.012,0x2a6242,'chloroplast');}
  else for(let i=0;i<3;i++)ball(.12,0xc89a64,'lysosome',[.7+i*.2,.2-i*.4,.3]);
  for(let i=0;i<4;i++){tube([[-1.05,.8-i*.16,.25],[-.5,1-i*.16,.4],[-.1,.8-i*.16,.4]],0x687f9f,'er',.035);tube([[.35,1.04-i*.13,.35],[.7,1.12-i*.13,.38],[1,1.02-i*.13,.35]],0xc39169,'golgi',.04);}
  for(let i=0;i<20;i++)ball(.032,0x6f4879,'ribosomes',[-1.1+(i*.618%1)*2.1,-1+(i*.37%1)*2,.5]);
 }else if(type==='male-reproduction'){
  for(const side of [-1,1]){ball(.27,red,'testes',[side*.62,-1.2,0],[.85,1.2,.8]);tube([[side*.75,-1.4,.12],[side*.87,-1.2,.12],[side*.8,-.9,.12]],0xd4ac73,'epididymis',.07);tube([[side*.8,-.9,.1],[side*1.13,0,-.1],[side*.8,1.1,-.1],[side*.2,.65,.1]],0xb88967,'duct',.055);ball(.2,0xcb9c6d,'glands',[side*.28,.64,.1],[.75,1.2,.8]);}
  ball(.27,0x9c735d,'glands',[0,.18,.05],[1,.65,.8]);tube([[0,.45,.1],[0,0,.15],[.03,-.55,.25],[.3,-1.25,.25]],0xd5ae8d,'urethra',.12);label('FRONT VIEW · SIMPLIFIED',[0,1.65,0],3.2);
 }else if(type==='female-reproduction'){
  for(const side of [-1,1]){ball(.23,0xc18b67,'ovaries',[side*1.15,.4,0],[1.2,.75,.8]);tube([[side*.15,.55,0],[side*.65,.95,0],[side*1.25,.85,0],[side*1.38,.45,0]],0xb66f82,'tubes',.095);for(let i=0;i<4;i++)rod([side*1.38,.48,0],[side*(1.12+i*.1),.25,.05],.025,0xbc7890,'tubes');}
  const uterus=ball(.65,0xb76e7a,'uterus',[0,.15,0],[.85,1.1,.45]);ball(.42,0xddb0a2,'uterus',[0,.23,.22],[.75,1,.15]);
  rod([0,-.35,0],[0,-.7,0],.16,0xa26171,'cervix');tube([[0,-.7,0],[0,-1.05,0],[.05,-1.45,.05]],0xbb7d87,'vagina',.21);label('FRONT CUTAWAY · SIMPLIFIED',[0,1.4,0],3.3);
 }else if(type==='amoeba-fission'){
  function amoeba(x,id,r=.48){const g=new T.SphereGeometry(r,40,28),pos=g.attributes.position;for(let i=0;i<pos.count;i++){const px=pos.getX(i),py=pos.getY(i),f=1+.12*Math.sin(Math.atan2(py,px)*7);pos.setXYZ(i,px*f,py*f,pos.getZ(i)*.5);}g.computeVertexNormals();return mesh(g,0x8bb8aa,id,[x,0,0]);}
  amoeba(-2,'parent');ball(.12,0x805b9c,'parent',[-2,0,.25]);const dividing=amoeba(-.6,'cytoplasm');dividing.scale.x=1.45;
  for(const x of [-.83,-.37])ball(.12,0x805b9c,'nuclei',[x,0,.25]);const children=[amoeba(.8,'daughter',.35),amoeba(1.65,'daughter',.35)];children.forEach(m=>ball(.09,0x805b9c,'daughter',[m.position.x,0,.2]));
  label('1. GROW',[-2,.8,0],1);label('2. DIVIDE',[-.6,.8,0],1.4);label('3. TWO CELLS',[1.25,.8,0],1.7);animations.push(t=>dividing.scale.y=.8+.12*Math.sin(t));
 }else if(type==='plant-tissues'){
  for(let group=0;group<3;group++){const id=['parenchyma','collenchyma','sclerenchyma'][group],x=(group-1)*1.6;
   for(let j=0;j<4;j++){const xx=x+(j%2-.5)*.55,y=(Math.floor(j/2)-.5)*.85;box([.52,.8,.35],group===2?0x8b7559:0x79a27b,id,[xx,y,0],{...glass,opacity:.35});
    if(group===2)box([.12,.6,.38],0xd3c2a0,id,[xx,y,.02]);else{ball(.07,0x7c608e,id,[xx+.12,y+.15,.2]);if(group===1)for(const dx of [-.21,.21])for(const dy of [-.34,.34])ball(.065,0x446e51,id,[xx+dx,y+dy,.18]);}}
   label(['THIN WALLS','THICK CORNERS','THICK WALLS'][group],[x,1.1,0],1.5);}
 }else if(type==='animal-tissues'){
  ball(.22,0xb58b71,'neuron',[-1.4,.8,0]);tube([[-1.2,.8,0],[-.7,.8,0],[-.25,.65,0]],yellow,'neuron',.045);for(let i=0;i<5;i++)rod([-1.4,.8,0],[-1.4+Math.cos(i*1.25)*.5,.8+Math.sin(i*1.25)*.5,0],.025,yellow,'neuron');
  for(let j=0;j<3;j++){rod([.4,.5+j*.22,0],[1.6,.5+j*.22,0],.08,red,'striated');for(let i=0;i<9;i++)rod([.45+i*.13,.43+j*.22,.06],[.45+i*.13,.57+j*.22,.06],.012,0x72475c,'striated');}
  for(let i=0;i<4;i++){const m=ball(.35,0xb88191,'smooth',[-1.35+i*.24,-.8,0],[.25,1.5,.4]);m.rotation.z=.5;ball(.05,0x694b7c,'smooth',[m.position.x,-.8,.12]);}
  tube([[.3,-1,0],[.8,-.65,0],[1.5,-.95,0]],red,'cardiac',.09);tube([[.8,-.65,0],[1.1,-.3,0]],red,'cardiac',.09);for(let i=0;i<7;i++)rod([.35+i*.17,-1+i*.01,.05],[.4+i*.17,-.84+i*.01,.05],.015,0x6d4756,'cardiac');
  label('NEURON',[-1.2,1.45,0],1.4);label('SKELETAL',[1,1.35,0],1.4);label('SMOOTH',[-1,-1.55,0],1.4);label('CARDIAC',[1,-1.45,0],1.4);
 }else if(['nitrogen-cycle','water-cycle','carbon-cycle'].includes(type)){
  const ids=type==='nitrogen-cycle'?['air','fixation','soil','plants','decay','return']:type==='water-cycle'?['water','evaporation','cloud','rain','runoff']:['air','plant','animal','decay','fuel'];
  const names=type==='nitrogen-cycle'?['AIR N₂','FIXATION','SOIL','ROOT UPTAKE','DECAY','RETURN TO AIR']:type==='water-cycle'?['WATER','EVAPORATION','CLOUD','RAIN','RUNOFF']:['CO₂','PLANTS','ANIMALS','DECAY','FUEL'];
  const pts=ids.map((id,i)=>[Math.cos(Math.PI/2-i*Math.PI*2/ids.length)*1.6,Math.sin(Math.PI/2-i*Math.PI*2/ids.length)*1.2,0]);
  ids.forEach((id,i)=>{const p=pts[i];if(['plants','plant'].includes(id)){rod([p[0],p[1]-.25,0],[p[0],p[1]+.25,0],.06,green,id);ball(.22,green,id,[p[0],p[1]+.25,0],[1.3,1,.5]);}else if(id==='cloud'||id==='air')for(let j=0;j<3;j++)ball(.17,0xa5bfce,id,[p[0]+(j-1)*.2,p[1],0],[1.2,.7,.5]);else if(id==='animal'){ball(.22,0xb8997b,id,p,[1.3,.65,.7]);ball(.12,0xb8997b,id,[p[0]+.3,p[1]+.13,0]);}else box([.65,.3,.5],id==='water'?blue:0x9b8764,id,p);
   label(names[i],[p[0],p[1]-.45,0],1.4);if(type==='nitrogen-cycle')return;const next=pts[(i+1)%ids.length],a=new T.Vector3(...p),b=new T.Vector3(...next),d=b.clone().sub(a).normalize();const start=a.clone().addScaledVector(d,.4),end=b.clone().addScaledVector(d,-.45);arrow(start.toArray(),end.toArray(),0x688e9d,id,.015);});
  // Carbon is a network: show respiration and decomposition returning to air explicitly.
  if(type==='nitrogen-cycle'){for(const [a,b] of [[0,1],[1,2],[2,3],[3,4],[4,2],[2,5],[5,0]]){const u=new T.Vector3(...pts[a]),v=new T.Vector3(...pts[b]),d=v.clone().sub(u).normalize();const start=u.clone().addScaledVector(d,.35),end=v.clone().addScaledVector(d,-.35);arrow(start.toArray(),end.toArray(),0x688e9d,ids[a],.012);const curve=new T.LineCurve3(start,end);stream(curve,0xd3b76d,ids[a],2,.12);}}
  else if(type==='carbon-cycle'){for(const i of [1,2,3,4]){const a=pts[i],b=pts[0];const curve=tube([a,[a[0]*.55,.35,.12],b],0x9b8271,ids[i],.012);stream(curve,0xc3a366,ids[i],2,.09);}}
  else{const route=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),true);stream(route,0xd3b76d,ids[0],6,.08);}
 }else if(type==='digestive-system'){
  ball(.2,0xb98586,'mouth',[0,1.65,0],[1.3,.6,.6]);tube([[0,1.55,0],[0,1.05,0],[.1,.45,0]],0xc18d8d,'oesophagus',.09);
  ball(.46,0xb87385,'stomach',[.42,.25,0],[.85,1.1,.5]);ball(.6,0x91534e,'liver',[-.65,.6,-.08],[1.2,.55,.5]);ball(.12,green,'liver',[-.45,.32,.2]);ball(.3,0xc49b64,'pancreas',[.1,-.1,.18],[1.7,.35,.5]);
  const intestinal=[[.4,0,.1],[.55,-.17,.12]];for(let i=0;i<70;i++)intestinal.push([Math.cos(i/69*Math.PI*7)*.53,-.25-i/69*.82,.12]);intestinal.push([-.65,-1.12,.1]);const path=tube(intestinal,0xcda690,'small-intestine',.08);stream(path,0xe0c26a,'small-intestine',6,.1);
  tube([[-.6,-1.1,0],[-.9,-1,0],[-.95,-.1,0],[-.7,.07,0],[.75,.07,0],[.93,-.2,0],[.93,-1,0],[.4,-1.27,0],[0,-1.4,0],[0,-1.7,0]],0x9e777c,'large-intestine',.12);
 }else if(type==='reflex-arc'){
  ball(.27,0xc59c83,'receptor',[-1.65,.7,0],[1.4,.6,.5]);ball(.65,0xbcb1b6,'relay',[0,.55,0],[.55,1.2,.4]);
  const s=tube([[-1.6,.7,.1],[-.8,1.05,.15],[-.15,.8,.25],[.1,.55,.25]],0xd0ad53,'sensory',.04);stream(s,0xf0cf72,'sensory',4,.2);
  tube([[.1,.55,.25],[-.12,.3,.25],[.12,.1,.25]],0xa080b8,'relay',.045);
  const m=tube([[.12,.1,.25],[.8,-.1,.15],[1.5,-.55,.1]],0xc59a4c,'motor',.04);stream(m,0xe7c36a,'motor',4,.2);
  const muscle=ball(.4,red,'effector',[1.5,-.85,0],[.6,1.5,.5]);animations.push(t=>muscle.scale.y=1.4+.12*Math.sin(t*2));label('SPINAL CORD',[0,1.6,0],1.8);
 }else if(type==='heart-section'){
  for(const [id,x,y,c,s] of [['right-atrium',-.55,.6,blue,[.8,.7,.5]],['left-atrium',.55,.6,red,[.8,.7,.5]],['right-ventricle',-.55,-.35,blue,[.8,1.1,.5]],['left-ventricle',.55,-.35,red,[.8,1.1,.5]]]){ball(.62,c,id,[x,y,0],s);ball(.45,0x3c3647,id,[x,y,.25],[s[0]*.85,s[1]*.85,.25]);if(y<0)for(const dx of [-.14,.14]){const valve=mesh(new T.ConeGeometry(.15,.2,3),0xd6c3b6,id,[x+dx,.13,.35]);valve.rotation.z=dx<0?.4:-.4;}}
  tube([[.4,.1,0],[.5,1,0],[.3,1.5,0],[-.1,1.5,0],[-.25,1.2,0]],0xae4f62,'aorta',.15);label('CUTAWAY · SCHEMATIC',[0,-1.45,0],2.8);
 }
 return k.done();
}
