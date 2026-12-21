import {modelKit} from './course-model-kit.js';

const has=(text,words)=>words.some(word=>text.includes(word));
export function buildCurriculumArchetype(T,type,root,register){
 if(!type.startsWith('curriculum-'))return null;
 const subject=type.split('-')[1],text=type.toLowerCase(),k=modelKit(T,root,register),{ball,box,rod,tube,stream,ring,arrow,label,mesh,glass,animations}=k;
 const finish=(name,extra=()=>{})=>({label:'Pause '+name,animate:t=>{animations.forEach(fn=>fn(t));extra(t);}});
 const route=(points,color,id,dots=7,r=.034)=>{const curve=tube(points,color,id,r);stream(curve,color,id,dots,.12);return curve;};
 const endpoints=(a,b,start='START',end='END')=>{label(start,a,1);label(end,b,1);arrow(a,b,0xc29b42,'response',.025);};

 if(subject==='biology'&&has(text,['endocrine-circulatory-and-nervous'])){
  const torso=mesh(new T.CapsuleGeometry(.86,1.5,12,32),0xb86f76,'system',[0,-.15,-.25],[1,.98,.42],{...glass,opacity:.16,roughness:.3});
  const brain=ball(.42,0x9a77a6,'structure',[0,1.15,.36],[1.15,.8,.48]);
  const heart=ball(.34,0xb84f60,'pathway',[-.18,.28,.48],[.85,1.12,.6],{roughness:.28,clearcoat:.5});heart.rotation.z=-.28;
  const glands=[[-.36,.8,.48],[.36,.8,.48],[0,-.35,.48],[-.38,-.9,.42],[.38,-.9,.42]].map(p=>ball(.1,0xd5aa45,'response',p));
  route([[-.18,.28,.51],[-.55,.02,.45],[-.7,-.65,.34],[0,-1.5,.18],[.7,-.65,.34],[.52,.08,.46],[-.18,.28,.51]],0xc4465b,'pathway',12,.035);
  route([[0,1.13,.55],[0,.75,.58],[-.45,.35,.5],[.45,-.12,.5],[-.38,-.72,.4],[0,-1.35,.25]],0xd6b247,'response',10,.025);
  endpoints([0,1.55,.2],[0,-1.58,.2],'BRAIN / GLANDS','BODY RESPONSE');
  return finish('three-system body',t=>{const pulse=1+.045*Math.sin(t*2.4);heart.scale.set(.85*pulse,1.12*pulse,.6*pulse);glands.forEach((g,i)=>g.material.emissiveIntensity=.08+.16*(.5+.5*Math.sin(t*1.8+i)));torso.rotation.y=Math.sin(t*.2)*.12;});
 }
 if(subject==='biology'&&has(text,['human-anatomy-and-physiology'])&&text.includes('-10-')){
  const outline=mesh(new T.CapsuleGeometry(.95,1.7,12,36),0xb8797a,'system',[0,-.15,-.35],[1,.98,.38],{...glass,opacity:.13,roughness:.35});
  const lungs=[-.38,.38].map(x=>ball(.42,0xc88186,'structure',[x,.55,.35],[.72,1.15,.42],{roughness:.45}));
  const heart=ball(.28,0xa94458,'pathway',[0,.25,.62],[.8,1.12,.55],{clearcoat:.55,roughness:.25});
  const stomach=mesh(new T.TorusKnotGeometry(.29,.1,70,10,2,3),0xc28e61,'response',[.12,-.55,.38],[.9,1.1,.35]);
  const brain=ball(.38,0x9276a2,'structure',[0,1.35,.24],[1.18,.72,.45]);
  route([[0,1.32,.53],[0,.8,.6],[-.28,.45,.63],[0,.22,.68],[.22,-.2,.58],[.12,-.65,.48],[0,-1.45,.25]],0xd6ae45,'response',11,.023);
  route([[0,.25,.7],[-.65,.2,.45],[-.72,-.7,.3],[0,-1.45,.2],[.72,-.7,.3],[.65,.2,.45],[0,.25,.7]],0xb94457,'pathway',11,.033);
  endpoints([0,1.68,.1],[0,-1.62,.1],'CONTROL CENTRE','COORDINATED BODY');
  return finish('organ-system torso',t=>{const breath=1+.04*Math.sin(t*1.7),beat=.96+.05*Math.sin(t*2.5);lungs.forEach(l=>l.scale.set(.72*breath,1.15*breath,.42*breath));heart.scale.set(.8*beat,1.12*beat,.55*beat);outline.rotation.y=Math.sin(t*.18)*.1;stomach.rotation.z=.15*Math.sin(t*.7);});
 }
 if(subject==='biology'&&has(text,['human-anatomy-and-physiology'])&&text.includes('-9-')){
  const spine=rod([0,-1.4,-.1],[0,1.35,-.1],.1,0xd8c29b,'system');
  const brain=ball(.45,0x9a7aa4,'structure',[0,1.45,.1],[1.2,.72,.5]);
  const chest=mesh(new T.SphereGeometry(.85,40,28,0,Math.PI*2,0,Math.PI*.72),0xb77b7f,'system',[0,.35,0],[1,.95,.45],{...glass,opacity:.2});
  const heart=ball(.28,0xb4495c,'pathway',[-.15,.38,.48],[.85,1.1,.55]);
  const gut=tube([[0,-.1,.35],[-.45,-.45,.42],[.4,-.75,.4],[-.35,-1.05,.32],[.25,-1.3,.2]],0xc58c61,'response',.1);
  route([[0,1.38,.45],[0,.85,.5],[-.45,.45,.45],[.42,.05,.42],[-.3,-.45,.35],[0,-1.35,.2]],0xd5ac42,'response',10,.022);
  endpoints([0,1.8,.05],[0,-1.58,.05],'ORGAN STRUCTURE','BODY FUNCTION');label('ANATOMY = STRUCTURE · PHYSIOLOGY = FUNCTION',[0,2.12,0],4.8);
  return finish('structure-function body',t=>{const beat=.96+.06*Math.sin(t*2.4);brain.rotation.y=Math.sin(t*.25)*.18;heart.scale.set(.85*beat,1.1*beat,.55*beat);});
 }
 if(subject==='biology'&&has(text,['reproduction'])){
  const flower=mesh(new T.CylinderGeometry(.12,.18,2.1,24),0x5f9563,'system',[0,-.35,0]);
  for(let i=0;i<6;i++){const a=i*Math.PI/3,p=ball(.42,i%2?0xd98ba8:0xc87891,'structure',[Math.cos(a)*.52,.72+Math.sin(a)*.25,0],[1.25,.52,.18]);p.rotation.z=a;}
  const ovary=ball(.34,0x75a367,'pathway',[0,.15,.18],[.9,1.15,.5]);
  const pollen=[];for(let i=0;i<10;i++)pollen.push(ball(.045,0xd4ae45,'pathway',[Math.sin(i)*.7,1.15+(i%3)*.12,.3]));
  const seed=ball(.22,0x9c704e,'response',[0,-.15,.58],[.7,1,.45]);
  route([[0,1.25,.35],[.15,.85,.42],[0,.25,.5],[0,-.08,.58]],0xd4ae45,'pathway',7,.018);
  endpoints([-.95,1.35,0],[.95,-1.25,0],'POLLEN','SEED / NEW PLANT');label('POLLINATION → FERTILISATION → DEVELOPMENT',[0,1.9,0],4.5);
  return finish('reproduction journey',t=>{pollen.forEach((m,i)=>{m.position.y=1.2-((t*.22+i/10)%1)*1.05;m.position.x=.28*Math.sin(t+i);});seed.scale.setScalar(.94+.08*Math.sin(t*1.5));});
 }
 if(subject==='biology'&&has(text,['health','hygiene'])){
  const shield=mesh(new T.SphereGeometry(1.05,48,32,0,Math.PI*2,0,Math.PI*.62),0x5e9aa4,'system',[0,-.05,0],[1,1,.34],{...glass,opacity:.32,roughness:.24});
  const pathogens=[];for(let i=0;i<12;i++){const a=i*Math.PI/6;pathogens.push(ball(.09,0xb75e67,'structure',[Math.cos(a)*1.55,Math.sin(a)*1.05,.15]));}
  const cells=[];for(let i=0;i<7;i++){const a=i*Math.PI/3.5;cells.push(ball(.14,0x5fa477,'response',[Math.cos(a)*.6,Math.sin(a)*.48,.42]));}
  route([[-1.75,-1.25,0],[-.9,-.8,.3],[0,-.4,.55],[.9,-.8,.3],[1.75,-1.25,0]],0xd4aa48,'pathway',9,.025);
  endpoints([-1.7,1.4,0],[1.7,1.4,0],'EXPOSURE','PROTECTION');label('BARRIER + IMMUNE RESPONSE + HEALTHY HABITS',[0,1.85,0],4.7);
  return finish('health defence',t=>{pathogens.forEach((m,i)=>m.position.x=Math.cos(i*Math.PI/6)*1.55+.03*Math.sin(t*1.7+i));cells.forEach((m,i)=>m.scale.setScalar(1+.08*Math.sin(t*2+i)));});
 }
 if(subject==='biology'&&has(text,['plant','flower','root','food-production'])){
  const stem=mesh(new T.CylinderGeometry(.25,.32,2.7,32),0x5c936a,'structure',[0,0,0]);
  const leaf=(x,y,s)=>{const m=ball(.55,0x67a86d,'system',[x,y,0],[1.45,.55,.2]);m.rotation.z=s*.55;return m;};leaf(-.8,.55,-1);leaf(.85,.05,1);
  for(const x of [-.18,.18])rod([x,-1.35,0],[x,-2,.1],.065,0x8b694b,'structure');
  const up=route([[-.1,-1.8,.15],[-.1,-.7,.25],[-.1,.3,.25],[-.65,.7,.2]],0x3f8db1,'pathway',9,.035);
  const down=route([[.1,.9,.18],[.1,.2,.27],[.1,-.7,.25],[.2,-1.7,.12]],0xd1a340,'response',8,.03);endpoints([-.1,-1.85,.2],[-.65,.78,.2],'ROOT','LEAF');
  label('PLANT TRANSPORT · XYLEM UP / PHLOEM BOTH WAYS',[0,1.75,0],5);return finish('plant transport',t=>stem.rotation.y=Math.sin(t*.25)*.08);
 }
 if(subject==='biology'&&has(text,['basic-biology','genetic','cell','cycle','inheritance'])){
  const cell=ball(1.25,0xb27684,'system',[0,0,0],[1,1,.45],{...glass,opacity:.28,roughness:.22});ball(.45,0x8e5c8d,'structure',[0,0,.42],[1,1,.5]);
  const beads=[];for(let i=0;i<26;i++){const y=-.9+i*.07,a=i*.65;for(const s of [-1,1])beads.push(ball(.055,s<0?0xd2a44c:0x4d8da8,'pathway',[s*.32*Math.sin(a),y,.72]));if(i)rod([-.32*Math.sin(a-.65),y-.07,.72],[.32*Math.sin(a),y,.72],.012,0x879aaa,'response');}
  endpoints([0,-.95,.75],[0,.95,.75],'DNA','TRAIT');label('CELL → CHROMOSOME → GENE → TRAIT',[0,1.65,0],4.3);return finish('genetic model',t=>beads.forEach((b,i)=>b.position.z=.72+.04*Math.sin(t+i*.3)));
 }
 if(subject==='biology'&&has(text,['population'])){
  const levels=[.25,.45,.72,1.02,1.25,1.38];levels.forEach((h,i)=>{box([.42,h,.42],i<4?0x5a9b75:0xc4a45a,i<2?'system':i<5?'pathway':'response',[-1.35+i*.54,-1+h/2,0]);});
  const limit=rod([-1.75,.48,.35],[1.75,.48,.35],.025,0xb65f5f,'structure');label('CARRYING CAPACITY',[0,.72,.25],2.5);endpoints([-1.7,-1.45,0],[1.7,-1.45,0],'SMALL POPULATION','LIMITED RESOURCES');label('BIRTHS + DEATHS + RESOURCES → POPULATION CHANGE',[0,1.55,0],4.8);return finish('population change',t=>root.rotation.y=.04*Math.sin(t*.35));
 }
 if(subject==='biology'&&has(text,['pollution','waste'])){
  box([.8,1.1,.8],0x667680,'system',[-1.45,.25,0]);for(let i=0;i<3;i++)box([.16,.6,.18],0x515d65,'structure',[-1.65+i*.22,1.05,0]);
  const dirty=route([[-1.1,.1,.2],[-.4,-.15,.35],[.35,-.55,.42],[1.35,-.75,.3]],0x8b6b4e,'pathway',10,.05);ball(.65,0x548da0,'response',[1.35,-.72,0],[1.5,.45,.6],{...glass,opacity:.35});
  endpoints([-1.7,-1.35,0],[1.7,-1.35,0],'SOURCE','ECOSYSTEM IMPACT');label('SOURCE → PATHWAY → LIVING ORGANISM → CONTROL',[0,1.8,0],4.8);return finish('pollution pathway');
 }
 if(subject==='biology'&&has(text,['diversity','evolution'])){
  const trunk=rod([0,-1.25,0],[0,.1,0],.09,0x80664e,'system');const tips=[[-1.45,1.05],[-.75,1.45],[0,1.65],[.75,1.45],[1.45,1.05]];tips.forEach((p,i)=>{const branch=route([[0,-.05,0],[p[0]*.35,.45,.05],[p[0],p[1],.05]],0x5d8d69,i<2?'structure':i<4?'pathway':'response',3,.035);ball(.18,[0x6d9b6c,0x92a85f,0xc39b55,0x628da0,0x9a718d][i],i<2?'structure':i<4?'pathway':'response',[p[0],p[1],.1]);});
  endpoints([-1.7,-1.45,0],[1.7,-1.45,0],'COMMON ANCESTOR','DIVERSE FORMS');label('VARIATION → SELECTION → DIVERSITY OVER TIME',[0,2.05,0],4.5);return finish('evolution tree',t=>root.rotation.y=.06*Math.sin(t*.28));
 }
 if(subject==='biology'&&has(text,['ecosystem'])){
  const nodes=[[-1.3,.8,0],[-.4,1.15,0],[.65,.85,0],[1.25,0,0],[.45,-.85,0],[-.75,-.75,0]],colors=[0x5e9b62,0x94ac54,0xcf9a45,0x9a6971,0x507f9c,0x7d6d5d];
  nodes.forEach((p,i)=>ball(.22+(i%2)*.08,colors[i],'system',p));for(let i=0;i<nodes.length;i++)route([nodes[i],nodes[(i+1)%nodes.length]],i%2?0xd0a54e:0x438ba1,i<3?'pathway':'response',3,.018);
  ball(.5,0x6a9b75,'structure',[0,0,-.3],[1,1,.35],{...glass,opacity:.25});endpoints(nodes[0],nodes[3],'SOURCE','EFFECT');label('CONNECTED SYSTEM · CHANGE SPREADS THROUGH THE NETWORK',[0,1.8,0],5.2);return finish('system network');
 }

 if(subject==='chemistry'&&has(text,['atmospheric-pollution'])){
  const layers=[-.85,-.25,.35,.95];layers.forEach((y,i)=>box([3.5,.42,.55],[0x607a88,0x728e99,0x8fa5a8,0xb3c4bf][i],i<1?'reactants':i<3?'interaction':'products',[0,y,-.25],{...glass,opacity:.2}));
  box([.7,.85,.7],0x646a70,'reactants',[-1.25,-1.2,0]);const particles=[];for(let i=0;i<24;i++)particles.push(ball(.055,i%3?0x6d6a65:0xb56a55,'particles'));
  arrow([1.35,-.8,.3],[1.35,.95,.3],0xd0a348,'interaction');label('EMISSION → DISPERSION → ATMOSPHERIC EFFECT',[0,1.75,0],4.4);endpoints([-1.7,-1.55,0],[1.7,-1.55,0],'SOURCE','IMPACT / CONTROL');
  return finish('atmospheric pollution',t=>particles.forEach((m,i)=>{const q=(t*.14+i/24)%1;m.position.set(-1.25+q*2.35,-.72+q*1.65+.16*Math.sin(i+t),.35+.12*Math.cos(i));}));
 }
 if(subject==='chemistry'&&has(text,['acid','base','salt','analytical'])){
  const flask=mesh(new T.CylinderGeometry(.52,.82,1.25,48),0x72a8b5,'reactants',[0,-.55,0],[1,1,1],{...glass,opacity:.22});
  const burette=mesh(new T.CylinderGeometry(.08,.08,1.8,24),0x90b7c2,'particles',[0,1.05,.05],[1,1,1],{...glass,opacity:.3});box([.16,.12,.16],0x667d89,'interaction',[0,.08,.05]);
  const drops=[];for(let i=0;i<6;i++)drops.push(ball(.055,0x6b8bd0,'particles',[0,.55-i*.18,.18]));
  ring(.72,0xc07b8f,'products',[0,-.75,.25],.055).rotation.x=Math.PI/2;endpoints([-1.6,-1.25,0],[1.6,-1.25,0],'KNOWN SOLUTION','END POINT');label('ADD → MIX → INDICATOR CHANGES',[0,1.85,-.2],3.5);
  return finish('acid-base analysis',t=>{drops.forEach((d,i)=>d.position.y=.55-((t*.35+i/6)%1)*1.08);flask.material.color.setHSL(.52+.25*(.5+.5*Math.sin(t*.35)),.35,.55);});
 }
 if(subject==='chemistry'&&has(text,['matter','elements-compounds','mixture'])){
  const phases=[[-1.35,0,0,'reactants'],[0,0,0,'particles'],[1.35,0,0,'products']];
  phases.forEach(([x,y,z,id],group)=>{box([1.05,1.7,.85],group===0?0x789caf:group===1?0x6fa3a5:0xb68b65,id,[x,0,-.15],{...glass,opacity:.16});for(let i=0;i<14;i++){const row=Math.floor(i/4),col=i%4,m=ball(.065,i%3?0x3f829d:0xc27858,id,[x+(col-1.5)*.18,-.55+row*.32,.3]);animations.push(t=>{if(group===1)m.position.set(x+.34*Math.sin(t*.7+i),-.5+(i%5)*.25,.3);if(group===2)m.position.set(x+.38*Math.sin(t*1.4+i),-.55+(i%4)*.35+.08*Math.cos(t+i),.3);});}});
  ring(.48,0xd1aa48,'interaction',[0,0,.42],.045);endpoints([-1.75,-1.25,0],[1.75,-1.25,0],'PURE / SOLID','MIXTURE / GAS');label('PARTICLE SPACING AND COMPOSITION',[0,1.45,0],3.7);return finish('matter comparison');
 }
 if(subject==='chemistry'&&has(text,['change','reaction','language-of-chemistry','mole','stoichiometry','study-of-compounds'])){
  const left=[[-1.45,.35,0],[-1.15,-.25,0],[-.8,.5,0]],right=[[.8,.45,0],[1.15,-.25,0],[1.5,.3,0]];
  left.forEach((p,i)=>ball(.18,i%2?0x4c8ba4:0xc66b55,'reactants',p));right.forEach((p,i)=>ball(.18,i%2?0xc66b55:0x4c8ba4,'products',p));
  route([[-.65,.1,0],[0,.45,.15],[.65,.1,0]],0xd2aa48,'particles',7,.026);ring(.48,0xb17b55,'interaction',[0,0,0],.07);endpoints([-1.65,-1.05,0],[1.65,-1.05,0],'REACTANTS','PRODUCTS');label('BONDS REARRANGE · ATOMS STAY ACCOUNTED FOR',[0,1.45,0],4.4);return finish('reaction equation',t=>root.rotation.y=.08*Math.sin(t*.5));
 }
 if(subject==='chemistry'&&has(text,['atomic','periodic','bonding'])){
  const nucleus=ball(.27,0xa95162,'particles');for(let i=0;i<3;i++){const r=.65+i*.38,orb=ring(r,i===2?0x5976a8:0x6b9dad,'interaction');orb.rotation.set(i*.7,i*.4,0);for(let n=0;n<2+i*3;n++){const e=ball(.055,0x2c7290,i<2?'reactants':'products');animations.push(t=>e.position.set(Math.cos(t*.5+n)*r,Math.sin(t*.5+n)*r,0).applyEuler(orb.rotation));}}
  endpoints([-1.65,-1.25,0],[1.65,-1.25,0],'ATOM','PROPERTY');label('ELECTRON ARRANGEMENT → BONDING → PERIODIC PROPERTY',[0,1.75,0],4.8);return finish('atomic model');
 }
 if(subject==='chemistry'&&has(text,['electrolysis','metallurgy'])){
  mesh(new T.BoxGeometry(3,1.65,1.3),0x5aa2b6,'interaction',[0,-.35,0],[1,1,1],{...glass,opacity:.2});box([.18,1.55,.45],0xb47145,'reactants',[-.85,.15,0]);box([.18,1.55,.45],0x687e91,'products',[.85,.15,0]);
  const ions=[];for(let i=0;i<18;i++)ions.push(ball(.06,i%2?0xc55967:0x3e89ad,'particles'));
  animations.push(t=>ions.forEach((m,i)=>{const right=i%2?1:-1,q=(t*.2+i/18)%1;m.position.set((q*1.55-.75)*right,-.7+(i%5)*.28,.35);}));endpoints([-.85,.9,.1],[.85,.9,.1],'ANODE','CATHODE');label('IONS MOVE → ELECTRONS TRANSFER → PRODUCT FORMS',[0,.45,-.45],3.45);return finish('electrochemical cell');
 }
 if(subject==='chemistry'&&has(text,['organic','carbon'])){
  const atoms=[];for(let i=0;i<7;i++){const p=[-1.5+i*.5,(i%2?-.2:.2),0],c=ball(.18,0x3d5360,i<2?'reactants':i<5?'particles':'products',p);atoms.push(c);if(i)rod([-1.5+(i-1)*.5,((i-1)%2?-.2:.2),0],p,.055,0xb7a36d,'interaction');for(const s of [-1,1])rod(p,[p[0],p[1]+s*.42,.05],.025,0x8ca2ad,'particles');}
  endpoints([-1.75,-.9,0],[1.75,-.9,0],'MONOMER','CHAIN');label('CARBON SKELETON · STRUCTURE CONTROLS PROPERTIES',[0,1.45,0],4.5);return finish('organic molecule',t=>root.rotation.y=Math.sin(t*.25)*.3);
 }
 if(subject==='chemistry'&&has(text,['water'])&&!text.includes('electrolysis')){
  const molecules=[];for(let i=0;i<7;i++){const x=(i%3-1)*1.05,y=(Math.floor(i/3)-.8)*.85,o=ball(.17,0xc0525f,i<2?'reactants':i<5?'particles':'products',[x,y,0]);const hs=[-1,1].map(s=>ball(.1,0xe8edf0,'particles',[x+s*.25,y+.18,.02]));hs.forEach((h,j)=>rod([x,y,0],[h.position.x,h.position.y,.02],.035,0x8499a5,'interaction'));molecules.push(o,...hs);}
  molecules.forEach(m=>{m.userData.baseY=m.position.y;});arrow([-1.65,1.25,0],[1.65,1.25,0],0x3e8ca4,'products');label('POLAR H₂O MOLECULES · HYDROGEN BONDING',[0,1.75,0],4.2);endpoints([-1.7,-1.45,0],[1.7,-1.45,0],'MOLECULE','PROPERTY');return finish('water molecules',t=>molecules.forEach((m,i)=>{m.position.y=m.userData.baseY+.025*Math.sin(t*1.5+i);}));
 }
 if(subject==='chemistry'&&has(text,['hydrogen'])){
  const pairs=[];for(let i=0;i<6;i++){const x=-1.45+i*.58,a=ball(.12,0xe8edf0,i<2?'reactants':i<5?'particles':'products',[x,-.05,0]),b=ball(.12,0xe8edf0,i<2?'reactants':i<5?'particles':'products',[x+.22,.05,0]);rod(a.position.toArray(),b.position.toArray(),.035,0x7f96a2,'interaction');pairs.push(a,b);}box([.6,1.1,.7],0x5b8fa4,'products',[1.45,.7,0],{...glass,opacity:.28});route([[-1.65,-.8,0],[0,-.5,.2],[1.45,.3,.2]],0xd0a14a,'particles',8,.025);label('H–H BOND · LIGHT GAS · COMBUSTION PRODUCT: WATER',[0,1.65,0],4.7);endpoints([-1.7,-1.35,0],[1.7,-1.35,0],'REACTANTS','COLLECTED H₂');return finish('hydrogen chemistry',t=>root.rotation.y=.05*Math.sin(t*.3));
 }
 if(subject==='chemistry'&&has(text,['gas'])){
  const chamber=mesh(new T.CylinderGeometry(1.25,1.25,2.2,48,1,true),0x73a6b6,'interaction',[0,-.2,0],[1,1,1],{...glass,opacity:.18});const piston=box([2.35,.14,1],0x657986,'products',[0,.85,0]);const particles=[];for(let i=0;i<30;i++)particles.push(ball(.06,i%3?0x4d8cac:0xc47a56,i<10?'reactants':'particles'));
  animations.push(t=>{const h=.65+.2*Math.sin(t*.5);piston.position.y=h;particles.forEach((m,i)=>{const a=i*2.399+t*.3,r=.25+(i%7)*.12;m.position.set(Math.cos(a)*r,-1+(i%9)/8*(h+1),Math.sin(a)*r*.65);});});endpoints([-1.7,-1.15,0],[1.7,1.1,0],'STATE 1','STATE 2');label('PRESSURE · VOLUME · TEMPERATURE',[0,1.65,0],3.8);return finish('gas particle model');
 }

 if(subject==='physics'&&has(text,['light'])){
  const prism=mesh(new T.ConeGeometry(.8,1.7,3),0x79a7ba,'interaction',[0,0,0],[1,1,1],{...glass,opacity:.38});prism.rotation.z=Math.PI/2;
  route([[-2,0,.1],[-.45,0,.1]],0xe2c36b,'source',6,.025);const colours=[0xc8475d,0xdd7b43,0xd6b942,0x57a069,0x3982ad,0x6758a5];colours.forEach((c,i)=>route([[.45,0,.1],[2,(i-2.5)*.18,.1]],c,i<3?'measurement':'result',4,.018));endpoints([-2.1,-.8,0],[2.1,-.8,0],'INCIDENT','IMAGE / SPECTRUM');label('SOURCE → OPTICAL SURFACE → OBSERVED RAY',[0,1.5,0],4.2);return finish('light path');
 }
 if(subject==='physics'&&has(text,['sound'])){
  const dots=[];for(let i=0;i<55;i++)for(let j=0;j<4;j++)dots.push({m:ball(.04,0x3989a3,i<18?'source':i<40?'interaction':'result',[-2.2+i*.08,(j-1.5)*.22,0]),i});arrow([-1.8,-.85,0],[1.8,-.85,0],0xd0a348,'measurement');animations.push(t=>dots.forEach(({m,i})=>m.position.x=-2.2+i*.08+.08*Math.sin(i*.55-t*4)));endpoints([-2.15,1,0],[2.15,1,0],'VIBRATION','RECEIVER');label('VIBRATION → COMPRESSION → RECEIVER',[0,1.55,0],4.2);return finish('sound wave');
 }
 if(subject==='physics'&&has(text,['measurement','experimentation','physical-quantities'])){
  const ruler=box([3.7,.16,.45],0xc69a55,'measurement',[0,-.55,0]);for(let i=-8;i<=8;i++)box([.025,i%2?.22:.32,.12],0x294c5d,'measurement',[i*.2,-.38,0]);
  const pivot=ball(.16,0x536d7d,'source',[-1.3,.65,0]);const bob=ball(.3,0xb96a53,'result',[.4,-.05,.05]);rod([-1.3,.65,0],[.4,-.05,.05],.025,0x4e6573,'interaction');arrow([-.2,.9,0],[1.4,.9,0],0x37859a,'measurement');endpoints([-1.65,-1.2,0],[1.65,-1.2,0],'REFERENCE','READING');label('COMPARE WITH A STANDARD · RECORD UNIT',[0,1.45,0],4.2);return finish('measurement apparatus',t=>bob.position.y=-.05+.08*Math.sin(t));
 }
 if(subject==='physics'&&has(text,['fluid'])){
  const tank=mesh(new T.BoxGeometry(2.6,2,1.1),0x5b9fb3,'interaction',[0,-.15,0],[1,1,1],{...glass,opacity:.2});for(let i=0;i<5;i++)arrow([-.9,-.75+i*.35,.55],[.9,-.75+i*.35,.55],0x397f9d,i<2?'source':'measurement',.018+i*.006);ball(.28,0xc68b52,'result',[0,.55,.65]);endpoints([-1.65,-1.35,0],[1.65,-1.35,0],'FORCE / DEPTH','PRESSURE / UPTHRUST');label('FLUID PRESSURE ACTS IN EVERY DIRECTION',[0,1.5,0],4.2);return finish('fluid pressure',t=>tank.rotation.y=.06*Math.sin(t*.3));
 }
 if(subject==='physics'&&has(text,['force-and-pressure'])){
  const surface=box([3.4,.18,1.1],0x657f8d,'interaction',[0,-.65,0]);const blockLoad=box([.85,.85,.75],0xb97856,'source',[0,-.12,0]);
  for(let i=-3;i<=3;i++)arrow([i*.38,-.55,.48],[i*.38,-1.35,.48],0x3f8ca6,'measurement',.018+(.035*(1-Math.abs(i)/4)));
  const gauge=ring(.42,0xd0a348,'result',[1.45,.55,.1],.08);arrow([1.45,.55,.15],[1.7,.78,.15],0xb75d58,'result',.025);
  arrow([0,1.25,.2],[0,.45,.2],0xd0a348,'source',.045);label('PRESSURE = FORCE ÷ AREA',[0,1.7,0],3.2);endpoints([-1.7,-1.55,0],[1.7,-1.55,0],'APPLIED FORCE','PRESSURE');return finish('force and pressure',t=>blockLoad.position.y=-.12+.035*Math.sin(t*1.8));
 }
 if(subject==='physics'&&!text.includes('heat')&&has(text,['motion','force','energy','work','power'])){
  const track=box([4,.12,.75],0x667b87,'interaction',[0,-.75,0]);const cart=box([.65,.38,.55],0xb86a52,'source',[-1.45,-.5,0]);for(const x of [-1.65,-1.25])ring(.14,0x334d5d,'interaction',[x,-.76,.3],.05);arrow([-1.6,.25,0],[.2,.25,0],0xd2a446,'measurement',.035);const load=ball(.32,0x4f8aa0,'result',[1.5,-.42,0]);endpoints([-1.75,-1.25,0],[1.75,-1.25,0],'FORCE / ENERGY','MOTION / WORK');label('INPUT FORCE → TRANSFER → MEASURABLE RESULT',[0,1.25,0],4.3);return finish('mechanics track',t=>{cart.position.x=-1.45+1.35*(.5+.5*Math.sin(t*.55));load.rotation.y=t*.3;});
 }
 if(subject==='physics'&&has(text,['modern'])){
  const nucleus=[];for(let i=0;i<13;i++){const a=i*2.399,r=.08+.08*Math.sqrt(i);nucleus.push(ball(.11,i%2?0xb95f66:0x5d86a3,'source',[Math.cos(a)*r,Math.sin(a)*r,0]));}
  for(let shell=0;shell<3;shell++){const r=.65+shell*.42,orb=ring(r,0x7aa3b2,'interaction');orb.rotation.set(shell*.55,shell*.38,0);for(let e=0;e<2+shell*2;e++){const electron=ball(.055,0x2f7e9d,'measurement');animations.push(t=>electron.position.set(Math.cos(t*.55+e*2)*r,Math.sin(t*.55+e*2)*r,0).applyEuler(orb.rotation));}}
  const ray=arrow([.3,.1,.2],[1.8,1.05,.2],0xd29c43,'result',.03);label('NUCLEUS · ELECTRONS · RADIATION / ENERGY',[0,1.75,0],4.2);endpoints([-1.7,-1.45,0],[1.7,-1.45,0],'ATOMIC CHANGE','DETECTED ENERGY');return finish('modern physics atom');
 }
 if(subject==='physics'&&has(text,['electricity','magnetism'])){
  ring(.8,0xb66c45,'interaction',[0,0,0],.12);for(let i=-4;i<=4;i++)route([[-1.8,i*.16,0],[0,i*.22,.3],[1.8,i*.16,0]],0x3986a0,'measurement',3,.012);box([.5,.85,.5],0x506d81,'source',[-1.65,-.85,0]);const load=ball(.3,0xd6ae48,'result',[1.65,-.85,0]);route([[-1.65,-.4,0],[-1.65,.8,0],[1.65,.8,0],[1.65,-.55,0]],0x667f8c,'interaction',10,.03);endpoints([-1.65,-1.35,0],[1.65,-1.35,0],'SOURCE','OUTPUT');label('CURRENT / FIELD → TRANSFER → OUTPUT',[0,1.45,0],4);return finish('field model',t=>load.material.emissiveIntensity=.1+.15*(.5+.5*Math.sin(t*3)));
 }
 if(subject==='physics'&&has(text,['heat','matter'])){
  const particles=[];for(let i=0;i<36;i++){const x=(i%6-2.5)*.35,y=(Math.floor(i/6)-2.5)*.35,m=ball(.09,x<0?0x4f91b2:0xc56754,i<12?'source':i<28?'interaction':'result',[x,y,0]);particles.push({m,x,y,i});}arrow([-1.5,1.35,0],[1.5,1.35,0],0xd5a643,'measurement');animations.push(t=>particles.forEach(o=>o.m.position.set(o.x+.025*Math.sin(t*(o.x<0?2:5)+o.i),o.y+.025*Math.cos(t*(o.x<0?2:5)+o.i),0)));endpoints([-1.7,-1.35,0],[1.7,-1.35,0],'COOL','WARM');label('PARTICLE ENERGY → TRANSFER → TEMPERATURE CHANGE',[0,1.8,0],4.7);return finish('thermal particle model');
 }

 if(subject==='geography'&&has(text,['structure-of-the-earth','our-world'])){
  [[1.4,0x5d91a0,'region'],[1.12,0xb96f47,'conditions'],[.7,0xd49d48,'movement'],[.33,0xe1c97e,'impact']].forEach(([r,c,id],i)=>{const m=mesh(new T.SphereGeometry(r,48,32,0,i?Math.PI*1.55:Math.PI*2),c,id);m.material.side=T.DoubleSide;m.rotation.y=.8;});endpoints([-1.7,-1.6,0],[1.7,-1.6,0],'SURFACE','CORE');label('EARTH SYSTEM · OUTSIDE TO INSIDE',[0,1.75,0],4);return finish('Earth cutaway',t=>root.rotation.y=t*.08);
 }
 if(subject==='geography'&&has(text,['climate','weather','atmosphere','hydrosphere'])){
  const globe=ball(1.25,0x4f94aa,'region',[0,0,0],[1,1,1],{roughness:.5,metalness:.05});ring(1.42,0x9ac5d2,'conditions').rotation.x=Math.PI/2;for(let i=0;i<4;i++)route([[-1.5+i*.25,.8-i*.35,.2],[-.3,.9-i*.35,.8],[.8,.6-i*.28,.45],[1.5,.3-i*.2,.1]],i%2?0xd2a14d:0x76b8cb,'movement',6,.018);arrow([-1.4,-1.5,0],[1.4,-1.5,0],0xb97a4d,'impact');endpoints([-1.6,1.55,0],[1.6,1.55,0],'ENERGY','CLIMATE EFFECT');label('SUN / WATER → CIRCULATION → WEATHER',[0,2,0],4.2);return finish('climate system',t=>globe.rotation.y=t*.08);
 }
 if(subject==='geography'&&has(text,['map','location','europe','asia','india','region'])){
  box([4,2.7,.1],0x9ab78d,'region',[0,0,-.2]);for(let i=0;i<6;i++)ball(.1,i%2?0xc59651:0x4f86a0,i<2?'conditions':i<5?'movement':'impact',[-1.6+i*.62,Math.sin(i*1.7)*.75,.05]);route([[-1.6,0,0],[-.8,.5,0],[0,-.3,0],[.8,.65,0],[1.5,0,0]],0x306f91,'movement',10,.035);endpoints([-1.7,-1.15,.1],[1.7,-1.15,.1],'ORIGIN','DESTINATION');label('LOCATION → CONNECTION → REGIONAL PATTERN',[0,1.7,0],4.3);return finish('map journey');
 }
 if(subject==='geography'&&has(text,['resource','agriculture','farming','vegetation','soil','plantation','cultivation','mineral'])){
  const layers=[[2.7,.18,1.6,0x789562],[2.45,.22,1.38,0x9b7751],[2.15,.25,1.15,0x8a6847]];layers.forEach(([w,h,d,c],i)=>box([w,h,d],c,i?'conditions':'region',[0,-.55-i*.2,0]));for(let i=0;i<7;i++){rod([-1.2+i*.4,-.45,.25],[-1.2+i*.4,.25,.25],.025,0x4f8255,'movement');ball(.11,0x6d9c58,'impact',[-1.2+i*.4,.28,.25]);}arrow([-1.5,.85,0],[1.5,.85,0],0x3e84a0,'movement');endpoints([-1.65,-1.35,0],[1.65,-1.35,0],'LAND / RESOURCE','HUMAN USE / IMPACT');label('RESOURCE → USE → ENVIRONMENTAL EFFECT',[0,1.45,0],4.2);return finish('resource landscape',t=>root.rotation.y=.06*Math.sin(t*.25));
 }
 if(subject==='geography'&&has(text,['transport','manufacturing','industry','people','economic','bangalore'])){
  const hubs=[[-1.45,.65,0],[-.65,-.45,0],[.15,.75,0],[.85,-.2,0],[1.45,.55,0]];hubs.forEach((p,i)=>{box([.4,.35,.4],i%2?0x607f91:0xa27757,i<2?'region':i<4?'conditions':'impact',p);if(i)route([hubs[i-1],p],0x3a839e,'movement',4,.022);});endpoints(hubs[0],hubs.at(-1),'PRODUCTION','MARKET / SERVICE');label('PEOPLE + GOODS + NETWORKS',[0,1.45,0],3.5);return finish('human network');
 }

 if(subject==='mathematics'&&has(text,['geometry','mensuration','trigonometry','co-ordinate'])){
  const cube=box([1,1,1],0x4e91a9,'given',[-1.25,0,0],{...glass,opacity:.35}),cone=mesh(new T.ConeGeometry(.55,1.2,48),0xc28c4c,'construction',[.15,0,0]),sphere=ball(.62,0x8b72aa,'relationship',[1.35,0,0]);arrow([-1.7,-1,0],[1.7,-1,0],0xd1a443,'result');endpoints([-1.7,1.1,0],[1.7,1.1,0],'GIVEN','PROOF / VALUE');label('CONSTRUCT → MEASURE → PROVE',[0,1.7,0],3.7);return finish('geometry construction',t=>{cube.rotation.y=t*.2;cone.rotation.y=-t*.2;sphere.scale.setScalar(1+.04*Math.sin(t));});
 }
 if(subject==='mathematics'&&has(text,['statistics','data','probability'])){
  const values=[.55,1.25,.85,1.7,1.1];values.forEach((h,i)=>box([.45,h,.45],i%2?0x4f89a3:0xc18d52,i<2?'given':i<4?'construction':'result',[-1.2+i*.6,-.9+h/2,0]));const wheel=ring(.72,0x8d73ac,'relationship',[0,1,.1],.16);arrow([-1.7,-1.25,0],[1.7,-1.25,0],0xd0a344,'result');endpoints([-1.7,1.75,0],[1.7,1.75,0],'DATA','CONCLUSION');label('COLLECT → REPRESENT → INTERPRET',[0,2.1,0],4);return finish('data model',t=>wheel.rotation.z=t*.3);
 }
 if(subject==='mathematics'&&has(text,['algebra'])){
  const beam=box([3.4,.1,.35],0x5a7888,'relationship',[0,.25,0]);rod([0,.25,0],[0,-.8,0],.05,0x866b55,'construction');mesh(new T.ConeGeometry(.5,.7,4),0xb69055,'construction',[0,-1.05,0]);for(const x of [-1.15,1.15]){const pan=mesh(new T.CylinderGeometry(.48,.35,.12,32),0x6e94a2,x<0?'given':'result',[x,-.2,0]);rod([x,.25,0],[x,-.12,0],.018,0x596f7d,'relationship');}ball(.18,0xc06f57,'given',[-1.15,.02,.1]);box([.34,.34,.34],0xc4a14e,'result',[1.15,.02,.1]);endpoints([-1.65,-1.45,0],[1.65,-1.45,0],'EXPRESSION','SOLUTION');label('DO THE SAME OPERATION TO BOTH SIDES',[0,1.35,0],4);return finish('equation balance',t=>beam.rotation.z=.04*Math.sin(t*.6));
 }
 if(subject==='mathematics'&&has(text,['arithmetic','commercial','number','ratio','proportion'])){
  for(let i=0;i<10;i++)box([.26,.26,.26],i<4?0x4f8ba2:i<7?0xb7854d:0x8b6fa0,i<4?'given':i<7?'construction':'result',[-1.5+i*.33,0,0]);arrow([-1.65,-.65,0],[1.65,-.65,0],0x337d94,'relationship');ring(.7,0xc29b46,'construction',[0,.95,0],.13);endpoints([-1.65,-1.25,0],[1.65,-1.25,0],'KNOWN VALUE','RATIO / TOTAL');label('COMPARE → SCALE → CALCULATE',[0,1.75,0],3.5);return finish('number relationship',t=>root.rotation.y=.05*Math.sin(t*.4));
 }
 return null;
}
