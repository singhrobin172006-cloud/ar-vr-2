export const assemblyLessons={
 'plant-cell-detail':['nucleus','chloroplast','mitochondria','vacuole'],
 'cell-structure':['nucleus','mitochondria','golgi','lysosome'],
 'flower':['petals','sepals','stamens','pistil'],
 'electric-circuits':['battery','switch','lamp','resistor'],
 'neuron':['soma','dendrites','axon','myelin'],
 'nephron':['capsule','glomerulus','tubule','collecting-duct'],
 'distillation-lab':['flask','column','condenser','receiver'],
 'electrolysis':['electrolyte','cathode','anode','hydrogen'],
 'earth-layers':['crust','mantle','outer-core','inner-core'],
 'soil-profile':['humus','topsoil','subsoil','bedrock'],
 'cuboid-net':['base','front','back','left'],
 'seed-germination':['coat','cotyledons','radicle','plumule'],
 'electric-generator':['magnet','coil','rings','output'],
 'copper-electroplating':['anode','cathode','solution','supply']
};
export const circuitParts={
 battery:{name:'Battery',short:'Supplies a voltage that can drive current around a closed circuit.'},
 switch:{name:'Switch',short:'Opens or closes the conducting path.'},
 lamp:{name:'Lamp',short:'Transfers electrical energy into light and heat.'},
 resistor:{name:'Resistor',short:'Limits the current for a given applied voltage.'}
};
export function createAssemblyState(ids){
 const slots=Object.fromEntries(ids.map((id,i)=>[String.fromCharCode(65+i),ids[(i+1)%ids.length]]));
 const parts=Object.fromEntries(ids.map(id=>[id,{placed:false,explained:false,placementAttempts:0,explanationAttempts:0}]));
 let pending=null;
 return {slots,parts,get pending(){return pending;},get complete(){return ids.every(id=>parts[id].explained);},
  place(id,slot){const part=parts[id];if(!part||pending||part.placed||!Object.hasOwn(slots,slot))return{accepted:false};part.placementAttempts++;const correct=slots[slot]===id;if(correct){part.placed=true;pending=id;}return{accepted:true,correct};},
  explain(correct){if(!pending)return{accepted:false};const part=parts[pending];part.explanationAttempts++;if(correct){part.explained=true;pending=null;}return{accepted:true,correct};},
  report(){return{score:Object.values(parts).reduce((n,p)=>n+(p.placed&&p.placementAttempts===1?1:0)+(p.explained&&p.explanationAttempts===1?1:0),0),max:ids.length*2,completed:ids.filter(id=>parts[id].explained).length,parts:JSON.parse(JSON.stringify(parts))};}
 };
}
