// LESSON 9: Decisions (if, else, else if)
import React, { useState } from 'react';
import { Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>Robots make decisions all the time: <i>if</i> the button is pressed, open the claw. <i>If</i> the wall is close, slow down. In Java you write that with <code>if</code>.</p>
      <CodeBlock code={`if (gamepad1.a) {
    claw.setPosition(0.6);      // runs only when A is pressed
}`} />
      <p>The part in ( ) is a <b>condition</b>: something that is <code>true</code> or <code>false</code>. The code in {'{ }'} runs only when it is true.</p>
      <p><b>Comparisons</b> make conditions from numbers:</p>
      <CodeBlock code={`distance < 10     // less than
distance > 10     // greater than
distance <= 10    // less than or equal
distance >= 10    // greater than or equal
pieces == 3       // equal to (TWO = signs!)
pieces != 3       // not equal to`} />
      <p><b>else</b> says what to do when the condition is false. <b>else if</b> lets you check more cases. Java checks from the top and runs the <b>first</b> one that is true, then skips the rest:</p>
      <CodeBlock code={`if (distance < 10) {
    power = 0.0;        // very close: stop
} else if (distance < 30) {
    power = 0.3;        // getting close: slow
} else {
    power = 0.8;        // far away: go fast
}`} />
      <Note><b>= vs ==</b>: one = <b>puts</b> a value in a box. Two == <b>asks</b> "are these equal?". Inside an if you almost always want ==.</Note>
    </div>
  );
}

const CODE = `if (distance < 10) {
    power = 0.0;        // stop
} else if (distance < 30) {
    power = 0.3;        // slow
} else {
    power = 0.8;        // fast
}`;

function Try({ onDone }) {
  const [d, setD] = useState(50);
  const [seen, setSeen] = useState(new Set());
  const branch = d < 10 ? 0 : d < 30 ? 1 : 2;
  const power = [0, 0.3, 0.8][branch];
  const hot = [2, 4, 6][branch];
  const change = (v) => {
    setD(v);
    const b = v < 10 ? 0 : v < 30 ? 1 : 2;
    const s = new Set(seen); s.add(b); setSeen(s);
    if (s.size === 3) onDone();
  };
  return (
    <div>
      <p className="text-[15px] mb-2">A distance sensor measures how far the wall is. Move the slider and watch which part of the code runs. Make all three parts run.</p>
      <label className="block text-sm font-semibold mb-1">distance = <span className="font-mono">{d}</span> cm</label>
      <input type="range" min="0" max="80" value={d} onChange={(e) => change(Number(e.target.value))} className="w-full mb-2" aria-label="distance" />
      <CodeBlock code={CODE} hot={hot} dim={[2, 4, 6].filter((n) => n !== hot)} />
      <div className="relative h-16 rounded-lg bg-field border border-mist overflow-hidden mb-2">
        <div className="absolute right-0 inset-y-0 w-3 bg-steel" title="wall" />
        <div className="absolute top-3 h-10 w-14 rounded-md bg-brand text-white text-xs font-bold flex items-center justify-center transition-all"
          style={{ right: `calc(12px + ${(d / 80) * 75}%)` }}>ROBOT</div>
      </div>
      <p className="text-[15px]">power = <b className="font-mono">{power.toFixed(1)}</b>: {['stop! The wall is very close.', 'slow down, the wall is getting close.', 'full speed ahead, the wall is far away.'][branch]}</p>
      <p className="text-sm text-steel mt-1">Parts you have made run: {seen.size} of 3. Try exactly 10 and 30. Which part runs?</p>
    </div>
  );
}

const quiz = [
  { q: 'When does the code inside the { } run?', code: 'if (pieces > 2) {\n    telemetry.addLine("Full!");\n}', options: ['Always', 'Only when pieces is more than 2', 'Only when pieces is 2', 'Never'], answer: 1,
    why: 'The code inside an if runs only when its condition is true: here, when pieces is greater than 2.' },
  { q: 'distance is 10. What is power?', code: 'if (distance < 10) {\n    power = 0.0;\n} else if (distance < 30) {\n    power = 0.3;\n} else {\n    power = 0.8;\n}', options: ['0.0', '0.3', '0.8', '0.0 and then 0.3'], answer: 1,
    why: '10 < 10 is false (10 is not LESS than 10). 10 < 30 is true, so power = 0.3. Only the first true part runs.' },
  { q: 'Which line checks if pieces equals 3?', options: ['if (pieces = 3)', 'if (pieces == 3)', 'if (pieces === 3)', 'if pieces is 3'], answer: 1,
    why: 'Two equal signs (==) compare. One (=) puts a value into a box.' },
  { q: 'What does != mean?', options: ['not equal to', 'equal to', 'greater than', 'is a number'], answer: 0,
    why: '!= is true when the two sides are different. pieces != 0 means "pieces is not zero".' },
  { q: 'Find the bug: the robot ALWAYS shows "Low battery", even with a full battery. Why?', code: 'if (voltage < 12.0); {\n    telemetry.addLine("Low battery");\n}', options: ['The semicolon after the ( ) ends the if, so the { } part always runs', '12.0 should be 12', 'telemetry cannot be inside an if', '< should be >'], answer: 0,
    why: 'A ; right after if (...) means "if true, do nothing". The block below is then just normal code that always runs. Remove that semicolon.' }
];

const keywords = [
  ['if', 'run some code only when a condition is true'],
  ['else', 'what to do when the condition is false'],
  ['else if', 'check another condition, in order from the top'],
  ['condition', 'something that is true or false'],
  ['==  !=', 'equal to, not equal to'],
  ['<  >  <=  >=', 'less than, greater than, and "or equal"']
];
const mistakes = [
  'Using = instead of == inside if ( ).',
  'Putting a ; right after if (...): it ends the if, so the next block always runs.',
  'Ordering else if checks wrongly: if (d < 30) before if (d < 10) means the "< 10" part can never run.',
  'Forgetting that < 10 does NOT include 10. Use <= 10 if you want it to.'
];
const remember = [
  'if (condition) { ... } runs the code only when the condition is true.',
  'In an if / else if / else chain, only the FIRST true part runs.',
  '= puts a value in. == asks "is it equal?".'
];

const practice = [
  { kind: 'predict', prompt: 'pieces is 0. What does the Driver Hub show?', code: 'if (pieces == 0) {\n    telemetry.addLine("Empty");\n} else if (pieces < 3) {\n    telemetry.addLine("Some");\n} else {\n    telemetry.addLine("Full");\n}',
    answer: 'Empty. The first condition is true, so Java runs that part and skips the rest, even though 0 < 3 is also true.' },
  { kind: 'fix', prompt: 'The robot never slows down, even right next to the wall. Why?', code: 'if (distance < 30) {\n    power = 0.3;\n} else if (distance < 10) {\n    power = 0.0;\n} else {\n    power = 0.8;\n}',
    hint: 'If distance is 5, which check is true first?',
    answer: 'Anything under 10 is also under 30, so the first part always wins and the "stop" part can never run. Check the smaller number first: if (distance < 10) ... else if (distance < 30) ...' },
  { kind: 'write', prompt: 'Write an if / else: when gamepad1.b is pressed, set the claw servo to 0.2 (closed); otherwise set it to 0.6 (open).',
    answer: 'One good answer:', answerCode: 'if (gamepad1.b) {\n    claw.setPosition(0.2);\n} else {\n    claw.setPosition(0.6);\n}' },
  { kind: 'write', prompt: 'Battery check: show "Charge me!" when voltage is below 12.5, and "OK" otherwise.',
    answer: 'One good answer:', answerCode: 'if (voltage < 12.5) {\n    telemetry.addLine("Charge me!");\n} else {\n    telemetry.addLine("OK");\n}' },
  { kind: 'think', prompt: 'Why is it a good idea for an arm to check "if the arm is already at the top, do not lift any more"?',
    answer: 'Without the check, the motor keeps pushing against the end, which can break the arm, strip gears or burn out the motor. An if keeps the robot safe.' }
];
const robot = [
  'Make the claw (or any servo) open on A and close on B with if / else if.',
  'If your robot has a distance sensor, show "Close!" in telemetry when something is less than 20 cm away.'
];
const mission = { title: 'Teach the robot to decide', text: 'A good robot does different things in different situations. Teach it to slow down near a wall and to react to buttons.' };
const judge = [
  { q: 'How does your robot decide what to do?',
    a: 'With if and else statements. The code checks conditions every loop, like "is button A pressed?" or "is the wall closer than 10 cm?", and runs different code depending on the answer. When there are several cases we check them in order with else if, and only the first true case runs.' }
];
const online = [
  { site: 'CSAwesome: free interactive Java book', url: 'https://runestone.academy/ns/books/published/csawesome2/csawesome2.html',
    task: 'Open Unit 2, sections 2.2 (Boolean Expressions) and 2.3 (if Statements). Run the examples and do the practice questions.' },
  { site: 'CodingBat: free Java practice problems', url: 'https://codingbat.com/java/Warmup-1',
    task: 'Solve "sleepIn" and "diff21". Each one needs an if. Press "Go" to test your code: green means it works.' }
];

export default { Read, Try, tryTitle: 'The robot decides', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
