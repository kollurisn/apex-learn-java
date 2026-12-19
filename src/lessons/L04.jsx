// LESSON 4: Variables
import React, { useState } from 'react';
import { Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import StepTracer from '../components/StepTracer.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>A <b>variable</b> is a box with a name. It holds one value, and the value can change while the program runs.</p>
      <p>To make a box (this is called <b>declaring</b> a variable), write the <b>type</b>, the <b>name</b>, then <code>=</code> and the starting value, and end with a semicolon <code>;</code></p>
      <CodeBlock code={`int pieces = 3;            // whole number
double power = 0.75;       // number with a decimal point
boolean armUp = false;     // true or false`} />
      <ul>
        <li><code>int</code>: whole numbers, like 3 game pieces, a score of 25, or 500 encoder ticks.</li>
        <li><code>double</code>: numbers with a decimal point, like motor power 0.75, a servo position 0.4, or 1500.0 RPM.</li>
        <li><code>boolean</code>: only <code>true</code> or <code>false</code>, like "is the arm up?" or "is a button pressed?"</li>
      </ul>
      <p>To <b>change</b> a box, use its name and <code>=</code>. Do not write the type again (that would try to make a second box with the same name):</p>
      <CodeBlock code={`power = 0.5;            // the box now holds 0.5
pieces = pieces - 1;    // take the old value, subtract 1, put it back`} />
      <p>The <code>=</code> sign means "put into", not "is equal to". <code>pieces = pieces - 1</code> reads: "take what is in pieces, subtract 1, and put the answer back in pieces."</p>
      <p><b>Naming rules:</b> a name starts with a letter, has no spaces, and cannot be a Java word like <code>int</code> or <code>class</code>. By habit, it starts with a small letter and each new word starts with a capital: <code>targetRpm</code>, <code>armUp</code>. This style is called <b>camelCase</b>. Pick names that say what is inside the box.</p>
      <Note>Why types? The robot needs to know what kind of value goes in a box. A motor power needs decimals; a count of game pieces never does.</Note>
    </div>
  );
}

// ---------- TRY part 1: sort values into the right box ----------
const VALUES = [
  { v: '4', t: 'int' }, { v: '0.75', t: 'double' }, { v: 'true', t: 'boolean' }, { v: '1500.0', t: 'double' },
  { v: '-1', t: 'int' }, { v: 'false', t: 'boolean' }, { v: '500', t: 'int' }, { v: '0.5', t: 'double' }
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
            className={`font-mono font-semibold px-3 min-h-11 rounded-lg border-2 ${pick === k ? 'border-gold bg-gold/20' : 'border-mist bg-paper'}`}>{x.v}</button>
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
const CODE = `int pieces = 3;
double power = 0.0;
boolean armUp = false;
power = 0.8;
pieces = pieces - 1;
armUp = true;`;
const STEPS = [
  { line: 1, vars: { pieces: 3 }, say: 'A new int box called pieces, holding 3. The robot is carrying 3 game pieces.' },
  { line: 2, vars: { pieces: 3, power: '0.0' }, say: 'A new double box called power, holding 0.0 (motor stopped).' },
  { line: 3, vars: { pieces: 3, power: '0.0', armUp: false }, say: 'A boolean box called armUp, holding false.' },
  { line: 4, vars: { pieces: 3, power: '0.8', armUp: false }, say: 'No type this time, so no new box. The old 0.0 is replaced by 0.8.' },
  { line: 5, vars: { pieces: 2, power: '0.8', armUp: false }, say: 'Take 3, subtract 1, put 2 back in pieces. One game piece was scored!' },
  { line: 6, vars: { pieces: 2, power: '0.8', armUp: true }, say: 'armUp changes from false to true. The arm is now up.' }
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
  { q: 'Which type should hold the number of game pieces the robot is carrying?', options: ['int', 'double', 'boolean', 'true'], answer: 0,
    why: 'You cannot carry 2.5 game pieces, so it is a whole number: int.' },
  { q: 'Which type should hold a motor power of 0.65?', options: ['int', 'double', 'boolean', 'class'], answer: 1,
    why: '0.65 has a decimal point, so it needs a double.' },
  { q: 'What is in count after these two lines?', code: 'int count = 2;\ncount = count + 3;', options: ['2', '3', '5', '23'], answer: 2,
    why: 'Take what is in count (2), add 3, and put 5 back in count.' },
  { q: 'Which line is written correctly?', options: ['boolean armUp = "yes";', 'int power = 0.5;', 'boolean armUp = true;', 'double 2speed = 1.0;'], answer: 2,
    why: 'A boolean holds true or false. 0.5 cannot go in an int, "yes" is not a boolean, and names cannot start with a number.' },
  { q: 'What is in x at the end?', code: 'int x = 7;\nx = 10;', options: ['7', '10', '17', '7 and 10'], answer: 1,
    why: 'A box holds ONE value. Putting 10 in replaces the 7.' }
];

const keywords = [
  ['variable', 'a named box that holds one value'],
  ['type', 'what kind of value a box holds: int, double, boolean, ...'],
  ['declare', 'make a new box: type, name, = , value'],
  ['assign', 'put a new value in a box with ='],
  ['int', 'whole numbers'],
  ['double', 'numbers with a decimal point'],
  ['boolean', 'true or false'],
  ['camelCase', 'naming style: armUp, targetRpm']
];
const mistakes = [
  'Putting a decimal in an int: int power = 0.5; does not build.',
  'Writing the type again when changing a box: double power = 0.8; a second time makes Java complain the box already exists.',
  'Reading = as "equals". It means "put into".',
  'Forgetting the semicolon ; at the end of the line.'
];
const remember = [
  'type name = value;  makes a box.',
  'name = value;  changes what is in it.',
  'A box holds ONE value. A new value replaces the old one.'
];

const practice = [
  { kind: 'predict', prompt: 'What is in b at the end?', code: 'int a = 5;\nint b = a;\na = 9;',
    hint: 'Line 2 copies what is in a at that moment.',
    answer: 'b is 5. Line 2 copied the 5 into b. Changing a later does not change b.' },
  { kind: 'predict', prompt: 'What is in speed at the end?', code: 'double speed = 0.5;\nspeed = speed + 0.25;\nspeed = speed * 2;',
    hint: 'Go one line at a time, like the step-through activity.',
    answer: '1.5. First 0.5, then 0.5 + 0.25 = 0.75, then 0.75 × 2 = 1.5.' },
  { kind: 'write', prompt: 'Make three variables: the number of laps (starts at 0), an arm position of 0.35, and whether the claw is closed (yes).',
    hint: 'Pick the type first: whole number, decimal, or true/false?',
    answer: 'One good answer:', answerCode: 'int laps = 0;\ndouble armPosition = 0.35;\nboolean clawClosed = true;' },
  { kind: 'fix', prompt: 'Each line has one mistake. Fix all three.', code: 'int power = 0.5;\nboolean ready = "true";\ndouble my speed = 1.0;',
    hint: 'Check the type, the value, and the name.',
    answer: '0.5 needs a double; true has no quotes for a boolean; names cannot have spaces.',
    answerCode: 'double power = 0.5;\nboolean ready = true;\ndouble mySpeed = 1.0;' },
  { kind: 'think', prompt: 'A robot counts game pieces with a variable. Should pieces be an int or a double? What could go wrong with the other choice?',
    answer: 'int. You always have a whole number of pieces. A double could end up as 2.9999 after some math, and a check like "pieces == 3" might then fail.' }
];
const robot = [
  'In your team\'s robot code, find three variables. For each one, say its type and what it stores.',
  'Find a variable that changes while the robot runs. Where in the code does it change?'
];

const mission = { title: 'Give the robot a memory', text: 'The robot needs to remember how many game pieces it carries and whether its arm is up. Build the "boxes" that hold that information and watch them change.' };
const judge = [
  { q: 'What is a variable, and why does it matter for your robot?',
    a: 'A variable is a named box that holds a value, like motor power or how many game pieces we carry. Because it has a name, the code explains itself, and when we tune the robot we change the number in one place instead of hunting through the program.' }
];

const online = [
  { site: 'CSAwesome: free interactive Java book', url: 'https://runestone.academy/ns/books/published/csawesome2/csawesome2.html',
    task: 'Open Unit 1, section 1.2 (Variables and Data Types). Run the code examples, then do the mixed-up code and multiple-choice problems at the end of the section.' },
  { site: 'Codecademy: Intro to Java (free course)', url: 'https://www.codecademy.com/learn/java-introduction',
    task: 'Do the Variables lesson. Make an int, a double and a boolean, and print each one.' }
];

export default { Read, Try, tryTitle: 'Sort the values, then watch the boxes', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
