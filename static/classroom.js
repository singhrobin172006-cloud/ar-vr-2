import {mountTraceJourney} from './trace-journey.js';
import { easyExplanation } from './easy-explanations.js';
import { createAnatomyLayers } from './anatomy-layers.js';
import { createModelExploder } from './model-exploder.js';
import { buildExtendedModel } from './extended-models.js';
import { finishMaterial } from './model-finish.js';
import { mountClassroomActivities } from './classroom-activities.js';
const structures = {
  overview: { name: 'Blood circulation', short: 'A one-way loop through the heart, lungs, and body.', detail: 'The right side sends oxygen-poor blood to the lungs. After picking up oxygen, blood returns to the left side, which pumps it around the body.', flow: 'Right heart → lungs → left heart → body', kicker: 'THE BIG PICTURE', analogy: 'Think of the heart as two pumps connected in series: one serves the lungs, and one serves the rest of the body.' },
  aorta: { name: 'Aorta', short: "The body's largest artery.", detail: 'The aorta carries oxygen-rich blood away from the left ventricle and distributes it to the body.', flow: 'Left ventricle → aorta → body', kicker: 'OUTBOUND ROUTE', analogy: 'It is like the main highway leaving the heart, with smaller roads branching off to organs.' },
  'right-atrium': { name: 'Right atrium', short: 'Receives oxygen-poor blood returning from the body.', detail: 'Blood enters the right atrium through the venae cavae, then passes through a valve into the right ventricle.', flow: 'Body → venae cavae → right atrium', kicker: 'RETURNING BLOOD', analogy: 'Picture a collection room that receives returning mail before routing it onward.' },
  'left-atrium': { name: 'Left atrium', short: 'Receives oxygen-rich blood from the lungs.', detail: 'Pulmonary veins bring oxygen-rich blood into the left atrium. It then flows through a valve into the left ventricle.', flow: 'Lungs → pulmonary veins → left atrium', kicker: 'OXYGEN ARRIVES', analogy: 'It is the arrival lounge for freshly oxygenated blood coming back from the lungs.' },
  'right-ventricle': { name: 'Right ventricle', short: 'Pumps blood from the heart to the lungs.', detail: 'The right ventricle sends oxygen-poor blood through the pulmonary artery to the lungs, where gas exchange adds oxygen.', flow: 'Right ventricle → pulmonary artery → lungs', kicker: 'TO THE LUNGS', analogy: 'This pump sends blood to a service station: the lungs.' },
  'left-ventricle': { name: 'Left ventricle', short: 'Pumps oxygen-rich blood out to the body.', detail: 'The thick-walled left ventricle contracts to send oxygen-rich blood into the aorta and through the systemic circulation.', flow: 'Left atrium → left ventricle → aorta', kicker: 'TO THE BODY', analogy: 'It is the high-pressure pump that sends supplies from a central depot across a large city.' },
};

const biologyProcessGuides = {
  'heart-anatomy': {
    label: 'blood flow',
    note: 'Blue shows oxygen-poor blood traveling to the lungs; red shows oxygen-rich blood returning to the body. This simplified route is an overlay, not vessel geometry.',
  },
  'brain-anatomy': {
    label: 'nerve signals',
    note: 'Glowing pulses show a simplified signal traveling from the brain stem through branches of the brain. The paths are teaching guides, not mapped nerves in the source model.',
    routes: [
      { color: 0x9b83ff, points: [[0,-1.35,.94],[.05,-.95,1.02],[-.18,-.52,1.05],[-.12,-.14,1.08],[-.54,.2,1.02],[-1.05,.34,.94]], count: 7 },
      { color: 0x73dcff, points: [[-.12,-.14,1.08],[.24,.18,1.08],[.68,.42,1.01],[1.08,.72,.92]], count: 6 },
      { color: 0xc7a2ff, points: [[.16,-.52,1.04],[.52,-.72,.98],[.91,-.98,.9]], count: 5 },
    ],
    labels: [{ text: 'NEURAL SIGNAL', color: 0xa99aff, position: [0,1.42,.92] }],
  },
  'lung-anatomy': {
    label: 'breathing',
    note: 'Blue pulses follow inhaled air down the airway; coral pulses mark the simplified oxygen and carbon dioxide exchange in the lungs.',
    routes: [
      { color: 0x68dfff, points: [[0,1.48,.95],[0,1.05,1.02],[0,.62,1.07],[-.2,.3,1.08],[-.48,.02,1.02],[-.75,-.5,.96]], count: 7 },
      { color: 0x68dfff, points: [[0,.62,1.07],[.2,.3,1.08],[.48,.02,1.02],[.75,-.5,.96]], count: 7 },
      { color: 0xff8794, points: [[-.75,-.5,.96],[-.58,-.05,1.02],[-.26,.22,1.06],[0,.55,1.07],[.26,.22,1.06],[.58,-.05,1.02],[.75,-.5,.96]], count: 5 },
    ],
    labels: [{ text: 'AIR IN · GAS EXCHANGE', color: 0x75dfff, position: [0,-1.16,.88] }],
  },
  'skeletal-system': {
    label: 'blood supply',
    note: 'The moving red and blue dots illustrate blood supplying body tissues and bone marrow. This broad teaching path is not a vessel map of the skeleton model.',
    routes: [
      { color: 0x63baff, points: [[0,1.3,.96],[0,.82,1.05],[0,.3,1.1],[0,-.28,1.08],[0,-.85,.98],[0,-1.42,.86]], count: 7 },
      { color: 0xff7185, points: [[0,-1.42,.86],[.3,-.92,.98],[.48,-.25,1.05],[.66,.42,1.02],[.28,.95,.96],[0,1.3,.96]], count: 7 },
      { color: 0xff7185, points: [[.04,.3,1.1],[-.45,.64,1.03],[-.92,.82,.96],[-1.28,.65,.88]], count: 5 },
    ],
    labels: [{ text: 'ILLUSTRATIVE CIRCULATION', color: 0xff91a0, position: [0,-1.75,.78] }],
  },
  'human-eye': {
    label: 'trace light',
    note: 'A yellow pulse traces light entering the eye, passing through the lens, and reaching the retina. This simplified ray is an overlay, not a ray-traced source model.',
    routes: [
      { color: 0xffd76d, points: [[-1.55,0,.82],[-1.02,0,.98],[-.46,0,1.1],[.05,0,1.13],[.54,0,1.08],[1.14,0,.9],[1.46,0,.78]], count: 9 },
    ],
    labels: [{ text: 'LIGHT → RETINA', color: 0xffdc7a, position: [0,.68,.95] }],
  },
  'cell-structure': {
    label: 'cell transport',
    note: 'Glowing particles follow a simplified path from the cell boundary toward the nucleus and mitochondrion to show how materials move inside a cell.',
    routes: [
      { color: 0x74e4bd, points: [[-1.28,.54,.88],[-.92,.72,1.02],[-.47,.58,1.1],[0,.18,1.13],[.42,-.2,1.08],[.78,-.54,.98]], count: 8 },
      { color: 0x70dfff, points: [[1.23,.32,.84],[.92,.55,.98],[.48,.45,1.08],[.1,.12,1.12],[-.28,-.35,1.05],[-.72,-.66,.94]], count: 7 },
    ],
    labels: [{ text: 'CELL TRANSPORT', color: 0x78e8c2, position: [0,1.15,.82] }],
  },
  'dna-structure': {
    label: 'DNA pairing',
    note: 'Two colored pulses follow the DNA strands as matching base pairs join. This is a simplified teaching animation of pairing, not a complete replication simulation.',
    routes: [
      { color: 0x71dfff, points: [[-.36,-1.42,.9],[.42,-1.02,1.0],[.42,-.62,1.06],[-.36,-.2,1.1],[-.36,.2,1.1],[.42,.62,1.06],[.42,1.02,1.0],[-.36,1.42,.9]], count: 9 },
      { color: 0xff9b80, points: [[.36,-1.42,.9],[-.42,-1.02,1.0],[-.42,-.62,1.06],[.36,-.2,1.1],[.36,.2,1.1],[-.42,.62,1.06],[-.42,1.02,1.0],[.36,1.42,.9]], count: 9 },
    ],
    labels: [{ text: 'BASE-PAIR MATCHING', color: 0x83ddff, position: [0,1.76,.82] }],
  },
};

const $ = (selector) => document.querySelector(selector);
const world = $('#classroom-world');
function toggleLessonGuide(open){document.body.classList.toggle('guide-open',open);$('#lesson-menu').setAttribute('aria-expanded',String(open));}
$('#lesson-menu').addEventListener('click',()=>toggleLessonGuide(!document.body.classList.contains('guide-open')));
document.addEventListener('keydown',event=>{if(event.key==='Escape')toggleLessonGuide(false);});
const currentLessonId = document.body.dataset.lessonId || 'heart-anatomy';
let activeGrade = Number(new URLSearchParams(location.search).get('grade')) || 10;
function getLearnerId() {
  let learnerId = localStorage.getItem('smartclass-learner-id');
  if (!learnerId) {
    learnerId = crypto.randomUUID ? crypto.randomUUID() : `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    localStorage.setItem('smartclass-learner-id', learnerId);
  }
  return learnerId;
}
const roomStorageKey = 'smartclass-active-live-room';
let currentRoom = null;
let roomPollTimer = null;
let roomPollBusy = false;
let roomCursor = 0;
let challengeState = null;
let challengeTimer = null;
let selectedStructure = 'overview';
let lessonStructures = structures;
const visited = new Set(['overview']);
const recordedConceptVisits = new Set();
let lessonInfo = { id: 'heart-anatomy', title: 'Human heart anatomy', subject: 'Biology', duration_minutes: 12, intro: 'Explore the chambers and follow blood on its journey through the body.', model: { type: 'heart' } };
let guidedFlow = ['right-atrium', 'right-ventricle', 'left-atrium', 'left-ventricle', 'aorta', 'overview'];
let guidedStep = -1;
let guidedTimer = null;
let guidedPaused = false;
let sceneReady = false;
let xrSupport = { ar: false, vr: false };
let activeXRSession = null;
let modelActions = { reset: () => {}, rotate: () => {}, zoom: () => {}, experiment: () => {}, isolate: () => {}, toggleBiologyProcess: () => {}, challengeIds: () => [] };
let startedAt = Number(sessionStorage.getItem('smartclass-lesson-start'));
if (!startedAt || Date.now() - startedAt > 12 * 60 * 60 * 1000) {
  startedAt = Date.now();
  sessionStorage.setItem('smartclass-active-seconds', '0');
}
sessionStorage.setItem('smartclass-lesson-start', String(startedAt));
let activeSeconds = Number(sessionStorage.getItem('smartclass-active-seconds')) || 0;
let activeSegmentStarted = document.hidden ? null : Date.now();
function pauseActiveTime() {
  if (activeSegmentStarted === null) return;
  activeSeconds += Math.max(0, Math.floor((Date.now() - activeSegmentStarted) / 1000));
  sessionStorage.setItem('smartclass-active-seconds', String(activeSeconds));
  activeSegmentStarted = null;
}
function resumeActiveTime() { if (activeSegmentStarted === null && !document.hidden) activeSegmentStarted = Date.now(); }
document.addEventListener('visibilitychange', () => document.hidden ? pauseActiveTime() : resumeActiveTime());
window.addEventListener('pagehide', pauseActiveTime);

const lessonPromise = fetch(`/api/lesson/${encodeURIComponent(currentLessonId)}`)
  .then(response => response.ok ? response.json() : Promise.reject(new Error('Lesson information could not be loaded.')))
  .then(data => {
    lessonInfo = data;
    mountTraceJourney(data,id=>renderStructure(id,{traceStep:true}));
    lessonStructures = Object.fromEntries(Object.entries(data.structures || structures).map(([id, item]) => [id, { ...(data.id === 'heart-anatomy' ? structures[id] || {} : {}), ...item }]));
    guidedFlow = data.guided_flow || [...Object.keys(lessonStructures).filter(id => id !== 'overview'), 'overview'];
    lessonStructures = Object.fromEntries([...new Set(['overview', ...guidedFlow, ...Object.keys(lessonStructures)])].filter(id=>lessonStructures[id]).map(id=>[id,lessonStructures[id]]));
    $('#lesson-title').textContent = data.title;
    $('#lesson-duration').textContent = `${data.duration_minutes} min`;
    const requestedGrade = Number(new URLSearchParams(location.search).get('grade'));
    const commonTopic = new URLSearchParams(location.search).get('common') === '1';
    const grade = (commonTopic && [8,9,10].includes(requestedGrade)) || data.grades.includes(requestedGrade) ? requestedGrade : data.grades[0];
    activeGrade = grade;
    document.body.dataset.grade = grade;
    $('#lesson-subject').textContent = `Class ${grade} · ${data.subject}`;
    document.title = `${data.title} · Class ${grade} | SmartClass`;
    $('.crumb-current').textContent = `ICSE / Class ${grade} / ${data.subject}`;
    $('#lesson-intro').textContent = data.intro;
    const objectives = $('#learning-objectives');
    objectives.replaceChildren();
    (data.learning_objectives || []).forEach(objective => {
      const item = document.createElement('li');
      item.textContent = objective;
      objectives.append(item);
    });
    $('#model-heading').textContent = data.title.toUpperCase();
    $('#classroom-layout').setAttribute('aria-label', `${data.title} lesson`);
    $('#lesson-catalog-link').href = `/quiz?lesson=${encodeURIComponent(data.id)}`;
    $('#lesson-catalog-link small').textContent = `Take the ${data.quiz.length}-question quiz`;
    $('#classroom-footer-subject').textContent = `${data.subject.toUpperCase()} LAB`;
    renderRelatedLessons(data.related || []);
    const nav = $('#structure-list');
    const key = $('#model-part-key');
    const modelCanSelectParts = data.model?.kind === 'asset' || data.model?.kind === 'simulation';
    $('#model-inventory-details').hidden = data.model?.kind !== 'asset';
    $('#model-inventory-note').textContent = data.model?.kind === 'asset' ? 'Loading the source model inventory.' : 'This lesson uses an interactive Three.js teaching simulation.';
    key.hidden = true;
    nav.replaceChildren(); key.replaceChildren();
    const picker=$('#part-picker');picker.replaceChildren();
    const ordered=[['overview',lessonStructures.overview],...Object.entries(lessonStructures).filter(([id])=>id!=='overview')];
    ordered.filter(([,part])=>part).forEach(([id,part])=>picker.add(new Option(id==='overview'?'Whole model':part.name,id)));
    renderPartExplanations();
    $('#guided-tour small').textContent = `Follow ${data.title.toLowerCase()}`;
    const processGuide = biologyProcessGuides[data.id] || null;
    const processButton = $('#biology-process-toggle');
    processButton.hidden = !processGuide;
    if (processGuide) {
      processButton.innerHTML = `Animate ${processGuide.label} <span>↗</span>`;
      $('#biology-process-note').textContent = processGuide.note;
    }
    renderStructure(selectedStructure);
    resumeSavedRoom(data.id);
    return data;
  })
  .catch(() => lessonInfo);

const partSticky=$('#part-sticky-note'),partCalloutLine=$('#part-callout-line');
function depthExplanation(part){
  const detail=part.detail||part.short||'Study how this part contributes to the complete model.';
  const route=part.flow?` Follow the relationship: ${part.flow}.`:'';
  const challenge=lessonInfo.subject==='Biology'
    ? `Predict what would happen to the living system if ${part.name.toLowerCase()} were damaged or blocked.`
    : lessonInfo.subject==='Chemistry'
      ? `Predict how the particles, bonding or reaction would change if this component were altered.`
      : `Predict how the observable result changes when the related variable or component is changed.`;
  if(activeGrade===8)return {label:'CLASS 8 · FOUNDATION DEPTH',copy:`Identify its position, visible features and main function. ${part.short||detail}${route}`};
  if(activeGrade===9)return {label:'CLASS 9 · APPLIED DEPTH',copy:`Connect structure to mechanism: ${detail}${route} Use the model to explain cause and effect.`};
  return {label:'CLASS 10 · EXAM DEPTH',copy:`Mechanism: ${detail}${route} ${challenge}`};
}
function positionPartSticky(anchor,animate=false){
  if(!partSticky||!anchor)return;
  const rect=world.getBoundingClientRect(),localX=anchor.clientX-rect.left,localY=anchor.clientY-rect.top,topLimit=118,bottomLimit=rect.height-70;
  partSticky.style.width=`${Math.min(partSticky.classList.contains('trace-part-note')?300:370,rect.width-28)}px`;
  const width=partSticky.offsetWidth,height=partSticky.offsetHeight,traceNode=$('#trace-journey'),trace=traceNode&&!traceNode.classList.contains('is-collapsed')?traceNode.getBoundingClientRect():null;
  const clamp=(value,min,max)=>Math.max(min,Math.min(value,Math.max(min,max))),intersection=(x,y,w,h,r)=>{if(!r)return 0;const rx=r.left-rect.left,ry=r.top-rect.top;return Math.max(0,Math.min(x+w,rx+r.width)-Math.max(x,rx))*Math.max(0,Math.min(y+h,ry+r.height)-Math.max(y,ry));};
  const candidates=[[localX+48,localY-height*.48],[localX-width-48,localY-height*.48],[localX-width*.5,localY-height-52],[localX-width*.5,localY+52]].map(([x,y])=>{const left=clamp(x,14,rect.width-width-14),top=clamp(y,topLimit,bottomLimit-height),blocked=intersection(left,top,width,height,trace);return {left,top,score:blocked*20+Math.abs(left-x)+Math.abs(top-y)};}).sort((a,b)=>a.score-b.score);
  const {left,top}=candidates[0];
  partSticky.style.left=`${left}px`;partSticky.style.top=`${top}px`;partSticky.style.right='auto';
  if(partCalloutLine){const endX=clamp(localX,left,left+width),endY=clamp(localY,top,top+height),dx=endX-localX,dy=endY-localY;partCalloutLine.style.left=`${localX}px`;partCalloutLine.style.top=`${localY}px`;partCalloutLine.style.width=`${Math.hypot(dx,dy)}px`;partCalloutLine.style.transform=`rotate(${Math.atan2(dy,dx)}rad)`;partCalloutLine.hidden=false;}
  if(animate){partSticky.classList.remove('note-pop');void partSticky.offsetWidth;partSticky.classList.add('note-pop');}
}
function showPartSticky(id,anchor=null){
  if(!partSticky||id==='overview'||!lessonStructures[id]){if(partSticky)partSticky.hidden=true;if(partCalloutLine)partCalloutLine.hidden=true;return;}
  const part=lessonStructures[id];
  partSticky.scrollTop=0;
  $('#part-sticky-kicker').textContent=part.kicker||'SELECTED PART';
  $('#part-sticky-title').textContent=part.name;
  $('#part-sticky-copy').textContent=easyExplanation(currentLessonId,id,part);
  const science=$('#part-sticky-science'),scienceCopy=$('#part-sticky-science-copy');
  const scienceText=part.detail&&part.detail!==part.short?part.detail:'';
  scienceCopy.textContent=scienceText;science.hidden=!scienceText;
  const depth=depthExplanation(part);$('#part-sticky-depth-label').textContent=depth.label;$('#part-sticky-depth-copy').textContent=depth.copy;
  const analogy=$('#part-sticky-analogy'),analogyCopy=$('#part-sticky-analogy-copy');
  analogyCopy.textContent=part.analogy||'';analogy.hidden=!part.analogy;
  const flow=$('#part-sticky-flow');flow.textContent=part.flow?`PATH · ${part.flow}`:'';flow.hidden=!part.flow;
  partSticky.hidden=false;
  if(anchor){
    positionPartSticky(anchor,true);
  }else{partSticky.style.width='';partSticky.style.left='22px';partSticky.style.right='auto';partSticky.style.top='185px';if(partCalloutLine)partCalloutLine.hidden=true;}
  if(!anchor){partSticky.classList.remove('note-pop');void partSticky.offsetWidth;partSticky.classList.add('note-pop');}
}
$('#part-sticky-close')?.addEventListener('click',()=>{partSticky.hidden=true;if(partCalloutLine)partCalloutLine.hidden=true;});
window.addEventListener('smartclass-trace-state',event=>{if(!event.detail.active){partSticky?.classList.remove('trace-part-note');partCalloutLine?.classList.remove('is-tracing');showPartSticky(selectedStructure);}});

function renderStructure(id, { broadcast = true, answerChallenge = false, modelClick = false, traceStep = false } = {}) {
  selectedStructure = lessonStructures[id] ? id : 'overview';
  const content = lessonStructures[selectedStructure] || lessonStructures.overview;
  $('#detail-kicker').textContent = content.kicker || (selectedStructure === 'overview' ? 'THE BIG PICTURE' : 'TOPIC FOCUS');
  $('#detail-title').textContent = content.name;
  $('#detail-copy').textContent = easyExplanation(currentLessonId,selectedStructure,content);
  $('#detail-science').textContent=content.detail || content.short;
  $('#part-picker').value=selectedStructure;
  $('#detail-analogy').textContent = content.analogy || 'Explore the connected parts to see how this system works.';
  $('.analogy-card').hidden = !content.analogy;
  $('#selection-title').textContent = content.name;
  $('#selection-summary').textContent = content.short || content.detail;
  document.querySelectorAll('#part-explanations button').forEach(button => {
    button.setAttribute('aria-pressed',String(button.dataset.part === selectedStructure));
  });
  if (answerChallenge) showTeachingPanel('explain');
  $('#detail-flow').textContent = content.flow || '';
  $('.flow-card').hidden=!content.flow || content.flow===content.detail || content.flow===content.short;
  document.querySelectorAll('.structure-button, .model-part-chip').forEach(button => {
    const active = button.dataset.structure === selectedStructure;
    button.classList.toggle('is-selected', active);
    button.setAttribute('aria-pressed', String(active));
  });
  visited.add(selectedStructure);
  if (!recordedConceptVisits.has(selectedStructure)) {
    recordedConceptVisits.add(selectedStructure);
    fetch('/api/progress/concept', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Learner-ID': getLearnerId() },
      body: JSON.stringify({ lesson_id: currentLessonId, structure_id: selectedStructure }),
    }).catch(() => {});
  }
  const structureCount = Object.keys(lessonStructures).length;
  $('#visited-count').textContent = `${visited.size} of ${structureCount} explored`;
  $('#mini-progress-fill').style.width = `${visited.size / structureCount * 100}%`;
  $('#progress-label').innerHTML = `${String(visited.size).padStart(2,'0')} <i>/</i> ${String(structureCount).padStart(2,'0')}`;
  partSticky?.classList.toggle('trace-part-note',traceStep);
  partCalloutLine?.classList.toggle('is-tracing',traceStep);
  showPartSticky(selectedStructure);
  window.dispatchEvent(new CustomEvent('smartclass-structure', { detail: { id: selectedStructure, modelClick, traceStep } }));
  if (answerChallenge && challengeState?.active) checkChallengeAnswer(selectedStructure);
  if (broadcast && currentRoom?.role === 'teacher') {
    sendRoomEvent('selection', { structure_id: selectedStructure }).catch(error => setRoomStatus(error.message));
  }
}

function renderRelatedLessons(related) {
  const container = $('#related-lessons');
  container.replaceChildren();
  container.hidden = !related.length;
  for (const item of related) {
    const link = document.createElement('a');
    link.className = 'related-lesson-link';
    link.href = `/classroom?lesson=${encodeURIComponent(item.id)}`;
    link.textContent = `${item.title} · ${item.subject}`;
    container.append(link);
  }
}

function formatModelCredit(model) {
  return [model.attribution || model.name || 'Source model', model.license].filter(Boolean).join(' · ');
}

function setRoomStatus(message) { $('#room-status').textContent = message; }

function appendRoomFeed(message) {
  const feed = $('#room-feed');
  const row = document.createElement('p');
  row.textContent = message;
  feed.append(row);
  while (feed.children.length > 8) feed.firstElementChild.remove();
  feed.scrollTop = feed.scrollHeight;
}

function saveRoomSession() {
  if (currentRoom) sessionStorage.setItem(roomStorageKey, JSON.stringify(currentRoom));
  else sessionStorage.removeItem(roomStorageKey);
}

function updateRoomControls() {
  const active = Boolean(currentRoom);
  $('#room-active').hidden = !active;
  $('#create-room').hidden = active;
  $('.room-code-label').hidden = active;
  $('.room-join-row').hidden = active;
  if (!active) return;
  $('#live-room-tool').open = true;
  $('#room-role-label').textContent = currentRoom.role === 'teacher' ? 'TEACHER ROOM' : 'STUDENT ROOM';
  $('#room-code-display').textContent = currentRoom.code;
  $('#share-room-selection').hidden = currentRoom.role !== 'teacher';
  $('#room-note').placeholder = currentRoom.role === 'teacher' ? 'Add a note for the class' : 'Ask the teacher a question';
  $('#send-room-note').textContent = currentRoom.role === 'teacher' ? 'Share note' : 'Send question';
}

function roomHeaders() {
  return { 'Content-Type': 'application/json', 'X-Classroom-Token': currentRoom?.token || '' };
}

async function sendRoomEvent(kind, payload) {
  if (!currentRoom) return;
  const response = await fetch(`/api/classrooms/${encodeURIComponent(currentRoom.code)}/events`, {
    method: 'POST', headers: roomHeaders(), body: JSON.stringify({ kind, payload }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Could not send this live-room update.');
  return data;
}

function handleRoomEvent(event) {
  const payload = event.payload || {};
  if (event.kind === 'selection' && payload.structure_id && lessonStructures[payload.structure_id]) {
    renderStructure(payload.structure_id, { broadcast: false });
  } else if (event.kind === 'annotation') {
    const part = lessonStructures[payload.structure_id]?.name;
    appendRoomFeed(`TEACHER · ${part ? `${part}: ` : ''}${payload.text || ''}`);
    setRoomStatus('New teacher note received.');
  } else if (event.kind === 'question') {
    appendRoomFeed(`${event.role === 'teacher' ? 'TEACHER' : 'STUDENT'} · ${payload.text || ''}`);
    setRoomStatus(event.role === 'teacher' ? 'Teacher replied in the live room.' : 'Student question shared with the room.');
  }
}

async function pollRoom() {
  if (!currentRoom || roomPollBusy) return;
  const roomAtRequest = currentRoom;
  roomPollBusy = true;
  try {
    const response = await fetch(`/api/classrooms/${encodeURIComponent(roomAtRequest.code)}/events?after=${roomCursor}`, {
      headers: { 'X-Classroom-Token': roomAtRequest.token },
    });
    const data = await response.json();
    if (currentRoom !== roomAtRequest) return;
    if (!response.ok) throw new Error(data.error || 'Live room is no longer available.');
    for (const event of data.events || []) {
      roomCursor = Math.max(roomCursor, event.id);
      handleRoomEvent(event);
    }
    if (data.events?.length) sessionStorage.setItem(`smartclass-room-cursor-${roomAtRequest.code}`, String(roomCursor));
  } catch (error) {
    if (currentRoom === roomAtRequest) {
      setRoomStatus(error.message);
      if (error.message.includes('expired') || error.message.includes('closed') || error.message.includes('no longer')) stopRoomPolling();
    }
  } finally { roomPollBusy = false; }
}

function startRoomPolling() {
  clearInterval(roomPollTimer);
  roomCursor = Number(sessionStorage.getItem(`smartclass-room-cursor-${currentRoom.code}`)) || 0;
  updateRoomControls();
  setRoomStatus(currentRoom.role === 'teacher' ? 'Your topic changes are syncing to students.' : 'Following the teacher’s live lesson.');
  pollRoom();
  roomPollTimer = setInterval(pollRoom, 1200);
}

function stopRoomPolling() {
  clearInterval(roomPollTimer);
  roomPollTimer = null;
  roomPollBusy = false;
}

function activateRoom(room) {
  currentRoom = room;
  saveRoomSession();
  startRoomPolling();
}

function resumeSavedRoom(lessonId) {
  let saved;
  try { saved = JSON.parse(sessionStorage.getItem(roomStorageKey) || 'null'); } catch { saved = null; }
  if (!saved?.code || !saved?.token || saved.lesson_id !== lessonId) return;
  sessionStorage.removeItem(`smartclass-room-cursor-${saved.code}`);
  activateRoom(saved);
}

window.addEventListener('pageshow', () => { if (currentRoom && !roomPollTimer) startRoomPolling(); });

$('#create-room').addEventListener('click', async () => {
  await lessonPromise;
  const button = $('#create-room');
  button.disabled = true;
  try {
    const response = await fetch('/api/classrooms', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lesson_id: currentLessonId }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not start a live lesson.');
    $('#room-feed').replaceChildren();
    sessionStorage.removeItem(`smartclass-room-cursor-${data.code}`);
    activateRoom(data);
    setRoomStatus('Room ready. Share the code with students to begin.');
    await sendRoomEvent('selection', { structure_id: selectedStructure });
  } catch (error) { setRoomStatus(error.message); }
  finally { button.disabled = false; }
});

$('#join-room').addEventListener('click', async () => {
  const button = $('#join-room');
  button.disabled = true;
  try {
    const response = await fetch('/api/classrooms/join', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: $('#join-room-code').value }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not join that live room.');
    const room = { code: data.code, lesson_id: data.lesson_id, role: data.role, token: data.token };
    $('#room-feed').replaceChildren();
    sessionStorage.removeItem(`smartclass-room-cursor-${data.code}`);
    if (data.lesson_id !== currentLessonId) {
      sessionStorage.setItem(roomStorageKey, JSON.stringify(room));
      location.assign(`/classroom?lesson=${encodeURIComponent(data.lesson_id)}`);
      return;
    }
    activateRoom(room);
    setRoomStatus('Joined. The teacher’s lesson updates will appear here.');
  } catch (error) { setRoomStatus(error.message); }
  finally { button.disabled = false; }
});

$('#share-room-selection').addEventListener('click', async () => {
  try { await sendRoomEvent('selection', { structure_id: selectedStructure }); setRoomStatus('Selected structure shared with the room.'); }
  catch (error) { setRoomStatus(error.message); }
});

$('#send-room-note').addEventListener('click', async () => {
  const text = $('#room-note').value.trim();
  if (!text || !currentRoom) return;
  try {
    const kind = currentRoom.role === 'teacher' ? 'annotation' : 'question';
    const payload = currentRoom.role === 'teacher' ? { structure_id: selectedStructure, text } : { text };
    await sendRoomEvent(kind, payload);
    $('#room-note').value = '';
    setRoomStatus(currentRoom.role === 'teacher' ? 'Note shared with students.' : 'Question sent to the teacher.');
  } catch (error) { setRoomStatus(error.message); }
});

$('#copy-room-code').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(currentRoom.code); setRoomStatus('Room code copied.'); }
  catch { setRoomStatus(`Share this room code: ${currentRoom.code}`); }
});

$('#leave-room').addEventListener('click', async () => {
  if (!currentRoom) return;
  const room = currentRoom;
  try {
    await fetch(`/api/classrooms/${encodeURIComponent(room.code)}`, {
      method: 'DELETE', headers: { 'X-Classroom-Token': room.token },
    });
  } catch { }
  stopRoomPolling();
  currentRoom = null;
  saveRoomSession();
  updateRoomControls();
  $('#room-feed').replaceChildren();
  setRoomStatus(room.role === 'teacher' ? 'Live room closed.' : 'You left the live room.');
});

$('#join-room-code').addEventListener('keydown', event => {
  if (event.key === 'Enter') { event.preventDefault(); $('#join-room').click(); }
});

window.addEventListener('pagehide', stopRoomPolling);

function getChallengeIds() {
  const available = modelActions.challengeIds?.() || [];
  const lessonParts = Object.keys(lessonStructures).filter(id => id !== 'overview');
  return [...new Set((available.length ? available : lessonParts).filter(id => lessonStructures[id]))];
}

function renderChallengeRound() {
  if (!challengeState?.active) return;
  if (challengeState.index >= challengeState.questions.length) {
    completeChallenge();
    return;
  }
  challengeState.answered = false;
  const target = challengeState.questions[challengeState.index];
  $('#challenge-question').hidden = false;
  $('#challenge-question').textContent = `Find: ${lessonStructures[target].name} · ${challengeState.index + 1} of ${challengeState.questions.length}`;
  const choices = [...new Set([target, ...challengeState.pool.filter(id => id !== target).sort(() => Math.random() - .5).slice(0, 3)])].sort(() => Math.random() - .5);
  const container = $('#challenge-choices');
  container.replaceChildren();
  for (const id of choices) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = lessonStructures[id].name;
    button.addEventListener('click', () => {
      renderStructure(id);
      checkChallengeAnswer(id);
    });
    container.append(button);
  }
  container.hidden = false;
  $('#challenge-status').textContent = 'Click the matching part when it has a selectable mesh, or choose its name.';
}

function checkChallengeAnswer(id) {
  if (!challengeState?.active || challengeState.answered) return;
  const target = challengeState.questions[challengeState.index];
  if (id !== target) {
    $('#challenge-status').textContent = `Not quite. Find ${lessonStructures[target].name} and try again.`;
    return;
  }
  challengeState.answered = true;
  challengeState.score += 1;
  $('#challenge-status').textContent = `Correct · ${challengeState.score} point${challengeState.score === 1 ? '' : 's'}.`;
  $('#challenge-choices').querySelectorAll('button').forEach(button => { button.disabled = true; });
  const answeredChallenge = challengeState;
  clearTimeout(challengeTimer);
  challengeTimer = setTimeout(() => {
    if (challengeState !== answeredChallenge || !challengeState?.active) return;
    challengeState.index += 1;
    renderChallengeRound();
  }, 850);
}

async function completeChallenge() {
  if (!challengeState?.active) return;
  clearTimeout(challengeTimer);
  challengeTimer = null;
  challengeState.active = false;
  const { score, questions } = challengeState;
  const maxScore = questions.length;
  $('#challenge-question').hidden = true;
  $('#challenge-choices').hidden = true;
  $('#challenge-start').textContent = 'Play again';
  $('#challenge-status').textContent = `Challenge complete · ${score}/${maxScore}. Saving your result…`;
  try {
    const response = await fetch('/api/progress/challenge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Learner-ID': getLearnerId() },
      body: JSON.stringify({ lesson_id: currentLessonId, score, max_score: maxScore }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'The challenge result could not be saved.');
    $('#challenge-status').textContent = `Challenge complete · ${score}/${maxScore}. Result saved to your learning progress.`;
  } catch {
    $('#challenge-status').textContent = `Challenge complete · ${score}/${maxScore}. This result could not sync; try again when connected.`;
  }
}

$('#challenge-start').addEventListener('click', () => {
  clearTimeout(challengeTimer);
  const pool = getChallengeIds();
  if (!pool.length) {
    $('#challenge-status').textContent = 'This lesson has no selectable or labeled model parts for a challenge yet.';
    return;
  }
  const questions = [...pool].sort(() => Math.random() - .5).slice(0, Math.min(5, pool.length));
  challengeState = { active: true, pool, questions, index: 0, score: 0, answered: false };
  $('#challenge-start').textContent = 'Restart challenge';
  renderChallengeRound();
});

$('#structure-list').addEventListener('click', event => {
  const button = event.target.closest('[data-structure]');
  if (button) renderStructure(button.dataset.structure, { answerChallenge: true });
});
$('#model-part-key').addEventListener('click', event => {
  const button = event.target.closest('[data-structure]');
  if (button) renderStructure(button.dataset.structure, { answerChallenge: true });
});
$('#guided-tour').addEventListener('click', () => {
  advanceGuidedFlow();
});

function updateGuidedControls() {
  const active = guidedStep >= 0 && guidedStep < guidedFlow.length - 1;
  $('#guided-prev').disabled = guidedStep <= 0;
  $('#guided-pause').disabled = !active;
  $('#guided-pause').textContent = guidedPaused ? 'Resume flow' : 'Pause flow';
  const current = guidedFlow[guidedStep];
  $('#guided-tour strong').textContent = guidedStep < 0 ? 'Walk me through it' : guidedStep >= guidedFlow.length - 1 ? 'Guided flow complete' : `Next stop · ${lessonStructures[current]?.name || current}`;
  $('#guided-tour small').textContent = guidedStep < 0 ? `Follow ${lessonInfo.title.toLowerCase()}` : guidedStep >= guidedFlow.length - 1 ? 'Tap to explore the flow again' : `Step ${guidedStep + 1} of ${guidedFlow.length} · ${guidedPaused ? 'paused' : 'auto advances every 8 seconds'}`;
  $('#guided-tour .guide-play').textContent = guidedStep >= guidedFlow.length - 1 ? '✓' : '▷';
}
function advanceGuidedFlow() {
  if (guidedStep < 0 || guidedStep >= guidedFlow.length - 1) guidedStep = 0;
  else guidedStep += 1;
  guidedPaused = false;
  renderStructure(guidedFlow[guidedStep]);
  clearInterval(guidedTimer);
  guidedTimer = guidedStep < guidedFlow.length - 1 ? setInterval(advanceGuidedFlow, 8000) : null;
  updateGuidedControls();
}
$('#guided-prev').addEventListener('click', () => {
  if (guidedStep <= 0) return;
  guidedStep -= 1;
  renderStructure(guidedFlow[guidedStep]);
  if (!guidedPaused) { clearInterval(guidedTimer); guidedTimer = setInterval(advanceGuidedFlow, 8000); }
  updateGuidedControls();
});
$('#guided-pause').addEventListener('click', () => {
  if (guidedStep < 0 || guidedStep >= guidedFlow.length - 1) return;
  guidedPaused = !guidedPaused;
  clearInterval(guidedTimer);
  guidedTimer = guidedPaused ? null : setInterval(advanceGuidedFlow, 8000);
  updateGuidedControls();
});

$('#reset-selection').addEventListener('click', () => renderStructure('overview'));
$('#rotate-model').addEventListener('click', () => modelActions.rotate());
$('#reset-view').addEventListener('click', () => modelActions.reset());
$('#zoom-in').addEventListener('click', () => modelActions.zoom(-1));
$('#zoom-out').addEventListener('click', () => modelActions.zoom(1));
$('#experiment-button').addEventListener('click', () => modelActions.experiment());
$('#isolate-model').addEventListener('click', () => modelActions.isolate());
$('#biology-process-toggle').addEventListener('click', () => modelActions.toggleBiologyProcess());
$('#exit-ar-button').addEventListener('click', async () => {
  if (activeXRSession) await activeXRSession.end().catch(() => {});
});

function showXRMessage(message) {
  const help = $('#xr-help');
  help.textContent = message;
  help.classList.add('is-visible');
}
function updateXRButtons() {
  const secure = window.isSecureContext || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  const arButton = $('#ar-button');
  const vrButton = $('#vr-button');
  arButton.disabled = !secure || !xrSupport.ar;
  vrButton.disabled = !secure || !xrSupport.vr;
  arButton.hidden = !secure || !xrSupport.ar;
  vrButton.hidden = !secure || !xrSupport.vr;
  if (!secure) showXRMessage('WebXR requires HTTPS or localhost. Open this demo on a secure connection.');
  else if (!xrSupport.ar && !xrSupport.vr) $('#xr-help').classList.remove('is-visible');
  else if (!xrSupport.ar) showXRMessage('VR is available. AR needs a compatible mobile device and browser.');
  else if (!xrSupport.vr) showXRMessage('AR is available. VR needs a compatible headset and browser.');
  else $('#xr-help').classList.remove('is-visible');
}

async function checkXRSupport() {
  if (!navigator.xr || !window.isSecureContext) {
    updateXRButtons();
    return;
  }
  try {
    const [ar, vr] = await Promise.all([
      navigator.xr.isSessionSupported('immersive-ar').catch(() => false),
      navigator.xr.isSessionSupported('immersive-vr').catch(() => false),
    ]);
    xrSupport = { ar, vr };
  } catch { xrSupport = { ar: false, vr: false }; }
  updateXRButtons();
}
checkXRSupport();

$('#ar-button').addEventListener('click', async () => {
  if (!xrSupport.ar || !navigator.xr) return showXRMessage('AR is not supported on this device or browser. Continue with the 3D preview.');
  const button = $('#ar-button');
  showXRMessage('AR asks for camera access to show the room around your 3D lesson.');
  button.disabled = true;
  button.innerHTML = '<span>◇</span> Requesting AR…';
  let requestedSession = null;
  try {
    const session = await navigator.xr.requestSession('immersive-ar', {
      optionalFeatures: ['hit-test', 'anchors', 'dom-overlay'],
      domOverlay: { root: $('.world-panel') },
    });
    requestedSession = session;
    if (!window.smartClassXR) throw new Error('The 3D renderer could not start.');
    await window.smartClassXR.start(session, 'ar');
  } catch (error) {
    await requestedSession?.end().catch(() => {});
    showXRMessage(error?.name === 'NotAllowedError' ? 'AR permission was not granted. Allow immersive access in your browser to try again.' : 'The AR session could not start. Check device permissions and try again.');
  } finally {
    button.disabled = !xrSupport.ar;
    button.innerHTML = '<span>◇</span> Start AR';
  }
});

$('#vr-button').addEventListener('click', async () => {
  if (!xrSupport.vr || !navigator.xr) return showXRMessage('VR is not supported on this device or browser. Continue with desktop controls.');
  const button = $('#vr-button');
  button.disabled = true;
  button.innerHTML = '<span>◉</span> Requesting VR…';
  let requestedSession = null;
  try {
    const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'] });
    requestedSession = session;
    if (!window.smartClassXR) throw new Error('The 3D renderer could not start.');
    await window.smartClassXR.start(session, 'vr');
  } catch (error) {
    await requestedSession?.end().catch(() => {});
    showXRMessage(error?.name === 'NotAllowedError' ? 'VR permission was not granted. Allow headset access in your browser to try again.' : 'The VR session could not start. Connect a supported headset and try again.');
  } finally {
    button.disabled = !xrSupport.vr;
    button.innerHTML = '<span>◉</span> Enter VR';
  }
});

async function createClassroom() {
  await lessonPromise;
  document.title = `${lessonInfo.title} — SmartClass VR`;
  const THREE = await import('/static/vendor/three/build/three.module.min.js');
  const [{ OrbitControls }, { GLTFLoader }] = await Promise.all([
    import('/static/vendor/three/examples/jsm/controls/OrbitControls.js'),
    import('/static/vendor/three/examples/jsm/loaders/GLTFLoader.js'),
  ]);
  const scene = new THREE.Scene();
  const roomBackground = new THREE.Color(0xedf3f7);
  scene.background = roomBackground;
  scene.fog = null;
  const camera = new THREE.PerspectiveCamera(52, 1, .1, 80);
  // Frame the organ itself in the initial view; the old room-wide camera made
  // the heart look like a small prop in the classroom.
  const homePosition = new THREE.Vector3(0, 2.7, 2.8);
  const homeTarget = new THREE.Vector3(0, 2.7, -5.1);
  camera.position.copy(homePosition);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(world.clientWidth, world.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.localClippingEnabled = true;
  const sectionPlane = new THREE.Plane(new THREE.Vector3(0,0,-1), 0);
  let sectionEnabled = false;
  const sectionMaterials = new Map();
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .95;
  // Neutral studio environment gives curved surfaces soft reflected highlights.
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x242a32);
  const softboxes = [];
  for (const [position, size, intensity] of [
    [[-4,5,4],[3,5,.1],4], [[4,3,-2],[2,4,.1],2], [[0,7,0],[4,.1,4],3]
  ]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial({color:0xffffff}));
    panel.material.color.multiplyScalar(intensity); panel.position.set(...position);
    panel.lookAt(0,0,0); studio.add(panel); softboxes.push(panel);
  }
  const environmentGenerator = new THREE.PMREMGenerator(renderer);
  const studioLighting = environmentGenerator.fromScene(studio, .06);
  scene.environment = studioLighting.texture;
  environmentGenerator.dispose();
  softboxes.forEach(panel => { panel.geometry.dispose(); panel.material.dispose(); });
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType('local');
  world.append(renderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  renderer.domElement.classList.add('classroom-renderer');
  let teachingViewLocked=false,workbenchActive=false,teachingSavedMotion=null;
  controls.target.copy(homeTarget);
  controls.enableDamping = true;
  controls.dampingFactor = .075;
  controls.minDistance = 3.3;
  controls.maxDistance = 180;
  controls.maxPolarAngle = Math.PI * .88;
  controls.update();
  scene.add(new THREE.HemisphereLight(0xf0f3fa, 0x4d5863, 1.2));
  const key = new THREE.DirectionalLight(0xd8ecff, 2.45);
  key.position.set(-5, 10, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near=.5;key.shadow.camera.far=35;
  key.shadow.camera.left=-9;key.shadow.camera.right=9;key.shadow.camera.top=9;key.shadow.camera.bottom=-9;
  key.shadow.bias=-.00035;key.shadow.normalBias=.025;
  scene.add(key);
  const warmRim=new THREE.DirectionalLight(0xffe9df,1.15);warmRim.position.set(6,5,-2);scene.add(warmRim);
  const cyanLamp = new THREE.PointLight(0xb5d4e3, 20, 19, 2);
  cyanLamp.position.set(0, 5.8, -7.5);
  scene.add(cyanLamp);
  const violetLamp = new THREE.PointLight(0xd4ccdf, 12, 13, 2);
  violetLamp.position.set(7, 4, -5);
  scene.add(violetLamp);

  const environment = new THREE.Group();
  const learning = new THREE.Group();
  scene.add(environment, learning);
  environment.visible = false;
  const material = (color, roughness = .65, metalness = .08, emissive = 0x000000, emissiveIntensity = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity });
  const floorMat = material(0xe0e8ec, .7, .06);
  const wallMat = material(0xf0f3f5, .85, .02);
  const accentMat = material(0x1a3449, .42, .32, 0x06243a, .55);
  const furnitureMat = material(0xc6d3d9, .6, .06);
  const chairMat = material(0x9fb3bf, .6, .08);
  function box(parent, width, height, depth, x, y, z, mat, castShadow = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(25, 34), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(0, 0, -2.4);
  floorMesh.receiveShadow = true;
  environment.add(floorMesh);
  box(environment, 25, 8, .28, 0, 4, -19.4, wallMat, false);
  box(environment, .28, 8, 34, -12.5, 4, -2.4, wallMat, false);
  box(environment, .28, 8, 34, 12.5, 4, -2.4, wallMat, false);
  box(environment, 25, .14, .22, 0, 7.9, -2.4, accentMat, false);
  const floorGrid = new THREE.GridHelper(25, 25, 0x34536d, 0x233c54);
  floorGrid.position.set(0, .014, -2.4);
  floorGrid.material.transparent = true;
  floorGrid.material.opacity = .23;
  environment.add(floorGrid);

  // Glowing holographic board with simple lesson cues.
  box(environment, 10.2, 4.2, .3, 0, 4.2, -19.12, material(0x0b1728, .4, .35));
  const board = new THREE.Mesh(new THREE.PlaneGeometry(9.75, 3.75), new THREE.MeshBasicMaterial({ color: 0x102a40, transparent: true, opacity: .76 }));
  board.position.set(0, 4.2, -18.93);
  environment.add(board);
  const boardLines = new THREE.Group();
  environment.add(boardLines);
  for (let i = 0; i < 6; i++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(i % 2 ? 2.55 : 3.1, .018, .012), new THREE.MeshBasicMaterial({ color: i === 0 ? 0x73dfff : 0x3b7d9e, transparent: true, opacity: .55 }));
    line.position.set(-2.4 + (i % 2) * .25, 5.43 - i * .38, -18.9);
    boardLines.add(line);
  }
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(10, 4, .05), new THREE.MeshBasicMaterial({ color: 0x56ceff, wireframe: true, transparent: true, opacity: .18 }));
  boardFrame.position.set(0, 4.2, -18.88);
  environment.add(boardFrame);
  for (let i = 0; i < 3; i++) {
    const chip = new THREE.Mesh(new THREE.BoxGeometry(.48, .05, .025), new THREE.MeshBasicMaterial({ color: [0x53dfff, 0xa99bff, 0x75e0c2][i] }));
    chip.position.set(2.65 + i * .61, 5.35, -18.89);
    environment.add(chip);
  }

  const roomObstacles = [];
  function addDesk(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    environment.add(g);
    box(g, 2.15, .14, 1.05, 0, 1.22, 0, furnitureMat);
    for (const dx of [-.88, .88]) for (const dz of [-.38, .38]) box(g, .07, 1.14, .07, dx, .58, dz, chairMat);
    box(g, 1.28, .1, .09, 0, .55, .78, chairMat);
    box(g, 1.28, .72, .09, 0, .91, .84, chairMat);
    roomObstacles.push({ minX: x - 1.18, maxX: x + 1.18, minZ: z - .72, maxZ: z + 1.3 });
  }
  for (const z of [-13.8, -10.1, -1.1, 2.6, 6]) for (const x of [-7.2, -4, 4, 7.2]) addDesk(x, z);
  // Low-poly lectern marks the instructor area beside the lesson hologram.
  box(environment, 1.5, .9, .92, -5.2, .45, -10.2, material(0x1b2e43, .4, .36));
  box(environment, 1.85, .12, 1.18, -5.2, .96, -10.2, accentMat);
  roomObstacles.push({ minX: -6.25, maxX: -4.15, minZ: -11.1, maxZ: -9.25 });
  const lecternLight = new THREE.PointLight(0x5edaf9, 8, 4);
  lecternLight.position.set(-5.2, 1.35, -10.2);
  environment.add(lecternLight);
  // Short ceiling light panels make the space read as a room with depth.
  for (const x of [-7.2, -2.4, 2.4, 7.2]) {
    box(environment, 2.2, .035, .44, x, 7.75, -7.4, material(0x77c9f3, .3, .1, 0x5dbdec, 1.5), false);
    const light = new THREE.PointLight(0x76cfff, 6, 8, 2);
    light.position.set(x, 7.2, -7.4);
    environment.add(light);
  }

  const heartRoot = new THREE.Group();
  heartRoot.position.set(0, 2.7, -5.1);
  learning.add(heartRoot);
  const fallbackHeart = new THREE.Group();
  heartRoot.add(fallbackHeart);
  const clickable = [];
  const assemblyVisibility = new Map();
  let sourceModelRoot = null, componentRoot = null, componentView = false, anatomyInside = false;
  let separated = false;
  const exploder = createModelExploder(THREE, heartRoot,
    () => clickable.filter(objectIsVisible), makeLabel, lessonStructures, () => Object.keys(lessonStructures).length > 10 ? (world.clientWidth < 500 ? 2 : world.clientWidth < 800 ? 3 : 4) : world.clientWidth < 500 ? 1 : 2);
  function fitSeparatedParts() {
    if (!separated || renderer.xr.isPresenting) return;
    heartRoot.updateWorldMatrix(true, false);
    const bounds = exploder.bounds.clone().applyMatrix4(heartRoot.matrixWorld);
    const size = bounds.getSize(new THREE.Vector3()), centre = bounds.getCenter(new THREE.Vector3());
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const distance = Math.max(size.y / (2*Math.tan(fov/2)), size.x / (2*Math.tan(fov/2)*camera.aspect)) * 1.25 + size.z;
    camera.position.copy(centre).add(new THREE.Vector3(0,0,Math.max(controls.minDistance,distance)));
    controls.target.copy(centre); controls.update();
  }
  function showComponentView() {
    if (lessonInfo.model?.component_model && sourceModelRoot && !componentView) {
      if (!componentRoot) {
        componentRoot = new THREE.Group(); heartRoot.add(componentRoot);
        buildExtendedModel(THREE, lessonInfo.model.component_model, componentRoot, (object,id,color) => {
          object.traverse(child=>{if(child.isMesh)child.userData.classroomTeachingComponent=true;});
          return register(object,id,color);
        });
      }
      sourceModelRoot.visible=false; componentRoot.visible=true; componentView=true;
      heartRoot.traverse(object=>{if(object.userData.sourceAnnotation)object.visible=false;});
    }
  }
  function separateParts(value) {
    if(value)showComponentView();
    if (!value && componentView && !anatomyInside) {
      exploder.reset(); componentRoot.visible=false; sourceModelRoot.visible=true; componentView=false;
    }
    separated = exploder.setExpanded(value);
    if (separated) heartRoot.traverse(object => {
      if (!object.userData.classroomAssemblyOnly) return;
      if (!assemblyVisibility.has(object)) assemblyVisibility.set(object,object.visible);
      object.visible = false;
    });
    else {
      for (const [object,visible] of assemblyVisibility) object.visible = visible;
      assemblyVisibility.clear();
    }
    heartRoot.traverse(object=>{if(object.userData.sourceAnnotation)object.visible=!separated&&!componentView;});
    $('#explode-toggle').textContent = separated ? 'Reassemble model' : 'Disassemble model';
    $('#explode-toggle').setAttribute('aria-pressed', String(separated));
    $('#explode-toggle').hidden = false;
    $('#experiment-button').disabled = separated;
    $('#experiment-button').title = separated ? 'Reassemble the model to resume its process animation.' : '';
    $('#explode-note').hidden = !value;
    $('#explode-note').textContent = separated
      ? `${componentView ? 'Simplified component teaching view. ' : ''}${exploder.partCount} parts separated. Select a numbered component to explain it. Reassemble to see the ${componentView ? 'original detailed model' : 'original positions'}.`
      : 'This model has no independently separable component groups. Select its concept markers for explanations.';
    if (separated) fitSeparatedParts();
    else if (!renderer.xr.isPresenting) {
      camera.position.copy(homePosition); controls.target.copy(homeTarget); controls.update();
    }
  }
  const annotationPositions = new Map();
  const colorById = { overview: 0xe25877, aorta: 0xf38b9e, 'right-atrium': 0x66b9ec, 'left-atrium': 0xf58d9c, 'right-ventricle': 0x428ee2, 'left-ventricle': 0xd84d72 };
  const focusColor = 0x23e6ff;
  const materialsById = new Map();
  const isolationStates = new Map();
  function trackIsolationMaterials(mesh) {
    if (isolationStates.has(mesh)) return;
    const meshMaterials = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).filter(Boolean);
    isolationStates.set(mesh, meshMaterials.map(item => ({
      material: item,
      opacity: item.opacity,
      transparent: item.transparent,
      depthWrite: item.depthWrite,
    })));
  }
  function register(object, id, glow = colorById[id] || 0x59d9fa) {
    const meshes = [];
    if (object?.isMesh) meshes.push(object);
    else object?.traverse?.(child => { if (child.isMesh) meshes.push(child); });

    for (const mesh of meshes) {
      (Array.isArray(mesh.material)?mesh.material:[mesh.material]).forEach(finishMaterial);
      mesh.userData.structure = id;
      if (!clickable.includes(mesh)) clickable.push(mesh);
      trackIsolationMaterials(mesh);
      if (materialsById.has(mesh)) continue;

      const meshMaterials = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).filter(Boolean);
      const materialStates = meshMaterials.map(item => ({
        material: item,
        color: item.color?.clone(),
        emissive: item.emissive?.clone(),
        intensity: item.emissiveIntensity,
      }));
      let outlineMesh = null;
      if (mesh.geometry) {
        const outlineMaterial = new THREE.MeshBasicMaterial({
          color: focusColor, side: THREE.BackSide, transparent: true, opacity: .58,
          depthWrite: false, depthTest: true, toneMapped: false,
        });
        outlineMesh = mesh.isSkinnedMesh
          ? new THREE.SkinnedMesh(mesh.geometry, outlineMaterial)
          : new THREE.Mesh(mesh.geometry, outlineMaterial);
        if (mesh.isSkinnedMesh) outlineMesh.bind(mesh.skeleton, mesh.bindMatrix);
        outlineMesh.scale.setScalar(1.008);
        outlineMesh.renderOrder = mesh.renderOrder + 1;
        outlineMesh.visible = false;
        outlineMesh.userData.classroomHighlightOverlay = true;
        outlineMesh.raycast = () => {};
        mesh.add(outlineMesh);
      }
      materialsById.set(mesh, { structure: id, glow, materialStates, outlineMesh });
    }
    return object;
  }
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -.86);
  heartShape.bezierCurveTo(-1.38, -1.55, -2.12, .1, 0, 1.28);
  heartShape.bezierCurveTo(2.12, .1, 1.38, -1.55, 0, -.86);
  const shellMat = material(0x76344a, .38, .2, 0x2a0818, .58);
  const shell = new THREE.Mesh(new THREE.ExtrudeGeometry(heartShape, { depth: .78, bevelEnabled: true, bevelSegments: 5, bevelSize: .12, bevelThickness: .13, curveSegments: 32 }), shellMat);
  shell.geometry.center();
  shell.position.z = -.05;
  shell.castShadow = true;
  fallbackHeart.add(register(shell, 'overview', 0xb84062));

  // Clearly schematic, color-coded chamber forms sit on the front face of the heart silhouette.
  const chamberSpec = [
    ['right-atrium', -.48, .37, -.56, .37, .43, .19],
    ['left-atrium', .48, .37, -.56, .37, .43, .19],
    ['right-ventricle', -.45, -.43, -.53, .39, .53, .2],
    ['left-ventricle', .46, -.43, -.53, .39, .53, .2],
  ];
  for (const [id, x, y, z, sx, sy, sz] of chamberSpec) {
    const chamberMat = material(colorById[id], .34, .15, colorById[id], .18);
    const chamber = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 20), chamberMat);
    chamber.position.set(x, y, z);
    chamber.scale.set(sx, sy, sz);
    chamber.castShadow = true;
    fallbackHeart.add(register(chamber, id));
  }
  function tube(points, radius, id, color) {
    const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
    const tubeMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, radius, 12, false), material(color, .31, .2, color, .36));
    tubeMesh.castShadow = true;
    fallbackHeart.add(register(tubeMesh, id));
    return tubeMesh;
  }
  tube([[.33,.48,.03],[.33,.92,.04],[.42,1.32,.04],[.65,1.49,.04],[.93,1.39,.04]], .18, 'aorta', 0xe9859b);
  tube([[-.35,.12,.01],[-.62,.49,.03],[-.88,.75,.03],[-1.13,.72,.03]], .12, 'right-atrium', 0x4da9e9);
  tube([[-.34,-.42,-.01],[-.48,-.78,.02],[-.55,-.98,.02]], .15, 'right-ventricle', 0x428ee2);
  tube([[.35,-.42,-.01],[.48,-.8,.02],[.55,-1.02,.02]], .15, 'left-ventricle', 0xdc5273);

  let modelAssetReady = false;
  let modelAssetFailed = false;
  let lessonAnimation = () => {};
  let experimentRunning = lessonInfo.model?.type !== 'circuit';
  let experimentLabel = experimentRunning ? 'Pause experiment' : 'Close circuit';
  let hasExperiment = false;
  let experimentAction = () => { experimentRunning = !experimentRunning; };
  const gltfLoader = new GLTFLoader();
  fallbackHeart.visible = lessonInfo.model?.type === 'heart';

  if (lessonInfo.model?.asset) {
    const modelData = lessonInfo.model;
    $('#model-status').textContent = `Loading ${modelData.name || lessonInfo.title}...`;
    gltfLoader.load(modelData.asset, gltf => {
      const asset = gltf.scene;
      heartLabel.visible = false;
      asset.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(asset);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());
      const largest = Math.max(size.x, size.y, size.z) || 1;
      const wrapper = new THREE.Group();
      sourceModelRoot = wrapper;
      const modelScale = 3.1 / largest;
      wrapper.scale.setScalar(modelScale);
      wrapper.position.copy(center).multiplyScalar(-modelScale);
      const meshParts = modelData.mesh_parts || {};
      let selectableMeshCount = 0;
      const assetMeshes = [];
      asset.traverse(child => { if (child.isMesh) assetMeshes.push(child); });
      const modelInventory = [];

      function splitAtomComponents(sourceMesh) {
        const geometry = sourceMesh.geometry;
        const position = geometry.getAttribute('position');
        const index = geometry.getIndex();
        if (!position || !index || index.count < 9) return [];
        const parent = new Int32Array(position.count);
        for (let i = 0; i < parent.length; i++) parent[i] = i;
        const rootOf = value => {
          let root = value;
          while (parent[root] !== root) root = parent[root];
          while (parent[value] !== value) { const next = parent[value]; parent[value] = root; value = next; }
          return root;
        };
        const join = (a, b) => { const ra = rootOf(a), rb = rootOf(b); if (ra !== rb) parent[rb] = ra; };
        for (let i = 0; i + 2 < index.count; i += 3) {
          const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2);
          join(a, b); join(a, c);
        }
        const trianglesByRoot = new Map();
        for (let i = 0; i + 2 < index.count; i += 3) {
          const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2);
          const root = rootOf(a);
          if (!trianglesByRoot.has(root)) trianglesByRoot.set(root, []);
          trianglesByRoot.get(root).push(a, b, c);
        }
        const components = [...trianglesByRoot.values()].filter(triangles => triangles.length >= 9).map(triangles => {
          const remap = new Map();
          const sourceVertices = [];
          const localIndices = [];
          for (const vertex of triangles) {
            if (!remap.has(vertex)) { remap.set(vertex, remap.size); sourceVertices.push(vertex); }
            localIndices.push(remap.get(vertex));
          }
          const part = new THREE.BufferGeometry();
          for (const [name, attribute] of Object.entries(geometry.attributes)) {
            const values = new attribute.array.constructor(sourceVertices.length * attribute.itemSize);
            sourceVertices.forEach((sourceIndex, localIndex) => {
              for (let component = 0; component < attribute.itemSize; component++) {
                values[localIndex * attribute.itemSize + component] = attribute.array[sourceIndex * attribute.itemSize + component];
              }
            });
            part.setAttribute(name, new THREE.BufferAttribute(values, attribute.itemSize, attribute.normalized));
          }
          part.setIndex(localIndices);
          part.computeBoundingBox();
          part.computeBoundingSphere();
          const extent = part.boundingBox.getSize(new THREE.Vector3());
          return { geometry: part, box: part.boundingBox, vertexCount: sourceVertices.length, volume: extent.x * extent.y * extent.z };
        });
        components.sort((a, b) => b.volume - a.volume);
        if (components.length !== 3) return [];
        const hydrogen = components.slice(1).sort((a, b) => a.box.getCenter(new THREE.Vector3()).x - b.box.getCenter(new THREE.Vector3()).x);
        const named = [
          { ...components[0], id: 'oxygen', name: 'oxygen-atom' },
          { ...hydrogen[0], id: 'hydrogen-a', name: 'hydrogen-a' },
          { ...hydrogen[1], id: 'hydrogen-b', name: 'hydrogen-b' },
        ];
        sourceMesh.visible = false;
        return named.map(part => {
          const atom = new THREE.Mesh(part.geometry, sourceMesh.material.clone());
          atom.name = part.name;
          atom.userData.classroomSourceMesh = true;
          atom.position.copy(sourceMesh.position);
          atom.quaternion.copy(sourceMesh.quaternion);
          atom.scale.copy(sourceMesh.scale);
          atom.castShadow = sourceMesh.castShadow;
          atom.receiveShadow = sourceMesh.receiveShadow;
          sourceMesh.parent.add(atom);
          register(atom, part.id, part.id === 'oxygen' ? 0xec665e : 0x76d5f5);
          return { mesh: atom, id: part.id };
        });
      }

      for (const child of assetMeshes) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (Array.isArray(child.material)) child.material = child.material.map(item => item.clone());
        else if (child.material) child.material = child.material.clone();
        (Array.isArray(child.material)?child.material:[child.material]).forEach(item=>{
          finishMaterial(item);
          for(const key of ['map','normalMap','roughnessMap','metalnessMap','aoMap']){
            const texture=item?.[key];if(!texture)continue;
            texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());texture.needsUpdate=true;
          }
        });
        trackIsolationMaterials(child);
        const lineage = [];
        for (let object = child; object && object !== asset; object = object.parent) if (object.name) lineage.push(object.name);
        const hierarchyPath = lineage.reverse();
        const name = `${hierarchyPath.join(' ')} ${child.userData?.label || ''}`.toLowerCase().replaceAll('_', '-').replaceAll(' ', '-');
        let id = null;
        if (modelData.type === 'heart') {
          if (name.includes('atrium') && name.includes('right')) id = 'right-atrium';
          else if (name.includes('atrium') && name.includes('left')) id = 'left-atrium';
          else if (name.includes('ventricle') && name.includes('right')) id = 'right-ventricle';
          else if (name.includes('ventricle') && name.includes('left')) id = 'left-ventricle';
        } else {
          for (const [partId, tokens] of Object.entries(meshParts)) {
            if (tokens.some(token => name.includes(String(token).toLowerCase().replaceAll('_', '-')))) {
              id = partId;
              break;
            }
          }
        }
        if (id && lessonStructures[id]) {
          child.userData.classroomSourceMesh = true;
          register(child, id, colorById[id] || (id.startsWith('hydrogen') ? 0x76d5f5 : 0xeca45e));
          selectableMeshCount += 1;
        } else if (!clickable.includes(child)) {
          child.userData.classroomAssemblyOnly = true;
          clickable.push(child);
        }
        modelInventory.push({ name: child.name || '(unnamed mesh)', path: hierarchyPath.join('/'), selectablePart: id && lessonStructures[id] ? id : null });
        if (modelData.type === 'water-molecule' && name.includes('atoms')) {
          const atoms = splitAtomComponents(child);
          if (atoms.length === 3) {
            selectableMeshCount += atoms.length;
            modelInventory.push(...atoms.map(atom => ({ name: atom.mesh.name, path: 'atoms (separated connected component)', selectablePart: atom.id })));
          }
        }
      }
      wrapper.add(asset);
      heartRoot.add(wrapper);
      const inventoryList = $('#model-inventory');
      inventoryList.replaceChildren();
      for (const item of modelInventory) {
        const row = document.createElement('li');
        if (item.selectablePart) {
          const button = document.createElement('button');
          const label = lessonStructures[item.selectablePart]?.name || item.selectablePart;
          button.type = 'button'; button.dataset.structure = item.selectablePart; button.textContent = `${label} · ${item.name}`;
          button.addEventListener('click', () => renderStructure(item.selectablePart));
          row.append(button);
        } else row.textContent = `${item.name} · not mapped to a separate lesson part`;
        inventoryList.append(row);
      }
      $('#model-inventory-note').textContent = `${modelInventory.length} inspectable mesh entries. Selectable rows are mapped meshes or separated source components; unmapped rows keep their original materials.`;
      for (const [structureId, region] of Object.entries(modelData.annotation_regions || {})) {
        if (!lessonStructures[structureId] || !Array.isArray(region.point) || region.point.length !== 3) continue;
        const point = new THREE.Vector3(
          bounds.min.x + size.x * region.point[0],
          bounds.min.y + size.y * region.point[1],
          bounds.min.z + size.z * region.point[2],
        ).multiplyScalar(modelScale).add(wrapper.position);
        annotationPositions.set(structureId, { point, label: region.label || 'Approximate concept location' });
        const hotspot = new THREE.Mesh(new THREE.SphereGeometry(.095, 24, 16), new THREE.MeshBasicMaterial({color:0xffd27a, depthTest:false}));
        hotspot.position.copy(point); hotspot.renderOrder = 25;
        hotspot.userData.structure = structureId;
        hotspot.userData.conceptHotspot = true;
        hotspot.userData.sourceAnnotation = true;
        hotspot.userData.classroomAssemblyOnly = true;
        heartRoot.add(hotspot); clickable.push(hotspot);
        const caption = makeLabel(lessonStructures[structureId].name, 0xffd27a);
        caption.userData.classroomAssemblyOnly = true;
        caption.userData.sourceAnnotation = true;
        caption.position.copy(point).add(new THREE.Vector3(.45,.18,.04));
        caption.scale.set(.95,.2,1); caption.renderOrder=26;
        heartRoot.add(caption);

      }
      const sphere = bounds.getBoundingSphere(new THREE.Sphere());
      const modelCenter = sphere.center.sub(center).multiplyScalar(modelScale).add(heartRoot.position);
      const verticalFov = THREE.MathUtils.degToRad(camera.fov);
      const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);
      const fitDistance = sphere.radius * modelScale * 1.24 / Math.sin(Math.min(verticalFov, horizontalFov) / 2);
      homeTarget.copy(modelCenter);
      homePosition.copy(modelCenter).add(new THREE.Vector3(0, 0, Math.max(controls.minDistance + 0.2, fitDistance)));
      camera.position.copy(homePosition);
      controls.target.copy(homeTarget);
      controls.update();
      fallbackHeart.visible = false;
      $('#model-placeholder').hidden = true;
      modelAssetReady = true;
      $('#anatomy-inside').disabled = false;
      $('#anatomy-inside').title = 'Open the inside teaching view';
      exploder.reset(); separated = false;
      const partMessage = selectableMeshCount
        ? `${selectableMeshCount} selectable component meshes · ${annotationPositions.size} concept markers.`
        : `No separable parts in this GLB · ${annotationPositions.size} approximate concept markers.`;
      $('#model-status').textContent = `${modelData.name || lessonInfo.title} loaded. ${partMessage}`;
      $('#asset-attribution').textContent = formatModelCredit(modelData);
      $('#asset-attribution').title = `${modelData.license || 'License details in model catalogue'} · ${modelData.source || ''}`;
      window.dispatchEvent(new CustomEvent('smartclass-structure', { detail: { id: selectedStructure } }));
    }, progress => {
      const percent = progress.total > 0 ? ` ${Math.min(100, Math.round(progress.loaded / progress.total * 100))}%` : '';
      $('#model-status').textContent = `Loading source GLB${percent}...`;
    }, error => {
      console.warn('Lesson GLB failed to load', error);
      modelAssetFailed = true;
      if (lessonInfo.model?.type === 'heart') {
        fallbackHeart.visible = true;
        $('#model-status').textContent = 'Heart source asset unavailable. Schematic fallback shown.';
        $('#asset-attribution').textContent = 'SCHEMATIC FALLBACK ? NOT ANATOMICAL';
      } else {
        $('#model-inventory-note').textContent = 'Source GLB unavailable, so no mesh inventory could be read.';
        const placeholder = $('#model-placeholder');
        placeholder.hidden = false;
        placeholder.querySelector('strong').textContent = 'Source model could not be loaded.';
        placeholder.querySelector('p').textContent = 'This lesson remains available as a guided explanation, but its GLB file did not load.';
        $('#model-status').textContent = 'Source GLB unavailable';
        $('#asset-attribution').textContent = 'MODEL LOAD ERROR';
      }
    });
  } else if (lessonInfo.model?.kind === 'placeholder') {
    fallbackHeart.visible = false;
    const placeholder = $('#model-placeholder');
    placeholder.hidden = false;
    placeholder.querySelector('strong').textContent = lessonInfo.model.name || 'No licensed model is bundled for this topic.';
    placeholder.querySelector('p').textContent = lessonInfo.model.placeholder_reason || 'A suitable, reusable asset has not been bundled yet.';
    $('#model-status').textContent = 'Model placeholder ? lesson content is available';
    $('#asset-attribution').textContent = 'PLACEHOLDER ? NO SOURCE MODEL';
  } else {
    fallbackHeart.visible = false;
    const lessonModel = new THREE.Group();
    heartRoot.add(lessonModel);
    const ball = (parent, radius, color, position, id, glow = color) => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 24), material(color, .3, .12, glow, .18));
      mesh.position.set(...position);
      mesh.castShadow = true;
      parent.add(register(mesh, id, glow));
      return mesh;
    };
    const bond = (parent, start, end, id, color = 0xc9d6e6, radius = .075) => {
      const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
      const direction = b.clone().sub(a);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), 14), material(color, .36, .18, color, .12));
      mesh.position.copy(a).add(b).multiplyScalar(.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
      mesh.castShadow = true;
      parent.add(register(mesh, id, color));
      return mesh;
    };
    const tube = (parent, points, color, radius = .025, id = null, closed = false) => {
      const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)), closed);
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 72, radius, 8, closed), material(color, .42, .16, color, .2));
      parent.add(id ? register(mesh, id, color) : mesh);
      return { mesh, curve };
    };
    const type = lessonInfo.model?.type;
    const extended = buildExtendedModel(THREE, type, lessonModel, register);
    if (extended) {
      hasExperiment = true;
      experimentLabel = extended.label;
      let simulationTime = 0, previousTime = 0;
      lessonAnimation = time => {
        if (experimentRunning) simulationTime += Math.min(time - previousTime, .25);
        previousTime = time; extended.animate(simulationTime);
      };
    } else if (type === 'animal-cell') {
      hasExperiment = true;
      experimentLabel = 'Pause particle flow';
      const membraneMaterial = new THREE.MeshStandardMaterial({
        color: 0x68d5e4, roughness: .34, metalness: .12, emissive: 0x12505d,
        emissiveIntensity: .18, transparent: true, opacity: .2, depthWrite: false,
        side: THREE.DoubleSide,
      });
      const membrane = new THREE.Mesh(new THREE.SphereGeometry(1, 52, 36), membraneMaterial);
      membrane.scale.set(1.5, 1.16, .88);
      membrane.castShadow = true;
      lessonModel.add(register(membrane, 'membrane', 0x67e1f1));
      const cytoplasmMaterial = new THREE.MeshStandardMaterial({
        color: 0x5376a4, roughness: .62, emissive: 0x192b59,
        emissiveIntensity: .12, transparent: true, opacity: .11, depthWrite: false,
        side: THREE.DoubleSide,
      });
      const cytoplasm = new THREE.Mesh(new THREE.SphereGeometry(1, 44, 32), cytoplasmMaterial);
      cytoplasm.scale.set(1.31, 1, .69);
      lessonModel.add(register(cytoplasm, 'cytoplasm', 0x839fff));
      const nucleusMaterial = material(0x8172d5, .38, .12, 0x382378, .2);
      const nucleus = new THREE.Mesh(new THREE.SphereGeometry(.57, 36, 28), nucleusMaterial);
      nucleus.position.set(.18, .12, -.13);
      nucleus.castShadow = true;
      lessonModel.add(register(nucleus, 'nucleus', 0xb19cff));
      ball(lessonModel, .2, 0xd193ed, [.22, .12, .34], 'nucleus', 0xe5a9ff);
      const mitochondria = [
        ball(lessonModel, .32, 0xe89562, [-.82, .47, .22], 'mitochondria', 0xffae72),
        ball(lessonModel, .3, 0xe89562, [.92, -.57, .18], 'mitochondria', 0xffae72),
      ];
      mitochondria[0].scale.set(1.35, .68, .7);
      mitochondria[1].scale.set(1.38, .7, .72);
      tube(lessonModel, [[-1.16,.47,.29],[-.95,.57,.31],[-.76,.38,.3],[-.55,.49,.28]], 0xffd39a, .018, 'mitochondria');
      tube(lessonModel, [[.59,-.56,.26],[.8,-.45,.28],[.99,-.66,.27],[1.2,-.54,.25]], 0xffd39a, .018, 'mitochondria');
      const particles = Array.from({ length: 5 }, (_, index) => ball(lessonModel, .065, 0x86f0d2, [-1.9, 0, .82], 'membrane', 0x72f4cf));
      lessonAnimation = time => {
        if (!experimentRunning) return;
        particles.forEach((particle, index) => {
          const progress = (time * .16 + index / particles.length) % 1;
          particle.position.set(-1.95 + progress * 3.9, .12 * Math.sin(progress * Math.PI * 6), .82);
        });
      };
    } else if (type === 'dna-helix') {
      hasExperiment = true;
      experimentLabel = 'Pause helix rotation';
      const helix = new THREE.Group();
      lessonModel.add(helix);
      const strandOne = [];
      const strandTwo = [];
      const steps = 144;
      for (let index = 0; index <= steps; index++) {
        const progress = index / steps;
        const angle = progress * Math.PI * 6;
        const y = -1.72 + progress * 3.44;
        strandOne.push([Math.cos(angle) * .72, y, Math.sin(angle) * .52]);
        strandTwo.push([Math.cos(angle + Math.PI) * .72, y, Math.sin(angle + Math.PI) * .52]);
      }
      tube(helix, strandOne, 0x62c9ee, .065, 'backbone');
      tube(helix, strandTwo, 0xe88aad, .065, 'double-helix');
      for (let index = 5; index < steps; index += 10) {
        const first = strandOne[index];
        const second = strandTwo[index];
        const color = Math.floor(index / 10) % 2 ? 0xf2bd70 : 0x8cd6a7;
        bond(helix, first, second, 'base-pairs', color, .055);
      }
      lessonAnimation = time => { if (experimentRunning) helix.rotation.y = time * .23; };
    } else if (type === 'solar-system') {
      hasExperiment = true;
      experimentLabel = 'Pause orbits';
      const sun = ball(lessonModel, .78, 0xffb84d, [0, 0, 0], 'sun', 0xff9d28);
      sun.material.emissiveIntensity = .85;
      const earthTrack = new THREE.Group();
      lessonModel.add(earthTrack);
      const earth = ball(earthTrack, .42, 0x4d91e8, [1.7, 0, .05], 'earth');
      const moonTrack = new THREE.Group(); moonTrack.position.set(1.7, 0, .05); earthTrack.add(moonTrack);
      const moonOrbit = new THREE.Mesh(new THREE.TorusGeometry(.62, .009, 8, 64), new THREE.MeshBasicMaterial({ color: 0xb5c3d4, transparent: true, opacity: .6 }));
      moonTrack.add(moonOrbit);
      ball(moonTrack, .2, 0xcbd5e1, [.62, 0, .03], 'moon');
      lessonAnimation = time => { if (experimentRunning) { earthTrack.rotation.z = time * .24; moonTrack.rotation.z = time * .95; earth.rotation.y = time * .9; } };
    } else if (type === 'pendulum') {
      hasExperiment = true;
      experimentLabel = 'Pause pendulum';
      const frameMat = material(0x55708a, .42, .42);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(2.5, .12, .18), frameMat);
      rail.position.y = 1.4; lessonModel.add(rail);
      for (const x of [-1.12, 1.12]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(.1, 2.65, .14), frameMat);
        leg.position.set(x, .05, 0); lessonModel.add(leg);
      }
      ball(lessonModel, .15, 0x9ea9ff, [0, 1.28, .05], 'pivot');
      const swing = new THREE.Group(); swing.position.set(0, 1.26, 0); lessonModel.add(swing);
      const length = 1.8;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, length, 14), material(0xc3d2e2, .4, .2));
      rod.position.y = -length / 2; swing.add(register(rod, 'pivot'));
      ball(swing, .48, 0x62c9ee, [0, -length, .04], 'bob', 0x48c8ef);
      const gravityArrow = new THREE.Mesh(new THREE.ConeGeometry(.12, .42, 16), material(0xffb56b, .35, .12, 0xff9a46, .35));
      gravityArrow.position.set(.66, -1.73, .04); gravityArrow.rotation.z = Math.PI; swing.add(register(gravityArrow, 'gravity'));
      const angularFrequency = Math.sqrt(9.81 / length);
      lessonAnimation = time => { swing.rotation.z = experimentRunning ? .46 * Math.sin(angularFrequency * time) : 0; };
    } else if (type === 'circuit') {
      hasExperiment = true;
      experimentRunning = false;
      experimentLabel = 'Close circuit';
      const points = [[-1.35, .12, .1],[-1.35,.12,-.8],[-.72,.12,-1.15],[.7,.12,-1.15],[1.35,.12,-.8],[1.35,.12,.15],[.62,.12,.55],[-.65,.12,.55]];
      const path = tube(lessonModel, points, 0x67cde8, .035).curve;
      const battery = box(lessonModel, .58, .92, .52, -1.38, .12, 0, material(0x364f72,.42,.25), true);
      register(battery, 'battery');
      const switchArm = box(lessonModel, .52, .07, .08, 0, .23, -.86, material(0xd9e6f1,.34,.5), true);
      register(switchArm, 'switch');
      const lampBase = box(lessonModel, .16, .36, .16, 1.34, .12, -.33, material(0x677c8d,.42,.35), true);
      register(lampBase, 'load');
      const lamp = ball(lessonModel, .34, 0xe6d99a, [1.34, .55, -.33], 'load', 0xffdc79);
      const lampLight = new THREE.PointLight(0xffd36b, 0, 4);
      lampLight.position.copy(lamp.position); lessonModel.add(lampLight);
      const electrons = Array.from({length:10}, () => ball(lessonModel,.045,0x79edff,[0,.12,0],'current',0x79edff));
      const setCircuit = on => {
        experimentRunning = on;
        switchArm.rotation.z = on ? -.45 : .45;
        lamp.material.emissiveIntensity = on ? 1.2 : .05;
        lampLight.intensity = on ? 16 : 0;
        experimentLabel = on ? 'Open circuit' : 'Close circuit';
      };
      experimentAction = () => setCircuit(!experimentRunning);
      setCircuit(false);
      lessonAnimation = time => {
        if (!experimentRunning) return;
        electrons.forEach((electron,index) => electron.position.copy(path.getPointAt((time * .12 + index / electrons.length) % 1)));
      };
    } else if (type === 'magnetism') {
      hasExperiment = true;
      experimentLabel = 'Pause field motion';
      const north = box(lessonModel, 1.35, .48, .55, -.78, 0, 0, material(0xc64f68,.32,.22,0x4a0714,.25));
      const south = box(lessonModel, 1.35, .48, .55, .78, 0, 0, material(0x476eb9,.32,.22,0x10204d,.22));
      register(north, 'north'); register(south, 'south');
      const fields = new THREE.Group(); lessonModel.add(fields);
      for (let i=0;i<5;i++) {
        const z=(i-2)*.18;
        const arc = new THREE.EllipseCurve(0,0,1.15+i*.18,.48+i*.15,0,Math.PI*2,false,0);
        const pts=arc.getPoints(80).map(point=>new THREE.Vector3(point.x,point.y,z));
        tube(fields,pts,0x65cbe9,.012,null,true);
      }
      const coil = new THREE.Mesh(new THREE.TorusGeometry(.44,.035,8,70),material(0x8e9ef2,.32,.4,0x3943aa,.25));
      coil.position.set(0,0,.55); lessonModel.add(register(coil,'electromagnet'));
      lessonAnimation = time => { if (experimentRunning) fields.rotation.y = Math.sin(time * .28) * .08; };
    } else if (type === 'optics') {
      hasExperiment = true;
      experimentLabel = 'Pause light ray';
      const lens = new THREE.Mesh(new THREE.SphereGeometry(.48,32,20), material(0x89d7ed,.22,.08,0x286b87,.18));
      lens.scale.set(.4,1.45,.8); lens.position.set(.1,.65,0); lessonModel.add(register(lens,'lens'));
      const rays=[];
      for(const y of [.25,.65,1.05]){
        const a=[-1.8,y,.12],b=[.1,y,.12],c=[2.1,.65-(y-.65),.12];
        bond(lessonModel,a,b,'incident',0xd6a84b,.016);bond(lessonModel,b,c,'refraction',0xb4576a,.018);
        const photon=ball(lessonModel,.045,0xf6d98b,a,'incident',0x9a7724);rays.push({photon,a:new THREE.Vector3(...a),b:new THREE.Vector3(...b),c:new THREE.Vector3(...c)});
      }
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(.07,.8,.3),material(0xa6bccb,.22,.75));
      mirror.position.set(-.25,-1.05,0); lessonModel.add(register(mirror,'mirror'));
      const ma=[-1.65,-.5,.12],mb=[-.29,-1.05,.12],mc=[-1.65,-1.6,.12];
      bond(lessonModel,ma,mb,'mirror',0xd6a84b,.018);bond(lessonModel,mb,mc,'mirror',0x4e9aae,.018);
      const reflected=ball(lessonModel,.045,0xf2d588,ma,'mirror');
      lessonAnimation=time=>{if(!experimentRunning)return;const phase=time*.25%1;rays.forEach(({photon,a,b,c},i)=>{const q=(phase+i/3)%1;photon.position.lerpVectors(q<.5?a:b,q<.5?b:c,q<.5?q*2:q*2-1);});reflected.position.lerpVectors(new THREE.Vector3(...(phase<.5?ma:mb)),new THREE.Vector3(...(phase<.5?mb:mc)),phase<.5?phase*2:phase*2-1);};
    } else if (type === 'simple-machines') {
      hasExperiment = true;
      experimentLabel = 'Pause lever';
      const lever = new THREE.Group(); lever.position.y=.72; lessonModel.add(lever);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(2.9,.15,.28),material(0x79bdd4,.4,.24));
      lever.add(register(beam,'lever'));
      const pivot = new THREE.Mesh(new THREE.ConeGeometry(.42,.58,3),material(0x8e9ef2,.34,.23));
      pivot.position.y=.36; pivot.rotation.y=Math.PI; lessonModel.add(register(pivot,'fulcrum'));
      const load=box(lever,.43,.43,.43,-1.05,.3,0,material(0xd89c69,.4,.15)); register(load, 'load');
      const effort=new THREE.Mesh(new THREE.ConeGeometry(.13,.45,24),material(0x688fc1,.4,.15));effort.rotation.z=Math.PI;effort.position.set(1.1,.4,0);lever.add(register(effort,'effort'));
      lessonAnimation=time=>{ if(experimentRunning) lever.rotation.z=Math.sin(time*.7)*.13; };
    } else if (type === 'atomic-model') {
      hasExperiment = true;
      experimentLabel = 'Pause electron diagram';
      ball(lessonModel,.36,0xf27e88,[0,0,0],'proton',0xef5a70);
      ball(lessonModel,.34,0xb4b5dc,[.34,.12,0],'neutron',0x777fd2);
      const orbitA=new THREE.Mesh(new THREE.TorusGeometry(1.13,.012,8,90),new THREE.MeshBasicMaterial({color:0x6db7ec,transparent:true,opacity:.6}));
      orbitA.rotation.x=Math.PI/2; lessonModel.add(orbitA);
      const orbitB=orbitA.clone(); orbitB.rotation.set(.8,.5,.45); lessonModel.add(orbitB);
      const electrons=[ball(lessonModel,.12,0x88eafa,[1.13,0,0],'electron'),ball(lessonModel,.12,0x88eafa,[-1.13,0,0],'electron')];
      lessonAnimation=time=>{ if(experimentRunning) electrons.forEach((item,index)=>{const a=time*(index?-.7:.7)+index*Math.PI; item.position.set(Math.cos(a)*1.13,Math.sin(a)*1.13,0);}); };
    } else if (type === 'bonding') {
      hasExperiment=true;experimentLabel='Pause electron transfer';
      ball(lessonModel,.42,0xe3a15f,[-.95,0,0],'sodium');
      ball(lessonModel,.56,0x78aee6,[.95,0,0],'chlorine');
      for(const [x,id] of [[-.95,'sodium'],[.95,'chlorine']]){
        const shell=new THREE.Mesh(new THREE.TorusGeometry(.7,.015,10,80),material(0x8698b3));shell.position.x=x;lessonModel.add(register(shell,id));
      }
      tube(lessonModel,[[-.4,-.75,0],[0,-.95,0],[.4,-.75,0]],0x9f81b8,.02,'attraction');
      const electron=ball(lessonModel,.08,0xecc35f,[-.3,.5,.15],'electron');
      lessonAnimation=t=>{if(experimentRunning){const p=(t*.15)%1;electron.position.set(-.3+1.25*p,.5+Math.sin(p*Math.PI)*.4,.15);}};
    } else if (type === 'carbon-dioxide') {
      ball(lessonModel,.42,0x6d9de4,[0,0,0],'carbon');
      ball(lessonModel,.55,0xe5696f,[-1.25,0,0],'oxygen');
      ball(lessonModel,.55,0xe5696f,[1.25,0,0],'oxygen');
      bond(lessonModel,[-.48,.08,0],[-.94,.08,0],'geometry',0xd2e1ec,.07);
      bond(lessonModel,[-.48,-.08,0],[-.94,-.08,0],'geometry',0xd2e1ec,.07);
      bond(lessonModel,[.48,.08,0],[.94,.08,0],'geometry',0xd2e1ec,.07);
      bond(lessonModel,[.48,-.08,0],[.94,-.08,0],'geometry',0xd2e1ec,.07);
    } else if (type === 'lab-equipment') {
      const glass= new THREE.MeshStandardMaterial({color:0x9be3ed,roughness:.18,metalness:.08,transparent:true,opacity:.48});
      const beaker=new THREE.Mesh(new THREE.CylinderGeometry(.5,.42,1.15,36,1,true),glass);
      beaker.position.set(-1.05,0,0); lessonModel.add(register(beaker,'beaker'));
      const liquid=new THREE.Mesh(new THREE.CylinderGeometry(.39,.34,.42,32),material(0x53bad8,.3,.08,0x145477,.15));
      liquid.position.set(-1.05,-.25,0); lessonModel.add(liquid);
      const cylinder=new THREE.Mesh(new THREE.CylinderGeometry(.26,.26,1.55,28,1,true),glass);
      cylinder.position.set(.18,.12,0); lessonModel.add(register(cylinder,'cylinder'));
      const pipette=new THREE.Mesh(new THREE.CylinderGeometry(.045,.08,1.55,14),material(0xd7e5ed,.34,.16));
      pipette.position.set(1.28,.12,0); pipette.rotation.z=-.16; lessonModel.add(register(pipette,'pipette'));
      const goggles= new THREE.Group();
      for(const x of [-.2,.2]) { const lens=new THREE.Mesh(new THREE.TorusGeometry(.2,.035,8,36),material(0x77d9eb,.25,.2,0x225d78,.25)); lens.position.x=x; goggles.add(lens); }
      goggles.position.set(1.2,-1.1,.15); lessonModel.add(register(goggles,'safety'));
    }
    $('#model-status').textContent = `${lessonInfo.model.name || lessonInfo.title} · interactive simulation`;
    $('#asset-attribution').textContent = lessonInfo.model.label || 'THREE.JS TEACHING SIMULATION ? NOT A SOURCE GLB';
    $('#experiment-button').hidden = !hasExperiment;
    $('#experiment-button').textContent = experimentLabel;
    // Builders may finish transparent materials after registering their meshes.
    lessonModel.traverse(mesh=>{if(mesh.isMesh&&!mesh.userData.classroomHighlightOverlay){isolationStates.delete(mesh);trackIsolationMaterials(mesh);}});
    lessonModel.updateWorldMatrix(true, true);
    const modelBounds = new THREE.Box3().setFromObject(lessonModel);
    if (!modelBounds.isEmpty()) {
      const size = modelBounds.getSize(new THREE.Vector3()), centre = modelBounds.getCenter(new THREE.Vector3());
      const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
      const distance = Math.max(size.y / (2*Math.tan(halfFov)), size.x / (2*Math.tan(halfFov)*camera.aspect)) * 1.5 + size.z / 2;
      homeTarget.copy(centre);
      homePosition.copy(centre).add(new THREE.Vector3(0,0,Math.max(controls.minDistance + .2,distance)));
    }
    window.dispatchEvent(new CustomEvent('smartclass-structure', { detail: { id: selectedStructure } }));
  }

  const stageFloorY = lessonInfo.model?.type === 'heart' ? -2.67 : lessonInfo.model?.type === 'pendulum' ? -2.65 : -1.65;
  const stageRing = new THREE.Mesh(new THREE.TorusGeometry(1.56, .018, 10, 110), new THREE.MeshBasicMaterial({ color: 0x5bdcfa, transparent: true, opacity: .7 }));
  stageRing.position.set(0, stageFloorY, 0);
  stageRing.rotation.x = Math.PI / 2;
  heartRoot.add(stageRing);
  const contactShadow=new THREE.Mesh(new THREE.PlaneGeometry(5.2,5.2),new THREE.ShadowMaterial({color:0x18313f,opacity:.13,transparent:true,depthWrite:false}));
  contactShadow.rotation.x=-Math.PI/2;contactShadow.position.set(heartRoot.position.x,heartRoot.position.y+stageFloorY+.025,heartRoot.position.z);contactShadow.receiveShadow=true;contactShadow.renderOrder=-1;learning.add(contactShadow);
  const guideRing = stageRing.clone();
  guideRing.scale.setScalar(1.22);
  guideRing.rotation.set(.1, .22, .25);
  guideRing.material = guideRing.material.clone();
  guideRing.material.color.set(0x8876ff);
  guideRing.visible = false;
  heartRoot.add(guideRing);
  function makeLabel(text, color) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 112;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(255,255,255,.97)';
    ctx.beginPath(); ctx.roundRect(4, 8, 504, 96, 19); ctx.fill();
    ctx.strokeStyle = '#';
    ctx.strokeStyle = `#${color.toString(16).padStart(6,'0')}`;
    ctx.globalAlpha = .75; ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = 1;
    ctx.font = '700 39px sans-serif'; ctx.fillStyle = '#18334a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let fontSize = 39;
    while (ctx.measureText(text).width > 465 && fontSize > 18) { ctx.font = `700 ${--fontSize}px sans-serif`; }
    ctx.fillText(text, 256, 57, 465);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
    sprite.scale.set(1.7, .37, 1);
    return sprite;
  }
  function updateLabel(sprite, text, color) {
    const canvas = sprite.material.map?.image;
    const context = canvas?.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = 'rgba(255,255,255,.97)';
    context.beginPath(); context.roundRect(4, 8, 504, 96, 19); context.fill();
    context.strokeStyle = `#${color.toString(16).padStart(6,'0')}`;
    context.globalAlpha = .75; context.lineWidth = 3; context.stroke(); context.globalAlpha = 1;
    context.font = '700 30px sans-serif'; context.fillStyle = '#18334a'; context.textAlign = 'center'; context.textBaseline = 'middle';
    context.fillText(text.toUpperCase().slice(0, 31), 256, 57);
    sprite.material.map.needsUpdate = true;
  }
  const heartLabel = makeLabel(lessonInfo.title, 0x5bdcfa);
  heartLabel.position.set(0, 1.94, .1);
  heartLabel.visible = false;
  heartRoot.add(heartLabel);
  const annotationMarker = new THREE.Group();
  annotationMarker.visible = false;
  const markerRing = new THREE.Mesh(new THREE.TorusGeometry(.19, .027, 12, 48), new THREE.MeshBasicMaterial({ color: 0xffd27a, depthTest: false, toneMapped: false }));
  markerRing.renderOrder = 20;
  const markerCore = new THREE.Mesh(new THREE.SphereGeometry(.06, 20, 16), new THREE.MeshBasicMaterial({ color: 0xfff1ba, depthTest: false, toneMapped: false }));
  markerCore.renderOrder = 20;
  markerCore.position.z = .025;
  const markerLabel = makeLabel('CONCEPT LOCATION', 0xffd27a);
  markerLabel.position.set(0, .39, .06);
  markerLabel.scale.set(1.12, .25, 1);
  markerLabel.renderOrder = 21;
  annotationMarker.add(markerRing, markerCore, markerLabel);
  annotationMarker.traverse(object => { if (object.isMesh) object.raycast = () => {}; });
  heartRoot.add(annotationMarker);

  let biologyProcessActive = false;
  let biologyProcessProgress = 0;
  const biologyProcessTracks = [];
  const biologyProcessOverlay = new THREE.Group();
  biologyProcessOverlay.visible = false;
  heartRoot.add(biologyProcessOverlay);
  const processGuide = biologyProcessGuides[lessonInfo.id] || null;
  function addProcessTube(curve, color) {
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 84, .027, 8, false),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .84, depthWrite: false, depthTest: false }),
    );
    tube.renderOrder = 9;
    biologyProcessOverlay.add(tube);
  }
  function addProcessTrack(curve, color, particleCount = 8, oxygenTransition = null) {
    if (oxygenTransition === null) addProcessTube(curve, color);
    const track = { curve, particles: [], color, oxygenTransition };
    for (let index = 0; index < particleCount; index++) {
      const material = new THREE.MeshBasicMaterial({ color, toneMapped: false, depthTest: false });
      const particle = new THREE.Mesh(new THREE.SphereGeometry(.067, 14, 12), material);
      particle.renderOrder = 10;
      biologyProcessOverlay.add(particle);
      track.particles.push(particle);
    }
    biologyProcessTracks.push(track);
  }
  if (processGuide && lessonInfo.id === 'heart-anatomy') {
    const blueRoute = [
      [-1.72,.72,.55], [-1.25,.4,.78], [-.72,.45,.86], [-.58,-.55,.8], [-1.45,-1.25,.5],
    ].map(point => new THREE.Vector3(...point));
    const redRoute = [
      [-1.45,-1.25,.5], [-.45,-1.4,.55], [.44,-.62,.85], [.45,.38,.88], [.62,1.08,.62], [1.7,.76,.5],
    ].map(point => new THREE.Vector3(...point));
    const blueCurve = new THREE.CatmullRomCurve3(blueRoute, false, 'centripetal');
    const redCurve = new THREE.CatmullRomCurve3(redRoute, false, 'centripetal');
    const fullCurve = new THREE.CatmullRomCurve3([...blueRoute, ...redRoute.slice(1)], false, 'centripetal');
    const oxygenTransition = blueCurve.getLength() / (blueCurve.getLength() + redCurve.getLength());
    addProcessTrack(fullCurve, 0x58baff, 10, oxygenTransition);
    const lungLabel = makeLabel('LUNGS · OXYGEN ADDED', 0x66c8ff);
    lungLabel.position.set(-1.55, -1.72, .55);
    lungLabel.scale.set(1.62, .34, 1);
    const bodyLabel = makeLabel('BACK TO BODY', 0xff8796);
    bodyLabel.position.set(1.54, 1.22, .55);
    bodyLabel.scale.set(1.35, .31, 1);
    addProcessTube(blueCurve, 0x58baff);
    addProcessTube(redCurve, 0xff687e);
    biologyProcessOverlay.add(lungLabel, bodyLabel);
  } else if (processGuide) {
    for (const route of processGuide.routes || []) {
      const points = route.points.map(point => new THREE.Vector3(...point));
      const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
      addProcessTrack(curve, route.color, route.count || 8);
    }
    for (const item of processGuide.labels || []) {
      const label = makeLabel(item.text, item.color);
      label.position.set(...item.position);
      label.scale.set(1.8, .38, 1);
      biologyProcessOverlay.add(label);
    }
  }

  const particlePositions = new Float32Array(240 * 3);
  for (let i=0;i<240;i++) {
    particlePositions[i*3] = (Math.random()-.5)*22;
    particlePositions[i*3+1] = Math.random()*7.5;
    particlePositions[i*3+2] = -18 + Math.random()*26;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions,3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x73dfff, size: .026, transparent: true, opacity: .66 }));
  environment.add(particles);

  let autoRotate = false;
  let traceTargetRotation = null;
  let traceTargetPitch = null;
  let traceRotationSerial = 0;
  let lastTracePlannedRotation = null;
  let lastTracePlannedPitch = null;
  let traceFocusLocal = null;
  let traceFocusDistance = null;
  let traceCalloutLocal = null;
  let tracePulseEntries = [];
  let traceMarkerPulse = false;
  let isolationEnabled = false;
  let focusedModelTargets = [];
  function applyModelIsolation() {
    const focused = new Set(focusedModelTargets);
    for (const [mesh, materials] of isolationStates) {
      for (const state of materials) {
        const keepVisible = !isolationEnabled || focused.has(mesh);
        state.material.opacity = keepVisible ? state.opacity : Math.min(state.opacity, .13);
        if(state.material.transparent !== (keepVisible ? state.transparent : true)) state.material.needsUpdate=true;
        state.material.transparent = keepVisible ? state.transparent : true;
        state.material.depthWrite = keepVisible ? state.depthWrite : false;
      }
    }
    const button = $('#isolate-model');
    button.disabled = focusedModelTargets.length === 0;
    button.setAttribute('aria-pressed', String(isolationEnabled));
    button.classList.toggle('is-active', isolationEnabled);
    button.textContent = isolationEnabled ? 'Show full model' : 'Focus selected part';
    if (isolationEnabled) $('#model-status').textContent = `${lessonStructures[selectedStructure]?.name || selectedStructure} isolated · other meshes dimmed.`;
  }
  function toggleModelIsolation() {
    if (!focusedModelTargets.length) return;
    isolationEnabled = !isolationEnabled;
    applyModelIsolation();
  }
  const objectIsVisible = object => {
    for (let node = object; node; node = node.parent) if (!node.visible) return false;
    return true;
  };
  function focusModelTarget(targets, annotation, id) {
    if (targets.length) {
      const bounds = new THREE.Box3();
      targets.forEach(mesh => bounds.expandByObject(mesh));
      const sphere = bounds.getBoundingSphere(new THREE.Sphere());
      const worldPoint = sphere.center;
      const offset = camera.position.clone().sub(controls.target);
      if (offset.lengthSq() < .01) offset.set(0, 0, 1);
      offset.normalize();
      const distance = Math.max(controls.minDistance + .25, sphere.radius * 2.8);
      controls.target.copy(worldPoint);
      camera.position.copy(worldPoint).add(offset.multiplyScalar(distance));
      controls.update();
    } else if (annotation) {
      const worldPoint = heartRoot.localToWorld(annotation.point.clone());
      const offset = camera.position.clone().sub(controls.target);
      if (offset.lengthSq() < .01) offset.set(0, 0, 1);
      offset.normalize();
      controls.target.copy(worldPoint);
      camera.position.copy(worldPoint).add(offset.multiplyScalar(Math.max(controls.minDistance + .3, 4.8)));
      controls.update();
    } else if (id === 'overview') {
      camera.position.copy(homePosition);
      controls.target.copy(homeTarget);
      controls.update();
    }
  }
  function applyIsolationForTargets(targets) {
    focusedModelTargets = targets;
    if (!targets.length) isolationEnabled = false;
    applyModelIsolation();
  }
  function anchorCalloutToSelection(id,targets,annotation){
    if(id==='overview')return;
    requestAnimationFrame(()=>{
      let worldPoint=null;
      if(targets.length){const bounds=new THREE.Box3();targets.forEach(mesh=>bounds.expandByObject(mesh));worldPoint=bounds.getCenter(new THREE.Vector3());}
      else if(annotation)worldPoint=heartRoot.localToWorld(annotation.point.clone());
      if(!worldPoint)return;
      camera.updateMatrixWorld();const projected=worldPoint.clone().project(camera);if(projected.z<-1||projected.z>1)return;
      const rect=renderer.domElement.getBoundingClientRect();showPartSticky(id,{clientX:rect.left+(projected.x+1)*.5*rect.width,clientY:rect.top+(1-projected.y)*.5*rect.height});
    });
  }
  function traceModelBounds() {
    heartRoot.updateWorldMatrix(true, true);
    const inverseRoot = heartRoot.matrixWorld.clone().invert();
    const bounds = new THREE.Box3();
    for (const mesh of clickable) {
      if (!mesh.isMesh || mesh.userData.conceptHotspot || !objectIsVisible(mesh) || !mesh.geometry) continue;
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      if (!mesh.geometry.boundingBox) continue;
      const relative = inverseRoot.clone().multiply(mesh.matrixWorld);
      bounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(relative));
    }
    return bounds;
  }
  function orientModelForTrace(id, targets, annotation) {
    autoRotate = false;
    $('#rotate-model').classList.remove('is-active');
    heartRoot.updateWorldMatrix(true, true);
    let localPoint = null;
    if (targets.length) {
      const selectedBounds = new THREE.Box3();
      targets.forEach(mesh => selectedBounds.expandByObject(mesh));
      localPoint = heartRoot.worldToLocal(selectedBounds.getCenter(new THREE.Vector3()));
    } else if (annotation) localPoint = annotation.point.clone();

    const modelBounds = traceModelBounds();
    const size = modelBounds.isEmpty() ? new THREE.Vector3(4,4,2) : modelBounds.getSize(new THREE.Vector3());
    const centre = modelBounds.isEmpty() ? new THREE.Vector3() : modelBounds.getCenter(new THREE.Vector3());
    const depthRatio = size.z / Math.max(size.x, size.y, .001);
    // Flat diagrams keep a readable presentation tilt. Spatial models may turn
    // through the rear view so the traced part, not the original front, faces the camera.
    const diagramSafe = depthRatio < .28;
    const maxYaw = depthRatio < .18 ? .24 : .38;
    const partOrder = guidedFlow.filter(partId => partId !== 'overview');
    const stepIndex = Math.max(0, partOrder.indexOf(id));
    let horizontal = localPoint ? (localPoint.x-centre.x) / Math.max(size.x*.44,.2) : 0;
    horizontal = THREE.MathUtils.clamp(horizontal,-1,1);
    if (Math.abs(horizontal)<.14) horizontal = (stepIndex%2 ? 1 : -1) * (.48 + (stepIndex%3)*.12);
    let vertical = localPoint ? (localPoint.y-centre.y) / Math.max(size.y*.44,.2) : 0;
    vertical = THREE.MathUtils.clamp(vertical,-1,1);
    if (Math.abs(vertical)<.12) vertical = (stepIndex%3-1)*.34;
    let nextYaw;
    if (diagramSafe) {
      nextYaw = THREE.MathUtils.clamp(-horizontal*maxYaw,-maxYaw,maxYaw);
    } else {
      const dx=(localPoint?.x??centre.x)-centre.x,dz=(localPoint?.z??centre.z)-centre.z;
      const radial=Math.hypot(dx,dz),minimumRadius=Math.max(size.x,size.z,.2)*.055;
      const locationYaw=radial>minimumRadius?Math.atan2(-dx,dz):0;
      const panoramicYaw=partOrder.length>1?stepIndex/partOrder.length*Math.PI*2:Math.PI;
      const panoramaDelta=Math.atan2(Math.sin(panoramicYaw-locationYaw),Math.cos(panoramicYaw-locationYaw));
      nextYaw=locationYaw+panoramaDelta*.62;
      nextYaw=Math.atan2(Math.sin(nextYaw),Math.cos(nextYaw));
    }
    const previousYaw = lastTracePlannedRotation ?? heartRoot.rotation.y;
    const plannedDifference=Math.abs(Math.atan2(Math.sin(nextYaw-previousYaw),Math.cos(nextYaw-previousYaw)));
    if (plannedDifference<(diagramSafe?.04:.16)) {
      const direction=stepIndex%2?1:-1;
      nextYaw=diagramSafe
        ? THREE.MathUtils.clamp(previousYaw+direction*Math.min(.13,maxYaw*.45),-maxYaw,maxYaw)
        : Math.atan2(Math.sin(previousYaw+direction*Math.PI/2),Math.cos(previousYaw+direction*Math.PI/2));
    }
    traceTargetRotation = nextYaw;
    lastTracePlannedRotation = nextYaw;
    const maxPitch = diagramSafe ? .14 : .48;
    let nextPitch = THREE.MathUtils.clamp(vertical*maxPitch,-maxPitch,maxPitch);
    const previousPitch = lastTracePlannedPitch ?? heartRoot.rotation.x;
    if (Math.abs(nextPitch-previousPitch)<.035) {
      const pitchShift=Math.min(.1,maxPitch*.45),pitchDirection=stepIndex%2?1:-1;
      const shiftedPitch=THREE.MathUtils.clamp(previousPitch+pitchDirection*pitchShift,-maxPitch,maxPitch);
      nextPitch=Math.abs(shiftedPitch-previousPitch)>=.018?shiftedPitch:THREE.MathUtils.clamp(previousPitch-pitchDirection*pitchShift,-maxPitch,maxPitch);
    }
    traceTargetPitch=nextPitch;
    lastTracePlannedPitch=nextPitch;
    const focusPoint = localPoint || centre;
    traceFocusLocal = centre.clone().lerp(focusPoint, diagramSafe ? .28 : .38);
    traceCalloutLocal = focusPoint.clone();
    traceFocusDistance = homePosition.distanceTo(homeTarget) * (diagramSafe ? 1.02 : .98);
    traceRotationSerial += 1;
    world.dataset.traceTargetYaw = nextYaw.toFixed(3);
    world.dataset.traceTargetPitch = nextPitch.toFixed(3);
    world.dataset.traceRotation = String(traceRotationSerial);
    world.dataset.traceView = diagramSafe ? 'diagram-safe' : 'spatial-360';
    world.dataset.traceFocus = `${traceFocusLocal.x.toFixed(2)},${traceFocusLocal.y.toFixed(2)},${traceFocusLocal.z.toFixed(2)}`;
  }
  function highlightSelection(id, modelClick = false, traceStep = false) {
    const alreadySeparated = separated;
    if (id === 'overview') separateParts(false);
    const states = [...materialsById.entries()];
    const matchingTargets = id === 'overview'
      ? []
      : states.filter(([mesh, state]) => state.structure === id && objectIsVisible(mesh)).map(([mesh]) => mesh);
    const sourceTargets = matchingTargets.filter(mesh => mesh.userData.classroomSourceMesh);
    const targets = sourceTargets.length ? sourceTargets : matchingTargets.filter(mesh =>
      mesh.userData.classroomTeachingComponent || lessonInfo.model?.kind !== 'asset' || (!modelAssetReady && lessonInfo.model?.type === 'heart')
    );
    const annotation = id === 'overview' ? null : annotationPositions.get(id) || null;
    if (!traceStep) { traceCalloutLocal=null; tracePulseEntries=[]; }
    if (traceStep && id !== 'overview') {
      orientModelForTrace(id,targets,annotation);
    }
    const selectedMeshes = new Set(targets);
    for (const [mesh, state] of states) {
      const selected = selectedMeshes.has(mesh);
      const activeColor = id === 'overview' ? state.glow : focusColor;
      for (const entry of state.materialStates) {
        if (entry.color && entry.material.color) {
          entry.material.color.copy(entry.color);
          if (selected) entry.material.color.lerp(new THREE.Color(activeColor), .12);
        }
        if (entry.emissive && entry.material.emissive) {
          if (selected) {
            entry.material.emissive.copy(entry.emissive).lerp(new THREE.Color(activeColor), .12);
            entry.material.emissiveIntensity = Math.max(Number(entry.intensity) || 0, traceStep ? .68 : .3);
          } else {
            entry.material.emissive.copy(entry.emissive);
            entry.material.emissiveIntensity = entry.intensity;
          }
        }
      }
      if (state.outlineMesh) {
        state.outlineMesh.material.color.setHex(activeColor);
        state.outlineMesh.material.opacity = traceStep ? .48 : .12;
        state.outlineMesh.visible = selected;
      }
    }
    tracePulseEntries = traceStep
      ? states.filter(([mesh])=>selectedMeshes.has(mesh)).flatMap(([,state])=>state.materialStates.filter(entry=>entry.emissive&&entry.material.emissive))
      : [];
    annotationMarker.visible = Boolean(annotation && !targets.length);
    traceMarkerPulse = traceStep && annotationMarker.visible;
    if (annotationMarker.visible) {
      annotationMarker.position.copy(annotation.point);
      updateLabel(markerLabel, annotation.label, 0xffd27a);
    }
    applyIsolationForTargets(targets);
    if (id === 'overview') {
      $('#detail-model-note').textContent = lessonInfo.model?.kind === 'asset'
        ? 'Select a topic to focus a named GLB mesh or a clearly labeled concept marker.'
        : 'Select a topic to focus its part in the interactive teaching model.';
      $('#model-status').textContent = `${lessonInfo.model?.name || lessonInfo.title} · overview`;
      if (componentView) $('#model-status').textContent = 'Simplified component teaching view · select a numbered part';
    } else if (targets.length) {
      const structureName = lessonStructures[id]?.name || id;
      if (targets.some(mesh => mesh.userData.classroomTeachingComponent)) {
        $('#detail-model-note').textContent = `${structureName} in a simplified component model. The source asset has no reliably named separate anatomy meshes.`;
        $('#model-status').textContent = `${structureName} · simplified component teaching view`;
      } else if (targets.some(mesh => mesh.userData.classroomSourceMesh)) {
        $('#detail-model-note').textContent = `Named GLB mesh selected: ${structureName}.`;
        $('#model-status').textContent = `${structureName} · ${targets.length} named source mesh${targets.length === 1 ? '' : 'es'} highlighted.`;
      } else if (lessonInfo.model?.kind !== 'asset') {
        $('#detail-model-note').textContent = `${structureName} is highlighted in the interactive Three.js teaching model.`;
        $('#model-status').textContent = `${structureName} · simulation component highlighted.`;
      } else {
        const modelState = modelAssetFailed ? 'because the source model is unavailable' : 'while the source model loads';
        $('#detail-model-note').textContent = `${structureName} is highlighted in the built-in schematic ${modelState}.`;
        $('#model-status').textContent = `Schematic ${structureName} highlighted ${modelState}.`;
      }
    } else if (annotation) {
      $('#detail-model-note').textContent = `${annotation.label}. The source GLB has no separate mesh for this part; this marker is a teaching reference.`;
      $('#model-status').textContent = `${lessonStructures[id]?.name || id} · concept marker shown (not a mesh highlight).`;
    } else if (id !== 'overview') {
      const structureName = lessonStructures[id]?.name || id;
      $('#detail-model-note').textContent = `This source model has no separate mesh or registered concept marker for ${structureName}. The lesson explanation is available here.`;
      $('#model-status').textContent = `${structureName} selected · no separate model part is available.`;
    }
    if (separated && (!alreadySeparated || id === 'overview')) fitSeparatedParts();
    else if (id === 'overview') focusModelTarget([], null, id);
    anchorCalloutToSelection(id,targets,annotation);
  }
  window.addEventListener('smartclass-structure', event => highlightSelection(event.detail.id, event.detail.modelClick === true, event.detail.traceStep === true));
  window.addEventListener('smartclass-trace-state',event=>{if(event.detail.active)return;for(const entry of tracePulseEntries)entry.material.emissiveIntensity=Math.max(Number(entry.intensity)||0,.3);tracePulseEntries=[];traceMarkerPulse=false;traceCalloutLocal=null;});
  highlightSelection(selectedStructure);
  const raycaster = new THREE.Raycaster();
  function preferredStructureHit(intersections) {
    const hotspot = intersections.find(hit => hit.object.userData.conceptHotspot);
    if (hotspot) return hotspot;
    const solid = intersections.find(hit => {
      const items = Array.isArray(hit.object.material) ? hit.object.material : [hit.object.material];
      return !items.every(item => item?.transparent);
    });
    const nearest = solid || intersections[0];
    if (!nearest || nearest.object.userData.structure) return nearest;
    const nearbyPart = intersections.find(hit => hit.object.userData.structure && hit.distance - nearest.distance <= .2);
    return nearbyPart || nearest;
  }
  const pointer = new THREE.Vector2();
  let downAt = null;
  const hoverLabel = document.createElement('div');
  hoverLabel.className = 'model-hover-label';
  hoverLabel.hidden = true;
  world.append(hoverLabel);
  function modelHitAt(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const visibleClickables = clickable.filter(objectIsVisible);
    return preferredStructureHit(raycaster.intersectObjects(visibleClickables, false));
  }
  renderer.domElement.addEventListener('pointerdown', event => { downAt = { x: event.clientX, y: event.clientY, button: event.button }; });
  renderer.domElement.addEventListener('pointerup', event => {
    const start = downAt;
    downAt = null;
    if (teachingViewLocked || workbenchActive || !start || start.button !== 0 || Math.hypot(event.clientX-start.x,event.clientY-start.y)>7 || renderer.xr.isPresenting) return;
    const hit = modelHitAt(event);
    hoverLabel.hidden = true;
    if (hit) {const id=hit.object.userData.structure||'overview';renderStructure(id,{answerChallenge:true,modelClick:true});showPartSticky(id,{clientX:event.clientX,clientY:event.clientY});}
  });
  renderer.domElement.addEventListener('pointermove', event => {
    if (downAt || renderer.xr.isPresenting) return;
    const hit = modelHitAt(event);
    const partId = hit?.object.userData.structure;
    if (!partId || partId === 'overview') {
      renderer.domElement.style.cursor = 'grab';
      hoverLabel.hidden = true;
      return;
    }
    renderer.domElement.style.cursor = 'pointer';
    hoverLabel.textContent = `Select ${lessonStructures[partId]?.name || partId}`;
    const rect = world.getBoundingClientRect();
    hoverLabel.style.left = `${event.clientX - rect.left + 12}px`;
    hoverLabel.style.top = `${event.clientY - rect.top + 12}px`;
    hoverLabel.hidden = false;
  });
  renderer.domElement.addEventListener('pointerleave', () => { hoverLabel.hidden = true; renderer.domElement.style.cursor = 'grab'; });
  renderer.domElement.addEventListener('pointercancel', () => { downAt = null; });

  // Keyboard movement complements drag-to-look; input controls are left alone.
  const keys = new Set();
  addEventListener('keydown', event => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
    if (['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) {
      keys.add(event.key.toLowerCase());
      if (event.key.startsWith('Arrow')) event.preventDefault();
    }
  });
  addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());

  const reticle = new THREE.Mesh(new THREE.RingGeometry(.09, .12, 28), new THREE.MeshBasicMaterial({ color: 0x88eaff, side: THREE.DoubleSide }));
  reticle.rotation.x = -Math.PI / 2;
  reticle.matrixAutoUpdate = false;
  reticle.visible = false;
  scene.add(reticle);
  let hitSource = null;
  let hitSpace = null;
  let currentMode = null;
  let placed = false;
  let latestHitResult = null;
  let activeAnchor = null;
  let anchorCreationPending = false;
  let arDefaultPosition = new THREE.Vector3(0, .53, -1.25);
  async function placeModelOnSurface() {
    if (!reticle.visible) return;
    heartRoot.position.set(reticle.position.x, reticle.position.y + .53, reticle.position.z);
    placed = true;
    $('#xr-reticle-note').hidden = false;
    $('#xr-reticle-note').textContent = 'Placed for this AR session. Tap another surface point to reposition; use + / − to resize.';
    if (!latestHitResult?.createAnchor || anchorCreationPending) return;
    anchorCreationPending = true;
    try {
      const nextAnchor = await latestHitResult.createAnchor();
      if (!renderer.xr.isPresenting || currentMode !== 'ar') { nextAnchor.delete?.(); return; }
      activeAnchor?.delete?.();
      activeAnchor = nextAnchor;
      $('#xr-reticle-note').textContent = 'Surface anchor active for this AR session. Tap another surface point to reposition; use + / − to resize.';
    } catch {
      $('#xr-reticle-note').textContent = 'Model placed for this AR session. Stable surface anchoring is unavailable on this device.';
    } finally { anchorCreationPending = false; }
  }
  function resetXRState() {
    environment.visible = false;
    learning.visible = true;
    scene.background = roomBackground;
    scene.fog = null;
    renderer.setClearAlpha(1);
    heartRoot.position.set(0, 2.7, -5.1);
    stageRing.position.set(0, stageFloorY, 0);
    guideRing.position.set(0, stageFloorY, 0);
    heartRoot.scale.setScalar(1);
    heartRoot.rotation.set(0, 0, 0);
    learning.position.set(0,0,0);
    learning.scale.setScalar(1);
    controls.enabled = true;
    reticle.visible = false;
    hitSource = null;
    hitSpace = null;
    latestHitResult = null;
    activeAnchor?.delete?.();
    activeAnchor = null;
    anchorCreationPending = false;
    placed = false;
    currentMode = null;
    activeXRSession = null;
    $('#exit-ar-button').hidden = true;
    $('#ar-button').hidden = !xrSupport.ar;
    $('#vr-button').hidden = !xrSupport.vr;
    $('#xr-reticle-note').hidden = true;
    const modelData = lessonInfo.model || {};
    if (modelData.kind === 'placeholder') {
      $('#model-status').textContent = 'Model placeholder. Lesson guide is available.';
      $('#asset-attribution').textContent = 'PLACEHOLDER | NO SOURCE MODEL';
    } else if (modelData.asset && modelAssetReady) {
      $('#model-status').textContent = `${modelData.name || lessonInfo.title} loaded.`;
      $('#asset-attribution').textContent = formatModelCredit(modelData);
      $('#asset-attribution').title = `${modelData.license || 'License details in model catalogue'} · ${modelData.source || ''}`;
    } else if (modelData.type === 'heart' && !modelAssetReady) {
      $('#model-status').textContent = 'Heart schematic loaded. Select a structure.';
      $('#asset-attribution').textContent = 'SCHEMATIC FALLBACK | NOT ANATOMICAL';
    } else if (modelData.kind === 'simulation') {
      $('#model-status').textContent = `${modelData.name || lessonInfo.title} simulation ready.`;
      $('#asset-attribution').textContent = modelData.label || 'THREE.JS TEACHING SIMULATION';
    } else {
      $('#model-status').textContent = 'Source model is unavailable.';
      $('#asset-attribution').textContent = 'MODEL LOAD ERROR';
    }
  }
  const controllers = [];
  function addController(index) {
    const controller = renderer.xr.getController(index);
    controller.addEventListener('select', () => {
      if (currentMode === 'ar') {
        placeModelOnSurface();
        return;
      }
      raycaster.setFromXRController(controller);
      const visibleClickables = clickable.filter(objectIsVisible);
      const hit = preferredStructureHit(raycaster.intersectObjects(visibleClickables, false));
      if (hit) renderStructure(hit.object.userData.structure || 'overview', { answerChallenge: true, modelClick: true });
    });
    const ray = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,-4)]),new THREE.LineBasicMaterial({color:0x89eaff,transparent:true,opacity:.72}));
    controller.add(ray);
    scene.add(controller);
    controllers.push(controller);
  }
  addController(0); addController(1);

  window.smartClassXR = {
    async start(session, mode) {
      activeXRSession = session;
      currentMode = mode;
      placed = false;
      controls.enabled = false;
      scene.background = mode === 'ar' ? null : roomBackground;
      if (mode === 'ar') {
        scene.fog = null;
        renderer.setClearAlpha(0);
        environment.visible = false;
        learning.visible = true;
        heartRoot.position.copy(arDefaultPosition);
        stageRing.position.set(0, -1.55, 0);
        guideRing.position.set(0, -1.55, 0);
        heartRoot.scale.setScalar(.34);
        heartRoot.rotation.set(0,0,0);
        $('#xr-reticle-note').hidden = false;
        $('#xr-reticle-note').textContent = 'Move your device to find a surface, then tap to place the model.';
        $('#exit-ar-button').hidden = false;
        $('#ar-button').hidden = true;
        $('#vr-button').hidden = true;
      } else {
        scene.fog = new THREE.Fog(0x0a1524,17,34);
        renderer.setClearAlpha(1);
        environment.visible = true;
        heartRoot.position.set(0,2.7,-5.1);
        heartRoot.scale.setScalar(1);
        heartRoot.rotation.set(0,0,0);
        $('#xr-reticle-note').hidden = true;
      }
      await renderer.xr.setSession(session);
      session.addEventListener('end', resetXRState, { once: true });
      if (mode === 'ar') {
        try {
          const viewer = await session.requestReferenceSpace('viewer');
          hitSpace = renderer.xr.getReferenceSpace();
          hitSource = await session.requestHitTestSource({ space: viewer });
          $('#xr-reticle-note').textContent = `Surface found. Tap to place ${lessonInfo.title.toLowerCase()}. Use + / − to resize.`;
          session.addEventListener('select', placeModelOnSurface);
        } catch {
          $('#xr-reticle-note').textContent = 'Hit testing is unavailable in this AR session. The model is shown in a fixed preview; use your browser exit control to leave.';
        }
        showXRMessage('AR session started. The scene background is your camera view.');
        $('#model-status').textContent = 'AR session active · move to find a surface';
      } else {
        showXRMessage('VR session started. Use the controller ray to select a structure; exit with the headset control.');
        $('#model-status').textContent = 'VR session active';
      }
    },
  };

  modelActions = {
    reset() {
      autoRotate = false;
      traceTargetRotation = null;
      traceTargetPitch = null;
      lastTracePlannedRotation = null;
      lastTracePlannedPitch = null;
      traceFocusLocal = null;
      traceFocusDistance = null;
      traceCalloutLocal = null;
      tracePulseEntries = [];
      traceMarkerPulse = false;
      heartRoot.rotation.set(0,0,0);
      heartRoot.scale.setScalar(renderer.xr.isPresenting && currentMode === 'ar' ? .34 : 1);
      if (!renderer.xr.isPresenting) { camera.position.copy(homePosition); controls.target.copy(homeTarget); controls.update(); }
    },
    rotate() { traceTargetRotation = null; traceTargetPitch = null; traceFocusLocal = null; traceFocusDistance = null; traceCalloutLocal = null; tracePulseEntries = []; traceMarkerPulse = false; autoRotate = !autoRotate; $('#rotate-model').classList.toggle('is-active', autoRotate); },
    zoom(direction) {
      if (renderer.xr.isPresenting && currentMode === 'ar') {
        heartRoot.scale.multiplyScalar(direction < 0 ? 1.12 : .89);
        heartRoot.scale.clampScalar(.18,.8);
        return;
      }
      const vector = camera.position.clone().sub(controls.target);
      vector.multiplyScalar(direction < 0 ? .9 : 1.11);
      vector.clampLength(controls.minDistance,controls.maxDistance);
      camera.position.copy(controls.target).add(vector);
      controls.update();
    },
    experiment() {
      if (!hasExperiment) return;
      experimentAction();
      if (lessonInfo.model?.type !== 'circuit') {
        experimentLabel = experimentRunning ? experimentLabel.replace(/^Resume /, 'Pause ') : experimentLabel.replace(/^Pause /, 'Resume ');
      }
      $('#experiment-button').textContent = experimentLabel;
    },
    isolate() { toggleModelIsolation(); },
    toggleBiologyProcess() {
      if (!biologyProcessTracks.length) return;
      biologyProcessActive = !biologyProcessActive;
      biologyProcessOverlay.visible = biologyProcessActive;
      $('#biology-process-toggle').setAttribute('aria-pressed', String(biologyProcessActive));
      if (biologyProcessActive) biologyProcessProgress = 0;
      const guide = biologyProcessGuides[lessonInfo.id];
      $('#biology-process-toggle').innerHTML = `${biologyProcessActive ? 'Pause' : 'Animate'} ${guide.label} <span>↗</span>`;
      $('#biology-process-note').hidden = !biologyProcessActive;
    },
    challengeIds() {
      const ids = new Set([...annotationPositions.keys()]);
      for (const mesh of clickable) if (objectIsVisible(mesh) && lessonStructures[mesh.userData.structure]) ids.add(mesh.userData.structure);
      return [...ids].filter(id => id !== 'overview');
    },
  };
  $('#biology-process-toggle').disabled = !biologyProcessTracks.length;
  const anatomyLayers = createAnatomyLayers(THREE, heartRoot, lessonInfo.id, () => clickable.filter(objectIsVisible));
  if (anatomyLayers.enabled) {
    $('#anatomy-inspector').hidden = false;
    $('#anatomy-note').textContent = anatomyLayers.note;
    const journeyHost=$('#anatomy-journeys');journeyHost.replaceChildren();for(const journey of anatomyLayers.journeys||[]){const card=document.createElement('article'),kind=document.createElement('strong'),route=document.createElement('p');kind.textContent=journey.kind+' journey';route.textContent=`START · ${journey.start} → ${journey.route} → END · ${journey.end}`;card.append(kind,route);journeyHost.append(card);}journeyHost.hidden=!anatomyLayers.journeys?.length;
    $('#anatomy-inside').hidden = !anatomyLayers.hasInside;
    $('#anatomy-inside').disabled = Boolean(lessonInfo.model?.asset && !modelAssetReady);
    $('#anatomy-inside').title = $('#anatomy-inside').disabled ? 'Available when the detailed model has loaded' : 'Open the inside teaching view';
    $('#anatomy-blood').hidden = !anatomyLayers.hasBlood;
    $('#biology-process-toggle').hidden = !['lung-anatomy','human-eye'].includes(lessonInfo.id);
    if(!hasExperiment){hasExperiment=true;experimentLabel='Pause anatomy flow';$('#experiment-button').hidden=false;$('#experiment-button').textContent=experimentLabel;}
    const showLayerSticky = (title, active, journey = null) => {
      $('#part-sticky-kicker').textContent = 'MODEL OVERLAY';
      $('#part-sticky-title').textContent = title;
      $('#part-sticky-copy').textContent = active
        ? (journey ? `Follow this route directly on the model: ${journey.start} → ${journey.route} → ${journey.end}.` : 'The outer surface is opened so internal structures can be inspected clearly.')
        : `${title} overlay is now hidden. Select a model part to return to its explanation.`;
      $('#part-sticky-science').hidden = true;
      $('#part-sticky-analogy').hidden = true;
      const stickyFlow = $('#part-sticky-flow');
      stickyFlow.textContent = active && journey ? `TRACE · ${journey.start} → ${journey.route} → ${journey.end}` : '';
      stickyFlow.hidden = !stickyFlow.textContent;
      partSticky.hidden = false;
      partSticky.style.left = '22px';partSticky.style.right = 'auto';partSticky.style.top = '185px';
      if (partCalloutLine) partCalloutLine.hidden = true;
      partSticky.classList.remove('note-pop');void partSticky.offsetWidth;partSticky.classList.add('note-pop');
    };
    $('#anatomy-inside').addEventListener('click', () => {
      if (lessonInfo.model?.asset && !modelAssetReady) {
        $('#anatomy-key').open = true;
        $('#anatomy-note').textContent = 'Wait for the detailed model to finish loading, then try See inside.';
        return;
      }
      anatomyInside = !anatomyInside;
      if (anatomyInside) { separateParts(false); showComponentView(); }
      else separateParts(false);
      anatomyLayers.setInside(anatomyInside);
      if (!anatomyInside) applyModelIsolation();
      controls.minDistance = anatomyInside ? .45 : 3.3;
      $('#anatomy-inside').setAttribute('aria-pressed', String(anatomyInside));
      $('#anatomy-inside').textContent = anatomyInside ? 'Outer view' : 'See inside';
      $('#anatomy-note').textContent = anatomyLayers.note;
      highlightSelection(selectedStructure);
      showLayerSticky(anatomyInside ? 'Inside view' : 'Outer view', anatomyInside);
    });
    for (const [id,method] of [['anatomy-nerves','setNerves'],['anatomy-blood','setBlood']]) {
      $("#"+id).addEventListener('click', () => {
        const button=$("#"+id),active=button.getAttribute('aria-pressed')!=='true';
        button.setAttribute('aria-pressed',String(active)); anatomyLayers[method](active);
        $('#anatomy-note').textContent = anatomyLayers.note + (separated ? ' Reassemble to show the connected pathways.' : '');
        const journey=(anatomyLayers.journeys||[]).find(item=>id==='anatomy-blood'?/blood/i.test(item.kind):/signal|nerve/i.test(item.kind));
        showLayerSticky(id==='anatomy-blood'?'Blood flow':'Nerve signals',active,journey);
      });
    }
  }
  $('#section-toggle').addEventListener('click', () => {
    sectionEnabled = !sectionEnabled;
    for (const mesh of clickable) {
      if (mesh.userData.conceptHotspot) continue;
      for (const material of (Array.isArray(mesh.material) ? mesh.material : [mesh.material])) {
        if (!material) continue;
        if (!sectionMaterials.has(material)) sectionMaterials.set(material, {planes:material.clippingPlanes, side:material.side});
        const original = sectionMaterials.get(material);
        material.clippingPlanes = sectionEnabled ? [sectionPlane] : original.planes;
        material.side = sectionEnabled ? THREE.DoubleSide : original.side;
        material.needsUpdate = true;
      }
    }
    $('#section-toggle').setAttribute('aria-pressed', String(sectionEnabled));
    $('#section-toggle').textContent = sectionEnabled ? 'Show outer surfaces' : 'Cutaway view';
    $('#section-note').hidden = !sectionEnabled;
  });

  const resize = new ResizeObserver(() => {
    if (!world.clientWidth || !world.clientHeight) return;
    camera.aspect = world.clientWidth / world.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(world.clientWidth,world.clientHeight);
    if (separated) fitSeparatedParts();
  });
  resize.observe(world);
  $('#explode-toggle').addEventListener('click', () => separateParts(!separated));
  const clock = new THREE.Clock();
  let lessonTime = 0, anatomyTime = 0;
  renderer.setAnimationLoop(() => {
    const delta = Math.min(clock.getDelta(),.05);
    if(workbenchActive || teachingViewLocked) return;
    if (!renderer.xr.isPresenting) {
      controls.enabled = true;
      if (keys.size) {
        const forward = new THREE.Vector3();
        camera.getWorldDirection(forward);
        forward.y = 0; forward.normalize();
        const right = new THREE.Vector3().crossVectors(forward,new THREE.Vector3(0,1,0)).normalize();
        const direction = new THREE.Vector3();
        if (keys.has('w') || keys.has('arrowup')) direction.add(forward);
        if (keys.has('s') || keys.has('arrowdown')) direction.sub(forward);
        if (keys.has('d') || keys.has('arrowright')) direction.add(right);
        if (keys.has('a') || keys.has('arrowleft')) direction.sub(right);
        if (direction.lengthSq()) {
          direction.normalize().multiplyScalar(4.4*delta);
          const canOccupy = (x, z) => !roomObstacles.some(obstacle =>
            x > obstacle.minX - .34 && x < obstacle.maxX + .34 &&
            z > obstacle.minZ - .34 && z < obstacle.maxZ + .34
          );
          const oldX = camera.position.x;
          const oldZ = camera.position.z;
          const nextX = THREE.MathUtils.clamp(oldX + direction.x, -10.2, 10.2);
          const nextZ = THREE.MathUtils.clamp(oldZ + direction.z, -16.5, 10.5);
          let moveX = canOccupy(nextX, oldZ) ? nextX - oldX : 0;
          let moveZ = canOccupy(oldX + moveX, nextZ) ? nextZ - oldZ : 0;
          camera.position.x += moveX;
          camera.position.z += moveZ;
          controls.target.x += moveX;
          controls.target.z += moveZ;
        }
      }
      controls.update();
    }
    if (sectionEnabled) {
      heartRoot.updateWorldMatrix(true, false);
      sectionPlane.set(new THREE.Vector3(0,0,-1), 0).applyMatrix4(heartRoot.matrixWorld);
    }
    const time = clock.elapsedTime;
    exploder.update(delta);
    stageRing.visible = !exploder.moving;
    contactShadow.visible = !renderer.xr.isPresenting && !exploder.moving;
    const playbackSpeed = exploder.moving ? 0 : Number($('#model-speed').value);
    lessonTime += delta * playbackSpeed;
    if (experimentRunning) anatomyTime += delta * playbackSpeed;
    anatomyLayers.update(anatomyTime, separated);
    if (!exploder.moving) lessonAnimation(lessonTime);
    if (biologyProcessActive) {
      biologyProcessProgress = (biologyProcessProgress + delta * .12 * playbackSpeed) % 1;
      biologyProcessTracks.forEach(track => track.particles.forEach((particle, index) => {
        const progress = (biologyProcessProgress + index / track.particles.length) % 1;
        particle.position.copy(track.curve.getPointAt(progress));
        particle.material.color.setHex(track.oxygenTransition !== null
          ? (progress >= track.oxygenTransition ? 0xff687e : 0x58baff)
          : track.color);
      }));
    }
    if ((traceTargetRotation !== null || traceTargetPitch !== null) && !exploder.moving) {
      const difference = traceTargetRotation===null?0:Math.atan2(Math.sin(traceTargetRotation-heartRoot.rotation.y),Math.cos(traceTargetRotation-heartRoot.rotation.y));
      const pitchDifference = traceTargetPitch===null?0:traceTargetPitch-heartRoot.rotation.x;
      heartRoot.rotation.y += difference*Math.min(1,delta*3.8);
      heartRoot.rotation.x += pitchDifference*Math.min(1,delta*3.8);
      world.dataset.traceCurrentYaw = heartRoot.rotation.y.toFixed(3);
      world.dataset.traceCurrentPitch = heartRoot.rotation.x.toFixed(3);
      if (traceTargetRotation!==null&&Math.abs(difference)<.006) {heartRoot.rotation.y=traceTargetRotation;world.dataset.traceCurrentYaw=heartRoot.rotation.y.toFixed(3);traceTargetRotation=null;}
      if (traceTargetPitch!==null&&Math.abs(pitchDifference)<.005) {heartRoot.rotation.x=traceTargetPitch;world.dataset.traceCurrentPitch=heartRoot.rotation.x.toFixed(3);traceTargetPitch=null;}
    } else if (autoRotate && !exploder.moving) heartRoot.rotation.y += delta*.42;
    if (traceFocusLocal && traceFocusDistance && !exploder.moving && !renderer.xr.isPresenting) {
      heartRoot.updateWorldMatrix(true,false);
      const desiredTarget = heartRoot.localToWorld(traceFocusLocal.clone());
      const viewingDirection = homePosition.clone().sub(homeTarget);
      if (viewingDirection.lengthSq()<.01) viewingDirection.set(0,0,1);
      viewingDirection.normalize();
      const desiredCamera = desiredTarget.clone().add(viewingDirection.multiplyScalar(traceFocusDistance));
      const cameraEase = 1-Math.exp(-delta*3.2);
      controls.target.lerp(desiredTarget,cameraEase);
      camera.position.lerp(desiredCamera,cameraEase);
      controls.update();
      world.dataset.traceCameraX = controls.target.x.toFixed(3);
      world.dataset.traceCameraY = controls.target.y.toFixed(3);
      world.dataset.traceCameraZ = controls.target.z.toFixed(3);
      if (traceTargetRotation===null && traceTargetPitch===null && controls.target.distanceTo(desiredTarget)<.012 && camera.position.distanceTo(desiredCamera)<.018) {
        controls.target.copy(desiredTarget);camera.position.copy(desiredCamera);controls.update();
        traceFocusLocal=null;traceFocusDistance=null;
      }
    }
    if (traceCalloutLocal && !partSticky.hidden && !renderer.xr.isPresenting) {
      heartRoot.updateWorldMatrix(true,false);camera.updateMatrixWorld();
      const calloutPoint = heartRoot.localToWorld(traceCalloutLocal.clone());
      const projected = calloutPoint.project(camera);
      if (projected.z>=-1&&projected.z<=1) {
        const rect=renderer.domElement.getBoundingClientRect();
        positionPartSticky({clientX:rect.left+(projected.x+1)*.5*rect.width,clientY:rect.top+(1-projected.y)*.5*rect.height},false);
      }
      if (traceTargetRotation===null&&traceTargetPitch===null&&!traceFocusLocal) traceCalloutLocal=null;
    }
    if (tracePulseEntries.length) {
      const pulse=.62+.26*(.5+.5*Math.sin(time*7));
      for (const entry of tracePulseEntries) entry.material.emissiveIntensity=Math.max(Number(entry.intensity)||0,pulse);
    }
    if (traceMarkerPulse) annotationMarker.scale.setScalar(1.04+.12*(.5+.5*Math.sin(time*7)));
    else annotationMarker.scale.setScalar(1);
    heartRoot.scale.y = renderer.xr.isPresenting && currentMode === 'ar' ? heartRoot.scale.x : 1;
    if (annotationMarker.visible) annotationMarker.lookAt(camera.position);
    particles.rotation.y = time*.004;
    stageRing.rotation.z += delta*.06;
    guideRing.rotation.y -= delta*.04;
    if (renderer.xr.isPresenting && currentMode === 'ar' && hitSource && hitSpace) {
      const session = renderer.xr.getSession();
      const frame = renderer.xr.getFrame();
      const results = frame?.getHitTestResults(hitSource) || [];
      if (results.length) {
        latestHitResult = results[0];
        const pose = results[0].getPose(hitSpace);
        if (pose) {
          reticle.visible = true;
          reticle.matrix.fromArray(pose.transform.matrix);
          reticle.matrix.decompose(reticle.position,reticle.quaternion,reticle.scale);
          if (!activeAnchor && !placed && session) {
            heartRoot.position.set(reticle.position.x,reticle.position.y+.53,reticle.position.z);
$('#xr-reticle-note').textContent = `Surface found. Tap your screen to place ${lessonInfo.title.toLowerCase()}.`;
          } else if (placed) {
            $('#xr-reticle-note').textContent = 'Tap another surface point to reposition the model. Use + / − to resize.';
          }
        }
      } else { latestHitResult = null; if (!placed) reticle.visible = false; }
      if (activeAnchor && frame) {
        const anchorPose = frame.getPose(activeAnchor.anchorSpace, hitSpace);
        if (anchorPose) {
          const anchorPosition = new THREE.Vector3();
          const anchorQuaternion = new THREE.Quaternion();
          const anchorScale = new THREE.Vector3();
          new THREE.Matrix4().fromArray(anchorPose.transform.matrix).decompose(anchorPosition, anchorQuaternion, anchorScale);
          heartRoot.position.copy(anchorPosition).add(new THREE.Vector3(0, .53, 0).applyQuaternion(anchorQuaternion));
          heartRoot.quaternion.copy(anchorQuaternion);
        }
      }
    }
    renderer.render(scene,camera);
  });
  sceneReady = true;
  mountClassroomActivities({lesson:lessonInfo,world,environment:scene.environment,
    canStart:()=>!renderer.xr.isPresenting,
    capture:()=>{if(!sceneReady)return null;renderer.render(scene,camera);return renderer.domElement;},
    onWorkbench:value=>{workbenchActive=value;controls.enabled=!value&&!teachingViewLocked;keys.clear();},
    onLock:value=>{if(value&&!teachingViewLocked){teachingSavedMotion={autoRotate,experimentRunning};autoRotate=false;experimentRunning=false;keys.clear();}else if(!value&&teachingViewLocked&&teachingSavedMotion){autoRotate=teachingSavedMotion.autoRotate;experimentRunning=teachingSavedMotion.experimentRunning;}teachingViewLocked=value;controls.enabled=!value&&!workbenchActive;}
  });
  if (lessonInfo.model?.type === 'heart') $('#model-status').textContent = 'Loading heart model...';
}

createClassroom().catch(error => {
  console.error('3D classroom initialization failed',error);
  $('#scene-error').hidden = false;
  $('#model-status').textContent = '3D preview unavailable';
});


$('#immersive-toggle').addEventListener('click', () => {
  const active = document.body.classList.toggle('immersive-focus');
  $('#immersive-toggle').textContent = active ? 'Exit focus' : 'Focus lab';
  $('#immersive-toggle').setAttribute('aria-pressed', String(active));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    document.body.classList.remove('immersive-focus');
    $('#immersive-toggle').textContent = 'Focus lab';
    $('#immersive-toggle').setAttribute('aria-pressed', 'false');
  }
});

function showTeachingPanel(name) {
  document.querySelectorAll('[data-teaching-panel]').forEach(panel => { panel.hidden=panel.dataset.teachingPanel!==name; });
  document.querySelectorAll('[data-teaching-tab]').forEach(button=>button.setAttribute('aria-selected',String(button.dataset.teachingTab===name)));
  document.dispatchEvent(new CustomEvent('smartclass-panel',{detail:name}));
}
document.querySelectorAll('[data-teaching-tab]').forEach(button=>button.addEventListener('click',()=>showTeachingPanel(button.dataset.teachingTab)));
function renderPartExplanations() {
  try { $('#lesson-notes').value=localStorage.getItem('smartclass-notes-'+currentLessonId)||''; } catch {}
}
$('#part-picker').addEventListener('change',event=>renderStructure(event.target.value,{answerChallenge:true}));
function saveLessonNotes(){try{localStorage.setItem('smartclass-notes-'+currentLessonId,$('#lesson-notes').value);$('#notes-status').textContent='Saved on this browser.';}catch{$('#notes-status').textContent='Browser storage is unavailable. Download your notes to keep them.';}}
$('#lesson-notes').addEventListener('input',saveLessonNotes);
$('#save-part-note').addEventListener('click',()=>{const field=$('#lesson-notes');field.value=(field.value+'\n\n'+$('#detail-title').textContent+': '+$('#detail-copy').textContent).trim().slice(0,4000);saveLessonNotes();});
$('#download-notes').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([lessonInfo.title+'\n\n'+$('#lesson-notes').value],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download=currentLessonId+'-notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
for(const [selector,direction] of [['#explain-prev',-1],['#explain-next',1]]) {
  $(selector).addEventListener('click',()=>{
    const ids=Object.keys(lessonStructures).filter(id=>id!=='overview');
    const index=ids.indexOf(selectedStructure);
    renderStructure(ids[(index+direction+ids.length)%ids.length]);
  });
}
