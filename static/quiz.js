const $ = selector => document.querySelector(selector);
const currentLessonId = document.body.dataset.lessonId || 'heart-anatomy';
let lessonInfo = { id: currentLessonId, title: 'Human heart anatomy', subject: 'Biology' };
const lessonMetaPromise = fetch(`/api/lesson/${encodeURIComponent(currentLessonId)}`)
  .then(response => response.ok ? response.json() : Promise.reject(new Error('Lesson information unavailable.')))
  .then(data => {
    lessonInfo = data;
    document.title = `${data.title} check-in — SmartClass VR`;
    $('.quiz-topline .eyebrow-small').textContent = `${data.subject.toUpperCase()} · ${data.title.toUpperCase()}`;
    $('#quiz-classroom-link span').textContent = data.title;
    $('#quiz-classroom-link').href = `/classroom?lesson=${encodeURIComponent(data.id)}`;
    $('#quiz-header-back').href = `/classroom?lesson=${encodeURIComponent(data.id)}`;
    return data;
  })
  .catch(() => lessonInfo);
function learnerId() {
  let id = localStorage.getItem('smartclass-learner-id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('smartclass-learner-id', id);
  }
  return id;
}
const content = $('#quiz-content');
let questions = [];
let questionIndex = 0;
let selectedOption = null;
let checked = false;
let score = 0;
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
let quizMode = 'demo';
let wrongAnswers = [];

function setSource(mode, message) {
  quizMode = mode;
  $('#quiz-source-label').textContent = message || (mode === 'connected' ? 'AI generated for this session' : 'Prepared demo questions');
}

async function loadQuestions(useAI = true) {
  $('#regenerate-quiz').disabled = true;
  $('#quiz-source-label').textContent = useAI ? 'Preparing questions…' : 'Loading prepared questions…';
  try {
    await lessonMetaPromise;
    const response = useAI
      ? await fetch('/api/quiz/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lesson_id: currentLessonId }) })
      : await fetch(`/api/quiz?lesson=${encodeURIComponent(currentLessonId)}`);
    if (!response.ok) throw new Error('Could not load quiz questions.');
    const data = await response.json();
    questions = Array.isArray(data.questions) ? data.questions : [];
    if (!questions.length) throw new Error('No quiz questions were returned.');
    questionIndex = 0; selectedOption = null; checked = false; score = 0; wrongAnswers = [];
    setSource(data.mode, data.message);
    renderQuestion();
  } catch (error) {
    content.replaceChildren();
    const message = document.createElement('p');
    message.className = 'empty-activity';
    message.textContent = `${error.message} Refresh the page to try again.`;
    content.append(message);
    $('#quiz-next').disabled = true;
  } finally {
    $('#regenerate-quiz').disabled = false;
  }
}

function renderQuestion() {
  const question = questions[questionIndex];
  if (!question) return;
  checked = false;
  selectedOption = null;
  $('#quiz-feedback').hidden = true;
  $('#quiz-next').disabled = true;
  $('#quiz-next').innerHTML = 'Check answer <span>→</span>';
  $('#quiz-progress-text').textContent = `QUESTION ${questionIndex + 1} OF ${questions.length}`;
  $('#quiz-progress-fill').style.width = `${(questionIndex + 1) / questions.length * 100}%`;
  content.replaceChildren();
  const heading = document.createElement('h1');
  heading.className = 'quiz-question';
  heading.textContent = question.question;
  const context = document.createElement('div');
  context.className = 'quiz-question-context';
  const skill = document.createElement('span'); skill.textContent = question.skill || 'Model reasoning';
  const difficulty = document.createElement('span'); difficulty.textContent = question.difficulty || 'Applied question';
  context.append(skill, difficulty);
  const list = document.createElement('div');
  list.className = 'answer-list';
  question.options.forEach((option, index) => {
    const button = document.createElement('button');
    button.className = 'answer-option';
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    const key = document.createElement('span');
    key.className = 'answer-key';
    key.textContent = String.fromCharCode(65 + index);
    const label = document.createElement('span');
    label.textContent = option;
    button.append(key, label);
    button.addEventListener('click', () => {
      if (checked) return;
      selectedOption = index;
      document.querySelectorAll('.answer-option').forEach(item => {
        item.classList.remove('is-picked');
        item.setAttribute('aria-pressed', 'false');
      });
      button.classList.add('is-picked');
      button.setAttribute('aria-pressed', 'true');
      $('#quiz-next').disabled = false;
    });
    list.append(button);
  });
  content.append(context, heading, list);
}

function checkAnswer() {
  const question = questions[questionIndex];
  checked = true;
  const correct = selectedOption === question.answer;
  if (correct) score++;
  else wrongAnswers.push(question);
  document.querySelectorAll('.answer-option').forEach((button, index) => {
    button.disabled = true;
    if (index === question.answer) button.classList.add('is-correct');
    else if (index === selectedOption) button.classList.add('is-incorrect');
  });
  const feedback = $('#quiz-feedback');
  feedback.className = `quiz-feedback${correct ? '' : ' is-wrong'}`;
  feedback.textContent = `${correct ? 'That’s right. ' : 'Not quite. '}${question.explanation}`;
  feedback.hidden = false;
  $('#quiz-next').innerHTML = questionIndex + 1 === questions.length ? 'See your result <span>→</span>' : 'Next question <span>→</span>';
  $('#quiz-next').disabled = false;
}

async function showResult() {
  const percentage = Math.round(score / questions.length * 100);
  const currentSegment = activeSegmentStarted === null ? 0 : Math.floor((Date.now() - activeSegmentStarted) / 1000);
  const duration = Math.max(0, Math.min(86400, activeSeconds + currentSegment));
  const root = document.createElement('div');
  root.className = 'result-screen';
  const orb = document.createElement('div');
  orb.className = 'result-orb';
  orb.textContent = percentage >= 80 ? '✦' : '↗';
  const eyebrow = document.createElement('span');
  eyebrow.className = 'eyebrow-small';
  eyebrow.textContent = 'CHECK-IN COMPLETE';
  const title = document.createElement('h1');
  title.textContent = percentage >= 80 ? 'Strong understanding.' : percentage >= 60 ? 'Good progress.' : 'Keep exploring.';
  const scoreLine = document.createElement('div');
  scoreLine.className = 'result-score';
  scoreLine.textContent = `${score}/${questions.length}`;
  const copy = document.createElement('p');
  copy.textContent = percentage >= 80
    ? `You have a solid grasp of ${lessonInfo.title.toLowerCase()}.`
    : `Reviewing the 3D ${lessonInfo.subject.toLowerCase()} model can help the main ideas stick.`;
  const recommend = document.createElement('div');
  recommend.className = 'result-recommendation';
  recommend.textContent = wrongAnswers.length
    ? `Worth another look: ${wrongAnswers.map(item => item.question.replace(/[?]$/, '')).join('; ')}.`
    : `Next step: explain the main idea from ${lessonInfo.title.toLowerCase()} in your own words.`;
  const actions = document.createElement('div');
  actions.className = 'result-actions';
  const revisit = document.createElement('a');
  revisit.className = 'button button-quiet'; revisit.href = `/classroom?lesson=${encodeURIComponent(currentLessonId)}`; revisit.textContent = 'Revisit lesson';
  const dashboard = document.createElement('a');
  dashboard.className = 'button button-primary'; dashboard.href = '/progress'; dashboard.innerHTML = 'View saved progress <span>→</span>';
  const save = document.createElement('div');
  save.className = 'save-state'; save.textContent = 'Saving your result…';
  actions.append(revisit, dashboard);
  root.append(orb, eyebrow, title, scoreLine, copy, recommend, actions, save);
  content.replaceChildren(root);
  $('#quiz-feedback').hidden = true;
  $('#quiz-actions').hidden = true;
  try {
    const response = await fetch('/api/attempts', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Learner-ID': learnerId() },
      body: JSON.stringify({ lesson_id: currentLessonId, score, max_score: questions.length, duration_seconds: duration }),
    });
    if (!response.ok) throw new Error('The result could not be saved.');
    save.textContent = 'Result saved to this device’s learning progress.';
    sessionStorage.removeItem('smartclass-lesson-start');
    sessionStorage.removeItem('smartclass-active-seconds');
  } catch {
    save.textContent = 'Could not save right now. Your result is still shown above.';
  }
}

$('#quiz-next').addEventListener('click', () => {
  if (!checked) return checkAnswer();
  if (questionIndex + 1 >= questions.length) return showResult();
  questionIndex++;
  renderQuestion();
});
$('#regenerate-quiz').addEventListener('click', () => loadQuestions(true));
$('#quiz-exit').addEventListener('click', () => { location.href = `/classroom?lesson=${encodeURIComponent(currentLessonId)}`; });

loadQuestions(true);

