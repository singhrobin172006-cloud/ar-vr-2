export function buildTeachingModel(T,type,root,register) {
  if(!['alveoli-exchange','distillation-lab','prism-dispersion','contour-landscape','cuboid-net'].includes(type))return null;
  const updates=[];
  function add(g,color,id,p=[0,0,0],surface={}) {
    const m=new T.Mesh(g,new T.MeshPhysicalMaterial({color,roughness:.3,metalness:.08,...surface}));
    m.position.set(...p);m.castShadow=true;m.receiveShadow=true;root.add(register(m,id,color));return m;
  }
  const sphere=(r,c,id,p)=>add(new T.SphereGeometry(r,40,32),c,id,p);
  function tube(points,c,id,r=.04) {
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    add(new T.TubeGeometry(curve,80,r,12,false),c,id);return curve;
  }
  if(type==='alveoli-exchange'){
    tube([[0,1.5,0],[0,.8,0],[-.5,.3,0]],0xd1a4a2,'airway',.14);
    tube([[0,.8,0],[.5,.3,0]],0xd1a4a2,'airway',.12);
    for(let i=0;i<10;i++){const a=i*2.4; sphere(.3,0xe1a7a9,'alveoli',[Math.cos(a)*(.5+i*.03),Math.sin(a)*.5-.2,Math.sin(i)*.3]);}
    const route=tube([[-1,-.7,.4],[-.8,.3,.4],[0,.55,.4],[.8,.1,.4],[1,-.7,.4]],0x739fc5,'capillary',.045);
    for(let i=0;i<8;i++){const dot=sphere(.065,0xdf686f,'blood',[0,0,0]);dot.scale.y=.55;updates.push(t=>dot.position.copy(route.getPointAt((t*.12+i/8)%1)));}
  } else if(type==='distillation-lab'){
    add(new T.SphereGeometry(.55,48,32),0xa1cfdb,'flask',[-1,-.35,0],{transparent:true,opacity:.35,depthWrite:false,roughness:.1});
    const liquid=sphere(.43,0x5bb6c5,'mixture',[-1,-.45,0]);liquid.scale.y=.6;
    tube([[-1,0,0],[-1,.9,0],[-.5,1,0]],0xc6dce1,'flask',.09);
    const condenser=tube([[-.5,1,0],[.3,.7,0],[1.1,.4,0]],0x73bac5,'condenser',.15);
    const receiver=add(new T.CylinderGeometry(.35,.28,.7,40,1,true),0xb2d5dc,'receiver',[1.1,-.15,0]);receiver.material.side=T.DoubleSide;
    for(let i=0;i<5;i++){const drop=sphere(.045,0x94e2e8,'vapour',[0,0,0]);updates.push(t=>drop.position.copy(condenser.getPointAt((t*.15+i/5)%1)));}
    add(new T.CylinderGeometry(.42,.5,.16,40),0x8f929e,'heat',[-1,-1,0]);
  } else if(type==='prism-dispersion'){
    const shape=new T.Shape();shape.moveTo(-.5,-.6);shape.lineTo(.5,-.6);shape.lineTo(0,.55);shape.closePath();
    const prism=add(new T.ExtrudeGeometry(shape,{depth:.65,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:5,steps:1}),0xb1dce5,'prism',[0,0,-.3],{transparent:true,opacity:.35,depthWrite:false,roughness:.08,metalness:0,clearcoat:1});
    const edges=new T.LineSegments(new T.EdgesGeometry(prism.geometry,25),new T.LineBasicMaterial({color:0x41899e,transparent:true,opacity:.65}));
    prism.add(edges);
    tube([[-1.7,.1,0],[-.3,.1,0]],0xf1eee1,'incident',.035);
    [0xe9696a,0xeea46b,0xe9d77e,0x8bcf92,0x78c6da,0x8a9bdf,0xb993df].forEach((color,i)=>tube([[-.3,.1,0],[.3,-.02,0],[1.65,-.25-i*.12,0]],color,'spectrum',.018));
  } else if(type==='contour-landscape'){
    for(let i=0;i<7;i++){
      const r=1.5-i*.18;
      add(new T.CylinderGeometry(r,r,.12,80),0x526d47+i*0x080805,'terrain',[0,-.65+i*.13,0]);
      const ring=add(new T.TorusGeometry(r,.014,8,80),0xe0cd91,'contours',[0,-.59+i*.13,0]);ring.rotation.x=Math.PI/2;
    }
    add(new T.CylinderGeometry(.025,.025,1.5,12),0xcfdfea,'elevation',[0,.2,0]);root.rotation.x=.3;
  } else {
    const size=1;
    const panel=(id,c,p)=>add(new T.BoxGeometry(size*.98,size*.98,.035),c,id,p);
    panel('base',0x75b7c7,[0,0,0]);
    const hinges={};
    for(const [id,c,p,offset,axis,sign] of [
      ['front',0xd8a070,[0,-.5,0],[0,-.5,0],'x',-1],['back',0x8caf82,[0,.5,0],[0,.5,0],'x',1],
      ['left',0xa195cb,[-.5,0,0],[-.5,0,0],'y',1],['right',0xd19aab,[.5,0,0],[.5,0,0],'y',-1]]){
      const hinge=new T.Group();hinge.position.set(...p);root.add(hinge);hinge.add(panel(id,c,offset));hinges[id]=hinge;
      updates.push(t=>hinge.rotation[axis]=sign*Math.PI/2*(.5-.5*Math.cos(t*.45)));
    }
    const lidHinge=new T.Group();lidHinge.position.set(0,1,0);hinges.back.add(lidHinge);lidHinge.add(panel('lid',0x9bb7cf,[0,.5,0]));
    updates.push(t=>lidHinge.rotation.x=Math.PI/2*(.5-.5*Math.cos(t*.45)));
    root.scale.setScalar(.8);root.position.y=-.3;
  }
  return {label:'Pause demonstration',animate:t=>updates.forEach(fn=>fn(t))};
}
