import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../static/vendor/three/build/three.module.min.js';
import {readElements,electronShells,position} from '../static/periodic-data.js';
import {configs,plotFor} from '../static/lab-catalog.js';
import {investigations,validateInvestigation} from '../static/investigation-catalog.js';
import {buildInvestigation} from '../static/investigation-models.js';
const elements=readElements(JSON.parse(fs.readFileSync(new URL('../static/periodic-elements.json',import.meta.url))));
assert.equal(elements.length,118);assert.deepEqual(elements.map(e=>Number(e.AtomicNumber)),Array.from({length:118},(_,i)=>i+1));
const cells=new Set();for(const e of elements){const {row,col}=position(+e.AtomicNumber);assert.ok(row>=1&&row<=10&&col>=1&&col<=18);assert.ok(!cells.has(row+':'+col));cells.add(row+':'+col);assert.equal(electronShells(e,elements).reduce((a,b)=>a+b,0),+e.AtomicNumber);}
assert.deepEqual(electronShells(elements[23],elements),[2,8,13,1]);assert.deepEqual(electronShells(elements[28],elements),[2,8,18,1]);assert.equal(elements[1].Electronegativity,null);
assert.equal(configs.reflection.result({angle:35}),35);assert.equal(configs.sound.result({frequency:350,speed:350}),1);assert.equal(configs.heartbeat.result({rate:70,stroke:70}),4.9);assert.equal(configs.mapscale.result({distance:4,scale:50000}),2);assert.equal(configs.cellsize.result({side:3}),2);assert.equal(configs.slope.result({rise:40,run:200}),20);
for(const [kind,c] of Object.entries(investigations)){for(const endpoint of [2,3,5]){const p=Object.fromEntries(c.fields.map(f=>[f[0],f[endpoint]]));validateInvestigation(kind,p);assert.ok(Number.isFinite(c.result(p)));assert.ok(Number.isFinite(c.other(p)));const root=new T.Group(),run=buildInvestigation(T,root,()=>{},kind,()=>p);assert.equal(typeof run,'function');for(const t of [0,1,2.5,10]){run(t);root.traverse(o=>assert.ok([...o.position.toArray(),...o.scale.toArray(),...o.quaternion.toArray()].every(Number.isFinite),kind));}const graph=plotFor(kind,p,1);for(let i=0;i<=100;i++){const x=(graph.minX||0)+(graph.maxX-(graph.minX||0))*i/100;const value=graph.curve(x);assert.ok(Number.isFinite(value)&&value>=graph.minY&&value<=graph.maxY,kind+' graph bounds');}const first=c.fields[0];assert.throws(()=>validateInvestigation(kind,{...p,[first[0]]:first[3]+1}));}}
const p={current:1,minutes:5};assert.equal(configs.electrolysis.result(p)/configs.electrolysis.other(p),2);assert.ok(Math.abs(configs.plating.result({current:1,minutes:10})-.19758)<.0001);assert.equal(configs.cone.other({radius:2,height:6})/configs.cone.result({radius:2,height:6}),3);
assert.equal(Object.keys(configs).length,20);
console.log('PASS: 118 source elements, unique grid positions, every electron count, Cr/Cu exceptions, 12 lab equations/bounds/graphs/3D scenes, gas and solid volume ratios, and 20 registered labs.');
