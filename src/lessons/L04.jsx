// LESSON 4: Variables
import React, { useState } from 'react';
import { Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import StepTracer from '../components/StepTracer.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>A <b>variable</b> is a box with a name. It holds one value, and the value can change.</p>
      <p>To make a box, write the <b>type</b>, the <b>name</b>, then <code>=</code> and the starting value:</p>
      <CodeBlock code={`int pollen = 4;              // whole number
double power = 0.75;         // number with a decimal point
boolean hiveUp = false;      // true or false`} />
      <ul>
        <li><code>int</code>: whole numbers, like 4 pollen or 380 ticks.</li>
        <li><code>double</code>: numbers with a decimal point, like motor power 0.75 or 2375.0 RPM.</li>
        <li><code>boolean</code>: only <code>true</code> or <code>false</code>, like "is the hive up?"</li>
      </ul>
      <p>To <b>change</b> a box, use its name and <code>=</code>. Do not write the type again:</p>
      <CodeBlock code={`power = 0.5;            // the box now holds 0.5
pollen = pollen - 1;    // take the old value, subtract 1, put it back`} />
      <p>The <code>=</code> sign means "put into", not "is equal to". <code>pollen = pollen - 1</code> reads: "take what is in pollen, subtract 1, and put the answer back in pollen."</p>
      <Note>Names start with a small letter, have no spaces, and each new word starts with a capital: <code>targetRpm</code>, <code>hiveUp</code>. This style is called camelCase.</Note>
    </div>
  );
}

// ---------- TRY part 1: sort values into the right box ----------
const VALUES = [
  { v: '4', t: 'int' }, { v: '0.75', t: 'double' }, { v: 'true', t: 'boolean' }, { v: '2375.0', t: 'double' },
  { v: '-1', t: 'int' }, { v: 'false', t: 'boolean' }, { v: '380', t: 'int' }, { v: '0.5', t: 'double' }
];
const TYPES = ['int', 'double', 'boolean'];

function Sorter({ onAllSorted }) {
  const [placed, setPlaced] = useState({});     // value index -> type
  const [pick, setPick] = useState(null);
  const [msg, setMsg] = useState('Tap a value, then tap the box it belongs in.');
  const drop = (t) => {
    if (pick == null) { setMsg('First tap a value.'); return; }
    if (VALUES[pick].t === t) {
      const p = { ...placed, [pick]: t };
      setPlaced(p); setPick(null);
      setMsg(`Yes! ${VALUES[pick].v} goes in ${t}.`);
      if (Object.keys(p).length === VALUES.length) { setMsg('All sorted!'); onAllSorted(); }
    } else {
      const v = VALUES[pick].v;
      setMsg(v.includes('.') ? `${v} has a decimal point. Which type holds decimals?` : v === 'true' || v === 'false' ? `${v} is true/false. Which type is that?` : `${v} is a whole number. Try another box.`);
    }
  };
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {VALUES.map((x, k) => placed[k] ? null : (
          <button key={k} onClick={() => setPick(k)}
            className={`font-mono font-semibold px-3 min-h-11 rounded-lg border-2 ${pick === k ? 'border-pollen bg-pollen/20' : 'border-mist bg-paper'}`}>{x.v}</button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 mb-2">
        {TYPES.map((t) => (
          <button key={t} onClick={() => drop(t)} className="rounded-lg border-2 border-ink/80 bg-field p-2 min-h-24 text-left">
            <div className="font-mono font-bold text-brand">{t}</div>
            <div className="flex flex-wrap gap-1 mt-1">
              {Object.entries(placed).filter(([, pt]) => pt === t).map(([k]) => (
                <span key={k} className="font-mono text-sm bg-paper rounded px-1.5 border border-mist">{VALUES[k].v}</span>
              ))}
            </div>
          </button>
        ))}
      </div>
      <p className="text-[15px] min-h-6">{msg}</p>
    </div>
  );
}

// ---------- TRY part 2: step through code and watch the boxes ----------
const CODE = `int pollen = 4;
double power = 0.0;
boolean hiveUp = false;
power = 0.8;
pollen = pollen - 1;
hiveUp = true;`;
const STEPS = [
  { line: 1, vars: { pollen: 4 }, say: 'A new int box called pollen, holding 4. The robot starts with 4 pollen.' },
  { line: 2, vars: { pollen: 4, power: '0.0' }, say: 'A new double box called power, holding 0.0 (motor stopped).' },
  { line: 3, vars: { pollen: 4, power: '0.0', hiveUp: false }, say: 'A boolean box called hiveUp, holding false.' },
  { line: 4, vars: { pollen: 4, power: '0.8', hiveUp: false }, say: 'No type this time, so no new box. The old 0.0 is replaced by 0.8.' },
  { line: 5, vars: { pollen: 3, power: '0.8', hiveUp: false }, say: 'Take 4, subtract 1, put 3 back in pollen. One pollen was shot!' },
  { line: 6, vars: { pollen: 3, power: '0.8', hiveUp: true }, say: 'hiveUp changes from false to true. The camera saw the hive go up.' }
];

function Try({ onDone }) {
  const [sorted, setSorted] = useState(false);
  const [traced, setTraced] = useState(false);
  const check = (s, t) => { if (s && t) onDone(); };
  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-display font-bold text-lg mb-1">1. Sort the values</h3>
        <Sorter onAllSorted={() => { setSorted(true); check(true, traced); }} />
      </div>
      <div>
        <h3 className="font-display font-bold text-lg mb-1">2. Step through the code</h3>
        <StepTracer code={CODE} steps={STEPS} onDone={() => { setTraced(true); check(sorted, true); }} />
      </div>
    </div>
  );
}

const quiz = [
  { q: 'Which type should hold the number of pollen in the robot?', options: ['int', 'double', 'boolean', 'true'], answer: 0,
    why: 'You cannot have 2.5 pollen, so it is a whole number: int.' },
  { q: 'Which type should hold a motor power of 0.65?', options: ['int', 'double', 'boolean', 'class'], answer: 1,
    why: '0.65 has a decimal point, so it needs a double.' },
  { q: 'What is in count after these two lines?', code: 'int count = 2;\ncount = count + 3;', options: ['2', '3', '5', '23'], answer: 2,
    why: 'Take what is in count (2), add 3, and put 5 back in count.' },
  { q: 'Which line is written correctly?', options: ['boolean hiveUp = "yes";', 'int power = 0.5;', 'boolean hiveUp = true;', 'double 2speed = 1.0;'], answer: 2,
    why: 'A boolean holds true or false. 0.5 cannot go in an int, "yes" is not a boolean, and names cannot start with a number.' },
  { q: 'What is in x at the end?', code: 'int x = 7;\nx = 10;', options: ['7', '10', '17', '7 and 10'], answer: 1,
    why: 'A box holds ONE value. Putting 10 in replaces the 7.' }
];

export default { Read, Try, tryTitle: 'Sort the values, then watch the boxes', quiz };
