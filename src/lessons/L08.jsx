// LESSON 8: Math in code
import React, { useState } from 'react';
import { Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import StepTracer from '../components/StepTracer.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>Robots do a lot of math: scaling the stick for slow mode, turning inches into encoder ticks, counting game pieces. Java has the usual signs:</p>
      <CodeBlock code={`int a = 7 + 2;      // 9   add
int b = 7 - 2;      // 5   subtract
int c = 7 * 2;      // 14  multiply
double d = 7.0 / 2; // 3.5 divide
int e = 7 % 2;      // 1   remainder (what is left over)`} />
      <p><b>The integer-division trap.</b> When you divide two <code>int</code>s, Java throws away the part after the decimal point:</p>
      <CodeBlock code={`int x = 7 / 2;          // 3, not 3.5!
double y = 7 / 2;       // still 3.0: the int division happened first
double z = 7.0 / 2;     // 3.5: one decimal number is enough`} />
      <p>If you want a decimal answer, make sure at least one number in the division is a <code>double</code> (like <code>7.0</code> or a double variable).</p>
      <p><b>%</b> gives the remainder: <code>10 % 3</code> is 1, because 10 = 3 + 3 + 3 + <b>1</b>. A handy use: <code>n % 2 == 0</code> is true when n is even.</p>
      <p><b>Order of operations</b> works like in math class: <code>*</code>, <code>/</code> and <code>%</code> before <code>+</code> and <code>-</code>. Use ( ) to be clear: <code>(a + b) / 2</code> is the average.</p>
      <p><b>Shortcuts</b> for changing a variable:</p>
      <CodeBlock code={`count = count + 1;   // long way
count += 1;          // same thing
count++;             // same thing (only for +1)
power *= 0.5;        // power = power * 0.5  (half speed)`} />
      <Note>A classic robot bug: <code>double half = 1 / 2;</code> gives 0, so the robot never moves. Write <code>1.0 / 2</code> or just <code>0.5</code>.</Note>
    </div>
  );
}

// Java-style math: int / int and int % int truncate toward zero
function jmath(a, b, isInt) {
  const f = (x) => (Number.isInteger(x) && !isInt ? x.toFixed(1) : String(Math.round(x * 1e6) / 1e6));
  const out = { '+': a + b, '-': a - b, '*': a * b };
  if (b === 0) { out['/'] = isInt ? 'crash! (divide by 0)' : 'Infinity'; out['%'] = isInt ? 'crash! (divide by 0)' : 'NaN'; }
  else { out['/'] = isInt ? Math.trunc(a / b) : a / b; out['%'] = isInt ? a % b : a % b; }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, typeof v === 'number' ? f(v) : v]));
}

const CODE = `int count = 10;
count += 5;
count = count / 4;
double avg = count / 2;
avg = count / 2.0;
int left = 17 % 5;`;
const STEPS = [
  { line: 1, vars: { count: 10 }, say: 'count starts at 10.' },
  { line: 2, vars: { count: 15 }, say: 'count += 5 means count = count + 5. Now 15.' },
  { line: 3, vars: { count: 3 }, say: '15 / 4 is 3.75, but both are ints, so Java keeps only 3.' },
  { line: 4, vars: { count: 3, avg: '1.0' }, say: 'Trap! 3 / 2 is int division = 1, THEN it is put in a double: 1.0.' },
  { line: 5, vars: { count: 3, avg: '1.5' }, say: '2.0 is a double, so this is real division: 1.5.' },
  { line: 6, vars: { count: 3, avg: '1.5', left: 2 }, say: '17 = 5 + 5 + 5 + 2. The remainder is 2.' }
];

function Try({ onDone }) {
  const [a, setA] = useState(7);
  const [b, setB] = useState(2);
  const [isInt, setIsInt] = useState(true);
  const [tried, setTried] = useState({ int: false, dbl: false, traced: false });
  const mark = (k) => { const t = { ...tried, [k]: true }; setTried(t); if (t.int && t.dbl && t.traced) onDone(); };
  const A = isInt ? Math.trunc(a) : a; const B = isInt ? Math.trunc(b) : b;
  const r = jmath(A, B, isInt);
  const ty = isInt ? 'int' : 'double';
  const lit = (x) => (isInt ? String(x) : (Number.isInteger(x) ? x.toFixed(1) : String(x)));
  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-display font-bold text-lg mb-1">1. The Java calculator</h3>
        <p className="text-[15px] mb-2">Change the numbers and the type. Watch what happens to <b>/</b> and <b>%</b>.</p>
        <div className="flex flex-wrap items-end gap-3 mb-2">
          <label className="text-sm">a <input type="number" value={a} onChange={(e) => { setA(Number(e.target.value) || 0); mark(isInt ? 'int' : 'dbl'); }} className="block w-20 min-h-11 px-2 rounded-lg border border-mist font-mono" /></label>
          <label className="text-sm">b <input type="number" value={b} onChange={(e) => { setB(Number(e.target.value) || 0); mark(isInt ? 'int' : 'dbl'); }} className="block w-20 min-h-11 px-2 rounded-lg border border-mist font-mono" /></label>
          <div className="flex rounded-lg overflow-hidden border border-mist">
            {['int', 'double'].map((t) => (
              <button key={t} onClick={() => { setIsInt(t === 'int'); mark(t === 'int' ? 'int' : 'dbl'); }}
                className={`px-3 min-h-11 font-mono font-semibold ${ty === t ? 'bg-ink text-white' : 'bg-paper'}`}>{t}</button>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-mist overflow-hidden font-mono text-[15px]">
          {['+', '-', '*', '/', '%'].map((op) => (
            <div key={op} className={`flex justify-between px-3 py-2 border-b border-mist/70 last:border-0 ${op === '/' || op === '%' ? 'bg-gold/10' : 'bg-paper'}`}>
              <span>{lit(A)} {op} {lit(B)}</span><b>{r[op]}</b>
            </div>
          ))}
        </div>
        <p className="text-sm text-steel mt-1">Try a = 7, b = 2 with int, then with double. Then try b = 0.</p>
      </div>
      <div>
        <h3 className="font-display font-bold text-lg mb-1">2. Step through the code</h3>
        <StepTracer code={CODE} steps={STEPS} onDone={() => mark('traced')} />
      </div>
    </div>
  );
}

const quiz = [
  { q: 'What is in x?', code: 'int x = 9 / 2;', options: ['4.5', '4', '5', '4.0'], answer: 1,
    why: 'Both numbers are ints, so Java throws away the .5. It does not round up.' },
  { q: 'What is in y?', code: 'double y = 9 / 2.0;', options: ['4', '4.0', '4.5', '5.0'], answer: 2,
    why: '2.0 is a double, so this is real division: 4.5.' },
  { q: 'What is 14 % 4?', options: ['3', '3.5', '2', '0'], answer: 2,
    why: '14 = 4 + 4 + 4 + 2. The remainder is 2.' },
  { q: 'What is in total after these lines?', code: 'int total = 3;\ntotal += 4;\ntotal *= 2;', options: ['10', '14', '11', '24'], answer: 1,
    why: '3 + 4 = 7, then 7 × 2 = 14.' },
  { q: 'Find the bug: the robot never moves. Why?', code: 'double power = 1 / 2;\nmotor.setPower(power);', options: ['1 / 2 is int division, so power is 0.0', 'setPower cannot take a double', 'The motor needs 50 / 100', 'power should be a String'], answer: 0,
    why: '1 and 2 are both ints, so 1 / 2 is 0. Write 1.0 / 2 or just 0.5.' }
];

const keywords = [
  ['+ - * /', 'add, subtract, multiply, divide'],
  ['%', 'remainder: what is left over after dividing'],
  ['integer division', 'int / int throws away the decimal part'],
  ['+=  -=  *=', 'change a variable using its old value'],
  ['++', 'add 1 to a variable']
];
const mistakes = [
  'int / int gives an int: 7 / 2 is 3, and 1 / 2 is 0.',
  'Thinking int division rounds. It does not: 9 / 2 is 4, not 5.',
  'Dividing by a variable that can be 0. With ints, the program crashes.',
  'Forgetting the order of operations: a + b / 2 is not the average. Use (a + b) / 2.'
];
const remember = [
  'For a decimal answer, put a double in the division (7.0 / 2).',
  '% is the remainder: 10 % 3 is 1.',
  'x += 2 means x = x + 2.'
];

const practice = [
  { kind: 'predict', prompt: 'What are a, b and c?', code: 'int a = 20 / 6;\nint b = 20 % 6;\ndouble c = 20 / 6.0;',
    hint: 'How many 6s fit in 20, and what is left over?',
    answer: 'a = 3 (three 6s fit), b = 2 (20 - 18 = 2 left over), c = 3.333...' },
  { kind: 'write', prompt: 'Slow mode: write a line that makes power 40% of the stick value. Use the variable stick.',
    answer: 'Multiply by 0.4:', answerCode: 'double power = stick * 0.4;' },
  { kind: 'write', prompt: 'A wheel goes 12 inches for every 537 encoder ticks. Write a line that turns inches (a double) into ticks.',
    hint: 'Ticks per inch is 537 / 12. Watch out for integer division!',
    answer: 'Use 537.0 so the division keeps its decimals:', answerCode: 'double ticks = inches * (537.0 / 12);' },
  { kind: 'fix', prompt: 'This average is wrong when a = 3 and b = 4 (it gives 5, not 3.5). Fix it.', code: 'double avg = a + b / 2;',
    hint: 'Two problems: order of operations, and int division.',
    answer: 'Add first with ( ), and divide by 2.0:', answerCode: 'double avg = (a + b) / 2.0;' },
  { kind: 'think', prompt: 'How could you use % to make a light blink: on for one loop, off for the next?',
    answer: 'Count the loops in a field (count++), then turn the light on when count % 2 == 0 and off otherwise. Even loops on, odd loops off.' }
];
const robot = [
  'Add a slow mode to a drive OpMode: multiply the stick by 0.5 while a bumper is held. Feel the difference.',
  'Find a line in your team\'s code that does math. Explain each step to a teammate.'
];
const mission = { title: 'Do the math the robot way', text: 'Teach the robot to calculate: slow mode, distances and counts. Then find the sneaky division bug that stops robots from moving.' };
const judge = [
  { q: 'Where does your code use math, and how do you avoid mistakes?',
    a: 'We scale the stick values for slow mode, convert inches to encoder ticks, and count game pieces. We watch out for integer division: when two ints are divided Java drops the decimals, so we use doubles like 537.0 for anything that needs decimals, and we check the results with telemetry.' }
];
const CSA = 'https://runestone.academy/ns/books/published/csawesome2/csawesome2.html';
const online = [
  { site: 'CSAwesome: free interactive Java book', url: CSA,
    task: 'Open Unit 1, section 1.3 (Expressions and Output). Find the part about dividing ints and the % operator, and do its practice questions.' },
  { site: 'CSAwesome: free interactive Java book', url: CSA,
    task: 'Open Unit 1, section 1.6 (Compound Assignment Operators). Do the questions about +=, *= and ++.' }
];

export default { Read, Try, tryTitle: 'Math in action', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
