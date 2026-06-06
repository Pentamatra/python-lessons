/**
 * PyEvren — İlerleme ve Başarım Sistemi
 */

const STORAGE_KEY = 'pyevren_progress';

const DEFAULT_PROGRESS = {
  xp: 0,
  level: 1,
  completed: [],
  currentChapter: 'planet-01',
  hintsUsed: {},
  noHintCount: 0,
  streak: 0,
  lastVisit: null,
  achievements: [],
  lessonSteps: {},
  codeDrafts: {},
  stats: {
    challengesCompleted: 0,
    codeRuns: 0,
    hintsUsed: 0
  }
};

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, lessonSteps: {}, codeDrafts: {} };
    const data = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...data,
      lessonSteps: data.lessonSteps || {},
      codeDrafts: data.codeDrafts || {},
      stats: { ...DEFAULT_PROGRESS.stats, ...(data.stats || {}) }
    };
  } catch {
    return { ...DEFAULT_PROGRESS, lessonSteps: {}, codeDrafts: {} };
  }
}

export function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function updateStreak(progress) {
  const today = new Date().toDateString();
  const last = progress.lastVisit;

  if (last === today) return progress;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (last === yesterday.toDateString()) {
    progress.streak += 1;
  } else if (last !== today) {
    progress.streak = 1;
  }

  progress.lastVisit = today;
  return progress;
}

export function addXP(progress, amount) {
  progress.xp += amount;
  progress.level = Math.floor(progress.xp / 200) + 1;
  return progress;
}

/** chapterOrder: tamamlanan gezegenin sıra numarası (1-10) */
export function completeChapter(progress, chapterId, usedHints, chapterOrder, totalChapters = 10) {
  if (progress.completed.includes(chapterId)) return progress;

  progress.completed.push(chapterId);
  progress.stats.challengesCompleted += 1;

  if (!usedHints) {
    progress.noHintCount += 1;
  }

  const nextOrder = chapterOrder + 1;
  if (nextOrder <= totalChapters) {
    progress.currentChapter = `planet-${String(nextOrder).padStart(2, '0')}`;
  }

  return progress;
}

export function recordHint(progress, chapterId) {
  if (!progress.hintsUsed[chapterId]) {
    progress.hintsUsed[chapterId] = 0;
  }
  progress.hintsUsed[chapterId] += 1;
  progress.stats.hintsUsed += 1;
  return progress;
}

export function saveLessonStep(progress, chapterId, step) {
  progress.lessonSteps[chapterId] = step;
  return progress;
}

export function getLessonStep(progress, chapterId) {
  const step = progress.lessonSteps[chapterId];
  return typeof step === 'number' ? Math.min(Math.max(0, step), 3) : 0;
}

export function saveCodeDraft(progress, chapterId, code) {
  progress.codeDrafts[chapterId] = code;
  return progress;
}

export function getCodeDraft(progress, chapterId, fallback = '') {
  return progress.codeDrafts[chapterId] ?? fallback;
}

export function checkAchievements(progress, achievements) {
  const unlocked = [...progress.achievements];

  for (const ach of achievements) {
    if (!unlocked.includes(ach.id) && ach.check(progress)) {
      unlocked.push(ach.id);
    }
  }

  progress.achievements = unlocked;
  return progress;
}

export function getNewAchievements(oldProgress, newProgress, achievements) {
  return achievements.filter(
    a => newProgress.achievements.includes(a.id) && !oldProgress.achievements.includes(a.id)
  );
}

export function resetProgress() {
  localStorage.removeItem(STORAGE_KEY);
  return { ...DEFAULT_PROGRESS, lessonSteps: {}, codeDrafts: {} };
}

export function getLevelTitle(level) {
  const titles = [
    'Acemi Kaşif',
    'Kod Gezgini',
    'Nebula Yolcusu',
    'Galaksi Kaşifi',
    'Python Ustası',
    'Evren Mimarı'
  ];
  return titles[Math.min(level - 1, titles.length - 1)] || 'Efsane Kaşif';
}

export function getXPForNextLevel(progress) {
  const currentLevelXP = (progress.level - 1) * 200;
  const nextLevelXP = progress.level * 200;
  const current = progress.xp - currentLevelXP;
  const needed = nextLevelXP - currentLevelXP;
  return { current, needed, percent: Math.min(100, (current / needed) * 100) };
}

/** İlk tamamlanmamış gezegeni öner */
export function syncCurrentChapter(progress, chapterIdsInOrder) {
  const next = chapterIdsInOrder.find(id => !progress.completed.includes(id));
  if (next) {
    progress.currentChapter = next;
  }
  return progress;
}
