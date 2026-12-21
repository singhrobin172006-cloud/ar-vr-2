const $ = selector => document.querySelector(selector);
let catalogLessons = [];
let catalogSourceLessons = [];
let progressData = null;
let syllabusChapters = {};

const normalizeTopic = value => String(value || '').toLocaleLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function groupCommonTopics(lessons) {
  const groups = new Map();
  for (const lesson of lessons) {
    const key = `${lesson.subject}|${normalizeTopic(lesson.title)}`;
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(lesson);
  }
  return [...groups.values()].map(group => {
    const variants = group.flatMap(lesson => (lesson.grades || []).map(grade => ({...lesson,grade})));
    const grades = [...new Set(variants.map(item=>item.grade))].sort((a,b)=>a-b);
    const representative = [...group].sort((a,b)=>Math.max(...b.grades)-Math.max(...a.grades))[0];
    if (grades.length<2) return {...representative,variants,shared_topic:false};
    return {
      ...representative,
      grades,
      variants,
      shared_topic:true,
      learning_objectives:[...new Set(group.flatMap(item=>item.learning_objectives||[]))],
    };
  });
}

function lessonForGrade(item,grade) {
  return item.variants?.find(variant=>variant.grade===grade) || item.variants?.[0] || item;
}

const depthForGrade = grade => grade===8 ? 'Foundation depth' : grade===9 ? 'Applied depth' : 'Exam depth';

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

function refreshChapterOptions() {
  const select = $('#catalog-chapter');
  const current = select.value;
  const subject = $('#catalog-subject').value;
  const grade=$("#catalog-grade").value;
  const chapters = subject ? (syllabusChapters[grade]?.[subject] || []) : [...new Set(Object.values(syllabusChapters[grade]||{}).flat())].sort((a,b)=>a.localeCompare(b));
  select.replaceChildren(new Option('All chapters', ''));
  chapters.forEach(chapter => select.add(new Option(chapter, chapter)));
  if (chapters.includes(current)) select.value = current;
}

function renderCatalog() {
  const grid = $('#course-grid');
  const commonGrid = $('#common-topic-grid');
  const commonShelf = $('#common-topic-shelf');
  if (!grid) return;
  const query = $('#catalog-search').value.trim().toLocaleLowerCase();
  const subject = $('#catalog-subject').value;
  const chapter = $('#catalog-chapter').value;
  const progress = new Map((progressData?.lesson_progress || []).map(item => [item.id, item]));
  const results = catalogLessons.filter(item => {
    if (subject && item.subject !== subject) return false;
    const grade = Number($('#catalog-grade').value);
    if (grade && !(item.grades || []).includes(grade)) return false;
    const gradeLesson=lessonForGrade(item,grade);
    if (chapter && gradeLesson.chapter !== chapter) return false;
    const searchable = [item.title, item.subject, ...item.variants.flatMap(variant=>[variant.chapter,variant.topic,variant.intro,...(variant.learning_objectives||[])])]
      .join(' ').toLocaleLowerCase();
    return !query || searchable.includes(query);
  });
  grid.replaceChildren();
  commonGrid.replaceChildren();
  commonShelf.hidden=!results.some(item=>item.shared_topic);
  document.querySelectorAll('.subject-path button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.subject === subject));
  });
  for (const item of results) {
    const selectedGrade=Number($('#catalog-grade').value);
    const gradeLesson=lessonForGrade(item,selectedGrade);
    const card = document.createElement('a');
    card.className = 'course-card';
    if(item.shared_topic)card.classList.add('is-common-topic');
    card.href = item.shared_topic
      ? `/classroom?lesson=${encodeURIComponent(item.id)}&grade=${selectedGrade}&common=1`
      : `/classroom?lesson=${encodeURIComponent(gradeLesson.id)}&grade=${selectedGrade}`;
    const subjectTag = document.createElement('span');
    subjectTag.className = 'course-subject';
    subjectTag.textContent = item.subject;
    const heading = document.createElement('strong');
    heading.textContent = item.title;
    if(item.shared_topic){const common=document.createElement('span');common.className='common-topic-badge';common.textContent='COMMON TOPIC';card.append(common);}
    const chapterTag = document.createElement('span');
    chapterTag.className = 'course-chapter';
    chapterTag.textContent = `${gradeLesson.chapter} · Class ${selectedGrade} · ${gradeLesson.duration_minutes} min`;
    chapterTag.title = gradeLesson.syllabus?.status==='user-requested-coverage' ? 'Class and topic placement follows your requested coverage list.' : gradeLesson.syllabus?.source ? `${gradeLesson.syllabus.source}${gradeLesson.syllabus.page ? ', PDF page '+gradeLesson.syllabus.page : ''}` : 'Foundation lesson placement.';
    const description = document.createElement('p');
    description.textContent = gradeLesson.intro;
    const depth=document.createElement('span');depth.className='course-depth';depth.textContent=item.shared_topic?`${depthForGrade(selectedGrade)} · shared across Classes ${item.grades.join(', ')}`:depthForGrade(selectedGrade);
    const modelType = document.createElement('span');
    modelType.className = `course-model-kind is-${gradeLesson.model_kind}`;
    modelType.textContent = gradeLesson.model_kind === 'asset' ? 'Licensed GLB model' : gradeLesson.model_kind === 'simulation' ? 'Interactive simulation' : 'Model placeholder';
    const status = document.createElement('span');
    status.className = 'course-status';
    const result = progress.get(gradeLesson.id);
    status.textContent = result?.completed ? `Completed · Best score ${result.best_score}%` : result?.best_score ? `Best score ${result.best_score}% · Continue lesson` : 'Open lesson';
    card.append(subjectTag, heading, chapterTag, description, depth, modelType, status);
    (item.shared_topic?commonGrid:grid).append(card);
  }
  $('#catalog-empty').hidden = results.length > 0;
  $('#catalog-empty').textContent = $('#catalog-grade').value==='8' && !query
    ? 'No Class 8 lesson matches these filters. Try another chapter or subject.'
    : 'No lessons match those filters. Try another topic or subject.';
}

function updateRecommendation() {
  if (!progressData) return;
  $('#recommended-title').textContent = progressData.recommended_lesson;
  const lesson = catalogSourceLessons.find(item => item.id === progressData.recommended_lesson_id);
  if (!lesson) return;
  $('#recommended-category').textContent = `${lesson.subject.toUpperCase()} · ${lesson.duration_minutes} MIN`;
  $('#recommended-copy').textContent = lesson.intro;
  $('#recommended-link').href = `/classroom?lesson=${encodeURIComponent(lesson.id)}`;
}

async function loadCatalog() {
  try {
    const response = await fetch('/api/catalog');
    if (!response.ok) throw new Error('The curriculum could not be loaded.');
    const data = await response.json();
    catalogSourceLessons = data.lessons || [];
    catalogLessons = groupCommonTopics(catalogSourceLessons);
    syllabusChapters = data.chapters || {};
    const subjects = $('#catalog-subject');
    (data.subjects || []).forEach(subject => subjects.add(new Option(subject, subject)));
    const path = $('#subject-path');
    ['Biology','Chemistry','Physics'].forEach(name => {
      const button = document.createElement('button'); button.type='button';
      button.textContent=name; button.dataset.subject=name;
      button.addEventListener('click',()=>{ subjects.value=name; refreshChapterOptions(); renderCatalog(); });
      path.append(button);
    });
    const savedGrade=sessionStorage.getItem('smartclass-catalog-grade');
    const params=new URLSearchParams(location.search);
    const requestedGrade=params.get('grade');
    $('#catalog-grade').value=['8','9','10'].includes(requestedGrade) ? requestedGrade : (['8','9','10'].includes(savedGrade) ? savedGrade : '9');
    const requestedSubject = params.get('subject');
    if ((data.subjects || []).includes(requestedSubject)) subjects.value = requestedSubject;
    if (requestedSubject && !requestedGrade && !catalogLessons.some(item=>item.subject===requestedSubject&&item.grades.includes(Number($('#catalog-grade').value)))) {
      $('#catalog-grade').value=String(catalogLessons.find(item=>item.subject===requestedSubject)?.grades[0] || 9);
    }
    refreshChapterOptions();
    updateRecommendation();
    renderCatalog();
  } catch (error) {
    $('#course-grid').textContent = error.message;
  }
}

$('#catalog-search').addEventListener('input', renderCatalog);
$('#catalog-subject').addEventListener('change', () => { refreshChapterOptions(); renderCatalog(); });
$('#catalog-chapter').addEventListener('change', renderCatalog);

async function loadProgress(){try{const response=await fetch('/api/progress',{headers:{'X-Learner-ID':learnerId()}});if(!response.ok)return;progressData=await response.json();$('#attempt-count').textContent='View saved work in My progress';updateRecommendation();renderCatalog();}catch{}}
loadProgress();loadCatalog();
$('#catalog-grade').addEventListener('change', () => { sessionStorage.setItem('smartclass-catalog-grade',$('#catalog-grade').value); refreshChapterOptions(); renderCatalog(); });
