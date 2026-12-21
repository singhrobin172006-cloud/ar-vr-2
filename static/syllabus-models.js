// Purpose-built component models. Proportions, process speeds and particle sizes are illustrative.
export function buildSyllabusModel(T,type,root,register) {
  const supported=['flower','seed-germination','mitosis','root-hair','neutralization','periodic-trends','hydrogen-preparation','buoyancy','calorimetry','pulley-system','atmosphere','rainwater-harvesting','soil-profile','circle-tangent','trig-height','brain-components','lung-components','skeleton-components'];
  if(!supported.includes(type)) return null;
  const animations=[];
  function mesh(g,c,id,p=[0,0,0],s=[1,1,1],surface={}) {
    const m=new T.Mesh(g,new T.MeshPhysicalMaterial({color:c,roughness:.4,metalness:.03,clearcoat:.18,...surface}));
    m.position.set(...p);m.scale.set(...s);m.castShadow=true;m.receiveShadow=true;root.add(register(m,id,c));return m;
  }
  const ball=(r,c,id,p,s,surface)=>mesh(new T.SphereGeometry(r,40,28),c,id,p,s,surface);
  const box=(s,c,id,p)=>mesh(new T.BoxGeometry(...s),c,id,p);
  function tube(points,c,id,r=.04){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));mesh(new T.TubeGeometry(curve,72,r,12,false),c,id);return curve;}
  function rod(a,b,r,c,id){const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start);const m=mesh(new T.CylinderGeometry(r,r,v.length(),24),c,id);m.position.copy(start).add(end).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;}
  function stream(curve,c,id,n=6,speed=.13){const dots=Array.from({length:n},()=>ball(.055,c,id));animations.push(t=>dots.forEach((d,i)=>d.position.copy(curve.getPointAt((t*speed+i/n)%1))));}
  const glass={transparent:true,opacity:.22,depthWrite:false,roughness:.12,side:T.DoubleSide};
  if(type==='flower') {
    rod([0,-1.4,0],[0,-.3,0],.11,0x648f4b,'sepals');
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const petal=ball(.55,0xd68ba2,'petals',[Math.sin(a)*.65,.1,Math.cos(a)*.65],[.62,.22,1.35]);petal.rotation.y=a;const sepal=ball(.36,0x689d59,'sepals',[Math.sin(a)*.45,-.25,Math.cos(a)*.45],[.3,.16,1.5]);sepal.rotation.y=a;}
    ball(.3,0x81ac64,'pistil',[0,-.15,0]);rod([0,0,0],[0,1.1,0],.065,0x9ab277,'pistil');ball(.15,0xb7cb8c,'pistil',[0,1.1,0],[1.3,.55,1]);
    for(let i=0;i<6;i++){const a=i*Math.PI/3,x=Math.cos(a)*.45,z=Math.sin(a)*.45;rod([x,0,z],[x,.75,z],.028,0xe4c088,'stamens');ball(.13,0xd0a250,'stamens',[x,.8,z],[1,.55,1]);}
    const pollen=tube([[.45,.8,0],[.3,1.3,.1],[0,1.1,0]],0xe4c088,'stamens',.008);stream(pollen,0xe3aa3a,'stamens',3,.09);
    root.rotation.x=.35;
  } else if(type==='seed-germination') {
    mesh(new T.SphereGeometry(.9,48,32,0,Math.PI),0x91654e,'coat',[0,0,-.1],[.85,1.05,.7]);
    for(const x of [-.3,.3])ball(.6,0xe3c68e,'cotyledons',[x,0,0],[.6,1.2,.8]);
    const rootCurve=tube([[0,-.35,.35],[-.1,-.85,.35],[-.3,-1.35,.4]],0xd7bb8d,'radicle',.065);
    for(let i=0;i<5;i++)tube([[-.1,-.7-i*.1,.35],[.12,-.8-i*.1,.4]],0xd7bb8d,'radicle',.018);
    tube([[0,.2,.35],[.05,.8,.35],[.2,1.2,.3]],0x689f5b,'plumule',.055);
    const leaf=ball(.28,0x7db266,'plumule',[.25,1.18,.3],[1.3,.4,.6]);animations.push(t=>leaf.scale.set(1.1+.2*Math.sin(t*.7),.4,.6));
    stream(rootCurve,0x8ec9e1,'radicle',4,.12);
  } else if(type==='mitosis') {
    ball(1.35,0xa4ced3,'membrane',[0,0,0],[1.2,.86,.6],glass);
    for(const x of [-1.25,1.25])ball(.14,0xcfad68,'poles',[x,0,0]);
    for(let i=0;i<4;i++){
      const y=(i-1.5)*.38;
      for(const side of [-1,1]){
        const chromatid=rod([side*.08,y-.14,.3],[side*.08,y+.14,.3],.06,i%2?0x9270bf:0xcf8295,'chromatids');
        const pole=new T.Vector3(side*1.25,0,0),end=new T.Vector3(side*.08,y,.3);
        const fibre=rod(pole.toArray(),end.toArray(),.012,0xb7b08e,'spindle'),originalLength=pole.distanceTo(end);
        animations.push(t=>{
          chromatid.position.x=side*(.08+.72*(.5-.5*Math.cos(t*.65)));
          end.set(chromatid.position.x,y,.3);const direction=end.clone().sub(pole);
          fibre.position.copy(pole).add(end).multiplyScalar(.5);fibre.scale.y=direction.length()/originalLength;
          fibre.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());
        });
      }
    }
  } else if(type==='root-hair') {
    box([1.5,1.4,.8],0xabc29a,'wall',[-.45,0,0]).material.wireframe=true;
    box([1.4,1.3,.72],0xa3c6a0,'membrane',[-.45,0,0]).material.transparent=true;
    const membrane=root.children.at(-1);membrane.material.opacity=.22;membrane.material.depthWrite=false;
    tube([[.2,0,.1],[.7,.1,.1],[1.4,.2,.1]],0x85aa73,'wall',.16);
    ball(.48,0x9ac9de,'vacuole',[-.5,0,.1],[1.1,1,.5],{transparent:true,opacity:.55});
    for(let i=0;i<6;i++)ball(.11,0x9c866e,'soil',[.75+(i%3)*.35,-.65+Math.floor(i/3)*1.3,.1]);
    stream(tube([[1.6,.2,.2],[.7,.1,.2],[-.5,0,.3]],0x85c9e2,'water',.012),0x52aacb,'water',6,.13);
  } else if(type==='neutralization') {
    mesh(new T.CylinderGeometry(.08,.08,1.8,32,1,true),0xa3c9d4,'burette',[0,.85,0],[1,1,1],glass);
    rod([0,-.05,0],[0,-.3,0],.025,0x7894a7,'burette');
    mesh(new T.CylinderGeometry(.13,.5,.9,48,1,true),0xb1d1d7,'flask',[0,-.85,0],[1,1,1],glass);
    const solution=mesh(new T.CylinderGeometry(.32,.42,.35,48),0xb98bc5,'indicator',[0,-1.06,0]);
    for(let i=0;i<3;i++){const drop=ball(.05,0x5faac3,'alkali',[0,-.3,0]);animations.push(t=>drop.position.y=-.3-((t*.5+i/3)%.5));}
    animations.push(t=>solution.material.color.setHSL(.8,.15+.25*(.5+.5*Math.sin(t*.6)),.7));
  } else if(type==='periodic-trends') {
    const ids=['lithium','sodium','potassium'];
    ids.forEach((id,i)=>{
      const x=(i-1)*1.25;ball(.13,0xcb787b,id,[x,0,0]);
      for(let j=0;j<i+2;j++){const r=.22+j*.14;const ring=mesh(new T.TorusGeometry(r,.012,8,80),0x6aa8bc,id,[x,0,0]);const electron=ball(.045,0x497fb5,id,[x+r,0,0]);animations.push(t=>electron.position.set(x+Math.cos(t*.6+j)*r,Math.sin(t*.6+j)*r,0));}
    });
    rod([-1.7,-.9,0],[1.7,-.9,0],.025,0x9d895d,'trend');
    mesh(new T.ConeGeometry(.1,.25,24),0x9d895d,'trend',[1.7,-.9,0]).rotation.z=-Math.PI/2;
  } else if(type==='hydrogen-preparation') {
    ball(.6,0xa8c8d1,'flask',[-1,-.2,0],[1,1,1],glass);
    for(let i=0;i<6;i++)ball(.09,0x79868c,'zinc',[-1+Math.sin(i)*.28,-.62,Math.cos(i)*.2]);
    tube([[-1,.3,0],[-1,1,0],[.6,1,0],[.8,-.25,0]],0x779aa6,'delivery',.045);
    mesh(new T.CylinderGeometry(.42,.42,1.2,48,1,true),0xabcbd3,'jar',[.8,.25,0],[1,1,1],glass);
    const route=tube([[-1,-.4,.1],[-1,.7,.1],[.6,1,.1],[.8,-.25,.1],[.8,.75,.1]],0xb4cad2,'hydrogen',.01);stream(route,0x7ebed5,'hydrogen',8,.12);
    box([1.5,.12,1.1],0x739eb0,'water',[.8,-.5,0]);
  } else if(type==='buoyancy') {
    mesh(new T.CylinderGeometry(1,1,1.7,64,1,true),0x8fc1d6,'water',[0,0,0],[1,1,1],glass);
    const block=box([.7,.6,.7],0xc29b6d,'block',[0,.55,0]);
    const arrow=mesh(new T.ConeGeometry(.12,.35,24),0x599bb6,'upthrust',[0,-.1,.65]);
    const down=mesh(new T.ConeGeometry(.12,.35,24),0xc47e7b,'weight',[0,1.15,.65]);down.rotation.z=Math.PI;
    animations.push(t=>{block.position.y=.55+Math.sin(t)*.07;arrow.position.y=-.1+Math.sin(t)*.03;});
  } else if(type==='calorimetry') {
    mesh(new T.CylinderGeometry(.8,.8,1.1,64,1,true),0xa8b9c0,'cup',[0,-.3,0],[1,1,1],{transparent:true,opacity:.32,side:T.DoubleSide});
    mesh(new T.CylinderGeometry(.71,.71,.65,48),0x7fb6cb,'water',[0,-.45,0],[1,1,1],{transparent:true,opacity:.4});
    const metal=ball(.25,0xbe805b,'metal',[-.25,-.3,.1]);
    rod([.4,-.65,.2],[.4,1.15,.2],.035,0xa9c1cb,'thermometer');
    const mercury=rod([.4,-.6,.24],[.4,.6,.24],.012,0xcb6264,'thermometer');
    animations.push(t=>{const a=.5+.5*Math.sin(t*.3);mercury.scale.y=.4+.5*a;metal.material.color.setHSL(.06,.35,.45+.13*a);});
  } else if(type==='pulley-system') {
    box([2.3,.15,.5],0x74899a,'support',[0,1.4,0]);
    for(const [y,id] of [[.95,'fixed'],[-.5,'movable']]){
      const wheel=mesh(new T.TorusGeometry(.3,.065,16,64),id==='fixed'?0x6a9ba8:0xc69869,id,[0,y,0]);
      rod([-.25,y,0],[.25,y,0],.022,0x617687,id);
      animations.push(t=>wheel.rotation.z=(id==='fixed'?1:-1)*t*.5);
    }
    tube([[-.32,1.35,.05],[-.32,-.5,.05],[0,-.82,.05],[.32,-.5,.05],[.32,.95,.05],[0,1.27,.05],[-.32,.95,.05],[-.9,-.2,.05]],0xb9a080,'rope',.027);
    box([.5,.45,.4],0x8b859f,'load',[0,-1.1,0]);rod([0,-.5,0],[0,-.9,0],.035,0x74899a,'load');
    stream(new T.CatmullRomCurve3([new T.Vector3(-.9,.4,.05),new T.Vector3(-.9,-.4,.05)]),0xd9a85f,'effort',3,.18);
  } else if(type==='atmosphere') {
    box([2.8,.16,1.1],0x7fa274,'surface',[0,-1.2,0]);
    [['troposphere',0x8bbfcf],['stratosphere',0x98a8cd],['ionosphere',0xb0a2c6],['exosphere',0xd0bdd4]].forEach(([id,c],i)=>box([2.8,.45,1.1],c,id,[0,-.85+i*.55,0]));
    for(let i=0;i<5;i++){const cloud=ball(.15,0xf3f6f7,'troposphere',[-1+i*.45,-.7,.65],[1.4,.5,.6]);animations.push(t=>cloud.position.x=-1+i*.45+Math.sin(t*.3)*.08);}
  } else if(type==='rainwater-harvesting') {
    const roof=box([1.6,.12,1.3],0x9b7e6c,'roof',[-.8,.85,0]);roof.rotation.z=-.18;
    tube([[-.05,.7,.4],[.35,.7,.4],[.35,-.1,.4],[.7,-.3,.4]],0x739da9,'pipe',.065);
    mesh(new T.CylinderGeometry(.45,.45,.95,48,1,true),0xa3c6d3,'tank',[.9,-.45,0],[1,1,1],glass);
    box([.5,.18,.6],0xb0a17f,'filter',[.35,.05,.4]);
    box([3.2,.2,1.8],0xad9371,'recharge',[0,-1.15,0]);
    stream(new T.CatmullRomCurve3([new T.Vector3(-1.3,1.5,.2),new T.Vector3(-.6,.9,.2),new T.Vector3(.35,.7,.4),new T.Vector3(.35,-.1,.4),new T.Vector3(.9,-.5,.4)]),0x64aac8,'water',8,.13);
  } else if(type==='soil-profile') {
    [['alluvial',0xb7a375],['black',0x655b53],['red',0xb97558],['laterite',0x9b6651]].forEach(([id,c],i)=>{
      box([.65,1.4,1],c,id,[(i-1.5)*.85,0,0]);
      for(let j=0;j<4;j++)ball(.07,0x7c704f,id,[(i-1.5)*.85-.2+j*.13,.72,.15]);
    });
    const rain=Array.from({length:8},(_,i)=>ball(.035,0x5b9bb8,'erosion',[(i/7-.5)*3,1.1,.7]));
    animations.push(t=>rain.forEach((d,i)=>d.position.y=1.1-((t*.45+i*.17)%2)));
  } else if(type==='circle-tangent') {
    mesh(new T.TorusGeometry(1,.025,12,120),0x5b99ad,'circle');
    rod([1,-1.4,0],[1,1.4,0],.03,0xc49766,'tangent');
    const radius=rod([0,0,0],[1,0,0],.025,0x927ab0,'radius');
    ball(.075,0xc06f82,'contact',[1,0,0]);
    tube([[.8,0,.02],[.8,.2,.02],[1,.2,.02]],0x778595,'right-angle',.015);
    animations.push(t=>radius.material.emissive.setRGB(.05*(1+Math.sin(t)),.02,.04));
  } else if(type==='trig-height') {
    box([.45,2,.45],0x99a9b7,'tower',[1,0,0]);
    rod([-1.3,-1,0],[1,-1,0],.035,0x809a73,'distance');
    const ray=tube([[-1.3,-1,.05],[1,1,.05]],0xcb9b55,'sightline',.018);
    ball(.12,0x7995b1,'observer',[-1.3,-1,0]);
    const points=Array.from({length:35},(_,i)=>{const a=i/34*Math.atan2(2,2.3);return[-1.3+.5*Math.cos(a),-1+.5*Math.sin(a),.08];});tube(points,0x9a7cae,'angle',.022);
    stream(ray,0xe0af56,'sightline',3,.15);
  } else if(type==='brain-components') {
    for(const side of [-1,1]){
      const geometry=new T.SphereGeometry(1,100,72),p=geometry.attributes.position;
      for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1+.035*Math.sin(x*30+y*12)*Math.cos(z*25-y*15);p.setXYZ(i,x*r,y*r,z*r);}
      geometry.computeVertexNormals();mesh(geometry,0xc996a0,'cerebrum',[side*.42,.35,0],[.58,.8,.9]);
    }
    for(const x of [-.28,.28])ball(.42,0xc2a1ab,'cerebellum',[x,-.55,-.25],[1,.8,.8]);
    tube([[0,-.25,0],[0,-.8,.1],[0,-1.3,.1]],0xd6b5ac,'brainstem',.15);
  } else if(type==='lung-components') {
    tube([[0,1.4,0],[0,.65,0]],0xc9a799,'trachea',.12);
    for(let i=0;i<7;i++)mesh(new T.TorusGeometry(.12,.022,8,32),0xe0c6b7,'trachea',[0,.75+i*.085,0]).rotation.x=Math.PI/2;
    for(const sign of [-1,1]){
      tube([[0,.65,0],[sign*.4,.3,0],[sign*.7,-.2,0]],0xc8a393,'bronchi',.075);
      for(let i=0;i<7;i++)tube([[sign*.4,.3,0],[sign*(.5+i*.055),-.1-i*.1,.1],[sign*(.8+i*.05),-.1-i*.1,.1]],0xd3ad9c,'bronchi',.025);
      for(let i=0;i<24;i++){const a=i*2.4;ball(.17,0xd19ba3,'alveoli',[sign*(.55+.4*Math.abs(Math.sin(a))),-.2-i/32,Math.cos(a)*.35]);}
    }
    mesh(new T.SphereGeometry(1.3,48,24,0,Math.PI*2,0,Math.PI/2),0xae828b,'diaphragm',[0,-1.45,0],[1,.25,.65]);
  } else if(type==='skeleton-components') {
    ball(.35,0xd8cead,'skull',[0,1.5,0],[.85,1, .8]);box([.36,.15,.32],0xd8cead,'skull',[0,1.2,.06]);
    for(let i=0;i<15;i++)ball(.12,0xd5c9a6,'spine',[0,1.03-i*.13,-.12],[1,.65,1]);
    for(let i=0;i<8;i++){const points=Array.from({length:35},(_,j)=>{const a=j/34*Math.PI*1.8;return[Math.sin(a)*(.52-i*.02),.85-i*.12,Math.cos(a)*.28];});tube(points,0xe0d5b9,'ribs',.035);}
    for(const side of [-1,1]){
      rod([side*.6,.9,0],[side*.85,.05,0],.07,0xd8cead,'long-bones');ball(.11,0xd8cead,'long-bones',[side*.85,.05,0]);rod([side*.85,.05,0],[side*.75,-.65,0],.055,0xd8cead,'long-bones');
      rod([side*.22,-.8,0],[side*.3,-1.6,0],.085,0xd8cead,'long-bones');
    }
  }
  return {label:'Pause demonstration',animate:t=>animations.forEach(fn=>fn(t))};
}
