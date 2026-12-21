const vocabulary={Biology:'material or signal',Chemistry:'particles and change',Physics:'force or energy',Geography:'movement and effect',Mathematics:'reasoning'};

export function mountTraceJourney(lesson,selectPart){
 const host=document.querySelector('#trace-journey');
 if(!host)return;
 const ids=(lesson.guided_flow||Object.keys(lesson.structures||{})).filter(id=>id!=='overview'&&lesson.structures[id]);
 if(ids.length<2){host.hidden=true;return;}
 host.hidden=false;
 let timer=null,index=0;
 host.classList.add('is-collapsed');
 host.innerHTML=`
  <button class="trace-collapse" type="button" aria-expanded="false"><span aria-hidden="true">✦</span> Trace model</button>
  <div class="trace-body">
   <button class="trace-close" type="button" aria-label="Close trace panel">×</button>
   <div class="trace-head"><div><span>TRACE JOURNEY</span><h3>Follow the ${vocabulary[lesson.subject]||'idea'}</h3></div><button type="button" id="trace-play">▶ Start tracing</button></div>
   <ol class="trace-help"><li><b>1</b> Press Start</li><li><b>2</b> Watch each part highlight</li><li><b>3</b> Read its sticky note</li></ol>
   <div class="trace-route"><strong id="trace-start"></strong><i>→</i><strong id="trace-end"></strong></div>
   <p id="trace-position" role="status"></p><div id="trace-steps" class="trace-steps"></div>
  </div>`;
 host.querySelector('#trace-start').textContent='START · '+lesson.structures[ids[0]].name;
 host.querySelector('#trace-end').textContent='END · '+lesson.structures[ids.at(-1)].name;
 const buttons=new Map();
 for(const [i,id] of ids.entries()){
  const b=document.createElement('button');b.type='button';b.innerHTML=`<b>${i+1}</b><span>${lesson.structures[id].name}</span>`;b.title=`Trace step ${i+1}: ${lesson.structures[id].name}`;b.onclick=()=>{stop();show(i,true);};buttons.set(id,b);host.querySelector('#trace-steps').append(b);
 }
 function show(i,select=false){
  index=(i+ids.length)%ids.length;const id=ids[index],part=lesson.structures[id];
  const before=index?lesson.structures[ids[index-1]].name:'START',after=index<ids.length-1?lesson.structures[ids[index+1]].name:'END';
  host.querySelector('#trace-position').innerHTML=`<b>Step ${index+1} of ${ids.length}: ${part.name}</b><br><span>${before} → <strong>${part.name}</strong> → ${after}</span>`;
  buttons.forEach((b,key)=>b.setAttribute('aria-current',String(key===id)));
  if(select)selectPart(id);
 }
 function stop(){const wasActive=Boolean(timer);if(timer)clearInterval(timer);timer=null;host.querySelector('#trace-play').textContent='▶ Start tracing';host.querySelector('#trace-play').setAttribute('aria-pressed','false');if(wasActive)window.dispatchEvent(new CustomEvent('smartclass-trace-state',{detail:{active:false}}));}
 function play(){if(timer){stop();return;}show(0,true);window.dispatchEvent(new CustomEvent('smartclass-trace-state',{detail:{active:true}}));host.querySelector('#trace-play').textContent='■ Stop trace';host.querySelector('#trace-play').setAttribute('aria-pressed','true');timer=setInterval(()=>{if(index===ids.length-1){stop();return;}show(index+1,true);},2200);}
 host.querySelector('#trace-play').onclick=play;
 const launcher=host.querySelector('.trace-collapse');
 function setOpen(open){
  host.classList.toggle('is-collapsed',!open);host.classList.toggle('trace-open',open);
  launcher.setAttribute('aria-expanded',String(open));
  if(open){host.classList.remove('trace-arrive');void host.offsetWidth;host.classList.add('trace-arrive');host.querySelector('#trace-play').focus({preventScroll:true});}
  else{stop();launcher.focus({preventScroll:true});}
 }
 launcher.onclick=()=>setOpen(true);
 host.querySelector('.trace-close').onclick=()=>setOpen(false);
 window.addEventListener('keydown',event=>{if(event.key==='Escape'&&!host.classList.contains('is-collapsed'))setOpen(false);});
 window.addEventListener('smartclass-structure',event=>{const i=ids.indexOf(event.detail.id);if(i>=0)show(i,false);});
 show(0,false);
}
