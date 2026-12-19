// A 5-question quiz. After each answer it shows "why".
// questions: [{ q, code?, options: [...], answer: index, why }]
import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { Button, Note } from './ui.jsx';
import CodeBlock from './CodeBlock.jsx';
import { PASS } from '../lib/progress.js';

export default function Quiz({ questions, onFinish }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const q = questions[i];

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
          ? <Note tone="good">Great job! This lesson is now marked <b>done</b>. Anything still confusing? Write it in step 4.</Note>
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
        {q.options.map((opt, k) => {
          const right = pick != null && k === q.answer;
          const wrong = pick === k && k !== q.answer;
          return (
            <button key={k} onClick={() => choose(k)} disabled={pick != null}
              className={`w-full text-left min-h-12 px-3 py-2 rounded-lg border flex items-center gap-2
                ${right ? 'border-leaf bg-leaf/10' : wrong ? 'border-red bg-red/10' : 'border-mist bg-paper'}
                ${pick == null ? 'hover:bg-field' : ''}`}>
              <span className="w-7 h-7 shrink-0 rounded-full bg-field flex items-center justify-center font-bold text-sm">{'ABCD'[k]}</span>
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
