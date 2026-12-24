// "Put the lines in order": the code lines are mixed up. Tap them in the right order
// to build the program (easy on a touch screen: no dragging, no typing).
// lines: the correct program, in order. Lines with the same text can go in either order.
import React, { useMemo, useState } from 'react';
import { RotateCcw, Check } from 'lucide-react';
import { Button, Note } from './ui.jsx';
import CodeBlock from './CodeBlock.jsx';

function shuffle(a, seed) {
  const out = a.map((x, i) => ({ x, i }));
  let s = seed;
  for (let k = out.length - 1; k > 0; k--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (k + 1));
    [out[k], out[j]] = [out[j], out[k]];
  }
  if (out.every((o, k) => o.i === k)) out.reverse();   // never show it already solved
  return out;
}

export default function Parsons({ lines, onDone, seed = 7 }) {
  const pool = useMemo(() => shuffle(lines, seed), [lines, seed]);
  const [picked, setPicked] = useState([]);      // indexes into pool
  const [result, setResult] = useState(null);    // null | 'right' | 'wrong'
  const built = picked.map((k) => pool[k].x);
  const left = pool.map((_, k) => k).filter((k) => !picked.includes(k));

  const check = () => {
    const ok = built.length === lines.length && built.every((t, k) => t.trim() === lines[k].trim());
    setResult(ok ? 'right' : 'wrong');
    if (ok && onDone) onDone();
  };
  const firstWrong = built.findIndex((t, k) => t.trim() !== lines[k].trim());

  return (
    <div>
      <p className="text-[15px] mb-2">Tap the lines in the right order. Tap a line in your program to send it back.</p>
      <div className="rounded-lg bg-ink text-white font-mono text-[13px] p-2 min-h-24 mb-3">
        {built.length === 0 && <div className="text-white/50 p-1">(your program: tap the lines below)</div>}
        {picked.map((k, n) => (
          <button key={k} onClick={() => { setPicked(picked.filter((p) => p !== k)); setResult(null); }}
            className={`block w-full text-left whitespace-pre rounded px-1 py-0.5 hover:bg-white/10 ${result === 'wrong' && n === firstWrong ? 'bg-red/50' : ''}`}>
            {pool[k].x}
          </button>
        ))}
      </div>
      <div className="space-y-1 mb-3">
        {left.map((k) => (
          <button key={k} onClick={() => { setPicked([...picked, k]); setResult(null); }}
            className="block w-full text-left font-mono text-[13px] whitespace-pre bg-paper border border-mist rounded-lg px-2 py-2 hover:bg-field overflow-x-auto">
            {pool[k].x.trim()}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <Button variant="quiet" onClick={() => { setPicked([]); setResult(null); }}><RotateCcw className="w-4 h-4" /> Start over</Button>
        <Button className="flex-1" disabled={built.length !== lines.length} onClick={check}><Check className="w-4 h-4" /> Check my program</Button>
      </div>
      {result === 'right' && <div className="mt-3"><Note tone="good"><b>Correct!</b> That program would run. Here it is with colors:</Note><CodeBlock code={lines.join('\n')} /></div>}
      {result === 'wrong' && <div className="mt-3"><Note tone="warn">Not yet. The first line in the wrong place is marked in red. Tap it to send it back and try again.</Note></div>}
    </div>
  );
}
