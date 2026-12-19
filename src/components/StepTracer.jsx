// "Step through the code": shows the code, highlights one line at a time,
// and shows what is inside each variable box after that line runs.
// steps: [{ line, vars: { name: value }, say: 'what just happened' }]
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import CodeBlock from './CodeBlock.jsx';
import { Button } from './ui.jsx';

export default function StepTracer({ code, steps, onDone }) {
  const [k, setK] = useState(-1);   // -1 = not started
  const s = k >= 0 ? steps[k] : null;
  const vars = s ? s.vars : {};
  const go = (n) => { setK(n); if (n === steps.length - 1 && onDone) onDone(); };
  return (
    <div>
      <CodeBlock code={code} hot={s ? s.line : undefined} />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
        {Object.keys(vars).length === 0 && <div className="col-span-full text-sm text-steel">No boxes yet. Press <b>Next line</b> to start.</div>}
        {Object.entries(vars).map(([name, v]) => (
          <div key={name} className="rounded-lg border-2 border-ink/80 bg-paper px-2 py-1">
            <div className="text-xs text-steel font-mono">{name}</div>
            <div className="font-mono font-semibold text-lg break-all">{String(v)}</div>
          </div>
        ))}
      </div>
      <div className="min-h-12 text-[15px] mb-3">{s ? s.say : 'The yellow bar will show which line the robot is running.'}</div>
      <div className="flex gap-2">
        <Button variant="quiet" onClick={() => go(Math.max(-1, k - 1))} disabled={k < 0}><ChevronLeft className="w-4 h-4" /> Back</Button>
        {k < steps.length - 1
          ? <Button className="flex-1" onClick={() => go(k + 1)}>Next line <ChevronRight className="w-4 h-4" /></Button>
          : <Button className="flex-1" variant="quiet" onClick={() => setK(-1)}><RotateCcw className="w-4 h-4" /> Start over</Button>}
      </div>
    </div>
  );
}
