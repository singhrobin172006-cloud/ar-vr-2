export function buildShowcaseMotor(T,root,register){
  const rotor=new T.Group();root.add(rotor);
  function mesh(geometry,color,id,p=[0,0,0],parent=root,metalness=.2){
    const material=new T.MeshPhysicalMaterial({color,metalness,roughness:.3,clearcoat:.25,clearcoatRoughness:.3});
    const m=new T.Mesh(geometry,material);m.position.set(...p);m.castShadow=true;m.receiveShadow=true;parent.add(m);register(m,id,color);return m;
  }
  for(const [x,c,id] of [[-1.45,0x9d3346,'north'],[1.45,0x2c5784,'south']]){
    mesh(new T.BoxGeometry(.52,1.65,1.25,2,2,2),c,id,[x,0,0]);
    mesh(new T.BoxGeometry(.06,1.45,1.05),0x8b929c,id,[x+(x<0?.28:-.28),0,0],root,.7);
    for(const y of [-.62,.62])for(const z of [-.42,.42]){
      const bolt=mesh(new T.CylinderGeometry(.055,.055,.06,6),0xb7c0c8,id,[x,y,z],root,.75);bolt.rotation.z=Math.PI/2;
    }
  }
  for(let turn=0;turn<14;turn++){
    const x=.72+turn*.008,y=.63+turn*.006,z=(turn-6.5)*.023;
    const pts=[[-x,-y,z],[-x+.09,-y-.03,z],[x-.09,-y-.03,z],[x,-y,z],[x,y,z],[x-.09,y+.03,z],[-x+.09,y+.03,z],[-x,y,z]].map(p=>new T.Vector3(...p));
    const path=new T.CatmullRomCurve3(pts,true,'centripetal');
    mesh(new T.TubeGeometry(path,128,.018,10,true),0xa75e2c,'coil',[0,0,0],rotor,.72);
  }
  mesh(new T.CylinderGeometry(.075,.075,3.05,40),0x778897,'shaft',[0,0,0],rotor,.85);
  for(const start of [.05,Math.PI+.05]){
    mesh(new T.CylinderGeometry(.24,.24,.36,40,1,false,start,Math.PI-.1),0xa76a35,'commutator',[0,-1.03,0],rotor,.7);
  }
  for(const x of [-.4,.4]){
    mesh(new T.BoxGeometry(.3,.16,.25),0x303b46,'brushes',[x,-1.03,0],root,.08);
    const wire=new T.CatmullRomCurve3([new T.Vector3(x,-1.03,0),new T.Vector3(x*2,-1.22,.3),new T.Vector3(x*3,-1.45,.7)]);
    mesh(new T.TubeGeometry(wire,35,.025,10,false),x<0?0x9e3d47:0x355c7c,'brushes');
  }
  mesh(new T.BoxGeometry(3.6,.18,1.7),0x485866,'frame',[0,-1.65,0],root,.45);
  for(const y of [-1.48,1.4]){
    const bearing=mesh(new T.TorusGeometry(.15,.065,16,40),0x788a98,'frame',[0,y,0],root,.7);bearing.rotation.x=Math.PI/2;
  }
  for(const z of [-.4,.4]){
    const arrow=mesh(new T.ConeGeometry(.06,.17,20),0x438a82,'field',[.45,1.02,z]);arrow.rotation.z=-Math.PI/2;
    const line=mesh(new T.CylinderGeometry(.012,.012,1.5,10),0x438a82,'field',[0,1.02,z]);line.rotation.z=Math.PI/2;
  }
  return {label:'Pause motor',rotor,animate:t=>{rotor.rotation.y=t*.8;}};
}
