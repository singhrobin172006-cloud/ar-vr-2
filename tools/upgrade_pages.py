from pathlib import Path
root=Path(__file__).resolve().parents[1]
def read(p):return (root/p).read_text(encoding='utf-8')
def write(p,s):(root/p).write_text(s,encoding='utf-8')
for name in ['index','classroom','dashboard','lab','quiz']:
 p=f'templates/{name}.html';s=read(p)
 if '/static/product-upgrade.css' not in s:s=s.replace('</head>','<link rel="stylesheet" href="/static/product-upgrade.css"></head>')
 if name!='classroom':s=s.replace('<nav class="site-nav">','<nav class="site-nav"><a href="/periodic-table">Periodic table</a><a href="/studio">3D build studio</a><a href="/progress">My progress</a>',1)
 write(p,s)
p='templates/index.html';s=read(p);s=s.replace('  </main>','''    <section class="landing-launches" aria-label="Hands-on learning"><a href="/periodic-table"><strong>Meet the elements ↗</strong><small>Explore 118 elements, properties and 3D atoms.</small></a><a href="/studio"><strong>Build. Test. Discover. ↗</strong><small>Find an experiment or rebuild a model.</small></a><a href="/progress"><strong>Your learning notebook ↗</strong><small>See quiz results, assemblies and saved experiments.</small></a></section>
  </main>''');write(p,s)
p='templates/classroom.html';s=read(p);start=s.index('        <button id="guided-tour"');end=s.index('        <nav id="structure-list"',start)
guided=s[start:s.index('        <div class="learning-route"',start)]
s=s[:start]+'''        <section id="model-questions" class="model-questions" aria-label="Questions about this model"></section>
        <details class="lesson-utilities"><summary>Teaching tools &amp; lesson quiz</summary>
'''+guided+s[end:];s=s.replace('        <div class="rail-bottom">','        </details>\n        <div class="rail-bottom">');s=s.replace('YOUR LEARNING GUIDE','QUESTION LAB');write(p,s)
p='static/classroom.js';s=read(p);s="import {mountModelQuestions} from './model-questions.js';\n"+s;s=s.replace('    lessonInfo = data;','    lessonInfo = data;\n    mountModelQuestions(data,id=>renderStructure(id));',1);write(p,s)
# Separate progress view; keep learner identity and existing persisted server reports.
p='templates/dashboard.html';s=read(p);start=s.index('    <details class="learning-record">');end=s.index('</details>',s.index('id="practical-reports"',start))+len('</details>');record=s[start:end];record=record.replace('<details class="learning-record"><summary>My progress and saved work</summary>','<section class="progress-section">',1);record=record[:record.rfind('</details>')]+'</section>'
header=s[s.index('  <header'):s.index('  <main')]
progress='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My progress — SmartClass VR</title><link rel="stylesheet" href="/static/smartclass.css"><link rel="stylesheet" href="/static/light-theme.css"><link rel="stylesheet" href="/static/product-upgrade.css"></head><body class="dashboard-page">'''+header+'''<main class="progress-main"><div class="page-intro"><span class="eyebrow-small">YOUR LEARNING NOTEBOOK</span><h1>My progress &amp; saved work</h1><p>Quiz results, completed assemblies and observations from this browser.</p><a href="/dashboard">Return to the model library →</a></div>'''+record+'''<section class="progress-section"><h2>Models you built</h2><div id="assembly-records"></div></section><section class="progress-section"><h2>Experiment notebook</h2><div id="experiment-records"></div><a href="/lab">Open a lab to export its observations →</a></section></main><script type="module" src="/static/progress.js"></script></body></html>'''
write('templates/progress.html',progress)
s=s[:start]+s[end:];start=s.index('    <section class="learning-labs">');end=s.index('</section>',start)+len('</section>');s=s[:start]+'''    <section class="learning-labs"><span class="eyebrow-small">TEACHER DEMONSTRATION DESK</span><h2>Choose a hands-on activity</h2><p>Find a laboratory by class and subject, rebuild a model, or explore the elements.</p><div class="learning-actions"><a class="learning-action" href="/studio?type=experiment"><strong>Experiment catalogue →</strong></a><a class="learning-action" href="/studio?type=assembly"><strong>Build a 3D model →</strong></a><a class="learning-action" href="/periodic-table"><strong>Periodic-table explorer →</strong></a></div></section>'''+s[end:];s=s.replace('Learning progress —','Learning library —').replace('href="/lab?mode=motor"><span class="action-icon">⚙','href="/studio?type=assembly"><span class="action-icon">⚙');write(p,s)
old=read('static/dashboard.js')
common=old[:old.index('function refreshChapterOptions')]
lp=old[old.index('async function loadProgress'):old.index('\nloadProgress();')]
lp=lp.replace("    $('#attempt-count').textContent = `${summary.quiz_attempts} quiz ${summary.quiz_attempts === 1 ? 'attempt' : 'attempts'}`;",'').replace('    updateRecommendation();','').replace('    renderCatalog();','')
practicals=old[old.index('async function loadPracticals'):old.index("$('#catalog-grade').addEventListener")]
write('static/progress.js',"import {configs} from './lab-catalog.js';\n"+common+lp+'\nloadProgress();\n'+practicals+'''
async function localWork(){let lessons=[];try{lessons=(await (await fetch('/api/catalog')).json()).lessons;}catch{}const titles=new Map(lessons.map(l=>[l.id,l.title]));
 const builds=document.querySelector('#assembly-records');let count=0;for(let n=0;n<localStorage.length;n++){const key=localStorage.key(n);if(!key.startsWith('smartclass-assembly-'))continue;try{const r=JSON.parse(localStorage.getItem(key));if(!r||!r.lesson||!Number.isFinite(r.score))continue;const p=document.createElement('p'),a=document.createElement('a');a.href='/classroom?lesson='+encodeURIComponent(r.lesson)+'&activity=assembly';a.textContent=(titles.get(r.lesson)||r.lesson)+' · '+r.score+'/'+r.max+' first-try points';p.append(a,document.createTextNode(' · '+formatDate(r.date)));builds.append(p);count++;}catch{}}if(!count)builds.textContent='Complete a Build it challenge to save your first result.';
 const notebook=document.querySelector('#experiment-records');try{const rows=JSON.parse(localStorage.getItem('smartclass-lab-observations')||'[]');const valid=Array.isArray(rows)?rows.filter(r=>configs[r.kind]&&Number.isFinite(r.result)).slice(-10).reverse():[];for(const r of valid){const p=document.createElement('p'),a=document.createElement('a');a.href='/lab?mode='+encodeURIComponent(r.kind);a.textContent=configs[r.kind].title+' · '+r.result.toFixed(2)+' '+configs[r.kind].unit;p.append(a,document.createTextNode(' · '+formatDate(r.at)));notebook.append(p);}if(!valid.length)notebook.textContent='Run an experiment to record an observation.';}catch{notebook.textContent='No readable experiment records found.';}}
localWork();
''')
start=old.index('async function loadProgress');end=old.index("$('#catalog-grade').addEventListener",start)
old=old[:start]+'''async function loadProgress(){try{const response=await fetch('/api/progress',{headers:{'X-Learner-ID':learnerId()}});if(!response.ok)return;progressData=await response.json();$('#attempt-count').textContent='View saved work in My progress';updateRecommendation();renderCatalog();}catch{}}
loadProgress();loadCatalog();
'''+old[end:];write('static/dashboard.js',old)
p='app.py';s=read(p);s=s.replace('@app.get("/lab")','''@app.get("/progress")
def progress_page():
    return render_template("progress.html")

@app.get("/periodic-table")
def periodic_page():
    return render_template("periodic.html")

@app.get("/studio")
def studio_page():
    return render_template("studio.html")

@app.get("/lab")''',1);write(p,s)
