import assert from 'node:assert/strict';
import * as T from '../static/vendor/three/build/three.module.min.js';
import { createModelExploder } from '../static/model-exploder.js';

const root = new T.Group();
root.position.set(2, 4, -3);
root.rotation.y = .3;
const parent = new T.Group();
parent.scale.setScalar(.7);
parent.rotation.z = .2;
root.add(parent);
const meshes = [];
for (const [id, x] of [['a', -1], ['b', 0], ['c', 1]]) {
  const mesh = new T.Mesh(new T.BoxGeometry(1, 1.5, .8));
  mesh.position.x = x;
  mesh.userData.structure = id;
  parent.add(mesh);
  meshes.push(mesh);
}
const originals = meshes.map(mesh => mesh.position.clone());
const label = () => new T.Sprite(new T.SpriteMaterial());
const exploder = createModelExploder(T, root, () => meshes, label, {a:{name:'A'}, b:{name:'B'}, c:{name:'C'}});
assert.equal(exploder.setExpanded(true), true);
for (let i=0;i<120;i++) exploder.update(1/60);
root.updateWorldMatrix(true,true);
const boxes = meshes.map(mesh => new T.Box3().setFromObject(mesh));
for (let i=0;i<boxes.length;i++) for (let j=i+1;j<boxes.length;j++) {
  assert.equal(boxes[i].intersectsBox(boxes[j]),false, 'Separated parts must not overlap');
}
assert.equal(root.children.filter(child=>child.isSprite).length,3);
assert.equal(exploder.bounds.isEmpty(),false);
exploder.setExpanded(false);
for (let i=0;i<120;i++) exploder.update(1/60);
meshes.forEach((mesh,index)=>assert.ok(mesh.position.equals(originals[index]), 'Reassembly restores exact local positions'));
assert.equal(root.children.filter(child=>child.isSprite).length,0);
exploder.setExpanded(true);
exploder.update(.1);
exploder.reset();
meshes.forEach((mesh,index)=>assert.ok(mesh.position.equals(originals[index]), 'Reset during motion restores positions'));
const single = createModelExploder(T,root,()=>[meshes[0]],label,{a:{name:'A'}});
assert.equal(single.setExpanded(true),false, 'One logical component cannot be disassembled');
meshes[1].userData.conceptHotspot=true;
const markers = createModelExploder(T,root,()=>meshes.slice(0,2),label,{a:{name:'A'},b:{name:'B'}});
assert.equal(markers.setExpanded(true),false,'Concept markers are not physical parts');
console.log('Model spacing, nested transforms, reassembly, reset and marker exclusion passed.');
