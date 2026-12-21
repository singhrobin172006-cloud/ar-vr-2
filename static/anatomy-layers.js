const organs=new Set(['heart-anatomy','brain-anatomy','lung-anatomy','digestive-system','nephron','male-reproduction','female-reproduction','human-eye','skeletal-system']);
const journeyGuides={
 'heart-anatomy':[{kind:'Blood',start:'Body tissues',route:'Venae cavae → right atrium → right ventricle → pulmonary artery → lungs',end:'Pulmonary veins → left atrium → left ventricle → aorta → body'},{kind:'Signal',start:'Sinoatrial node and autonomic input',route:'Atrial muscle → atrioventricular node → conducting bundle',end:'Purkinje network activates ventricular muscle'}],
 'brain-anatomy':[{kind:'Blood',start:'Carotid and vertebral arteries',route:'Cerebral arteries → smaller arterioles → capillary beds',end:'Cerebral veins → venous sinuses → jugular veins'},{kind:'Signal',start:'Sensory receptors',route:'Sensory pathways → connected brain regions',end:'Motor or autonomic output'}],
 'lung-anatomy':[{kind:'Blood',start:'Right ventricle',route:'Pulmonary arteries → arteriole branches → capillaries around alveoli',end:'Pulmonary veins → left atrium'},{kind:'Signal',start:'Breathing centres in brainstem',route:'Motor nerves → respiratory muscles; autonomic nerves → airways',end:'Diaphragm and airway response'}],
 'digestive-system':[{kind:'Blood',start:'Arterial branches from the aorta',route:'Stomach and intestinal capillaries → hepatic portal vein',end:'Liver → hepatic veins → vena cava'},{kind:'Signal',start:'Brain and enteric sensory neurons',route:'Autonomic nerves and enteric plexuses along the gut',end:'Muscle and gland response'}],
 'nephron':[{kind:'Blood',start:'Renal artery',route:'Afferent arteriole → glomerular capillaries → efferent arteriole',end:'Peritubular capillaries → renal vein'},{kind:'Filtrate',start:'Bowman’s capsule',route:'Proximal tubule → loop of Henle → distal tubule',end:'Collecting duct'}],
 'human-eye':[{kind:'Blood',start:'Ophthalmic and retinal arteries',route:'Retinal and choroidal capillary beds',end:'Retinal veins → ophthalmic veins'},{kind:'Signal',start:'Photoreceptors in retina',route:'Retinal neurons → optic nerve',end:'Visual pathways in the brain'}],
 'skeletal-system':[{kind:'Blood',start:'Nutrient arteries',route:'Bone vessels → marrow and compact-bone capillaries',end:'Nutrient veins'},{kind:'Signal',start:'Sensory and motor nerves',route:'Peripheral nerve branches beside vessels',end:'Bone, joint and muscle response'}],
 'male-reproduction':[{kind:'Blood',start:'Iliac and gonadal arterial branches',route:'Organ capillary beds',end:'Venous drainage to iliac and gonadal veins'},{kind:'Signal',start:'Spinal autonomic centres',route:'Pelvic autonomic nerve pathways',end:'Smooth muscle and gland response'}],
 'female-reproduction':[{kind:'Blood',start:'Uterine and ovarian arteries',route:'Organ capillary beds',end:'Uterine and ovarian veins'},{kind:'Signal',start:'Spinal autonomic and sensory pathways',route:'Pelvic nerve plexuses',end:'Organ and smooth-muscle response'}]
};
export function createAnatomyLayers(T,root,id,getMeshes){
 const neuralOnly=['neuron','reflex-arc'].includes(id),enabled=organs.has(id)||neuralOnly;
 if(!enabled)return {enabled:false,update(){}};
 const nerves=new T.Group(),blood=new T.Group();root.add(nerves,blood);nerves.visible=blood.visible=false;
 const tracks=[],saved=new Map();let inside=false,showNerves=false,showBlood=false;
 function route(group,points,color,r=.018,dots=5){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const tube=new T.Mesh(new T.TubeGeometry(curve,100,r,12,false),new T.MeshPhysicalMaterial({color,roughness:.3,clearcoat:.34,clearcoatRoughness:.2,emissive:color,emissiveIntensity:.1,transparent:true,opacity:.94,depthTest:false}));tube.renderOrder=10;group.add(tube);const particles=[];for(let i=0;i<dots;i++){const p=new T.Mesh(new T.SphereGeometry(r*2.35,14,10),new T.MeshBasicMaterial({color,toneMapped:false,depthTest:false}));p.renderOrder=11;group.add(p);particles.push(p);}tracks.push({curve,particles,group});return curve;}
 let neural=[[[0,1.6,.3],[0,.8,.35],[.15,.1,.4],[-.4,-.8,.4]],[[0,.8,.35],[-.65,.4,.4],[-1,.1,.35]],[[.1,.2,.4],[.7,-.3,.4],[1,-.7,.3]]];
 let arteries=[[[-.25,1.6,.25],[-.35,.9,.3],[-.55,.3,.3],[-.8,-.6,.3]],[[.2,1.5,.2],[.35,.7,.3],[.7,.1,.35],[.8,-.8,.3]]];
 let veins=arteries.map(p=>p.map(([x,y,z])=>[x+.13,y,z-.08]).reverse());
 if(id==='heart-anatomy'){
  neural=[[[.1,1.7,.3],[-.4,1.1,.4],[-.55,.6,.48],[-.35,-.5,.48]],[[.7,1.5,.25],[.7,.6,.45],[.45,-.6,.48]]];
  arteries=[[[1.35,1.2,.35],[.6,.65,.45],[.55,-.35,.48],[.4,.15,.48],[.5,1.15,.38],[.3,1.5,.3]]];
  veins=[[[-1.2,1.3,.35],[-.6,.65,.45],[-.55,-.35,.48],[-.3,.1,.48],[-.2,1,.35],[-1.2,1.2,.3]]];
 }else if(id==='brain-anatomy'){
  neural=[[[0,-1.45,.3],[0,-.6,.4],[-.3,0,.5],[-1,.65,.45]],[[0,-.6,.4],[.3,0,.5],[1,.6,.45]],[[0,-.3,.5],[.1,.5,.55],[.3,1.2,.4]]];
  arteries=[[[-.1,-1.4,.35],[-.2,-.4,.5],[-.7,.2,.55],[-1.1,.6,.4]],[[.1,-1.4,.35],[.2,-.4,.5],[.8,.3,.55],[1.1,.7,.4]]];veins=arteries.map(p=>p.map(([x,y,z])=>[x+.1,y,z-.1]).reverse());
 }else if(id==='lung-anatomy'){
  neural=[[[0,1.45,.35],[0,.7,.4],[-.5,.3,.45],[-.9,-.7,.4]],[[0,.7,.4],[.5,.3,.45],[.9,-.7,.4]]];
  veins=[[[0,-1.3,.4],[-.15,.2,.45],[-.6,.4,.5],[-1,-.4,.4]],[[0,-1.3,.4],[.15,.2,.45],[.6,.4,.5],[1,-.4,.4]]];arteries=veins.map(p=>p.map(([x,y,z])=>[x+.12,y,z+.08]).reverse());
 }else if(id==='nephron'){
  neural=[[[-1.6,1.3,.3],[-1.3,1,.35],[-.95,.8,.45]]];arteries=[[[-1.7,.9,.3],[-1.1,.85,.4],[-.7,.8,.4],[.15,.3,.3],[.25,-1,.3]]];veins=[[[.4,-1,.35],[.5,.2,.35],[.7,.7,.3],[1.6,.9,.3]]];
 }else if(id==='human-eye'){
  neural=[[[.9,0,.4],[1.3,0,.35],[1.7,-.15,.2]],[[.85,0,.4],[.4,.5,.65],[0,.7,.7]],[[.85,0,.4],[.4,-.5,.65],[0,-.7,.7]]];arteries=[[[1.6,.08,.3],[.9,.1,.45],[.4,.55,.7],[-.2,.75,.6]]];veins=[[[-.2,-.75,.6],[.4,-.55,.7],[.9,-.1,.45],[1.6,-.08,.3]]];
 }else if(id==='digestive-system'){
  neural=[[[.1,1.45,.3],[.18,.8,.35],[.4,.35,.4],[.1,-.1,.4]],[[.1,-.1,.4],[-.4,-.35,.42],[.4,-.55,.42],[-.4,-.8,.42],[.2,-1,.4]]];
  arteries=[[[.05,1.1,.3],[.05,.3,.35],[-.15,-.1,.4],[-.5,-.5,.4]],[[.05,.3,.35],[.55,.3,.4],[.4,-.1,.4]],[[.05,.3,.35],[-.4,.6,.4],[-.85,.6,.35]]];
  veins=[[[-.5,-.8,.4],[.4,-.6,.4],[.2,-.15,.45],[-.4,.4,.4],[-.7,.6,.35]],[[-.7,.6,.35],[-.2,.85,.35],[0,1.3,.3]]];
 }else if(id==='male-reproduction'){
  neural=[[[-.15,1.2,.3],[-.2,.5,.35],[0,.15,.4],[.1,-.5,.4],[.3,-1.2,.4]],[[0,.15,.4],[-.55,-.8,.35],[-.62,-1.2,.3]],[[0,.15,.4],[.55,-.8,.35],[.62,-1.2,.3]]];
  arteries=[-1,1].map(s=>[[s*.4,1.4,.25],[s*.75,.45,.3],[s*.7,-.6,.35],[s*.62,-1.2,.3]]);veins=arteries.map(p=>p.map(([x,y,z])=>[x+.1,y,z-.06]).reverse());
 }else if(id==='female-reproduction'){
  neural=[[[-.1,1.1,.3],[-.25,.4,.35],[0,-.3,.4],[0,-.9,.35]],[[0,.35,.4],[-.6,.5,.35],[-1.1,.4,.3]],[[0,.35,.4],[.6,.5,.35],[1.1,.4,.3]]];
  arteries=[-1,1].map(s=>[[s*.7,1.2,.25],[s*1.12,.4,.3],[s*.55,.15,.35],[s*.2,-.4,.35]]);veins=arteries.map(p=>p.map(([x,y,z])=>[x+.08,y,z-.06]).reverse());
 }else if(id==='skeletal-system'){
  neural=[[[0,1.45,.3],[0,.7,.35],[0,-.1,.35],[0,-.5,.3]],...[-1,1].flatMap(s=>[[[0,.65,.35],[s*.65,.6,.35],[s*.95,0,.3],[s*1.05,-.45,.3]],[[0,-.5,.3],[s*.3,-.8,.3],[s*.35,-1.35,.25],[s*.4,-1.65,.2]]])];
  arteries=[-1,1].map(s=>[[0,.7,.4],[s*.25,-.2,.4],[s*.3,-.8,.35],[s*.35,-1.6,.25]]);veins=arteries.map(p=>p.map(([x,y,z])=>[x+.08,y,z-.06]).reverse());
 }else if(neuralOnly){
  neural=id==='neuron'?[[[-1.3,.3,.15],[-.8,0,.25],[0,0,.25],[.8,0,.2],[1.5,.3,.2]]]:[[[-1.6,.7,.2],[-.8,1,.25],[0,.55,.35],[.1,.1,.35],[.8,-.1,.25],[1.5,-.55,.2]]];
 }
 neural.forEach(p=>{route(nerves,p,0xd2ac42,.022,5);const end=p.at(-1);for(const s of [-1,1])route(nerves,[p.at(-2),end,[end[0]+s*.25,end[1]-.18,end[2]-.04]],0xe3c35c,.009,2);});
 if(!neuralOnly){
  arteries.forEach(p=>{route(blood,p,0xc44f65,.029,7);const end=p.at(-1);for(const s of [-1,1])route(blood,[p.at(-2),end,[end[0]+s*.28,end[1]-.2,end[2]+.02]],0xd76974,.011,3);});
  veins.forEach(p=>{route(blood,p,0x407fa9,.027,7);const end=p.at(-1);for(const s of [-1,1])route(blood,[p.at(-2),end,[end[0]+s*.25,end[1]+.18,end[2]-.03]],0x5898bb,.01,3);});
 }
 function fade(){if(!inside||id==='heart-anatomy')return;for(const mesh of getMeshes()){if(mesh.userData.conceptHotspot)continue;for(const mat of Array.isArray(mesh.material)?mesh.material:[mesh.material]){if(!saved.has(mat))saved.set(mat,{opacity:mat.opacity,transparent:mat.transparent,depthWrite:mat.depthWrite});if(!mat.transparent)mat.needsUpdate=true;mat.transparent=true;mat.opacity=Math.min(saved.get(mat).opacity,.18);mat.depthWrite=false;}}}
 function restore(){for(const [mat,state] of saved){if(mat.transparent!==state.transparent)mat.needsUpdate=true;Object.assign(mat,state);}saved.clear();}
 const note=neuralOnly?'Yellow pulses trace a simplified nerve-signal route. This is a teaching overlay, not a complete neural network.':id==='heart-anatomy'?'Cutaway chambers and valves are simplified teaching geometry. Yellow shows nerve-control routes. Blue traces oxygen-poor blood towards the lungs; red traces oxygen-rich blood towards the body. Routes are conceptual, not a vascular scan.':id==='nephron'?'Yellow marks a simplified nerve-control route. Red and blue show blood supply and return. Blood stays in vessels; the separate yellow tubule flow represents filtrate, not blood.':'Yellow shows simplified nerve routes; red and blue show blood supply and return. Transparent surfaces reveal these conceptual pathways. This is not a complete or precisely mapped nerve/vessel reconstruction.';
 return {enabled:true,hasBlood:!neuralOnly,hasInside:!neuralOnly,note,journeys:journeyGuides[id]||[],
  setInside(value){inside=value;if(!inside)restore();else fade();},
  setNerves(value){showNerves=value;},setBlood(value){showBlood=value;},
  update(t,separated){nerves.visible=showNerves&&!separated;blood.visible=showBlood&&!separated;fade();for(const track of tracks){if(!track.group.visible)continue;track.particles.forEach((p,i)=>p.position.copy(track.curve.getPointAt((t*.13+i/track.particles.length)%1)));}}
 };
}
