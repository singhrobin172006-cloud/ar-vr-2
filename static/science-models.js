// Detailed, selectable classroom visualizations; dimensions and motion are illustrative.
export function buildScienceModel(T, type, root, register) {
  const supported=['neuron','nephron','leaf-section','ionic-lattice','organic-molecule','electrolysis','electric-motor','wave-lab','transformer','volcano','plate-boundary','river-basin'];
  if(!supported.includes(type)) return null;
  const animations=[];
  function mesh(g,c,id,p=[0,0,0],scale=[1,1,1]) {
    const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.43,metalness:.12}));
    m.position.set(...p);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;
    root.add(register(m,id,c));return m;
  }
  const sphere=(r,c,id,p,scale)=>mesh(new T.SphereGeometry(r,36,24),c,id,p,scale);
  const box=(size,c,id,p)=>mesh(new T.BoxGeometry(...size),c,id,p);
  function path(points,c,id,r=.045) {
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    mesh(new T.TubeGeometry(curve,100,r,12,false),c,id);
    return curve;
  }
  function flow(curve,c,id,count=8) {
    const dots=Array.from({length:count},()=>sphere(.055,c,id,[0,0,0]));
    animations.push(t=>dots.forEach((d,i)=>d.position.copy(curve.getPointAt((t*.15+i/count)%1))));
  }
  if(type==='neuron') {
    sphere(.36,0xb28cd1,'soma',[-.9,0,0],[1.2,1,1]);sphere(.14,0xe8b5eb,'nucleus',[-.9,0,.3]);
    for(let i=0;i<9;i++) {const a=i/9*Math.PI*2; const end=[-.9+Math.cos(a)*.95,Math.sin(a)*.95,-.15];
      path([[-.9,0,0],[-.9+Math.cos(a)*.55,Math.sin(a)*.55,0],end],0xbca1d6,'dendrites',.025);
      for(const sign of [-1,1])path([end,[end[0]-.18,end[1]+sign*.18,.08]],0xbca1d6,'dendrites',.012);
    }
    const axon=path([[-.6,0,0],[0,-.15,0],[.7,-.05,0],[1.5,.2,0]],0xf5c079,'axon',.055);flow(axon,0xffef9c,'axon');
    for(let i=0;i<6;i++)sphere(.13,0xe9dbb2,'myelin',[-.3+i*.26,-.1,0],[1.1,.8,.8]);
    for(let i=0;i<4;i++)path([[1.5,.2,0],[1.8,(i-1)*.25,.15]],0xf5c079,'terminals',.025);
  } else if(type==='nephron') {
    const cup=sphere(.48,0xe9ac99,'capsule',[-.95,.8,0]);cup.material.transparent=true;cup.material.opacity=.25;cup.material.depthWrite=false;
    const coil=Array.from({length:100},(_,i)=>{const a=i*.35;return[-.95+.3*Math.cos(a),.8+.22*Math.sin(a),.2*Math.sin(a*.4)];});
    flow(path(coil,0xda596a,'glomerulus',.035),0xffb8a0,'glomerulus',5);
    const tubule=path([[-.6,.8,0],[0,1,.1],[.5,.7,0],[0,.45,.1],[.2,-1.2,0],[.7,-1.35,0],[.85,.25,0],[1.4,.6,0]],0xdac075,'tubule',.09);flow(tubule,0xffffb1,'tubule');
    path([[1.4,1,0],[1.4,-1.5,0]],0xd8a58a,'collecting-duct',.12);
  } else if(type==='leaf-section') {
    box([3,.13,1.6],0x9cb76c,'cuticle',[0,.9,0]);
    for(let x=-1.3;x<1.4;x+=.3)for(let z=-.6;z<.7;z+=.4){
      sphere(.18,0x568a43,'palisade',[x,.45,z],[.75,2,.9]);
      sphere(.06,0xa7d35d,'chloroplast',[x,.52,z+.16]);
    }
    for(let i=0;i<20;i++)sphere(.19,0x8ba66c,'spongy',[(i%5)*.55-1.1,-.25+Math.sin(i)*.12,Math.floor(i/5)*.4-.6]);
    box([3,.12,1.6],0x668755,'epidermis',[0,-.75,0]);
    sphere(.18,0x4b994d,'stoma',[-.18,-.85,.75],[.7,.4,1.5]);sphere(.18,0x4b994d,'stoma',[.18,-.85,.75],[.7,.4,1.5]);
    flow(path([[0,-1.4,.75],[0,-.8,.75],[0,-.25,.75]],0x88d8e9,'stoma',.012),0xd2ffff,'stoma',4);
  } else if(type==='ionic-lattice') {
    for(let x=0;x<4;x++)for(let y=0;y<4;y++)for(let z=0;z<4;z++){
      const sodium=(x+y+z)%2===0; sphere(sodium?.13:.22,sodium?0x9b94eb:0x78cfaa,sodium?'sodium':'chloride',[(x-1.5)*.65,(y-1.5)*.65,(z-1.5)*.65]);
      if(x<3)path([[(x-1.5)*.65,(y-1.5)*.65,(z-1.5)*.65],[(x-.5)*.65,(y-1.5)*.65,(z-1.5)*.65]],0x688594,'attraction',.014);
    }
  } else if(type==='organic-molecule') {
    const atoms=[[-.7,0,0],[.65,0,0]];
    atoms.forEach(p=>sphere(.28,0x747e94,'carbon',p));path(atoms,0xb1c2d6,'bond',.08);
    atoms.forEach((p,i)=>{for(let k=0;k<3;k++){const a=k*Math.PI*2/3;const h=[p[0]+(i? .5:-.5),Math.cos(a)*.78,Math.sin(a)*.78];sphere(.14,0xe1edf3,'hydrogen',h);path([p,h],0xb1c2d6,'bond',.045);}});
  } else if(type==='electrolysis') {
    const vessel=mesh(new T.CylinderGeometry(1.25,1.25,1.6,64,1,true),0x94c6dc,'electrolyte',[0,0,0]);vessel.material.transparent=true;vessel.material.opacity=.16;vessel.material.depthWrite=false;vessel.material.side=T.DoubleSide;
    box([.16,1.65,.35],0x627787,'cathode',[-.6,.15,0]);box([.16,1.65,.35],0x92756b,'anode',[.6,.15,0]);
    for(let i=0;i<18;i++){const side=i<12?-1:1;const b=sphere(.045,side<0?0x80d9ff:0xffa0a0,side<0?'hydrogen':'oxygen',[side*.6,-.6,0]);animations.push(t=>b.position.set(side*.6+Math.sin(i*2)*.15,-.65+((t*.35+i*.14)%1.4),Math.cos(i)*.15));}
  } else if(type==='electric-motor') {
    box([.55,1.5,1.3],0xdc6676,'north',[-1.25,0,0]);box([.55,1.5,1.3],0x5b8fce,'south',[1.25,0,0]);
    const rotor=new T.Group();root.add(rotor);
    for(let i=0;i<7;i++){const winding=mesh(new T.TorusGeometry(.65+i*.012,.018,8,64),0xd99a55,'coil');root.remove(winding);rotor.add(winding);}
    const shaft=mesh(new T.CylinderGeometry(.065,.065,2.5,24),0xb3c3ce,'shaft');shaft.rotation.x=0;
    animations.push(t=>rotor.rotation.y=t*.8);
  } else if(type==='wave-lab') {
    const beads=[];
    for(let i=0;i<30;i++)for(let j=0;j<5;j++){const x=(i/29-.5)*3.4;const b=sphere(.026,0x69cfe0,'medium',[x,(j-2)*.18,0]);beads.push({b,x});}
    for(let i=0;i<15;i++)sphere(.025,0x526d91,'equilibrium',[(i/14-.5)*3.4,-.65,0]);
    const tracked=sphere(.075,0xe6b95d,'crest',[0,0,.1]);
    animations.push(t=>{beads.forEach(({b,x})=>b.position.x=x+.15*Math.sin(x*4-t*2));tracked.position.x=.15*Math.sin(-t*2);});
  } else if(type==='transformer') {
    box([2.5,.35,.5],0x6c7b8a,'core',[0,1,0]);box([2.5,.35,.5],0x6c7b8a,'core',[0,-1,0]);
    for(const x of [-.95,.95])box([.35,2,.5],0x6c7b8a,'core',[x,0,0]);
    for(const [x,n,id] of [[-.95,8,'primary'],[.95,16,'secondary']])for(let i=0;i<n;i++){const coil=mesh(new T.TorusGeometry(.35,.035,10,32),id==='primary'?0xdd9b62:0x73c7ca,id,[x,-.7+i*1.4/n,0]);coil.rotation.x=Math.PI/2;}
    const field=path([[-.95,-1,.4],[-.95,1,.4],[.95,1,.4],[.95,-1,.4],[-.95,-1,.4]],0x8a9ecd,'flux',.014);flow(field,0xd5e4ff,'flux');
  } else if(type==='volcano') {
    const flank=mesh(new T.ConeGeometry(1.5,2.3,64,12,true,0,Math.PI*1.5),0x80644d,'flank',[0,.1,0]);flank.material.side=T.DoubleSide;
    sphere(.5,0xf08740,'chamber',[0,-1,0],[1.5,.55,1]);
    flow(path([[0,-1,0],[.1,-.35,0],[0,1.3,0]],0xee7141,'vent',.13),0xffd779,'vent',6);
    mesh(new T.TorusGeometry(.22,.08,16,48),0x9e7a56,'crater',[0,1.25,0]).rotation.x=Math.PI/2;
    path([[0,1.25,0],[.35,.7,.5],[.8,-.1,.8],[1.3,-.9,1]],0xe8813b,'lava',.07);
  } else if(type==='plate-boundary') {
    const a=box([1.6,.3,1.8],0x9d9c71,'oceanic',[-.85,.2,0]);const b=box([1.6,.48,1.8],0xb59573,'continental',[.85,.3,0]);
    const slab=box([2,.2,1.8],0x8e9780,'subduction',[.3,-.3,0]);slab.rotation.z=-.45;
    box([3.4,.4,2],0xb46542,'mantle',[0,-1,0]);
    animations.push(t=>{a.position.x=-.85+Math.sin(t*.5)*.08;b.position.x=.85-Math.sin(t*.5)*.08;});
  } else if(type==='river-basin') {
    const terrain=new T.PlaneGeometry(3.4,2.6,80,60);terrain.rotateX(-Math.PI/2);
    const pos=terrain.attributes.position;
    for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,.4*Math.abs(x)+.45*(1-z/1.3)+.08*Math.sin(x*9)*Math.cos(z*6));}
    terrain.computeVertexNormals();mesh(terrain,0x728b62,'watershed');
    const river=path([[0,.97,-1.2],[.1,.7,-.6],[-.1,.48,0],[.1,.26,.6],[0,.1,1.2]],0x72c8e2,'channel',.08);flow(river,0xbceeff,'channel');
    for(const sign of [-1,1])path([[sign*1.3,1.2,-.6],[sign*.8,.9,-.3],[0,.48,0]],0x72c8e2,'tributary',.035);
    sphere(.3,0xb6aa77,'deposition',[0,.02,1.2],[2,.15,1]);root.rotation.x=.3;
  }
  return {label:'Pause demonstration',animate:t=>animations.forEach(fn=>fn(t))};
}
