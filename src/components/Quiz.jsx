// A 5-question quiz. After each answer it shows "why".
// questions: [{ q, code?, options: [...], answer: index, why }]
import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { Button, Note } from './ui.jsx';
import CodeBlock from './CodeBlock.jsx';
import { PASS } from '../lib/progress.js';

// Mix up the answer order (always the same for the same question), so the right answer is not always in one place.
function orderFor(q) {
  let h = 2166136261;
  for (const ch of q.q) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const rand = () => {   // small seeded random number generator (mulberry32)
    h = (h + 0x6D2B79F5) >>> 0;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const idx = q.options.map((_, k) => k);
  for (let k = idx.length - 1; k > 0; k--) {
    const j = Math.floor(rand() * (k + 1));
    [idx[k], idx[j]] = [idx[j], idx[k]];
  }
  return idx;
}

export default function Quiz({ questions, onFinish }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const q = questions[i];
  const order = useMemo(() => orderFor(q), [q]);

  const choose = (k) => {
    if (pick != null) return;
    setPick(k);
    if (k === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (i + 1 < questions.length) { setI(i + 1); setPick(null); }
    else { setDone(true); onFinish(score); }
  };
  const again = () => { setI(0); setPick(null); setScore(0); setDone(false); };

  if (done) {
    const passed = score >= PASS;
    return (
      <div className="text-center py-4 space-y-3">
        <div className="font-display font-bold text-5xl">{score} / {questions.length}</div>
        {passed
          ? <Note tone="good">Great job! This lesson is now marked <b>done</b>. Next: explain it like a judge in step 5.</Note>
          : <Note tone="warn">You need {PASS} out of {questions.length} to finish. Read the "why" notes again, then try once more.</Note>}
        <Button variant="quiet" onClick={again}><RotateCcw className="w-4 h-4" /> Try the quiz again</Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between text-sm text-steel mb-2">
        <span>Question {i + 1} of {questions.length}</span><span>Score {score}</span>
      </div>
      <p className="font-semibold text-lg leading-snug">{q.q}</p>
      {q.code && <CodeBlock code={q.code} />}
      <div className="space-y-2 mt-3">
        {order.map((k, shown) => {
          const opt = q.options[k];
          const right = pick != null && k === q.answer;
          const wrong = pick === k && k !== q.answer;
          return (
            <button key={k} onClick={() => choose(k)} disabled={pick != null}
              className={`w-full text-left min-h-12 px-3 py-2 rounded-lg border flex items-center gap-2
                ${right ? 'border-leaf bg-leaf/10' : wrong ? 'border-red bg-red/10' : 'border-mist bg-paper'}
                ${pick == null ? 'hover:bg-field' : ''}`}>
              <span className="w-7 h-7 shrink-0 rounded-full bg-field flex items-center justify-center font-bold text-sm">{'ABCD'[shown]}</span>
              <span className="flex-1">{opt}</span>
              {right && <CheckCircle2 className="w-5 h-5 text-leaf" />}
              {wrong && <XCircle className="w-5 h-5 text-red" />}
            </button>
          );
        })}
      </div>
      {pick != null && (
        <div className="mt-3 space-y-3">
          <Note tone={pick === q.answer ? 'good' : 'warn'}><b>{pick === q.answer ? 'Correct! ' : 'Not quite. '}</b>{q.why}</Note>
          <Button className="w-full" onClick={next}>{i + 1 < questions.length ? 'Next question' : 'See my score'}</Button>
        </div>
      )}
    </div>
  );
}
