// LESSON 11: Loops (while and for)
import React, { useState } from 'react';
import { Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import Parsons from '../components/Parsons.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>A <b>loop</b> repeats code. You already know one: the robot runs <code>loop()</code> again and again. Java has two kinds of loops you write yourself.</p>
      <p><b>while</b> repeats <b>as long as</b> a condition is true. It checks the condition before every round:</p>
      <CodeBlock code={`int pieces = 3;
while (pieces > 0) {
    telemetry.addLine("Shoot!");
    pieces = pieces - 1;     // without this, it never stops!
}`} />
      <p><b>for</b> is the loop for <b>counting</b>. It has three parts in its ( ), split by semicolons: where to start, when to keep going, and how to step:</p>
      <CodeBlock code={`for (int i = 1; i <= 3; i++) {
    telemetry.addData("Lap", i);     // Lap : 1, Lap : 2, Lap : 3
}`} />
      <ul>
        <li><code>int i = 1</code>: start the counter at 1 (runs once, first).</li>
        <li><code>i &lt;= 3</code>: keep going while this is true (checked before each round).</li>
        <li><code>i++</code>: add 1 after each round.</li>
      </ul>
      <p><b>Danger: the endless loop.</b> If the condition never becomes false, the loop never ends and the robot <b>freezes</b>: it stops reading the gamepad and stops updating the screen. Inside an OpMode's loop(), never write a loop that waits for something to happen, like <code>while (!gamepad1.a) {'{ }'}</code>. Use an if instead; loop() will come around again in a moment.</p>
      <Note>In a <b>LinearOpMode</b> (often used for autonomous), you will see <code>while (opModeIsActive()) {'{ ... }'}</code>. That loop is safe because it ends when STOP is pressed.</Note>
    </div>
  );
}

function ForExplorer({ onDone }) {
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(5);
  const [step, setStep] = useState(1);
  const [cmp, setCmp] = useState('<');
  const ok = (i) => (cmp === '<' ? i < end : cmp === '<=' ? i <= end : i > end);
  const vals = []; let i = start; let endless = false;
  while (ok(i)) { vals.push(i); i += step; if (vals.length > 40) { endless = true; break; } }
  const [tried, setTried] = useState(new Set());
  const touch = (k) => { const t = new Set(tried); t.add(k); setTried(t); if (t.size >= 3) onDone(); };
  const num = (v, set, k) => (
    <input type="number" value={v} onChange={(e) => { set(Number(e.target.value) || 0); touch(k); }}
      className="w-16 min-h-10 px-2 rounded-lg border border-mist font-mono text-center" />
  );
  return (
    <div>
      <p className="text-[15px] mb-2">Change the three parts of the for loop and watch which values <code className="font-mono">i</code> takes. Change at least 3 things. Can you make it count down? Can you make it never end?</p>
      <div className="flex flex-wrap items-center gap-1 font-mono text-[15px] bg-paper border border-mist rounded-lg p-2 mb-2">
        <span className="text-brand font-semibold">for</span> (int i = {num(start, setStart, 's')};
        i <select value={cmp} onChange={(e) => { setCmp(e.target.value); touch('c'); }} className="min-h-10 rounded-lg border border-mist px-1">
          <option>{'<'}</option><option>{'<='}</option><option>{'>'}</option></select> {num(end, setEnd, 'e')};
        i += {num(step, setStep, 'st')})
      </div>
      <div className="flex flex-wrap gap-1 mb-2 min-h-10">
        {vals.slice(0, endless ? 24 : 40).map((v, k) => (
          <span key={k} className="w-10 h-10 rounded-lg bg-gold/30 border border-gold font-mono font-bold flex items-center justify-center">{v}</span>
        ))}
        {endless && <span className="self-center font-bold text-red">… forever</span>}
        {vals.length === 0 && <span className="text-steel text-sm self-center">The loop runs 0 times: the condition is false right away.</span>}
      </div>
      <p className="text-[15px]">
        {endless ? <b className="text-red">Endless loop! i never makes the condition false, so a robot would freeze. </b> : <>The loop body runs <b>{vals.length}</b> time{vals.length === 1 ? '' : 's'}.</>}
      </p>
    </div>
  );
}

const PARSONS = [
  'int pieces = 4;',
  'while (pieces > 0) {',
  '    telemetry.addData("Left", pieces);',
  '    pieces = pieces - 1;',
  '}',
  'telemetry.addLine("Empty!");'
];

function Try({ onDone }) {
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-display font-bold text-lg mb-1">1. The for loop explorer</h3>
        <ForExplorer onDone={() => { setA(true); if (b) onDone(); }} />
      </div>
      <div>
        <h3 className="font-display font-bold text-lg mb-1">2. Put the lines in order</h3>
        <p className="text-[15px] mb-1">Build a program that counts down the game pieces, then says "Empty!" once.</p>
        <Parsons lines={PARSONS} seed={11} onDone={() => { setB(true); if (a) onDone(); }} />
      </div>
    </div>
  );
}

const quiz = [
  { q: 'How many times does the body run?', code: 'for (int i = 0; i < 4; i++) {\n    telemetry.addData("i", i);\n}', options: ['3', '4', '5', 'Forever'], answer: 1,
    why: 'i takes the values 0, 1, 2 and 3. When i becomes 4, i < 4 is false and the loop stops: 4 times.' },
  { q: 'What is the last value of i that runs the body?', code: 'for (int i = 1; i <= 5; i++) { ... }', options: ['4', '5', '6', '1'], answer: 1,
    why: '<= 5 includes 5. The body runs for 1, 2, 3, 4, 5.' },
  { q: 'What happens with this loop?', code: 'int n = 3;\nwhile (n > 0) {\n    telemetry.addLine("Hi");\n}', options: ['It shows Hi 3 times', 'It never ends: n never changes', 'It does not run at all', 'It shows Hi once'], answer: 1,
    why: 'Nothing inside the loop changes n, so n > 0 stays true forever. Add n = n - 1; inside.' },
  { q: 'Why is this a bad idea inside an OpMode\'s loop()?', code: 'while (!gamepad1.a) { }', options: ['It freezes the robot until A is pressed: no driving, no telemetry', 'It does not build', 'It makes A press itself', 'It is fine'], answer: 0,
    why: 'The program is stuck inside the while, so nothing else runs. Use if (gamepad1.a) { ... } instead and let loop() come around again.' },
  { q: 'What does this show?', code: 'int total = 0;\nfor (int i = 1; i <= 3; i++) {\n    total += i;\n}\ntelemetry.addData("Total", total);', options: ['Total : 3', 'Total : 6', 'Total : 4', 'Total : 123'], answer: 1,
    why: 'total becomes 0 + 1 = 1, then 1 + 2 = 3, then 3 + 3 = 6.' }
];

const keywords = [
  ['loop', 'code that repeats'],
  ['while', 'repeats as long as a condition is true'],
  ['for', 'the counting loop: start; keep going while; step'],
  ['i++', 'add 1 to i (the usual for-loop step)'],
  ['endless loop', 'a loop whose condition never becomes false: the robot freezes']
];
const mistakes = [
  'Forgetting to change the variable inside a while loop: it never ends.',
  'Writing a "wait" loop inside an OpMode\'s loop(): the robot freezes.',
  'Off by one: i < 4 runs 4 times (0 to 3); i <= 4 runs 5 times (0 to 4).',
  'Putting a ; right after for (...) or while (...): the body below runs only once, or never.'
];
const remember = [
  'while = repeat while true. for = count from here to there.',
  'Every loop needs a way to end.',
  'In an OpMode, loop() already repeats. Use if inside it, not waiting loops.'
];

const practice = [
  { kind: 'predict', prompt: 'Which values of i run the body?', code: 'for (int i = 10; i > 0; i -= 3) { ... }',
    hint: 'Start at 10, take away 3 each time, stop when i > 0 is false.',
    answer: '10, 7, 4, 1. Next would be -2, and -2 > 0 is false, so the loop stops.' },
  { kind: 'write', prompt: 'Write a for loop that shows "Lap : 1" up to "Lap : 5" in telemetry.',
    answer: 'One good answer:', answerCode: 'for (int lap = 1; lap <= 5; lap++) {\n    telemetry.addData("Lap", lap);\n}' },
  { kind: 'write', prompt: 'Use a loop to add up all the numbers from 1 to 10 and show the total.',
    hint: 'Keep a total variable outside the loop, and add i to it inside.',
    answer: 'The total is 55:', answerCode: 'int total = 0;\nfor (int i = 1; i <= 10; i++) {\n    total += i;\n}\ntelemetry.addData("Total", total);' },
  { kind: 'fix', prompt: 'This should count down from 5 to 1 but never stops. Fix it.', code: 'for (int i = 5; i > 0; i++) {\n    telemetry.addData("Countdown", i);\n}',
    answer: 'i++ makes i bigger, so i > 0 stays true forever. Count down with i--:', answerCode: 'for (int i = 5; i > 0; i--) {\n    telemetry.addData("Countdown", i);\n}' },
  { kind: 'think', prompt: 'An autonomous program uses while (opModeIsActive()). Why does that loop not freeze the robot forever?',
    answer: 'opModeIsActive() becomes false when the match ends or STOP is pressed, so the loop has a way to end. Inside it, the program keeps reading sensors and updating motors every round.' }
];
const robot = [
  'Ask a teammate to show you the main while loop in one of your team\'s autonomous programs. What makes it end?',
  'Make an OpMode that uses a for loop to show the numbers 1 to 10 in telemetry, all at once.'
];
const mission = { title: 'Make the robot repeat itself', text: 'Robots repeat things all the time. Learn to make code repeat, how to count with a loop, and how to avoid the loop that freezes a robot.' };
const judge = [
  { q: 'How does your program keep running during the match without freezing?',
    a: 'The OpMode\'s loop() runs about 50 times a second, so we never write loops that wait inside it. We use if statements and let loop() come around again. In autonomous, our main loop runs while opModeIsActive(), which ends when the match ends, and we use for loops only for counting with a clear end.' }
];
const online = [
  { site: 'CSAwesome: free interactive Java book', url: 'https://runestone.academy/ns/books/published/csawesome2/csawesome2.html',
    task: 'Open Unit 2, sections 2.7 (While Loops) and 2.8 (For Loops). Run the examples, then do the mixed-up code problems.' },
  { site: 'CodingBat: free Java practice problems', url: 'https://codingbat.com/java/Warmup-2',
    task: 'Solve "stringTimes" and "countXX". Both use a for loop. Press "Go" to test.' }
];

export default { Read, Try, tryTitle: 'Loops you can see', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
