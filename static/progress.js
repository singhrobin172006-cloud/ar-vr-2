import {configs} from './lab-catalog.js';
const $ = selector => document.querySelector(selector);
let catalogLessons = [];
let progressData = null;

function learnerId() {
  let id = localStorage.getItem('smartclass-learner-id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('smartclass-learner-id', id);
  }
  return id;
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently completed';
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function addActivity(activity) {
  const list = $('#activity-list');
  list.replaceChildren();
  if (!activity.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-activity';
    empty.textContent = 'No sessions recorded yet. Choose a subject lesson, explore its 3D model, then take a quiz to start building your learning record.';
    list.append(empty);
    return;
  }
  for (const entry of activity) {
    const row = document.createElement('div');
    row.className = 'activity-row';
    const icon = document.createElement('span'); icon.className = 'activity-icon'; icon.textContent = (entry.subject || 'SC').slice(0, 2).toUpperCase();
    const copy = document.createElement('div'); copy.className = 'activity-copy';
    const title = document.createElement('strong'); title.textContent = entry.title || entry.lesson_id;
    const meta = document.createElement('span');
    const minutes = Math.ceil(entry.duration_seconds / 60);
    meta.textContent = `${formatDate(entry.completed_at)} · ${minutes} min learning`;
    copy.append(title, meta);
    const score = document.createElement('span'); score.className = 'activity-score'; score.textContent = `${entry.score}/${entry.max_score}`;
    row.append(icon, copy, score);
    list.append(row);
  }
}

function renderModelHistory(models) {
  const host = $('#model-history');
  host.replaceChildren();
  if (!models.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-activity';
    empty.textContent = 'No model study recorded yet. Open a model and select its parts to begin your learning history.';
    host.append(empty);
    return;
  }
  for (const model of models) {
    const row = document.createElement('article'); row.className = 'model-history-row';
    const icon = document.createElement('span'); icon.className = 'model-history-icon'; icon.textContent = model.subject.slice(0, 2).toUpperCase();
    const copy = document.createElement('div');
    const title = document.createElement('strong'); title.textContent = model.title;
    const meta = document.createElement('span'); meta.textContent = `Class ${model.grade || '—'} · ${model.subject} · ${model.parts_explored} parts explored · ${formatDate(model.last_studied)}`;
    copy.append(title, meta);
    const open = document.createElement('a'); open.href = `/classroom?lesson=${encodeURIComponent(model.lesson_id)}`; open.textContent = 'Continue model →';
    row.append(icon, copy, open); host.append(row);
  }
}

async function loadProgress() {
  try {
    const response = await fetch('/api/progress', { headers: { 'X-Learner-ID': learnerId() } });
    if (!response.ok) throw new Error('Learning progress could not be loaded.');
    const data = await response.json();
    const summary = data.summary;
    $('#stat-models').textContent = summary.models_studied ?? 0;
    $('#stat-questions').textContent = summary.questions_answered ?? 0;
    $('#stat-correct').textContent = summary.correct_answers ?? 0;
    $('#stat-lessons').textContent = summary.lessons_completed;
    $('#stat-attempts').textContent = summary.quiz_attempts ?? 0;
    $('#stat-score').innerHTML = `${summary.average_score}<em>%</em>`;
    $('#stat-time').innerHTML = `${summary.learning_minutes}<em> min</em>`;
    $('#stat-concepts').textContent = summary.concepts_explored ?? 0;
    $('#stat-challenges').textContent = summary.challenge_attempts ?? 0;
    $('#mastery-percent').textContent = `${summary.average_score}%`;
    $('#mastery-ring').style.setProperty('--score', summary.average_score);

    addActivity(data.activity || []);
    renderModelHistory(data.model_activity || []);
    progressData = data;


  } catch (error) {
    $('#activity-list').textContent = error.message;
    $('#stat-lessons').textContent = '—';
    $('#stat-score').textContent = '—';
    $('#stat-time').textContent = '—';
    $('#model-history').textContent = error.message;
  }
}

loadProgress();
async function loadPracticals() {
  const container = $('#practical-reports');
  try {
    const response = await fetch('/api/practicals', {headers: {'X-Learner-ID': learnerId()}});
    if (!response.ok) throw new Error('Practical reports could not be loaded.');
    const {reports} = await response.json();
    container.replaceChildren();
    if (!reports.length) container.textContent = 'Complete the motor practical to see your score and feedback here.';
    for (const report of reports.slice(0, 3)) {
      const item = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = `Motor practical · ${report.score}/100 · ${formatDate(report.completed_at)}`;
      const breakdown = document.createElement('p');
      breakdown.textContent = `Identify ${report.breakdown.identify}/30 · Assemble ${report.breakdown.assemble}/30 · Explain ${report.breakdown.explain}/40`;
      const feedback = document.createElement('ul');
      report.feedback.forEach(text => {const li = document.createElement('li'); li.textContent = text; feedback.append(li);});
      item.append(summary, breakdown, feedback);
      if (report.reflection) {
        const reflection = document.createElement('p');
        reflection.textContent = `Your reflection (not automatically graded): ${report.reflection}`;
        item.append(reflection);
      }
      container.append(item);
    }
  } catch (error) {container.textContent = error.message;}
}
loadPracticals();



async function localWork(){let lessons=[];try{lessons=(await (await fetch('/api/catalog')).json()).lessons;}catch{}const titles=new Map(lessons.map(l=>[l.id,l.title]));
 const builds=document.querySelector('#assembly-records');let count=0;for(let n=0;n<localStorage.length;n++){const key=localStorage.key(n);if(!key.startsWith('smartclass-assembly-'))continue;try{const r=JSON.parse(localStorage.getItem(key));if(!r||!r.lesson||!Number.isFinite(r.score))continue;const p=document.createElement('p'),a=document.createElement('a');a.href='/classroom?lesson='+encodeURIComponent(r.lesson)+'&activity=assembly';a.textContent=(titles.get(r.lesson)||r.lesson)+' · '+r.score+'/'+r.max+' first-try points';p.append(a,document.createTextNode(' · '+formatDate(r.date)));builds.append(p);count++;}catch{}}if(!count)builds.textContent='Complete a Build it challenge to save your first result.';
 const notebook=document.querySelector('#experiment-records');try{const rows=JSON.parse(localStorage.getItem('smartclass-lab-observations')||'[]');const valid=Array.isArray(rows)?rows.filter(r=>configs[r.kind]&&Number.isFinite(r.result)).slice(-10).reverse():[];for(const r of valid){const p=document.createElement('p'),a=document.createElement('a');a.href='/lab?mode='+encodeURIComponent(r.kind);a.textContent=configs[r.kind].title+' · '+r.result.toFixed(2)+' '+configs[r.kind].unit;p.append(a,document.createTextNode(' · '+formatDate(r.at)));notebook.append(p);}if(!valid.length)notebook.textContent='Run an experiment to record an observation.';}catch{notebook.textContent='No readable experiment records found.';}}
localWork();
