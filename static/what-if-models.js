import {modelKit} from './course-model-kit.js';
import {calculateWhatIf} from './what-if-physics.js';
import {buildInvestigation} from './investigation-models.js';
export function buildWhatIfModel(T,root,kind,p){
 const investigation=buildInvestigation(T,root,()=>{},kind,()=>p);if(investigation){investigation(0);return{animate:investigation,result:calculateWhatIf(kind,p)};}
 const k=modelKit(T,root,()=>{}),{ball,box,rod,ring,tube,stream,label,mesh,glass,animations}=k;
 const result=calculateWhatIf(kind,p),blue=0x4d89a4,gold=0xc49b4b,red=0xb26373;
 if(kind==='lens'){
  const f=result.value*.025,extent=f+.8;
  ball(.95,blue,'lens',[0,0,0],[.12+(60-p.radius)/100,1,.48],{...glass,opacity:.55});
  rod([-2.7,0,-.08],[extent,0,-.08],.009,0xa7b6bf,'axis');
  for(const y of [-.65,0,.65]){const a=new T.Vector3(-2.5,y,.12),b=new T.Vector3(0,y,.12),c=new T.Vector3(extent,y*(1-extent/f),.12);rod(a.toArray(),b.toArray(),.018,gold,'ray');rod(b.toArray(),c.toArray(),.018,blue,'ray');const curve=new T.CurvePath();curve.add(new T.LineCurve3(a,b));curve.add(new T.LineCurve3(b,c));stream(curve,0xe1b449,'ray',3,.1);}
  ball(.07,red,'focus',[f,0,.15]);label('F = '+result.value.toFixed(1)+' cm',[f,-.65,0],1.9);label('PARALLEL LIGHT',[-1.7,1.2,0],2);label('THIN CONVEX LENS',[0,-1.55,0],2.7);
 }else if(kind==='circuit'){
  const branch=p.parallel;box([.28,.65,.4],0x5b7180,'battery',[-1.6,0,0]);label(p.voltage+' V',[-2.1,0,.1],.65);
  const wire=points=>{for(let i=1;i<points.length;i++)rod(points[i-1],points[i],.03,0x698697,'wire');};
  if(branch){wire([[-1.6,-1,0],[-1.6,1,0],[1.3,1,0]]);wire([[-1.6,-1,0],[1.3,-1,0]]);
   for(const [x,index] of [[-.1,0],[1.3,1]]){wire([[x,-1,0],[x,.25,0]]);wire([[x,.65,0],[x,1,0]]);const open=index===1&&p.open;rod([x,.25,0],[x+(open?.35:0),.65,0],.035,open?red:gold,'switch');box([.3,.5,.35],gold,'resistor',[x,-.3,0]);const lamp=ball(.1,result[index?'i2':'i1']>0?0xe5bd64:0x829099,'current',[x,-.3,.24]);if(result[index?'i2':'i1']>0){const path=new T.CurvePath(),pts=[[-1.6,-1,.12],[-1.6,1,.12],[x,1,.12],[x,-1,.12],[-1.6,-1,.12]];for(let j=1;j<pts.length;j++)path.add(new T.LineCurve3(new T.Vector3(...pts[j-1]),new T.Vector3(...pts[j])));stream(path,0xd4ae4e,'current',5,.08);}label('I'+(index+1)+' = '+result[index?'i2':'i1'].toFixed(2)+' A',[x,-1.45,0],1.5);}
  }else{wire([[-1.6,-1,0],[-1.6,1,0],[-.6,1,0]]);wire([[-.2,1,0],[1.4,1,0],[1.4,-1,0],[-1.6,-1,0]]);rod([-.6,1,0],[-.2,p.open?1.4:1,0],.035,p.open?red:gold,'switch');for(const x of [.2,.95])box([.4,.25,.35],gold,'resistor',[x,1,0]);if(!p.open){const path=new T.CurvePath(),pts=[[-1.6,-1,.14],[-1.6,1,.14],[1.4,1,.14],[1.4,-1,.14],[-1.6,-1,.14]];for(let i=1;i<pts.length;i++)path.add(new T.LineCurve3(new T.Vector3(...pts[i-1]),new T.Vector3(...pts[i])));stream(path,0xd4ae4e,'current',8,.09);}}
  label(branch?'PARALLEL':'SERIES',[0,1.85,0],2);label('EACH RESISTOR: '+p.resistance+' Ω',[0,-1.95,0],2.7);
 }else{
  const width=1.2+Math.sqrt(p.area/120)*1.2;box([width,1.3,1.2],0x9eafb9,'house',[-.8,-.4,0]);const roof=box([width+.25,.12,1.5],0x668f9a,'roof',[-.8,.35,0]);roof.rotation.z=-.12;
  tube([[-.8+width/2,.3,.55],[1.15,.25,.55],[1.25,-.3,.4],[1.9,-.3,.1]],0x718e9f,'pipe',.07);
  mesh(new T.CylinderGeometry(.55,.55,1.7,40,1,true),0x78a9b8,'tank',[1.9,-.4,0],undefined,{...glass,opacity:.25});
  const height=Math.max(.015,result.value/10000*1.6);mesh(new T.CylinderGeometry(.51,.51,height,40),blue,'water',[1.9,-1.2+height/2,0],undefined,{transparent:true,opacity:.72});
  if(p.rain>0)for(let i=0;i<Math.ceil(p.rain/3);i++){const drop=ball(.035,0x549bbd,'rain');animations.push(t=>drop.position.set(-.8+((i*.618)%1-.5)*width,2-((t*(.4+p.rain/100)+i*.13)%1)*1.6,(i*.37%1-.5)*1.2));}
  label(result.value.toFixed(0)+' L',[1.9,1,0],1.4);label('80% COLLECTED',[-.8,-1.6,0],2.1);
 }
 return{...k.done(),result};
}
