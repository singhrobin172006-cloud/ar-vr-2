import assert from 'node:assert/strict';
import * as T from '../static/vendor/three/build/three.module.min.js';
import {calculateWhatIf,experiments,comparePrediction} from '../static/what-if-physics.js';
import {buildWhatIfModel} from '../static/what-if-models.js';
import {assemblyLessons,createAssemblyState} from '../static/assembly-challenge.js';
import {createAssemblyView,buildAssemblyCircuit} from '../static/assembly-view.js';
import {buildExtendedModel} from '../static/extended-models.js';
assert.equal(calculateWhatIf('lens',{radius:40,index:1.5}).value,40);
assert.equal(calculateWhatIf('lens',{radius:20,index:1.5}).value,20);
assert.equal(calculateWhatIf('circuit',{voltage:6,resistance:12,parallel:true,open:false}).value,1);
assert.equal(calculateWhatIf('circuit',{voltage:6,resistance:12,parallel:true,open:true}).value,.5);
assert.equal(calculateWhatIf('circuit',{voltage:6,resistance:12,parallel:false,open:false}).value,.25);
assert.equal(calculateWhatIf('circuit',{voltage:6,resistance:12,parallel:false,open:true}).value,0);
assert.equal(calculateWhatIf('rain',{rain:20,area:60}).value,960);
assert.equal(calculateWhatIf('rain',{rain:0,area:120}).value,0);
assert.deepEqual(comparePrediction(40,20,'less'),{direction:'less',correct:true});
assert.equal(comparePrediction(0,0,'more').correct,false);
assert.throws(()=>calculateWhatIf('lens',{radius:40,index:1}));
for(const [kind,c] of Object.entries(experiments))for(const endpoint of [2,3]){const p={...c.defaults};c.fields.forEach(f=>p[f[0]]=f[endpoint]);const root=new T.Group(),m=buildWhatIfModel(T,root,kind,p);m.animate(2);root.traverse(o=>assert.ok([...o.position.toArray(),...o.scale.toArray()].every(Number.isFinite)));assert.ok(Number.isFinite(m.result.value));}
for(const [id,ids] of Object.entries(assemblyLessons)){
 const state=createAssemblyState(ids);assert.equal(new Set(Object.values(state.slots)).size,ids.length);
 assert.equal(state.place(ids[0],'missing').accepted,false);
 const wrong=Object.keys(state.slots).find(s=>state.slots[s]!==ids[0]);assert.equal(state.place(ids[0],wrong).correct,false);
 const root=new T.Group(),meshes=[];const register=(m,id)=>{m.userData.structure=id;meshes.push(m);return m;};
 const course=['cell-structure','plant-cell-detail','distillation-lab','soil-profile','electric-generator','copper-electroplating'];const type=course.includes(id)?'course-'+id:id;
 const model=id==='electric-circuits'?buildAssemblyCircuit(T,root,register):buildExtendedModel(T,type,root,register);model.animate(0);
 const originals=new Map(meshes.map(m=>[m,m.position.clone()]));const view=createAssemblyView(T,root,meshes,ids,state.slots);
 assert.ok(ids.every(part=>meshes.some(m=>m.userData.assemblyPiece===part&&!m.position.equals(originals.get(m)))));
 for(const part of ids){const slot=Object.keys(state.slots).find(s=>state.slots[s]===part);assert.equal(state.place(part,slot).correct,true);assert.equal(state.place(part,slot).accepted,false);view.place(part);view.update(1);if(part===ids[0])assert.equal(state.explain(false).correct,false);state.explain(true);assert.equal(state.explain(true).accepted,false);}
 assert.equal(state.complete,true);assert.equal(state.report().score,6);assert.equal(state.report().max,8);meshes.forEach(m=>assert.ok(m.position.equals(originals.get(m)),id+': exact assembly restoration'));
}
console.log('What-if equations/boundaries, prediction checks, fourteen assembly models, wrong-answer scoring, duplicate prevention and exact placement passed.');
