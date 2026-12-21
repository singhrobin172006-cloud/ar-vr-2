import { buildTeachingModel } from './teaching-models.js';
import { buildScienceModel } from './science-models.js';
import { buildSyllabusModel } from './syllabus-models.js';
import { buildShowcaseMotor } from './showcase-motor.js';
import { buildCourseModel } from './course-models.js';
import { buildCurriculumVisual } from './curriculum-visuals.js';
// Selectable teaching models. Geometry is illustrative, not engineering scale.
export function buildExtendedModel(THREE, type, root, register) {
  const curriculum=buildCurriculumVisual(THREE,type,root,register);if(curriculum)return curriculum;
  const course=buildCourseModel(THREE,type,root,register);if(course)return course;
  if(type==='electric-motor')return buildShowcaseMotor(THREE,root,register);
  const mat = color => new THREE.MeshStandardMaterial({color, roughness: .36, metalness: .2});
  const add = (geometry, color, id, position = [0,0,0]) => {
    const mesh = new THREE.Mesh(geometry, mat(color));
    mesh.position.set(...position); mesh.castShadow = true; mesh.receiveShadow = true;
    root.add(register(mesh, id, color)); return mesh;
  };
  if (type === 'mensuration-solids') {
    add(new THREE.CylinderGeometry(.45,.45,1.5,64),0x66baca,'cylinder',[-1.15,0,0]);
    add(new THREE.ConeGeometry(.45,1.5,64),0xe3ad70,'cone',[0,0,0]);
    add(new THREE.SphereGeometry(.65,64,40),0xa08bdb,'sphere',[1.2,0,0]);
    return {label:'Pause shape rotation',animate:t=>{root.rotation.y=Math.sin(t*.25)*.3;}};
  }
  if (type === 'right-triangle') {
    const points=[[-1.2,-.8,0],[1.2,-.8,0],[1.2,1,0]];
    [['base',0,1,0x70c6d2],['height',1,2,0xd3a86e],['hypotenuse',0,2,0xb59de3]].forEach(([id,a,b,c])=>{
      const start=new THREE.Vector3(...points[a]),end=new THREE.Vector3(...points[b]),direction=end.clone().sub(start);
      const rod=add(new THREE.CylinderGeometry(.055,.055,direction.length(),24),c,id);
      rod.position.copy(start).add(end).multiplyScalar(.5);
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
    });
    return {label:'Pause inspection',animate:()=>{}};
  }
  if (type === 'earth-layers') {
    // Open hemispheres reveal successively smaller, independently selectable layers.
    [[1.48,0x4dabb0,'crust'],[1.35,0xd88444,'mantle'],[.86,0xf4b745,'outer-core'],[.43,0xffdf95,'inner-core']].forEach(([r,c,id],i)=>{
      const mesh=add(new THREE.SphereGeometry(r,64,40,0,i===3?Math.PI*2:Math.PI*1.5),c,id);
      mesh.material.side=THREE.DoubleSide;
      mesh.rotation.y=Math.PI*.25;
    });
    return {label:'Rotate cutaway', animate:(time)=>{root.rotation.y=Math.sin(time*.18)*.35;}};
  }
  if (type === 'coordinate-space') {
    const axes=[['x-axis',0xff787f,[1,0,0]],['y-axis',0x6ce0aa,[0,1,0]]];
    for(const [id,color,vector] of axes){
      const axis=add(new THREE.CylinderGeometry(.035,.035,3.4,20),color,id);
      axis.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...vector));
      const tip=add(new THREE.ConeGeometry(.12,.3,24),color,id,vector.map(v=>v*1.8)); tip.quaternion.copy(axis.quaternion);
    }
    const point=add(new THREE.SphereGeometry(.16,32,24),0xffd66f,'point',[1,.7,0]);
    return {label:'Pause coordinate motion',animate:time=>point.position.set(Math.cos(time*.45),Math.sin(time*.45),0)};
  }
  if(type==='computer-system'){
    add(new THREE.BoxGeometry(3.1,.12,2.5),0x173d43,'overview',[0,-.45,0]);
    add(new THREE.BoxGeometry(.78,.22,.78),0xadb9ce,'cpu',[-.65,-.26,-.2]);
    for(let i=0;i<7;i++)add(new THREE.BoxGeometry(.68,.12,.035),0x586b80,'cpu',[-.65,-.09,-.48+i*.09]);
    for(let i=0;i<2;i++)add(new THREE.BoxGeometry(.13,.55,1.3),0x50b7a1,'ram',[.35+i*.28,-.15,-.25]);
    add(new THREE.BoxGeometry(1,.18,.48),0x7587cf,'storage',[.5,-.28,.9]);
    const points=[new THREE.Vector3(-.65,-.32,-.2),new THREE.Vector3(.4,-.32,-.2),new THREE.Vector3(.5,-.32,.9)];
    const curve=new THREE.CatmullRomCurve3(points);
    add(new THREE.TubeGeometry(curve,40,.04,10,false),0xe7bd70,'bus');
    const particles=Array.from({length:6},()=>add(new THREE.SphereGeometry(.065,16,12),0x9ff5ff,'bus'));
    root.rotation.x=.45;
    return {label:'Pause data transfer',animate:time=>particles.forEach((p,i)=>p.position.copy(curve.getPointAt((time*.2+i/6)%1)))};
  }
  return buildSyllabusModel(THREE, type, root, register) || buildTeachingModel(THREE, type, root, register) || buildScienceModel(THREE, type, root, register);
}
