import assert from 'node:assert/strict';
import * as T from '../static/vendor/three/build/three.module.min.js';
import {createAnatomyLayers} from '../static/anatomy-layers.js';
import {buildCourseModel} from '../static/course-models.js';
const ids=['heart-anatomy','brain-anatomy','lung-anatomy','digestive-system','nephron','male-reproduction','female-reproduction','human-eye','skeletal-system','neuron','reflex-arc'];
for(const id of ids){
 const root=new T.Group(),material=new T.MeshStandardMaterial({opacity:.73,transparent:true,depthWrite:true});
 const model=new T.Mesh(new T.BoxGeometry(),material);root.add(model);
 const layer=createAnatomyLayers(T,root,id,()=>[model]);assert.ok(layer.enabled,id);
 const groups=root.children.filter(x=>x.isGroup);assert.ok(groups.every(x=>!x.visible));
 layer.setNerves(true);layer.setBlood(true);layer.update(0,false);assert.ok(groups[0].visible);
 const dots=groups[0].children.filter(x=>x.geometry?.type==='SphereGeometry');
 const start=dots.map(x=>x.position.clone());layer.update(1,false);assert.ok(dots.some((x,i)=>!x.position.equals(start[i])));
 const atOne=dots.map(x=>x.position.clone());layer.update(1,false);dots.forEach((x,i)=>assert.ok(x.position.equals(atOne[i])));
 layer.update(2,true);assert.ok(groups.every(x=>!x.visible),'Overlays hide during disassembly');
 layer.update(2,false);assert.ok(groups[0].visible,'Reassembly restores enabled overlays');
 layer.setInside(true);if(id!=='heart-anatomy')assert.ok(material.opacity<=.18);
 layer.setInside(false);assert.equal(material.opacity,.73);assert.equal(material.depthWrite,true);assert.equal(material.transparent,true);
 root.traverse(x=>assert.ok([...x.position.toArray(),...x.scale.toArray()].every(Number.isFinite)));
}
for(const id of ['plant-cell-detail','cell-comparison','water-cycle','atomic-structure'])assert.equal(createAnatomyLayers(T,new T.Group(),id,()=>[]).enabled,false);
const parts=new Set();assert.ok(buildCourseModel(T,'heart-section',new T.Group(),(m,id)=>{parts.add(id);return m;}));
assert.deepEqual([...parts].sort(),['aorta','left-atrium','left-ventricle','right-atrium','right-ventricle']);
console.log('11 anatomy overlays: movement, paused time, separation, restoration, material recovery and heart cutaway passed.');
