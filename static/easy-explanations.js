// Keep full scientific wording available alongside a shorter classroom explanation.
const optics={
 overview:'The lines show where light travels. A converging lens brings parallel rays together. A diverging lens spreads them apart.',
 converging:'This lens is thicker in the middle. It bends parallel light rays towards one meeting point, called the focus.',
 diverging:'This lens is thinner in the middle. It spreads parallel light rays apart.',
 real:'Light rays actually meet here after passing through the converging lens. This is a real focus.',
 virtual:'Extend the spreading rays backwards along the dotted lines. They seem to come from this point, but light does not actually meet here.',
 incident:'This is the light travelling towards a surface. Watch where it hits the mirror or lens first.',
 mirror:'A mirror reflects light: the light bounces back. The angle at which it arrives equals the angle at which it leaves, measured from a line at right angles to the mirror.',
 lens:'A converging lens is thicker in the middle. It bends parallel light rays towards a meeting point called the focus.',
 refraction:'Light changes speed when it enters a different material, such as glass or water. If it enters at an angle, its path usually bends. This bending is called refraction.'
};
const replacements=[[/energy propagation/gi,'energy travelling'],[/refractive index/gi,'refractive index (how much a material slows light)'],[/contracts/gi,'squeezes'],[/\bdeoxygenated blood/gi,'blood with less oxygen'],[/\boxygenated blood/gi,'blood carrying oxygen'],[/systemic circulation/gi,'blood flow around the body'],[/pulmonary circulation/gi,'blood flow between the heart and lungs'],[/torque/gi,'turning effect'],[/rotational mechanical energy/gi,'energy of rotation'],[/potential difference/gi,'voltage'],[/perpendicular/gi,'at right angles'],[/approximately/gi,'about'],[/illustrates/gi,'shows'],[/demonstrates/gi,'shows'],[/utilises|utilizes/gi,'uses']];
export function easyExplanation(lessonId,id,part){
 if(lessonId==='optics-basics'&&optics[id])return optics[id];
 let text=part.easy || part.detail || part.short || '';
 for(const [pattern,value] of replacements)text=text.replace(pattern,value);
 const sentences=text.split(/(?<=[.!?])\s+(?=[A-Z])/);
 return sentences.slice(0,3).join(' ').trim();
}
