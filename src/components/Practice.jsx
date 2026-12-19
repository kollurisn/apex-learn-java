// PRACTICE: extra exercises for each lesson. The student thinks (or writes) first,
// can open a hint, then opens the answer. No score here: practice is for learning.
//
// exercises: [{ kind: 'predict' | 'fix' | 'write' | 'think', prompt, code?, hint?, answer, answerCode? }]
// robot:     ['things to try on a real robot at a meeting', ...]
// online:    [{ site, url, task }]  free websites with one exact task each (needs internet)
import React, { useState } from 'react';
import { Lightbulb, Eye, Bot, Globe, ExternalLink } from 'lucide-react';
import { Button } from './ui.jsx';
import CodeBlock from './CodeBlock.jsx';

const KIND = {
  predict: { label: 'Predict', color: 'bg-blue/10 text-blue' },
  fix: { label: 'Find the bug', color: 'bg-red/10 text-red' },
  write: { label: 'Write code', color: 'bg-leaf/15 text-leaf' },
  think: { label: 'Think', color: 'bg-gold/25 text-ink' }
};

function Exercise({ ex, n, onReveal }) {
  const [hint, setHint] = useState(false);
  const [show, setShow] = useState(false);
  const [mine, setMine] = useState('');
  const k = KIND[ex.kind] || KIND.think;
  return (
    <li className="border border-mist rounded-xl p-3">
      <div className="flex items-center gap-2 mb-2">
        <span className="font-display font-bold text-lg">{n}.</span>
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${k.color}`}>{k.label}</span>
      </div>
      <p className="leading-snug">{ex.prompt}</p>
      {ex.code && <CodeBlock code={ex.code} />}
      <textarea value={mine} onChange={(e) => setMine(e.target.value)} rows={ex.kind === 'write' ? 4 : 2}
        placeholder={ex.kind === 'write' ? 'Write your code here first (or on paper)…' : 'Your answer (optional)…'}
        className={`w-full mt-2 p-2 rounded-lg border border-mist bg-paper text-[15px] ${ex.kind === 'write' ? 'font-mono' : ''}`} />
      <div className="flex flex-wrap gap-2 mt-2">
        {ex.hint && !hint && !show && <Button variant="quiet" onClick={() => setHint(true)}><Lightbulb className="w-4 h-4" /> Hint</Button>}
        {!show && <Button variant="quiet" onClick={() => { setShow(true); onReveal(); }}><Eye className="w-4 h-4" /> Show answer</Button>}
      </div>
      {hint && !show && <p className="mt-2 text-[15px] bg-gold/15 rounded-lg px-3 py-2"><b>Hint: </b>{ex.hint}</p>}
      {show && (
        <div className="mt-2 rounded-lg bg-leaf/10 border-l-4 border-leaf px-3 py-2">
          <p className="text-[15px] leading-snug"><b>Answer: </b>{ex.answer}</p>
          {ex.answerCode && <CodeBlock code={ex.answerCode} />}
        </div>
      )}
    </li>
  );
}

export default function Practice({ exercises = [], robot = [], online = [], onDone }) {
  const [seen, setSeen] = useState(new Set());
  const reveal = (i) => {
    const s = new Set(seen); s.add(i); setSeen(s);
    if (s.size === exercises.length) onDone();
  };
  return (
    <div>
      <p className="text-[15px] mb-3">Try each one <b>before</b> you open the answer. Getting it wrong first is how your brain learns it!</p>
      <ol className="space-y-3">
        {exercises.map((ex, i) => <Exercise key={i} ex={ex} n={i + 1} onReveal={() => reveal(i)} />)}
      </ol>
      {online.length > 0 && (
        <div className="mt-5 rounded-xl border-2 border-blue/40 bg-blue/5 p-4">
          <div className="flex items-center gap-2 font-display font-bold text-lg mb-1"><Globe className="w-5 h-5 text-blue" /> Practice online</div>
          <p className="text-sm text-steel mb-3">Free websites (internet needed; some ask you to sign in with your email to save your work). Do the exact task below each link.</p>
          <ul className="space-y-3">
            {online.map((o, i) => (
              <li key={i} className="bg-paper rounded-lg border border-mist p-3">
                <a href={o.url} target="_blank" rel="noopener" className="flex items-center gap-2 font-semibold text-blue"><ExternalLink className="w-4 h-4" /> {o.site}</a>
                <p className="text-[15px] mt-1 leading-snug"><b>Your task: </b>{o.task}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
      {robot.length > 0 && (
        <div className="mt-5 rounded-xl bg-ink text-white p-4">
          <div className="flex items-center gap-2 font-display font-bold text-lg mb-2"><Bot className="w-5 h-5" /> At the next meeting: try it on a real robot</div>
          <ul className="list-disc pl-5 space-y-1 text-[15px]">
            {robot.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
