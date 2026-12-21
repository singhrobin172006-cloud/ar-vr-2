export function mountConceptStory(lesson,selectPart){
 const host=document.querySelector('#concept-story');if(!host)return;
 const ids=(lesson.guided_flow||Object.keys(lesson.structures||{})).filter(id=>id!=='overview'&&lesson.structures[id]).slice(0,6);
 host.replaceChildren();const lead=document.createElement('span');lead.textContent='CONCEPT STORY';host.append(lead);
 ids.forEach((id,index)=>{const b=document.createElement('button');b.type='button';b.dataset.storyPart=id;b.title=lesson.structures[id].name;b.setAttribute('aria-label',`Step ${index+1}: ${lesson.structures[id].name}`);b.innerHTML=`<i>${index+1}</i><em>${lesson.structures[id].name}</em>`;b.onclick=()=>selectPart(id);host.append(b);});
 const update=id=>host.querySelectorAll('[data-story-part]').forEach(b=>b.setAttribute('aria-current',String(b.dataset.storyPart===id)));
 window.addEventListener('smartclass-structure',event=>update(event.detail.id));update(ids[0]);
}
