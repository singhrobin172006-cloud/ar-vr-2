import {modelKit} from './course-model-kit.js';
import {indiaGeometry} from './india-outline.js';
export function buildCourseMathsGeography(T,type,root,register){
 const supported=['quadrilaterals','pie-chart','prisms-pyramids','triangle-congruence','circle-angles','histogram-polygon','ogive','farming-types','india-physical','indian-monsoon','india-soils','india-crops','india-minerals','india-transport','mensuration-solids','soil-profile','trig-height'];
 if(!supported.includes(type))return null;
 const k=modelKit(T,root,register),{mesh,ball,box,rod,tube,stream,ring,label,arrow,glass,animations}=k;
 const palette=[0x5f92a7,0xb98667,0x8a7aaa,0x6f9a76,0xc1a65d,0xb4758d];
 function polygon(points,c,id,z=0,depth=.06){const shape=new T.Shape();points.forEach((p,i)=>i?shape.lineTo(p[0],p[1]):shape.moveTo(p[0],p[1]));shape.closePath();return mesh(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),c,id,[0,0,z]);}
 function line(points,c,id,r=.02){for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,c,id);}
 function axes(x,y,w,h,id){arrow([x,y,0],[x+w,y,0],0x587384,id,.012);arrow([x,y,0],[x,y+h,0],0x587384,id,.012);}
 function triangle(points,id,color){line([...points,points[0]],color,id);points.forEach(p=>ball(.035,color,id,p));}
 if(type==='soil-profile'){
  [['humus',.15,0x5b4b39],['topsoil',.5,0x897054],['subsoil',.6,0xa68764],['parent',.5,0xb8a185],['bedrock',.5,0x7e8284]].reduce((top,[id,h,c])=>{box([2.5,h,1],c,id,[0,top-h/2,0]);label(id.toUpperCase(),[1.8,top-h/2,.55],1.3);if(id==='parent')for(let i=0;i<9;i++)ball(.08,0x8b8275,id,[-1+i*.25,top-h/2,.51]);return top-h;},1.15);
  for(let i=0;i<5;i++)tube([[(i-2)*.35,1.3,.15],[(i-2)*.35+.1,.95,.18],[(i-2)*.35-.08,.6,.22]],0x6c8152,'topsoil',.016);
 }else if(type==='trig-height'){
  box([.18,2.1,.35],palette[0],'object',[1.3,0,0]);line([[-1.4,-1.05,0],[1.5,-1.05,0]],0x7f8f9b,'horizontal');
  for(const y of [-.65,1.05])for(let i=0;i<13;i++)rod([-1.3+i*.2,y,0],[-1.2+i*.2,y,0],.01,0x758898,'horizontal');
  arrow([-1.3,-.65,.05],[1.3,1.05,.05],palette[1],'elevation',.018);arrow([1.3,1.05,.1],[-1.3,-.65,.1],palette[2],'depression',.012);
  ball(.06,palette[1],'elevation',[-1.3,-.65,.08]);ball(.06,palette[2],'depression',[1.3,1.05,.15]);label('LOOK UP',[-1,-1.5,0],1.3);label('LOOK DOWN',[1.1,1.6,0],1.6);
 }else if(type==='quadrilaterals'){
  const shapes=[['square',[[-.4,-.4],[.4,-.4],[.4,.4],[-.4,.4]]],['rectangle',[[-.6,-.32],[.6,-.32],[.6,.32],[-.6,.32]]],['rhombus',[[0,-.5],[.6,0],[0,.5],[-.6,0]]],['parallelogram',[[-.6,-.35],[.3,-.35],[.6,.35],[-.3,.35]]],['trapezium',[[-.6,-.35],[.6,-.35],[.3,.35],[-.3,.35]]],['kite',[[0,.55],[.4,.05],[0,-.65],[-.4,.05]]]];
  shapes.forEach(([id,pts],i)=>{const x=(i%3-1)*1.7,y=i<3?.8:-.85;polygon(pts.map(p=>[p[0]+x,p[1]+y]),palette[i],id);label(id.toUpperCase(),[x,y-.85,.1],1.5);});
 }else if(type==='pie-chart'){
  let start=0;[.5,.25,.15,.1].forEach((f,i)=>{const id=['half','quarter','small','tiny'][i],shape=new T.Shape();shape.moveTo(0,0);shape.absarc(0,0,1.2,start,start+f*Math.PI*2,false);shape.closePath();mesh(new T.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2}),palette[i],id);const a=start+f*Math.PI;label(Math.round(f*100)+'%',[Math.cos(a)*.8,Math.sin(a)*.8,.2],.55);start+=f*Math.PI*2;});
 }else if(type==='prisms-pyramids'){
  const shape=new T.Shape();shape.moveTo(-.6,-.5);shape.lineTo(.6,-.5);shape.lineTo(0,.6);shape.closePath();mesh(new T.ExtrudeGeometry(shape,{depth:.9,bevelEnabled:false}),palette[0],'prism',[-1.1,0,-.45]);
  for(const z of [-.46,.46])polygon([[-1.7,-.5],[-.5,-.5],[-1.1,.6]],palette[1],'ends',z,.02);
  const pyramid=mesh(new T.ConeGeometry(.8,1.5,4),palette[2],'pyramid',[1.1,.1,0]);pyramid.rotation.y=Math.PI/4;ball(.07,palette[4],'apex',[1.1,.85,0]);label('PRISM',[-1.1,-1,0],1.2);label('PYRAMID',[1.1,-1,0],1.4);
 }else if(type==='triangle-congruence'){
  ['sss','sas','asa','rhs'].forEach((id,i)=>{const ox=i%2?1.6:-1.6,oy=i<2?1:-1;for(const offset of [-.55,.55]){const p=[[ox+offset-.42,oy-.35,0],[ox+offset+.42,oy-.35,0],[ox+offset-.42,oy+.35,0]];triangle(p,id,palette[i]);
    const ticks=id==='sss'?[0,1,2]:id==='sas'?[0,2]:id==='rhs'?[0,1]:[0];ticks.forEach(side=>{const a=new T.Vector3(...p[side]),b=new T.Vector3(...p[(side+1)%3]),d=b.clone().sub(a).normalize(),c=a.add(b).multiplyScalar(.5),normal=new T.Vector3(-d.y,d.x,0);for(let n=0;n<=side;n++){const centre=c.clone().addScaledVector(d,(n-side/2)*.055);const u=centre.clone().addScaledVector(normal,.045),v=centre.clone().addScaledVector(normal,-.045);u.z=v.z=.04;rod(u.toArray(),v.toArray(),.009,0x324f62,id);}});
    if(id==='asa'||id==='sas'||id==='rhs'){line([[p[0][0]+.13,p[0][1],.05],[p[0][0]+.13,p[0][1]+.13,.05],[p[0][0],p[0][1]+.13,.05]],0xd4bd72,id,.012);}
    if(id==='asa'){const points=[];for(let n=0;n<=12;n++){const a=Math.PI-n/12*.6947;points.push([p[1][0]+Math.cos(a)*.16,p[1][1]+Math.sin(a)*.16,.05]);}line(points,0xd4bd72,id,.012);}
   }label(id.toUpperCase(),[ox,oy+.65,0],1);});
 }else if(type==='circle-angles'){
  ring(1.2,palette[0],'circle');const a=[-.85,-.85,.05],b=[.85,-.85,.05],c=[0,1.2,.05],o=[0,0,.05];triangle([a,o,b],'central',palette[1]);line([a,c,b],palette[2],'circumference');rod(a,b,.025,palette[3],'chord');ball(.045,palette[1],'central',o);label('CENTRE ANGLE = 2 × EDGE ANGLE',[0,-1.6,0],3.5);
 }else if(type==='histogram-polygon'||type==='ogive'){
  const histogram=type==='histogram-polygon';axes(-1.7,-1.1,3.6,2.6,'axes');
  for(let i=0;i<=5;i++)label(String(i*10),[-1.7+i*.65,-1.35,0],.35);
  if(histogram){const freq=[2,5,8,4,1],points=[];freq.forEach((f,i)=>{const x=-1.375+i*.65,h=f*.24;box([.63,h,.13],palette[0],'bars',[x,-1.1+h/2,-.05]);points.push([x,-1.1+h,.15]);label(String(f),[x,-.9+h,.2],.3);});line([[-2.025,-1.1,.15],...points,[1.875,-1.1,.15]],palette[1],'polygon');}
  else{const less=[0,2,7,15,19,20],more=[20,18,13,5,1,0];line(less.map((f,i)=>[-1.7+i*.65,-1.1+f*.11,.1]),palette[0],'less');line(more.map((f,i)=>[-1.7+i*.65,-1.1+f*.11,.12]),palette[1],'more');const x=-1.7+23.75/10*.65;ball(.065,palette[2],'median',[x,0,.2]);for(let i=0;i<8;i++)rod([x,-1.1+i*.13,.12],[x,-1.04+i*.13,.12],.01,palette[2],'median');label('MEDIAN ≈ 23.75',[.7,1.5,0],2);}
  label('CLASS BOUNDARY',[-.1,-1.75,0],2.4);label(histogram?'FREQUENCY':'CUMULATIVE FREQUENCY',[-.2,1.8,0],2.6);
 }else if(type==='mensuration-solids'){
  mesh(new T.CylinderGeometry(.65,.65,1.2,48),palette[0],'cylinder',[0,0,0]);mesh(new T.ConeGeometry(.65,1,48),palette[1],'cone',[0,1.1,0]);
  mesh(new T.SphereGeometry(.65,48,32,0,Math.PI*2,Math.PI/2,Math.PI/2),palette[2],'hemisphere',[0,-.6,0]);
  for(const y of [-.6,.6]){const r=ring(.66,0xdfc274,'joins',[0,y,0],.018);r.rotation.x=Math.PI/2;}label('SHARED RADIUS',[1.25,0,0],1.5);
 }else if(type==='farming-types'){
  label('FARMING',[0,.05,.25],1.3);
  ['subsistence','commercial','intensive','plantation'].forEach((id,i)=>{const x=(i%2-.5)*2.5,y=i<2?.8:-1;arrow([Math.sign(x)*.45,.05,.15],[x,y+ (y>0?-.4:.4),.15],0x849a9c,id,.012);box([1.6,.8,.12],palette[i],id,[x,y,0]);for(let j=0;j<(id==='intensive'?18:8);j++){const xx=x-.65+(j%6)*.25,yy=y-.25+Math.floor(j/6)*.2;rod([xx,yy,.1],[xx,yy+.13,.1],.012,0x55794f,id);ball(.035,0x73975c,id,[xx,yy+.16,.1]);}label(id.toUpperCase(),[x,y+.6,0],2);});
 }else{
  const xy=(lon,lat,z=.12)=>[(lon-82)*.13,(lat-22)*.13,z];
  const rings=indiaGeometry.type==='Polygon'?[indiaGeometry.coordinates]:indiaGeometry.coordinates;
  for(const poly of rings){const shape=new T.Shape();poly[0].forEach(([lon,lat],i)=>{const p=xy(lon,lat);i?shape.lineTo(p[0],p[1]):shape.moveTo(p[0],p[1]);});for(const hole of poly.slice(1)){const path=new T.Path();hole.forEach(([lon,lat],i)=>{const p=xy(lon,lat);i?path.lineTo(p[0],p[1]):path.moveTo(p[0],p[1]);});shape.holes.push(path);}const base=mesh(new T.ExtrudeGeometry(shape,{depth:.06,bevelEnabled:false}),0xc3cfbc,'overview',[0,0,-.08]);base.userData.classroomAssemblyOnly=true;}
  label('INDIA · TEACHING MAP',[0,-2.25,0],2.5);
  const mapPins=[];
  function patch(id,lon,lat,rx,ry,c){return ball(1,c,id,xy(lon,lat),[rx,ry,.035],{transparent:true,opacity:.75});}
  function pin(id,name,lon,lat,c){const p=xy(lon,lat);ball(.05,c,id,[p[0],p[1],.25]);mapPins.push({id,name,p,c,side:id.includes('airport')||id.startsWith('coal')?1:-1});}
  if(type==='india-physical'){
   for(let i=0;i<10;i++){const p=xy(74+i*1.8,33-i*.5);mesh(new T.ConeGeometry(.16,.25+(i%3)*.05,5),0x927f78,'himalayas',p).rotation.x=Math.PI/2;}
   patch('plains',80.5,27.2,.95,.19,0x9db775);patch('plateau',78.5,19,.55,.8,0xb79970);
   tube([[69,22],[72,19],[75,13],[77.5,8.5],[80.5,13],[84,18],[88,21]].map(([lo,la])=>xy(lo,la)),0x5d9caf,'coast',.02);label('HIMALAYAS',xy(84,32,.4),1.6);label('NORTHERN PLAINS',xy(81,25,.4),2);label('PLATEAU',xy(79,17,.4),1.3);
  }else if(type==='indian-monsoon'){
   patch('ocean',69,13,.5,.8,0x7db8cc);patch('ocean',88,14,.5,.8,0x7db8cc);
   for(const coords of [[[66,10],[72,16],[75,22],[78,27]],[[89,12],[90,19],[88,25],[81,28]]]){const path=tube(coords.map(p=>xy(...p,.22)),0x4a93a8,'summer',.035);stream(path,0x86ced5,'summer',5,.1);}
   for(let i=0;i<7;i++)mesh(new T.ConeGeometry(.1,.2,5),0x7b906d,'mountains',xy(74+i*.3,13+i*1.4)).rotation.x=Math.PI/2;
   const path=tube([[83,26],[85,20],[82,14],[80,11]].map(p=>xy(...p,.3)),0xc19b69,'winter',.025);stream(path,0xddb571,'winter',4,.08);label('SW SUMMER / NE SEASONAL FLOW',[0,2.1,0],4);
  }else if(type==='india-soils'){
   [['alluvial',81,27,1,.22,0xb8ad75],['black',76.7,21,.38,.48,0x625c59],['red',81,18,.37,.55,0xb77660],['laterite',74.5,14,.12,.4,0xb38c6e],['arid',72,27,.34,.32,0xd3bd83]].forEach(a=>patch(...a));
  }else if(type==='india-crops'){
   [['rice-east',87,24,.35,.4,0x78a575],['rice-south',80,15,.2,.45,0x70a28f],['wheat-northwest',76,29.5,.4,.37,0xc2ab63],['wheat-central',78,23.5,.4,.3,0xc09b60]].forEach(a=>patch(...a));label('GREEN: RICE · GOLD: WHEAT',[0,2.1,0],3.7);
  }else if(type==='india-minerals'){
   pin('iron-odisha','ODISHA',85.6,21.6,0xa46954);pin('iron-bailadila','BAILADILA',81.25,18.7,0xa46954);pin('coal-jharia','JHARIA',86.4,23.75,0x545d69,-.2);pin('coal-raniganj','RANIGANJ',87.1,23.6,0x545d69,.25);label('RUST: IRON ORE · GREY: COAL',[0,2.1,0],3.7);
  }else if(type==='india-transport'){
   [['mumbai-port','MUMBAI PORT',72.85,18.95,blueHex(),-.12],['chennai-port','CHENNAI PORT',80.3,13.1,blueHex(),.13],['visakhapatnam','VISAKHAPATNAM',83.3,17.7,blueHex(),.05],['kochi','COCHIN',76.25,9.96,blueHex(),-.05],['delhi-airport','DELHI AIR',77.1,28.6,0xb68963,0],['mumbai-airport','MUMBAI AIR',72.87,19.1,0xb68963,.22],['chennai-airport','CHENNAI AIR',80.17,12.99,0xb68963,-.22],['kolkata-airport','KOLKATA AIR',88.45,22.65,0xb68963,.12]].forEach(a=>pin(...a));
  }
  for(const side of [-1,1]){const pins=mapPins.filter(p=>p.side===side).sort((a,b)=>b.p[1]-a.p[1]);pins.forEach(({id,name,p,c},i)=>{const y=(pins.length-1)/2*.65-i*.65,x=side*2.5;line([[p[0],p[1],.25],[side*1.65,y,.28],[x-side*.85,y,.3]],c,id,.009);label(name,[x,y,.32],1.7);});}
 }
 return k.done();
}
function blueHex(){return 0x4d8ca6;}
