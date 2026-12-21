import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../static/vendor/three/build/three.module.min.js';
import {buildCourseModel} from '../static/course-models.js';
import {createModelExploder} from '../static/model-exploder.js';
import {bohrElements} from '../static/bohr-elements.js';
assert.equal(bohrElements.length,18);
bohrElements.forEach(([id,name,z,shells],i)=>{assert.equal(z,i+1);assert.equal(shells.reduce((a,b)=>a+b,0),z,name+': neutral electron count');assert.ok(shells[0]<=2&&shells.slice(1).every(n=>n<=8),name+': shell capacity');});
const lessons=JSON.parse(readFileSync(new URL('../curriculum-expansion.json',import.meta.url)));
let total=0;
for(const lesson of lessons){
 assert.ok(lesson.quiz.length>0,lesson.id+': quiz missing');
 for(const q of lesson.quiz){assert.ok(q.answer>=0&&q.answer<q.options.length);assert.equal(new Set(q.options).size,q.options.length);}
 const root=new T.Group(),meshes=[];
 const model=buildCourseModel(T,lesson.model.type,root,(m,id)=>{assert.ok(lesson.structures[id],lesson.id+': unknown '+id);m.userData.structure=id;meshes.push(m);return m;});
 assert.ok(model,lesson.id+': missing builder');assert.ok(meshes.length>2,lesson.id+': no geometry');
 for(const id of Object.keys(lesson.structures).filter(x=>x!=='overview'))assert.ok(meshes.some(m=>m.userData.structure===id),lesson.id+': missing '+id);
 model.animate(2.3);root.updateWorldMatrix(true,true);
 const start=meshes.map(m=>m.position.clone());const e=createModelExploder(T,root,()=>meshes,()=>new T.Sprite(new T.SpriteMaterial()),lesson.structures);
 assert.ok(e.setExpanded(true),lesson.id+': cannot separate');e.update(2);root.updateWorldMatrix(true,true);
 const ids=[...new Set(meshes.map(m=>m.userData.structure))].filter(x=>x!=='overview');
 const bounds=ids.map(id=>{const b=new T.Box3();meshes.filter(m=>m.userData.structure===id).forEach(m=>b.expandByObject(m));return b;});
 for(let i=0;i<bounds.length;i++)for(let j=i+1;j<bounds.length;j++)assert.ok(!bounds[i].intersectsBox(bounds[j]),lesson.id+': overlapping '+ids[i]+' / '+ids[j]);
 e.reset();meshes.forEach((m,i)=>assert.ok(m.position.equals(start[i]),lesson.id+': reassembly'));
 model.animate(4);for(const m of meshes)assert.ok([...m.position.toArray(),...m.scale.toArray(),...m.quaternion.toArray()].every(Number.isFinite),lesson.id+': non-finite transform');
 total+=meshes.length;
}
console.log(`${lessons.length} new/reworked models, ${total} meshes: registration, component coverage, finite animation, separated spacing and restoration passed.`);
