import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../static/vendor/three/build/three.module.min.js';
import {buildSyllabusModel} from '../static/syllabus-models.js';
import {createModelExploder} from '../static/model-exploder.js';
const lessons=JSON.parse(readFileSync(new URL('../curriculum.json',import.meta.url)));
let checked=0;
for(const lesson of lessons){
  for(const type of [lesson.model.type,lesson.model.component_model].filter(Boolean)){
    const root=new T.Group(),meshes=[];
    const model=buildSyllabusModel(T,type,root,(mesh,id)=>{assert.ok(lesson.structures[id],`${type}: unknown part ${id}`);mesh.userData.structure=id;meshes.push(mesh);return mesh;});
    if(!model)continue;
    const ids=new Set(meshes.map(mesh=>mesh.userData.structure));
    for(const id of Object.keys(lesson.structures).filter(id=>id!=='overview'))assert.ok(ids.has(id),`${type}: missing ${id}`);
    model.animate(1.2);
    const snapshot=()=>JSON.stringify(meshes.map(m=>[m.position.toArray(),m.quaternion.toArray(),m.scale.toArray(),m.material.color.toArray(),m.material.emissive.toArray()]));
    const before=snapshot();
    const initial=meshes.map(m=>m.position.clone());
    const exploder=createModelExploder(T,root,()=>meshes,()=>new T.Sprite(new T.SpriteMaterial()),lesson.structures);
    assert.ok(exploder.setExpanded(true),`${type}: cannot separate`);
    for(let i=0;i<100;i++)exploder.update(.02);
    root.updateWorldMatrix(true,true);
    const boxes=[...ids].map(id=>{const b=new T.Box3();meshes.filter(m=>m.userData.structure===id).forEach(m=>b.expandByObject(m));return b;});
    for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++)assert.ok(!boxes[i].intersectsBox(boxes[j]),`${type}: parts overlap`);
    exploder.setExpanded(false);for(let i=0;i<100;i++)exploder.update(.02);
    meshes.forEach((m,i)=>assert.ok(m.position.equals(initial[i]),`${type}: restore failed`));
    model.animate(3.4);
    if(!type.endsWith('-components'))assert.notEqual(snapshot(),before,`${type}: process animation made no change`);
    assert.ok(meshes.every(m=>[m.position.x,m.position.y,m.position.z].every(Number.isFinite)));
    checked++;
  }
}
assert.equal(checked,18);
console.log(`${checked} new/component models: all parts registered, spaced, restored and animated without invalid positions.`);
