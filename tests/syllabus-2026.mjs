import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../static/vendor/three/build/three.module.min.js';
import {buildCurriculumVisual} from '../static/curriculum-visuals.js';
const lessons=JSON.parse(fs.readFileSync(new URL('../curriculum-syllabus-2026.json',import.meta.url)));
const chapters=JSON.parse(fs.readFileSync(new URL('../syllabus-chapters.json',import.meta.url)));
assert.equal(lessons.length,118);assert.deepEqual(Object.fromEntries(Object.entries(chapters).map(([g,s])=>[g,Object.values(s).flat().length])),{'8':41,'9':37,'10':40});
const keys=new Set(),placements=new Set();
for(const lesson of lessons){assert.ok(!keys.has(lesson.id));keys.add(lesson.id);const placement=`${lesson.grades[0]}:${lesson.subject}:${lesson.chapter}`;assert.ok(!placements.has(placement),placement);placements.add(placement);assert.ok(chapters[String(lesson.grades[0])][lesson.subject].includes(lesson.chapter));const root=new T.Group(),ids=new Set(),register=(mesh,id)=>{ids.add(id);return mesh;},model=buildCurriculumVisual(T,lesson.model.type,root,register);assert.ok(model,lesson.id);for(const t of [0,1,10])model.animate(t);for(const id of lesson.guided_flow.filter(x=>x!=='overview'))assert.ok(ids.has(id),`${lesson.id}: ${id}`);root.traverse(o=>{if(o.position)assert.ok([...o.position.toArray(),...o.scale.toArray(),...o.quaternion.toArray()].every(Number.isFinite),lesson.id);});}
for(const [grade,subjects] of Object.entries(chapters))for(const [subject,names] of Object.entries(subjects))for(const chapter of names)assert.ok(placements.has(`${grade}:${subject}:${chapter}`));
console.log('PASS: 118 unique class/subject/chapter placements, exact chapter-map coverage, selectable model parts and finite animation transforms.');
