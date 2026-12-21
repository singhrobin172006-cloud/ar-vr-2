import * as THREE from './vendor/three/build/three.module.min.js';
import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { finishMaterial } from './model-finish.js';
const canvas=document.querySelector('#landing-scene');
const stage=canvas.parentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
const motionButton=document.querySelector('#motion-toggle');
function syncMotion(){document.body.classList.toggle('motion-paused',paused);motionButton.setAttribute('aria-pressed',String(paused));motionButton.textContent=paused?'Play motion':'Pause motion';motionButton.setAttribute('aria-label',paused?'Play decorative animation':'Pause decorative animation');}
motionButton.addEventListener('click',()=>{paused=!paused;syncMotion();});
reduced.addEventListener('change',()=>{paused=reduced.matches;syncMotion();});syncMotion();
try {
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(35,1,.1,40);camera.position.set(0,.2,6.8);
  scene.add(new THREE.HemisphereLight(0xffffff,0x8ea4b1,1.5));
  for(const [position,intensity] of [[[-4,5,5],2.5],[[4,1,-3],1.4]]){const light=new THREE.DirectionalLight(0xffffff,intensity);light.position.set(...position);scene.add(light);}
  const model=new THREE.Group();scene.add(model);
  const orbit=new THREE.Group();scene.add(orbit);orbit.position.y=.2;
  for(let i=0;i<3;i++){
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.65+i*.12,.008,8,128),new THREE.MeshBasicMaterial({color:i===1?0x8a89ba:0x71a7b8,transparent:true,opacity:.45}));
    ring.rotation.set(.5+i*.55,.3+i*.7,.2);orbit.add(ring);
    const dot=new THREE.Mesh(new THREE.SphereGeometry(.045,16,12),new THREE.MeshStandardMaterial({color:i===1?0x8e7cab:0x3291a0,emissive:0x3a7686,emissiveIntensity:.2}));
    dot.userData.orbitRing=ring;orbit.add(dot);
  }
  const stars=new THREE.BufferGeometry(),positions=[];
  for(let i=0;i<65;i++){const a=i*2.39996,r=1.8+(i%7)*.13;positions.push(Math.cos(a)*r,Math.sin(a)*r,(i%5-2)*.25);}
  stars.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  const dust=new THREE.Points(stars,new THREE.PointsMaterial({color:0x729eaf,size:.025,transparent:true,opacity:.6}));scene.add(dust);
  const fallback=new THREE.Group();model.add(fallback);
  for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.1,.024,12,100),new THREE.MeshStandardMaterial({color:0x5a9eae,metalness:.3,roughness:.3}));ring.rotation.set(i*.9,i*.6,0);fallback.add(ring);}
  fallback.add(new THREE.Mesh(new THREE.SphereGeometry(.3,32,24),new THREE.MeshStandardMaterial({color:0xca858d,roughness:.35})));
  new GLTFLoader().load('/model-assets/human-heart.glb',gltf=>{
    gltf.scene.traverse(object=>{if(object.isMesh)(Array.isArray(object.material)?object.material:[object.material]).forEach(finishMaterial);});
    const bounds=new THREE.Box3().setFromObject(gltf.scene),centre=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
    const scale=2.45/Math.max(size.x,size.y,size.z);
    gltf.scene.position.copy(centre).multiplyScalar(-scale);gltf.scene.scale.setScalar(scale);
    fallback.visible=false;model.add(gltf.scene);
  },undefined,()=>{document.querySelector('#hero-model-title').textContent='Explore a world of science';});
  let x=0,y=0,time=0;const clock=new THREE.Clock();
  stage.addEventListener('pointermove',event=>{const r=stage.getBoundingClientRect();x=(event.clientX-r.left)/r.width-.5;y=(event.clientY-r.top)/r.height-.5;});
  stage.addEventListener('pointerleave',()=>{x=0;y=0;});
  new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}).observe(stage);
  renderer.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05);if(!document.hidden&&!paused)time+=dt;model.rotation.y=-.35+Math.sin(time*.22)*.32+(paused?0:x*.3);model.rotation.x=paused?0:y*.12;model.position.y=.25+Math.sin(time*.7)*.06;model.scale.setScalar(1+Math.sin(time*2.5)*.009);orbit.rotation.y=Math.sin(time*.16)*.14;dust.rotation.z=time*.025;orbit.children.filter(o=>o.userData.orbitRing).forEach((dot,i)=>{const ring=dot.userData.orbitRing,a=time*.45+i*2.1,r=ring.geometry.parameters.radius;dot.position.set(Math.cos(a)*r,Math.sin(a)*r,0).applyEuler(ring.rotation);});if(!document.hidden)renderer.render(scene,camera);});
} catch(error) {
  document.querySelector('#hero-model-title').textContent='Explore interactive lessons';
  canvas.hidden=true;
}
