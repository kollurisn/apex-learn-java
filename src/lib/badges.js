// ============================================================================
// LEVELS AND BADGES. Worked out from the progress saved on this device.
// Levels go up with the number of lessons finished.
// Every lesson has its own badge (set in src/lessons/index.js), plus a few special ones.
// ============================================================================
import { LESSONS } from '../lessons/index.js';

export const LEVELS = [
  { at: 0, name: 'Rookie', icon: '🌱', about: 'Just getting started' },
  { at: 3, name: 'Driver', icon: '🎮', about: 'Knows how a robot program runs' },
  { at: 8, name: 'Builder', icon: '🔧', about: 'Writes code with decisions, loops and methods' },
  { at: 14, name: 'Engineer', icon: '⚙️', about: 'Programs motors, servos and sensors' },
  { at: 22, name: 'Expert', icon: '🏆', about: 'Ready to program and explain a competition robot' }
];

export function levelFor(doneCount) {
  let k = 0;
  LEVELS.forEach((l, i) => { if (doneCount >= l.at) k = i; });
  const next = LEVELS[k + 1] || null;
  return { ...LEVELS[k], index: k, next, toNext: next ? next.at - doneCount : 0 };
}

export const SPECIAL = [
  { id: 'curious', icon: '❓', name: 'Curious Mind', how: 'Save your first question' },
  { id: 'perfect', icon: '💯', name: 'Perfect Score', how: 'Get 5 out of 5 on a quiz' },
  { id: 'bughunter', icon: '🐞', name: 'Bug Hunter', how: 'Finish Practice in 3 lessons' },
  { id: 'judge', icon: '🎤', name: 'Judge Ready', how: 'Explain 3 lessons out loud' }
];

// All badges, earned or not: [{ id, icon, name, how, earned }]
export function allBadges(p) {
  const L = p.lessons || {};
  const count = (f) => Object.values(L).filter(f).length;
  const lessonBadges = LESSONS.filter((l) => l.badge).map((l) => ({
    id: `L${l.n}`, icon: l.badge.icon, name: l.badge.name, how: `Finish Lesson ${l.n}: ${l.title}`, earned: !!L[l.n]?.done
  }));
  const special = SPECIAL.map((b) => ({
    ...b,
    earned: b.id === 'curious' ? (p.questions || []).length > 0
      : b.id === 'perfect' ? count((x) => x.best === 5) > 0
      : b.id === 'bughunter' ? count((x) => x.practiced) >= 3
      : count((x) => x.explained) >= 3
  }));
  return [...lessonBadges, ...special];
}
export const earnedIds = (p) => allBadges(p).filter((b) => b.earned).map((b) => b.id);
export const badgeById = (id, p = {}) => allBadges(p).find((b) => b.id === id);
