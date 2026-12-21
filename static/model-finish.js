// Apply once per material; preserve maps, alpha and deliberately metallic surfaces.
export function finishMaterial(material){
  if(!material || material.userData?.smartclassFinished || !(material.isMeshStandardMaterial||material.isMeshPhysicalMaterial))return;
  material.userData.smartclassFinished=true;
  material.color?.multiplyScalar(material.transparent ? .96 : .84);
  material.roughness=Math.max(.16,Math.min(.48,Number.isFinite(material.roughness)?material.roughness:.38));
  material.metalness=Math.max(0,Math.min(.82,Number.isFinite(material.metalness)?material.metalness:0));
  material.envMapIntensity=Math.max(1.05,material.envMapIntensity||0);
  material.flatShading=false;
  if(material.normalMap&&material.normalScale)material.normalScale.multiplyScalar(1.08);
  if(material.emissiveIntensity)material.emissiveIntensity*=.72;
  if(material.isMeshPhysicalMaterial){
    material.clearcoat=Math.max(material.clearcoat,.32);
    material.clearcoatRoughness=Math.min(material.clearcoatRoughness||.28,.28);
    if('sheen' in material)material.sheen=Math.max(material.sheen||0,.12);
    if(material.sheenColor)material.sheenColor.copy(material.color).lerp({r:1,g:1,b:1},.22);
  }
  material.needsUpdate=true;
}
