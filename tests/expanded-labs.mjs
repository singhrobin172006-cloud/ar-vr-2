import assert from 'node:assert/strict';
import {refraction,neutralisation,breathing,rainwater,cylinder} from '../static/lab-physics.js';
import {configs,plotFor} from '../static/lab-catalog.js';
import {easyExplanation} from '../static/easy-explanations.js';
assert.ok(Math.abs(refraction({angle:30,index:1.5}).angle-19.4712206)<1e-6);
assert.equal(refraction({angle:0,index:1.5}).angle,0);
assert.ok(Math.abs(neutralisation({acid:.1,base:.1,added:25}).ph-7)<1e-10);
assert.ok(neutralisation({acid:.1,base:.1,added:0}).ph<2);
assert.ok(neutralisation({acid:.1,base:.1,added:50}).ph>12);
assert.equal(breathing({rate:12,tidal:.5}).ventilation,6);
assert.equal(breathing({rate:12,tidal:.5},2.5).volume,.5);
assert.equal(rainwater({rain:20,area:60,efficiency:.8}).litres,960);
assert.equal(rainwater({rain:0,area:60,efficiency:.8}).litres,0);
assert.ok(Math.abs(cylinder({radius:2,height:5}).volume-20*Math.PI)<1e-10);
assert.equal(cylinder({radius:4,height:5}).volume/cylinder({radius:2,height:5}).volume,4);
assert.throws(()=>refraction({angle:90,index:1.5}));assert.throws(()=>neutralisation({acid:-1,base:.1,added:20}));
assert.throws(()=>rainwater({rain:20,area:60,efficiency:2}));assert.throws(()=>cylinder({radius:0,height:5}));
for(const [kind,c] of Object.entries(configs)){
 if(kind==='motor')continue;
 for(const slot of [2,3,5]){const p=Object.fromEntries(c.fields.map(f=>[f[0],f[slot]]));if(kind==='circuit')p.closed=true;assert.ok(Number.isFinite(c.result(p)),kind);const plot=plotFor(kind,p,4);assert.ok(plot.maxY>plot.minY,kind);for(let i=0;i<=100;i++)assert.ok(Number.isFinite(plot.curve(plot.maxX*i/100)),kind);}
}
assert.ok(easyExplanation('optics-basics','overview',{}).includes('parallel rays'));
assert.ok(easyExplanation('x','x',{detail:'The muscle contracts.'}).includes('squeezes'));
assert.equal(easyExplanation('x','x',{detail:'Deoxygenated blood returns.'}),'blood with less oxygen returns.');
assert.equal(new Set(Object.values(configs).map(c=>c.subject)).size,5);
console.log('Eight labs, five subjects: formulas, boundaries, graphs and simple explanation checks passed.');
