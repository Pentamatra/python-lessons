/**
 * PyEvren v2 — Ana Uygulama (Three.js + GSAP)
 */
import { WORLD, CHAPTERS, ACHIEVEMENTS, LESSON_STEPS, getChapter, getNextChapter, isChapterUnlocked } from './curriculum.js';
import {
  loadProgress, saveProgress, updateStreak, addXP, completeChapter,
  recordHint, checkAchievements, getNewAchievements, resetProgress,
  getLevelTitle, getXPForNextLevel, saveLessonStep, getLessonStep,
  saveCodeDraft, getCodeDraft, syncCurrentChapter
} from './progress.js';
import { initPython, runPython, validateChallenge, isPythonReady, isPythonLoading, onPythonLoadProgress } from './py-runner.js';
import { initScene, destroyScene, pulsePlanet, triggerSignalWave } from './three-scene.js';
import {
  animatePageEnter, animateStepChange, animateModalOpen, animateModalClose,
  animateSuccessXP, animateLoadingHide, animateToast
} from './animations.js';
import Lenis from 'lenis';

let progress = loadProgress();
let currentView = 'home';
let currentChapter = null;
let lessonStep = 0;
let hintIndex = 0;
let hintsUsedThisChallenge = false;

const app = document.getElementById('app');
const MAX_LESSON_STEP = 3;
let lenisInstance = null;
let draftSaveTimer = null;

document.addEventListener('DOMContentLoaded', async () => {
  lenisInstance = new Lenis({ smoothWheel: true });
  function raf(time) {
    lenisInstance.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  progress = updateStreak(loadProgress());
  progress = syncCurrentChapter(progress, CHAPTERS.map(c => c.id));
  progress = checkAchievements(progress, ACHIEVEMENTS);
  saveProgress(progress);

  onPythonLoadProgress(updateLoadingProgress);

  initPython()
    .then(() => {
      updatePythonStatus();
      updateEditorLockState();
      hideLoadingScreen();
    })
    .catch((err) => {
      updateLoadingProgress(0, err.message || 'Python yüklenemedi');
      document.getElementById('loading-screen')?.classList.add('loading-error');
    });

  render();

  window.addEventListener('hashchange', handleRoute);
  handleRoute();
});

function updateLoadingProgress(percent, message) {
  const bar = document.getElementById('loading-bar-fill');
  const text = document.getElementById('loading-status');
  if (bar) bar.style.width = `${percent}%`;
  if (text) text.textContent = message || '';
}

function hideLoadingScreen() {
  animateLoadingHide(document.getElementById('loading-screen'));
}

function scrollToTop() {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { immediate: true });
  } else {
    window.scrollTo(0, 0);
  }
}

function handleRoute() {
  const hash = window.location.hash.slice(1) || 'home';
  const [view, id] = hash.split('/');

  destroyScene();

  if (view === 'lesson' && id) {
    const chapter = getChapter(id);
    if (chapter && isChapterUnlocked(id, progress)) {
      currentView = 'lesson';
      currentChapter = chapter;
      lessonStep = getLessonStep(progress, id);
      hintIndex = progress.hintsUsed[id] || 0;
      hintsUsedThisChallenge = hintIndex > 0;
    } else {
      navigate('map');
      return;
    }
  } else if (view === 'map') {
    currentView = 'map';
    currentChapter = null;
  } else if (view === 'achievements') {
    currentView = 'achievements';
    currentChapter = null;
  } else {
    currentView = 'home';
    currentChapter = null;
  }

  render();
  scrollToTop();
}

function navigate(view, id) {
  window.location.hash = id ? `${view}/${id}` : view;
}

function render() {
  app.innerHTML = renderNav() + renderView();
  attachEventListeners();
  requestAnimationFrame(() => {
    initThreeForView();
    animatePageEnter(app);
  });
}

function initThreeForView() {
  if (currentView === 'home') {
    const el = document.getElementById('three-hero');
    if (el) initScene(el, { mode: 'hero' });
  } else if (currentView === 'map') {
    const el = document.getElementById('three-map');
    if (el) {
      const chapters = CHAPTERS.map(ch => ({
        color: ch.color,
        completed: progress.completed.includes(ch.id)
      }));
      initScene(el, { mode: 'map', chapters });
    }
  } else if (currentView === 'lesson') {
    const el = document.getElementById('three-lesson');
    if (el && currentChapter) {
      initScene(el, {
        mode: 'lesson',
        chapters: [{ color: currentChapter.color, completed: true }]
      });
    }
  }
}

function renderNav() {
  const xpInfo = getXPForNextLevel(progress);
  return `
    <nav class="nav">
      <div class="nav-brand" data-action="home">
        <span class="nav-brand-icon">🌌</span>
        <span>${WORLD.name}</span>
      </div>
      <div class="nav-stats">
        <div class="stat-pill"><span class="icon">⚡</span><span>Lv.${progress.level}</span></div>
        <div class="stat-pill">
          <span class="icon">✨</span><span>${progress.xp} XP</span>
          <div class="xp-bar-mini"><div class="xp-bar-mini-fill" style="width:${xpInfo.percent}%"></div></div>
        </div>
        ${progress.streak > 0 ? `<div class="stat-pill"><span class="icon">🔥</span><span class="label">${progress.streak} gün</span></div>` : ''}
      </div>
    </nav>`;
}

function renderView() {
  switch (currentView) {
    case 'map': return renderMap();
    case 'lesson': return renderLesson();
    case 'achievements': return renderAchievements();
    default: return renderHome();
  }
}

function renderHome() {
  const completed = progress.completed.length;
  const hasProgress = completed > 0;

  return `
    <div class="hero-wrap">
      <div id="three-hero" class="three-bg"></div>
      <section class="hero hero-overlay">
        <div class="hero-badge page-badge"><span>🐍</span><span>Tarayıcıda gerçek Python</span></div>
        <h1 class="hero-title page-title">Python'u <span class="gradient">Oyun Gibi</span> Öğren</h1>
        <p class="hero-subtitle page-subtitle">${WORLD.description}</p>
        <div class="hero-actions">
          <button class="btn btn-primary" data-action="${hasProgress ? 'map' : 'start'}">
            ${hasProgress ? '🗺️ Yolculuğa Devam Et' : '🚀 Keşfe Başla'}
          </button>
          <button class="btn btn-secondary" data-action="map">Gezegen Haritası</button>
        </div>
      </section>
    </div>
    <section class="features">
      <h2 style="text-align:center">Neden PyEvren?</h2>
      <div class="features-grid">
        ${[
          ['🎮', '3D Uzay Macerası', 'Three.js ile canlı gezegenler — öğrenirken evreni keşfet.'],
          ['📖', 'Adım Adım Dersler', 'Her konu hikaye, kavram, örnek ve görev olarak 4 aşamada.'],
          ['⚡', 'Anında Python', 'Pyodide ile tarayıcında gerçek kod çalıştır.'],
          ['🏅', 'XP & Başarımlar', 'Seri tut, rozet topla, Python Kaşifi ol.']
        ].map(([icon, title, desc]) => `
          <div class="card feature-card card-glow">
            <div class="feature-icon">${icon}</div>
            <h3>${title}</h3><p>${desc}</p>
          </div>`).join('')}
      </div>
    </section>
    ${hasProgress ? `
      <section class="achievements-section" style="padding-top:0">
        <div class="card progress-card">
          <p>İlerlemen</p>
          <div class="progress-big">${completed}/${CHAPTERS.length}</div>
          <p>gezegen · ${getLevelTitle(progress.level)}</p>
          <button class="btn btn-primary" data-action="map">Haritaya Git →</button>
        </div>
      </section>` : ''}`;
}

function renderMap() {
  const completed = progress.completed.length;
  return `
    <div class="map-wrap">
      <div id="three-map" class="three-bg three-bg-map"></div>
      <section class="map-view map-overlay">
        <div class="map-header">
          <h2 class="page-title">Gezegen Haritası</h2>
          <p class="page-subtitle">10 gezegen · 4 aşamalı dersler · ${WORLD.mentor} rehberliğinde</p>
        </div>
        <div class="progress-overview">
          <div class="card progress-stat"><div class="progress-stat-value">${completed}/${CHAPTERS.length}</div><div class="progress-stat-label">Tamamlanan</div></div>
          <div class="card progress-stat"><div class="progress-stat-value">${progress.xp}</div><div class="progress-stat-label">Toplam XP</div></div>
          <div class="card progress-stat"><div class="progress-stat-value">${getLevelTitle(progress.level)}</div><div class="progress-stat-label">Rütbe</div></div>
          <div class="card progress-stat"><div class="progress-stat-value">${progress.streak}🔥</div><div class="progress-stat-label">Seri</div></div>
        </div>
        <div class="planet-grid">
          ${CHAPTERS.map(ch => {
            const unlocked = isChapterUnlocked(ch.id, progress);
            const done = progress.completed.includes(ch.id);
            const current = progress.currentChapter === ch.id && !done;
            const cls = ['card', 'planet-card', done && 'completed', !unlocked && 'locked', current && 'current'].filter(Boolean).join(' ');
            return `
              <div class="${cls}" style="--planet-color:${ch.color}" data-action="${unlocked ? 'lesson' : ''}" data-id="${ch.id}">
                ${!unlocked ? '<span class="lock-icon">🔒</span>' : ''}
                ${done ? '<span class="planet-badge">✅</span>' : ''}
                <span class="planet-order">Gezegen ${ch.order} · ${ch.duration}</span>
                <span class="planet-icon">${ch.icon}</span>
                <div class="planet-title">${ch.title}</div>
                <div class="planet-subtitle">${ch.subtitle}</div>
                <div class="planet-xp">+${ch.xp} XP</div>
              </div>`;
          }).join('')}
        </div>
        <div class="map-actions">
          <button class="btn btn-ghost" data-action="achievements">🏅 Başarımlar</button>
          <button class="btn btn-ghost btn-danger-ghost" data-action="reset">↺ Sıfırla</button>
        </div>
      </section>
    </div>`;
}

function renderLesson() {
  if (!currentChapter) return '';
  const ch = currentChapter;

  return `
    <div class="lesson-wrap">
      <div id="three-lesson" class="three-bg three-bg-lesson"></div>
      <section class="lesson-view lesson-overlay">
        <div class="lesson-header">
          <div class="lesson-breadcrumb">
            <span data-action="map">Harita</span><span>›</span><span>${ch.title}</span>
          </div>
          <div class="lesson-meta">
            <span class="lesson-planet-icon">${ch.icon}</span>
            <div class="lesson-title-group">
              <h1>${ch.title}</h1>
              <p>${ch.subtitle} · +${ch.xp} XP · ${ch.duration}</p>
            </div>
            <span id="python-status"></span>
          </div>
        </div>

        <div class="lesson-step-nav">
          ${LESSON_STEPS.map((label, i) => `
            <button class="step-tab ${i === lessonStep ? 'active' : ''} ${i < lessonStep ? 'done' : ''}"
                    data-step="${i}" ${i > lessonStep ? 'disabled' : ''}>
              <span class="step-num">${i + 1}</span>
              <span class="step-label">${label}</span>
            </button>`).join('')}
        </div>

        <div class="lesson-panel ${lessonStep === 0 ? 'active' : ''}" data-panel="0">
          ${renderStoryPanel(ch)}
        </div>
        <div class="lesson-panel ${lessonStep === 1 ? 'active' : ''}" data-panel="1">
          ${renderConceptPanel(ch)}
        </div>
        <div class="lesson-panel ${lessonStep === 2 ? 'active' : ''}" data-panel="2">
          ${renderExamplesPanel(ch)}
        </div>
        <div class="lesson-panel ${lessonStep === 3 ? 'active' : ''}" data-panel="3">
          ${renderChallengePanel(ch)}
        </div>
      </section>
    </div>
    ${renderSuccessModal()}`;
}

function renderStoryPanel(ch) {
  return `
    <div class="card story-box">
      <div class="mentor-badge">👩‍🚀 ${WORLD.mentor}</div>
      <p class="story-text">"${ch.story.intro}"</p>
    </div>
    <div class="card analogy-box">
      <h4>💭 Basit Analoji</h4>
      <p>${ch.analogy}</p>
    </div>
    <div class="card objectives-box">
      <h4>🎯 Bu Derste Öğreneceklerin</h4>
      <ul class="objectives-list">
        ${ch.objectives.map(o => `<li>${o}</li>`).join('')}
      </ul>
    </div>
    <div class="lesson-actions">
      <button class="btn btn-ghost" data-action="map">← Harita</button>
      <button class="btn btn-primary" data-action="next-step">Öğrenmeye Geç →</button>
    </div>`;
}

function renderConceptPanel(ch) {
  const c = ch.concept;
  return `
    <div class="card concept-box">
      <h3>${c.title}</h3>
      <p class="concept-intro">${c.explanation}</p>
      <div class="concept-example">${escapeHtml(c.example)}</div>
      <div class="concept-tip"><span class="tip-icon">💡</span><span>${c.tip}</span></div>
    </div>
    <div class="steps-grid">
      ${c.steps.map((s, i) => `
        <div class="card step-card">
          <div class="step-card-num">${i + 1}</div>
          <h4>${s.title}</h4>
          <p>${s.content}</p>
          ${s.code ? `<div class="step-code">${escapeHtml(s.code)}</div>` : ''}
        </div>`).join('')}
    </div>
    ${ch.commonMistakes ? `
      <div class="card mistakes-box">
        <h4>⚠️ Sık Yapılan Hatalar</h4>
        <ul>${ch.commonMistakes.map(m => `<li>${m}</li>`).join('')}</ul>
      </div>` : ''}
    <div class="lesson-actions">
      <button class="btn btn-secondary" data-action="prev-step">← Geri</button>
      <button class="btn btn-primary" data-action="next-step">Örneklere Geç →</button>
    </div>`;
}

function renderExamplesPanel(ch) {
  return `
    <p class="panel-desc">Aşağıdaki örnekleri çalıştır, sonuçları incele — sonra kendi görevine geç!</p>
    ${ch.examples.map((ex, i) => `
      <div class="card example-card">
        <div class="example-header">
          <h4>📌 ${ex.title}</h4>
          <button class="btn btn-secondary btn-sm" data-action="run-example" data-index="${i}" ${!isPythonReady() ? 'disabled' : ''}>▶ Çalıştır</button>
        </div>
        <div class="concept-example">${escapeHtml(ex.code)}</div>
        <p class="example-desc">${ex.explanation}</p>
        <div class="example-output empty" id="example-output-${i}">Çalıştır butonuna bas...</div>
      </div>`).join('')}
    <div class="lesson-actions">
      <button class="btn btn-secondary" data-action="prev-step">← Geri</button>
      <button class="btn btn-primary" data-action="next-step">Göreve Geç →</button>
    </div>`;
}

function renderChallengePanel(ch) {
  const savedCode = getCodeDraft(progress, ch.id, ch.challenge.starterCode);
  const pyReady = isPythonReady();
  const pyLoading = isPythonLoading();

  return `
    <div class="card challenge-card">
      <h3>🎯 ${ch.challenge.title}</h3>
      <p>${ch.challenge.description}</p>
      ${!pyReady ? `<div class="python-wait-banner">${pyLoading ? '⏳ Python yükleniyor — lütfen bekle...' : '🔄 Python başlatılıyor...'}</div>` : ''}
      <div class="editor-section ${!pyReady ? 'editor-locked' : ''}">
        <div class="editor-header">
          <h3>📝 Kod Editörü</h3>
          <div class="editor-toolbar">
            <button class="btn btn-ghost btn-sm" data-action="hint" ${!pyReady ? 'disabled' : ''}>💡 İpucu</button>
            <button class="btn btn-secondary btn-sm" data-action="run-code" ${!pyReady ? 'disabled' : ''}>▶ Çalıştır</button>
            <button class="btn btn-primary btn-sm" data-action="check-code" ${!pyReady ? 'disabled' : ''}>✓ Kontrol Et</button>
          </div>
        </div>
        <div class="code-editor-wrap">
          <textarea class="code-editor" id="code-input" spellcheck="false" ${!pyReady ? 'disabled' : ''}>${escapeHtml(savedCode)}</textarea>
        </div>
        <p class="editor-hint">Ctrl + Enter ile hızlı çalıştır · Kodun otomatik kaydedilir</p>
      </div>
      <div class="output-panel">
        <div class="output-header">Çıktı</div>
        <div class="output-content empty" id="output-display">Kodunu çalıştır veya kontrol et...</div>
      </div>
      <div class="hint-panel" id="hint-panel"><p id="hint-text"></p></div>
    </div>
    <div class="lesson-actions">
      <button class="btn btn-secondary" data-action="prev-step">← Örneklere Dön</button>
    </div>`;
}

function renderSuccessModal() {
  return `
    <div class="modal-overlay" id="success-modal">
      <div class="modal">
        <div class="modal-icon">🎉</div>
        <h2>Gezegen Keşfedildi!</h2>
        <p id="success-message"></p>
        <div class="modal-xp" id="success-xp"></div>
        <div class="modal-actions">
          <button class="btn btn-secondary" data-action="map">Haritaya Dön</button>
          <button class="btn btn-primary" id="next-chapter-btn" data-action="next-chapter">Sonraki Gezegen →</button>
        </div>
      </div>
    </div>`;
}

function renderAchievements() {
  return `
    <section class="achievements-section">
      <div style="text-align:center;margin-bottom:1rem"><button class="btn btn-ghost" data-action="map">← Harita</button></div>
      <h2 class="page-title" style="text-align:center">Başarımlar</h2>
      <p style="text-align:center;margin-top:.5rem">${progress.achievements.length}/${ACHIEVEMENTS.length} rozet</p>
      <div class="achievements-grid">
        ${ACHIEVEMENTS.map(ach => {
          const unlocked = progress.achievements.includes(ach.id);
          return `<div class="card achievement-card ${unlocked ? 'unlocked' : 'locked'}">
            <div class="achievement-icon">${ach.icon}</div>
            <h4>${ach.title}</h4><p>${ach.desc}</p>
          </div>`;
        }).join('')}
      </div>
    </section>`;
}

function attachEventListeners() {
  app.querySelectorAll('[data-action]').forEach(el => el.addEventListener('click', handleAction));

  app.querySelectorAll('.step-tab').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.currentTarget.hasAttribute('disabled')) return;
      const step = parseInt(e.currentTarget.dataset.step, 10);
      if (step <= lessonStep) goToStep(step);
    });
  });

  app.querySelectorAll('.planet-card:not(.locked)').forEach(card => {
    card.addEventListener('mouseenter', () => card.classList.add('hover'));
    card.addEventListener('mouseleave', () => card.classList.remove('hover'));
  });

  updatePythonStatus();

  const codeInput = document.getElementById('code-input');
  if (codeInput) {
    codeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = codeInput.selectionStart;
        codeInput.value = codeInput.value.substring(0, s) + '    ' + codeInput.value.substring(codeInput.selectionEnd);
        codeInput.selectionStart = codeInput.selectionEnd = s + 4;
      }
      if (e.ctrlKey && e.key === 'Enter') handleRunCode();
    });
    codeInput.addEventListener('input', () => {
      if (!currentChapter) return;
      clearTimeout(draftSaveTimer);
      draftSaveTimer = setTimeout(() => {
        progress = saveCodeDraft(progress, currentChapter.id, codeInput.value);
        saveProgress(progress);
      }, 400);
    });
  }
}

function updateEditorLockState() {
  const locked = !isPythonReady();
  document.querySelectorAll('[data-action="run-code"], [data-action="check-code"], [data-action="run-example"]').forEach(btn => {
    btn.disabled = locked;
  });
  const input = document.getElementById('code-input');
  if (input) input.disabled = locked;
  const banner = document.querySelector('.python-wait-banner');
  if (banner && !locked) banner.remove();
  updatePythonStatus();
}

function goToStep(step) {
  const panel = app.querySelector(`.lesson-panel[data-panel="${step}"]`);
  lessonStep = step;

  if (currentChapter) {
    progress = saveLessonStep(progress, currentChapter.id, step);
    saveProgress(progress);
  }

  app.querySelectorAll('.step-tab').forEach((tab, i) => {
    tab.classList.toggle('active', i === step);
    tab.classList.toggle('done', i < step);
    if (i <= step) {
      tab.removeAttribute('disabled');
    } else {
      tab.setAttribute('disabled', '');
    }
  });
  app.querySelectorAll('.lesson-panel').forEach((p, i) => p.classList.toggle('active', i === step));
  animateStepChange(panel);
  scrollToTop();
}

function handleAction(e) {
  const { action, id, index } = e.currentTarget.dataset;

  switch (action) {
    case 'home': navigate('home'); break;
    case 'map': navigate('map'); break;
    case 'start': navigate('lesson', progress.currentChapter || 'planet-01'); break;
    case 'lesson': if (id) navigate('lesson', id); break;
    case 'achievements': navigate('achievements'); break;
    case 'next-step':
      if (lessonStep < MAX_LESSON_STEP) goToStep(lessonStep + 1);
      break;
    case 'prev-step':
      if (lessonStep > 0) goToStep(lessonStep - 1);
      break;
    case 'run-code': handleRunCode(); break;
    case 'check-code': handleCheckCode(); break;
    case 'run-example': handleRunExample(parseInt(index, 10)); break;
    case 'hint': handleHint(); break;
    case 'next-chapter': handleNextChapter(); break;
    case 'reset':
      if (confirm('Tüm ilerlemen silinecek. Emin misin?')) {
        progress = resetProgress();
        saveProgress(progress);
        showToast('İlerleme sıfırlandı', 'info');
        navigate('home');
      }
      break;
  }
}

async function handleRunExample(index) {
  if (!currentChapter?.examples[index]) return;
  const out = document.getElementById(`example-output-${index}`);
  if (!out) return;
  out.className = 'example-output loading';
  out.textContent = 'Çalıştırılıyor...';
  const result = await runPython(currentChapter.examples[index].code);
  out.className = `example-output ${result.error ? 'error' : 'success'}`;
  out.textContent = result.error || result.output || '(çıktı yok — kod başarılı)';
}

async function handleRunCode() {
  if (!isPythonReady()) {
    showToast('Python henüz hazır değil, lütfen bekle...', 'info');
    return;
  }
  const input = document.getElementById('code-input');
  const output = document.getElementById('output-display');
  if (!input || !output) return;
  output.className = 'output-content empty';
  output.textContent = 'Çalıştırılıyor...';
  progress.stats.codeRuns++;
  saveProgress(progress);
  const result = await runPython(input.value);
  if (result.error) {
    output.className = 'output-content error';
    output.textContent = result.error;
  } else if (result.output) {
    output.className = 'output-content success';
    output.textContent = result.output;
    triggerSignalWave();
  } else {
    output.className = 'output-content empty';
    output.textContent = '(Çıktı yok — kod başarıyla çalıştı)';
    triggerSignalWave();
  }
}

async function handleCheckCode() {
  if (!currentChapter) return;
  const input = document.getElementById('code-input');
  const output = document.getElementById('output-display');
  if (!input || !output) return;

  output.textContent = 'Kontrol ediliyor...';
  const result = await validateChallenge(input.value, currentChapter.challenge.validator);

  if (result.error) {
    output.className = 'output-content error';
    output.textContent = result.error;
    showToast(result.message || 'Hata var!', 'error');
    return;
  }

  output.className = result.passed ? 'output-content success' : 'output-content error';
  output.textContent = result.output || '(boş çıktı)';

  if (result.passed) handleChallengeSuccess();
  else showToast(result.message || 'Henüz doğru değil!', 'error');
}

function handleChallengeSuccess() {
  const ch = currentChapter;
  const alreadyDone = progress.completed.includes(ch.id);

  if (alreadyDone) {
    showToast('Bu gezegen zaten keşfedildi — pratik yapmaya devam edebilirsin!', 'info');
    return;
  }

  const old = { ...progress, achievements: [...progress.achievements], completed: [...progress.completed] };

  progress = addXP(progress, ch.xp);
  progress = completeChapter(progress, ch.id, hintsUsedThisChallenge, ch.order, CHAPTERS.length);
  progress = checkAchievements(progress, ACHIEVEMENTS);
  saveProgress(progress);

  pulsePlanet(0);
  showSuccessModal(ch, getNewAchievements(old, progress, ACHIEVEMENTS));
  launchConfetti();
}

function showSuccessModal(chapter, newAchievements) {
  const modal = document.getElementById('success-modal');
  if (!modal) return;

  document.getElementById('success-message').textContent = chapter.story.success;
  const xpEl = document.getElementById('success-xp');
  xpEl.textContent = `+${chapter.xp} XP kazandın!`;

  const nextBtn = document.getElementById('next-chapter-btn');
  const next = getNextChapter(chapter.id);
  nextBtn.style.display = next ? '' : 'none';
  if (next) nextBtn.dataset.id = next.id;

  modal.classList.add('visible');
  animateModalOpen(modal);
  animateSuccessXP(xpEl);

  newAchievements.forEach((ach, i) => {
    setTimeout(() => showToast(`${ach.icon} Yeni başarım: ${ach.title}`, 'success'), (i + 1) * 800);
  });
}

function handleNextChapter() {
  const nextId = document.getElementById('next-chapter-btn')?.dataset.id;
  const modal = document.getElementById('success-modal');
  animateModalClose(modal, () => {
    navigate(nextId ? 'lesson' : 'map', nextId || undefined);
  });
}

function handleHint() {
  if (!currentChapter) return;
  const hints = currentChapter.challenge.hints;
  if (hintIndex >= hints.length) {
    showToast('Tüm ipuçlarını kullandın!', 'info');
    return;
  }
  hintsUsedThisChallenge = true;
  progress = recordHint(progress, currentChapter.id);
  saveProgress(progress);
  document.getElementById('hint-text').textContent = `💡 İpucu ${hintIndex + 1}: ${hints[hintIndex]}`;
  document.getElementById('hint-panel').classList.add('visible');
  hintIndex++;
  showToast('İpucu kullanıldı', 'info');
}

function updatePythonStatus() {
  const el = document.getElementById('python-status');
  if (!el) return;
  if (isPythonReady()) el.innerHTML = '<span class="python-loading python-ready">● Python Hazır</span>';
  else if (isPythonLoading()) el.innerHTML = '<span class="python-loading">● Python yükleniyor...</span>';
  else el.innerHTML = '<span class="python-loading">● Python başlatılıyor...</span>';
}

function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  animateToast(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function launchConfetti() {
  let container = document.querySelector('.confetti-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'confetti-container';
    document.body.appendChild(container);
  }
  container.innerHTML = '';
  const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];
  for (let i = 0; i < 80; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = `${Math.random() * 0.5}s`;
    piece.style.animationDuration = `${2 + Math.random() * 2}s`;
    piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    container.appendChild(piece);
  }
  setTimeout(() => { container.innerHTML = ''; }, 4000);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
