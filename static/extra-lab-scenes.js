import {refraction,neutralisation,breathing,rainwater,cylinder} from './lab-physics.js';
export function buildExtraLab(T,root,register,kind,getParams){
 if(!['refraction','neutralisation','breathing','rainwater','volume'].includes(kind))return null;
 function mesh(g,color,id,pos=[0,0,0],opts={}){const m=new T.Mesh(g,new T.MeshPhysicalMaterial({color,roughness:.35,metalness:.08,clearcoat:.25,...opts}));m.position.set(...pos);root.add(m);register(m,id);return m;}
 const box=(w,h,d,c,id,p)=>mesh(new T.BoxGeometry(w,h,d),c,id,p);
 const ball=(r,c,id,p)=>mesh(new T.SphereGeometry(r,32,24),c,id,p);
 function rod(a,b,r,c,id){const m=mesh(new T.CylinderGeometry(r,r,1,24),c,id);positionRod(m,a,b);return m;}
 function positionRod(m,a,b){const u=new T.Vector3(...a),v=new T.Vector3(...b);m.position.copy(u).add(v).multiplyScalar(.5);m.scale.y=u.distanceTo(v);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());}
 function tag(text,p,width=1.7){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=100;const c=canvas.getContext('2d');c.fillStyle='#f8fcff';c.fillRect(0,0,512,100);c.fillStyle='#264a60';c.font='600 44px sans-serif';c.textAlign='center';c.fillText(text,256,65,480);const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,toneMapped:false,depthTest:false}));sprite.position.set(...p);sprite.scale.set(width,width/5.12,1);root.add(sprite);return sprite;}
 if(kind==='refraction'){
  mesh(new T.BoxGeometry(3.8,1.8,.4),0x76b4c5,'material',[0,-.9,-.2],{transparent:true,opacity:.28,depthWrite:false});
  rod([-1.9,0,0],[1.9,0,0],.012,0x4a7583,'surface');
  for(let i=-8;i<9;i++)rod([0,i*.18,.06],[0,i*.18+.08,.06],.009,0x60788a,'normal');
  const incoming=rod([-1,1,.1],[0,0,.1],.024,0xb77c25,'incoming'),outgoing=rod([0,0,.1],[1,-1,.1],.025,0x267e9e,'refracted');
  const dots=Array.from({length:7},()=>ball(.045,0xd1a032,'light'));
  tag('AIR',[-1.4,1.5,0],.85);tag('MATERIAL',[-1.2,-1.5,.1],1.4);tag('NORMAL',[.65,1.6,0],1.25);
  return t=>{const p=getParams(),i=p.angle*Math.PI/180,r=refraction(p).angle*Math.PI/180,a=[-Math.sin(i)*1.6,Math.cos(i)*1.6,.1],b=[Math.sin(r)*1.6,-Math.cos(r)*1.6,.1];positionRod(incoming,a,[0,0,.1]);positionRod(outgoing,[0,0,.1],b);dots.forEach((dot,j)=>{const q=(t*.25+j/7)%1;dot.position.set(q<.5?a[0]*(1-q*2):b[0]*(q*2-1),q<.5?a[1]*(1-q*2):b[1]*(q*2-1),.15);});};
 }
 if(kind==='neutralisation'){
  box(3.5,.15,1.8,0x526775,'bench',[0,-1.25,0]);
  mesh(new T.CylinderGeometry(.8,.8,1.85,64,1,true),0xa2cfda,'beaker',[0,-.25,0],{transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});
  const rim=mesh(new T.TorusGeometry(.8,.025,12,80),0x76a3b5,'beaker',[0,.675,0]);rim.rotation.x=Math.PI/2;
  const liquid=mesh(new T.CylinderGeometry(.76,.76,1,64),0xb9634d,'mixture',[0,-.6,0],{transparent:true,opacity:.65,depthWrite:false});
  rod([1.1,-1.15,0],[1.1,1.8,0],.035,0x566d7e,'stand');rod([1.1,1.7,0],[0,1.7,0],.025,0x566d7e,'stand');
  mesh(new T.CylinderGeometry(.1,.1,1.2,32,1,true),0x9fbcc8,'alkali',[0,1.35,0],{transparent:true,opacity:.45});
  const stir=Array.from({length:12},()=>ball(.035,0xf4e6bb,'mixing'));
  tag('25 mL ACID',[-1.3,.4,0],1.25);tag('ALKALI',[.6,2.05,0],1.1);
  return t=>{const p=getParams(),r=neutralisation(p),h=.45+(25+p.added)/75*.9;liquid.scale.y=h;liquid.position.y=-1.12+h/2;liquid.material.color.setHSL(r.ph<7?.01+r.ph*.04:.3+(r.ph-7)*.055,.55,.42);stir.forEach((m,j)=>{const angle=t*1.3+j*2.399;m.position.set(Math.cos(angle)*.48,-1.05+((j+.5)/12)*(h-.12),Math.sin(angle)*.48);});};
 }
 if(kind==='breathing'){
  const lungs=[ball(1,0xa65063,'left-lung',[-.67,-.1,0]),ball(1,0xb05c6d,'right-lung',[.67,-.1,0])];
  rod([0,1.7,0],[0,.45,0],.12,0xbca28a,'trachea');rod([0,.5,0],[-.6,-.05,.1],.075,0xcdb49b,'bronchus');rod([0,.5,0],[.6,-.05,.1],.075,0xcdb49b,'bronchus');
  for(let side of [-1,1])for(let j=0;j<4;j++)rod([side*.5,.1-j*.2,.18],[side*(.8+(j%2)*.15),-.15-j*.2,.25],.024,0xd5ada0,'airway');
  const diaphragm=mesh(new T.SphereGeometry(1,40,24,0,Math.PI*2,0,Math.PI/2),0xb68a69,'diaphragm',[0,-1.25,0]);diaphragm.scale.set(1.35,.3,.7);
  const particles=Array.from({length:10},()=>ball(.04,0x42a3bf,'air'));
  tag('AIR IN / AIR OUT',[0,2.05,0],2);tag('DIAPHRAGM',[0,-1.8,0],1.7);
  return t=>{const p=getParams(),b=breathing(p,t);lungs.forEach(m=>m.scale.set(.5+b.filling*p.tidal*.12,.82+b.filling*p.tidal*.15,.4+b.filling*.06));diaphragm.position.y=-1.25-b.filling*.2;diaphragm.scale.y=.3-b.filling*.18;const phase=t*p.rate/60%1;particles.forEach((m,j)=>{let q=(phase*2+j/10)%1;if(phase>.5)q=1-q;const side=j%2?1:-1;m.position.set(q<.5?0:side*(q-.5)*1.4,1.6-q*2,.48);m.material.color.setHex(phase<.5?0x328ca8:0xbe7854);});};
 }
 if(kind==='rainwater'){
  box(4,.12,2.2,0x6d8876,'ground',[0,-1.1,0]);box(1.7,1.3,1.4,0xc6b28e,'house',[-.7,-.4,0]);
  const roof=mesh(new T.ConeGeometry(1.37,.65,4),0x6b7f90,'roof',[-.7,.6,0]);roof.rotation.y=Math.PI/4;roof.scale.z=.85;
  rod([.15,.35,.5],[.8,.35,.5],.055,0x51798c,'gutter');rod([.8,.35,.5],[.8,-.55,.5],.055,0x51798c,'pipe');rod([.8,-.55,.5],[1.25,-.55,0],.055,0x51798c,'pipe');
  mesh(new T.CylinderGeometry(.5,.5,1.15,48,1,true),0x8fbbc9,'tank',[1.3,-.5,0],{transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide});
  const water=mesh(new T.CylinderGeometry(.47,.47,1,48),0x2c8ba7,'water',[1.3,-1,0],{transparent:true,opacity:.8});
  const drops=Array.from({length:45},(_,j)=>rod([0,0,0],[0,.08,0],.008,0x4a9eb8,'rain'));
  tag('ROOF',[-.7,1.2,0],1);tag('COLLECTION TANK',[1.3,.4,0],1.7);
  return t=>{const p=getParams(),litres=rainwater(p).litres,h=Math.max(.02,litres/15000);water.scale.y=h;water.position.y=-1.05+h/2;drops.forEach((m,j)=>{m.visible=p.rain>0&&j<Math.ceil(p.rain*.45);m.position.set(-1.65+(j*0.618%1)*1.9,1.8-(t*.8+j*.137)%1.5,(j*.37%1)-.5);});};
 }
 const shell=mesh(new T.CylinderGeometry(1,1,1,64,1,true),0x6298ad,'surface',[0,0,0],{transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide});
 const fill=mesh(new T.CylinderGeometry(.98,.98,1,64),0x287d96,'volume',[0,0,0],{transparent:true,opacity:.65});
 const rims=[-1,1].map(()=>{const m=mesh(new T.TorusGeometry(1,.015,12,80),0x345d70,'edge');m.rotation.x=Math.PI/2;return m;});
 const radiusLine=rod([0,0,0],[1,0,0],.015,0xb57d3b,'radius'),heightLine=rod([0,0,0],[0,1,0],.012,0x7b65a9,'height');
 tag('RADIUS × RADIUS × π × HEIGHT',[0,2,0],3.4);
 return t=>{const p=getParams();cylinder(p);const r=p.radius*.32,h=p.height*.28;shell.scale.set(r,h,r);const fraction=.08+.92*(.5-.5*Math.cos(Math.min(t,4)/4*Math.PI));fill.scale.set(r,h*fraction,r);fill.position.y=-h/2+h*fraction/2;rims.forEach((m,i)=>{m.scale.set(r,r,1);m.position.y=(i?1:-1)*h/2;});positionRod(radiusLine,[0,h/2+.04,0],[r,h/2+.04,0]);positionRod(heightLine,[r+.2,-h/2,0],[r+.2,h/2,0]);};
}
