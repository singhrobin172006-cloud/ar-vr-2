export function modelKit(T,root,register){
 const animations=[];const glass={transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide};
 function mesh(g,c,id,p=[0,0,0],s=[1,1,1],options={}){const m=new T.Mesh(g,new T.MeshPhysicalMaterial({color:c,roughness:.4,metalness:.05,clearcoat:.2,...options}));m.position.set(...p);m.scale.set(...s);m.castShadow=true;m.receiveShadow=true;root.add(m);register(m,id,c);return m;}
 const ball=(r,c,id,p,s,o)=>mesh(new T.SphereGeometry(r,32,24),c,id,p,s,o);
 const box=(s,c,id,p,o)=>mesh(new T.BoxGeometry(...s),c,id,p,undefined,o);
 function rod(a,b,r,c,id){const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u);const m=mesh(new T.CylinderGeometry(r,r,d.length(),20),c,id);m.position.copy(u).add(v).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;}
 function tube(points,c,id,r=.04,closed=false){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed,'centripetal');mesh(new T.TubeGeometry(curve,Math.max(40,points.length*10),r,10,closed),c,id);return curve;}
 function stream(curve,c,id,n=5,speed=.15){const dots=Array.from({length:n},()=>ball(.045,c,id));animations.push(t=>dots.forEach((d,i)=>d.position.copy(curve.getPointAt((t*speed+i/n)%1))));return dots;}
 function ring(r,c,id,p=[0,0,0],thickness=.025){return mesh(new T.TorusGeometry(r,thickness,10,64),c,id,p);}
 function label(text,p,width=1.4){if(typeof document==='undefined')return;const canvas=document.createElement('canvas');canvas.width=512;canvas.height=100;const ctx=canvas.getContext('2d');ctx.fillStyle='#f5fafc';ctx.fillRect(0,0,512,100);ctx.fillStyle='#244b60';ctx.font='600 48px sans-serif';ctx.textAlign='center';ctx.fillText(text,256,66,490);const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;const sprite=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,toneMapped:false}));sprite.position.set(...p);sprite.scale.set(width,width/5.12,1);sprite.userData.classroomAssemblyOnly=true;root.add(sprite);return sprite;}
 function arrow(a,b,c,id,r=.025){rod(a,b,r,c,id);const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u).normalize();const head=mesh(new T.ConeGeometry(r*3.4,.17,16),c,id);head.position.copy(v);head.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d);return head;}
 return {mesh,ball,box,rod,tube,stream,ring,label,arrow,glass,animations,done:()=>({label:'Pause demonstration',animate:t=>animations.forEach(f=>f(t))})};
}
