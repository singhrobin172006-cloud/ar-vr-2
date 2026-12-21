import {modelKit} from './course-model-kit.js';
import {buildCurriculumArchetype} from './curriculum-archetypes.js';

function seed(text){let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
export function buildCurriculumVisual(T,type,root,register){
 if(!type.startsWith('curriculum-'))return null;
 const archetype=buildCurriculumArchetype(T,type,root,register);if(archetype)return archetype;
 const subject=type.split('-')[1],variant=seed(type),phase=(variant%628)/100,accent=[0x207f93,0x9a5368,0xb7863e,0x5472a7][variant%4];
 const k=modelKit(T,root,register),{ball,box,rod,tube,stream,ring,arrow,label,mesh,glass,animations}=k;
 const physical=(color,options={})=>({roughness:.28,metalness:.12,clearcoat:.45,clearcoatRoughness:.2,...options,color});
 const path=(points,color,id,r=.035,dots=6)=>{const curve=tube(points,color,id,r);stream(curve,color,id,dots,.11+(variant%5)*.008);return curve;};
 if(subject==='biology'){
   const body=ball(1.05,0xa76570,'system',[0,0,0],[1,.88,.72],physical(0xa76570));
   const core=ball(.38,0xd18b85,'structure',[0,.02,.56],[1,1,.45],physical(0xd18b85,{emissive:0x551922,emissiveIntensity:.08}));
   // Branching arteries, veins and nerves provide a layered teaching view rather than a flat icon.
   const arterial=[[-1.7,.8,.1],[-.8,.45,.35],[0,.15,.58],[.7,.55,.4],[1.65,.85,.15]],venous=[[-1.65,-.8,.05],[-.7,-.4,.35],[0,-.05,.6],[.75,-.5,.35],[1.7,-.75,.05]],nerve=[[0,1.55,.1],[0,.75,.5],[0,.1,.72],[-.55,-.4,.52],[-1.3,-1,.15]];
   path(arterial,0xc24759,'pathway',.045,9);path(venous,0x337ca5,'pathway',.042,8);path(nerve,0xd5ad3d,'response',.027,7);
   for(const side of [-1,1])for(let n=0;n<4;n++){const y=.48-n*.31;path([[side*.15,y,.65],[side*(.55+n*.08),y-.1,.55],[side*(1.05+n*.1),y-.25,.25]],n%2?0x337ca5:0xc24759,n<2?'pathway':'response',.018,3);}
   label('LIVING SYSTEM · FLOW + SIGNALS',[0,1.95,0],4.3);animations.push(t=>{const beat=1+.025*Math.sin(t*2.4+phase);body.scale.set(beat,.88*beat,.72*beat);core.material.emissiveIntensity=.08+.12*(.5+.5*Math.sin(t*2.4+phase));});
 }else if(subject==='physics'){
   box([4.2,.12,2.2],0x526b7a,'source',[0,-1,0],physical(0x526b7a,{metalness:.35}));
   const source=ball(.42,accent,'source',[-1.55,.25,0],undefined,physical(accent,{emissive:accent,emissiveIntensity:.12}));
   const target=box([.75,1.15,.75],0x8698a4,'result',[1.45,-.35,0],physical(0x8698a4,{metalness:.3}));
   const curve=path([[-1.4,.25,0],[-.65,.7,.05],[.1,.15,.1],[.8,.5,.05],[1.3,.15,0]],0x2d8ba4,'interaction',.035,9);
   arrow([-.2,-.65,.5],[1.15,-.65,.5],0xd4a448,'measurement',.035);ring(.58,0x7ca9b8,'measurement',[0,.2,-.2],.018).rotation.x=Math.PI/2;
   label('INPUT → INTERACTION → RESULT',[0,1.75,0],4.2);animations.push(t=>{source.position.y=.25+.12*Math.sin(t*1.6+phase);target.rotation.y=Math.sin(t*.5+phase)*.22;});
 }else if(subject==='chemistry'){
   const vessel=mesh(new T.CylinderGeometry(1.45,1.1,2.1,64,1,true),0x65a8ba,'interaction',[0,-.15,0],[1,1,1],{...glass,opacity:.2,roughness:.16,clearcoat:.55});
   const atoms=[];for(let i=0;i<22;i++){const id=i<8?'reactants':i<17?'particles':'products',c=id==='reactants'?0xd08a51:id==='products'?0x5b9b78:accent,m=ball(.11+(i%3)*.018,c,id,[0,0,0],undefined,physical(c,{metalness:.18}));atoms.push({m,i,id});}
   rod([-1.8,1.25,0],[1.8,1.25,0],.045,0x607987,'interaction');label('PARTICLE REACTION CHAMBER',[0,1.85,0],3.8);
   animations.push(t=>atoms.forEach(({m,i,id})=>{const a=t*(id==='products'?.28:.45)+i*2.399+phase,r=.35+(i%5)*.16;m.position.set(Math.cos(a)*r,-.55+(i%6)*.21+.08*Math.sin(t*1.5+i),Math.sin(a)*r*.55);m.material.emissive?.setHex(id==='particles'&&Math.sin(t*2+i)>.7?accent:0);}));
 }else if(subject==='geography'){
   const positions=[],colors=[];for(let z=0;z<28;z++)for(let x=0;x<38;x++){const px=(x-18.5)*.11,pz=(z-13.5)*.11,h=.1+.42*Math.sin(x*.19+phase)*Math.cos(z*.23+phase)+.8*Math.exp(-((x-22)**2+(z-11)**2)/95);positions.push(px,h,pz);const c=new T.Color(h>.65?0x8b8a71:h>.32?0x6e9d72:0x5d96aa);colors.push(c.r,c.g,c.b);}
   const geometry=new T.PlaneGeometry(4.1,3,37,27);geometry.rotateX(-Math.PI/2);geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();mesh(geometry,0xffffff,'region',[0,-.7,0],[1,1,1],{vertexColors:true,roughness:.68,clearcoat:.12});
   const flow=path([[-1.8,.7,-.6],[-1,.55,-.3],[-.3,.35,0],[.5,.15,.45],[1.8,-.2,.7]],0x318da8,'movement',.04,12);for(let i=0;i<7;i++){const cloud=ball(.22,0xdce8ed,'conditions',[-1.5+i*.5,1.15+.08*Math.sin(i),-.25],[1.5,.55,.7],{...glass,opacity:.72});}
   arrow([-.9,1.55,.4],[.8,1.55,.4],accent,'impact',.035);label('PLACE · PROCESS · IMPACT',[0,2.05,0],3.7);
 }else{
   // A transformable construction works for arithmetic, algebra, geometry, data and probability.
   for(let i=-5;i<=5;i++){rod([-2,i*.28,0],[2,i*.28,0],.008,0xb4c7d1,'given');rod([i*.36,-1.4,0],[i*.36,1.4,0],.008,0xb4c7d1,'given');}
   const points=[[-1.5,-.8,0],[-.75,.55,0],[.2,-.1,0],[.9,1,0],[1.55,.35,0]],nodes=[];for(const p of points)nodes.push(ball(.11,accent,'construction',p));for(let i=1;i<points.length;i++)rod(points[i-1],points[i],.035,0x287e94,'relationship');
   const resultShape=new T.Shape();resultShape.moveTo(-.25,-.18);resultShape.lineTo(.25,-.18);resultShape.lineTo(.38,.15);resultShape.lineTo(0,.38);resultShape.lineTo(-.38,.15);resultShape.lineTo(-.25,-.18);
   const result=mesh(new T.ShapeGeometry(resultShape),0xd2a344,'result',[1.35,-.8,.1],[1,1,1],physical(0xd2a344));
   label('GIVEN → RELATIONSHIP → RESULT',[0,1.85,0],4.2);animations.push(t=>{result.rotation.z=t*.35;nodes.forEach((m,i)=>m.scale.setScalar(1+.12*Math.sin(t*1.4+i+phase)));});
 }
 return {label:'Pause chapter animation',animate:t=>animations.forEach(f=>f(t))};
}
