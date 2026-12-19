// ============================================================================
// PROGRESS: everything a student does is saved on THIS device (localStorage).
// Nothing goes on the internet. To show a mentor, the student opens
// "My progress" and the mentor scans the QR code.
//
// What is saved:
//   name       first name or nickname (optional)
//   lessons    { 7: { read: true, tried: true, best: 4, done: true } , ... }
//   questions  [ { id, lesson, text, time, answered } , ... ]
// ============================================================================
import { useSyncExternalStore } from 'react';
import { earnedIds } from './badges.js';

const KEY = 'apex_learn_java_v1';
export const PASS = 4;   // quiz score (out of 5) needed to finish a lesson

const blank = () => ({ name: '', lessons: {}, questions: [] });

function load() {
  try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return blank(); }
}
let state = load();
const listeners = new Set();
function save(next) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked: keep going in memory */ }
  listeners.forEach((l) => l());
}
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };

export function useProgress() {
  return useSyncExternalStore(subscribe, () => state);
}

export function setName(name) { save({ ...state, name: name.trim().slice(0, 24) }); }

export function mark(n, field, value = true) {
  const cur = state.lessons[n] || {};
  if (cur[field] === value) return;   // already saved: nothing to do
  save({ ...state, lessons: { ...state.lessons, [n]: { ...cur, [field]: value } } });
}

export function recordQuiz(n, score) {
  const cur = state.lessons[n] || {};
  const best = Math.max(cur.best || 0, score);
  save({ ...state, lessons: { ...state.lessons, [n]: { ...cur, best, done: cur.done || score >= PASS } } });
}

export function addQuestion(lesson, text) {
  const q = { id: Date.now(), lesson, text: text.trim().slice(0, 200), time: new Date().toISOString(), answered: false };
  save({ ...state, questions: [...state.questions, q] });
}
export function toggleAnswered(id) {
  save({ ...state, questions: state.questions.map((q) => (q.id === id ? { ...q, answered: !q.answered } : q)) });
}
export function removeQuestion(id) {
  save({ ...state, questions: state.questions.filter((q) => q.id !== id) });
}
export function resetAll() { save(blank()); }

// ---------- QR code for mentors ----------
// The QR holds a link to this app's #mentor page with a short summary inside it.
// The mentor scans it with the phone camera; the app opens and shows the summary.
export function progressSummary(p = state) {
  const done = Object.keys(p.lessons).filter((n) => p.lessons[n].done).map(Number).sort((a, b) => a - b);
  const best = {};
  Object.keys(p.lessons).forEach((n) => { if (p.lessons[n].best != null) best[n] = p.lessons[n].best; });
  const open = p.questions.filter((q) => !q.answered).slice(-8).map((q) => [q.lesson, q.text.slice(0, 140)]);
  return { v: 1, name: p.name || 'Student', d: done, s: best, q: open, b: earnedIds(p), t: new Date().toISOString().slice(0, 10) };
}
const toB64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));

export function summaryLink(summary) {
  const base = window.location.href.split('#')[0];
  return `${base}#mentor/${toB64(JSON.stringify(summary))}`;
}
export function readSummary(code) {
  try { const s = JSON.parse(fromB64(code)); return s && s.v === 1 ? s : null; } catch { return null; }
}

// ---------- mentor roster: summaries the mentor saved on THEIR device ----------
const RKEY = 'apex_learn_java_roster_v1';
export function getRoster() { try { return JSON.parse(localStorage.getItem(RKEY) || '[]'); } catch { return []; } }
export function saveToRoster(s) {
  const list = getRoster().filter((x) => x.name !== s.name);
  list.push(s);
  try { localStorage.setItem(RKEY, JSON.stringify(list)); } catch { /* ignore */ }
}
export function removeFromRoster(name) {
  try { localStorage.setItem(RKEY, JSON.stringify(getRoster().filter((x) => x.name !== name))); } catch { /* ignore */ }
}
