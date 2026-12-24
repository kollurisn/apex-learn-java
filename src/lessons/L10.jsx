// LESSON 10: Combining conditions (&&, ||, !)
import React, { useState } from 'react';
import { Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>Real robot rules often have more than one part: "lift the arm if Y is pressed <b>and</b> the arm is not at the top". Java has three signs to combine conditions:</p>
      <ul>
        <li><code>&&</code> means <b>and</b>: true only when <b>both</b> sides are true.</li>
        <li><code>||</code> means <b>or</b>: true when <b>at least one</b> side is true. (Two "pipe" keys, usually above Enter.)</li>
        <li><code>!</code> means <b>not</b>: it flips true to false and false to true.</li>
      </ul>
      <CodeBlock code={`// lift only if Y is pressed AND the arm is not at the top
if (gamepad1.y && !armAtTop) {
    liftMotor.setPower(0.6);
}

// stop if EITHER driver presses B
if (gamepad1.b || gamepad2.b) {
    driveMotor.setPower(0);
}

// a number in a range: between 10 and 30
if (distance > 10 && distance < 30) { ... }`} />
      <p>Read <code>!armAtTop</code> out loud as "not arm at top". You can also make a <code>boolean</code> variable from a condition, which makes code easier to read:</p>
      <CodeBlock code={`boolean safeToLift = gamepad1.y && !armAtTop;
if (safeToLift) { ... }`} />
      <Note><b>Counting one press at a time.</b> loop() runs 50 times a second, so a held button is "true" many times. To react only at the moment it is pressed, compare with last loop: <code>if (gamepad1.a && !wasPressed)</code>, then save <code>wasPressed = gamepad1.a;</code> at the end of loop(). wasPressed must be a field (Lesson 6!).</Note>
    </div>
  );
}

function Toggle({ label, on, set }) {
  return (
    <button onClick={() => set(!on)} aria-pressed={on}
      className={`min-h-12 px-3 rounded-lg border-2 font-mono font-semibold ${on ? 'bg-leaf text-white border-leaf' : 'bg-paper border-mist'}`}>
      {label} = {String(on)}
    </button>
  );
}

function Try({ onDone }) {
  const [y, setY] = useState(false);
  const [top, setTop] = useState(false);
  const [seen, setSeen] = useState(new Set(['false-false']));   // the starting combination counts
  const res = y && !top;
  const set = (ny, nt) => {
    setY(ny); setTop(nt);
    const s = new Set(seen); s.add(`${ny}-${nt}`); setSeen(s);
    if (s.size === 4) onDone();
  };
  const rows = [[false, false], [false, true], [true, false], [true, true]];
  return (
    <div>
      <p className="text-[15px] mb-2">The arm should lift only when the driver presses Y <b>and</b> the arm is not already at the top. Tap the switches and try all 4 combinations.</p>
      <div className="flex flex-wrap gap-2 mb-2">
        <Toggle label="gamepad1.y" on={y} set={(v) => set(v, top)} />
        <Toggle label="armAtTop" on={top} set={(v) => set(y, v)} />
      </div>
      <CodeBlock code={`boolean lift = gamepad1.y && !armAtTop;
//             ${String(y).padEnd(5)}     && !${String(top)}
//             ${String(y).padEnd(5)}     && ${String(!top)}
//             = ${String(res)}`} />
      <div className={`rounded-lg p-3 text-center font-display font-bold text-xl mb-3 ${res ? 'bg-leaf text-white' : 'bg-field'}`}>
        {res ? 'Arm LIFTS ⬆' : 'Arm stays still'}
      </div>
      <table className="w-full text-sm font-mono border border-mist rounded-lg overflow-hidden">
        <thead className="bg-field"><tr><th className="p-1">y</th><th>armAtTop</th><th>!armAtTop</th><th>lift</th><th>tried</th></tr></thead>
        <tbody>
          {rows.map(([a, b]) => (
            <tr key={`${a}${b}`} className={`text-center border-t border-mist ${a === y && b === top ? 'bg-gold/20' : ''}`}>
              <td className="p-1">{String(a)}</td><td>{String(b)}</td><td>{String(!b)}</td><td className="font-bold">{String(a && !b)}</td>
              <td>{seen.has(`${a}-${b}`) ? '✓' : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-steel mt-2">This is a <b>truth table</b>: every possible combination and the answer. Engineers use them to check that a rule is safe.</p>
    </div>
  );
}

const quiz = [
  { q: 'a is true and b is false. What is a && b?', options: ['true', 'false', 'It does not build', 'b'], answer: 1,
    why: '&& needs BOTH sides to be true. b is false, so the answer is false.' },
  { q: 'a is true and b is false. What is a || b?', options: ['true', 'false', 'It does not build', 'a'], answer: 0,
    why: '|| needs at least ONE side to be true. a is true, so the answer is true.' },
  { q: 'armAtTop is false. What is !armAtTop?', options: ['false', 'true', 'armAtTop', 'nothing'], answer: 1,
    why: '! flips the value: not false is true.' },
  { q: 'Which condition is true only when distance is between 10 and 30?', options: ['distance > 10 || distance < 30', 'distance > 10 && distance < 30', '10 < distance < 30', '!(distance > 10)'], answer: 1,
    why: 'Both parts must be true, so use &&. With ||, every number would pass. Java does not allow 10 < distance < 30.' },
  { q: 'Find the bug: the arm keeps lifting even at the top, which can break it. What is wrong?', code: 'if (gamepad1.y || !armAtTop) {\n    lift.setPower(0.6);\n}', options: ['It should be && so BOTH must be true', 'It should be ==', '! should be removed', 'setPower should be 1.0'], answer: 0,
    why: 'With ||, pressing Y alone is enough to lift, even at the top. && makes both parts required: Y pressed AND not at the top.' }
];

const keywords = [
  ['&&', 'and: true only when both sides are true'],
  ['||', 'or: true when at least one side is true'],
  ['!', 'not: flips true and false'],
  ['truth table', 'a table of every combination of true/false and the answer']
];
const mistakes = [
  'Using || when you mean &&: the rule lets too much through.',
  'Writing 10 < x < 30. Java needs x > 10 && x < 30.',
  'Using a single & or |. In robot code, use && and ||.',
  'Forgetting that a held button is true in many loops in a row.'
];
const remember = [
  '&& = both. || = at least one. ! = the opposite.',
  'Safety rules usually use && with a ! ("pressed AND NOT at the limit").',
  'Name a long condition with a boolean variable to make code easy to read.'
];

const practice = [
  { kind: 'predict', prompt: 'a is true, b is false, c is true. What is each one?', code: 'a && b\na || b\n!a\na && !b\n!(b || c)',
    hint: 'Work out the inside of ( ) first.',
    answer: 'false, true, false, true, false. For the last one: b || c is true, and ! flips it to false.' },
  { kind: 'write', prompt: 'Write a condition that is true when the driver holds BOTH bumpers on gamepad1 (left_bumper and right_bumper). Use it in an if that sets power to 1.0.',
    answer: 'Both must be held, so use &&:', answerCode: 'if (gamepad1.left_bumper && gamepad1.right_bumper) {\n    power = 1.0;\n}' },
  { kind: 'write', prompt: 'Make a boolean called tooClose that is true when distance is less than 10 OR the touch sensor is pressed (touchPressed).',
    answer: 'Either one is enough, so use ||:', answerCode: 'boolean tooClose = distance < 10 || touchPressed;' },
  { kind: 'fix', prompt: 'This should be true when the arm is NOT moving and NOT at the top, but it does not build. Fix it.', code: 'boolean ready = !moving & & !atTop;',
    answer: 'The "and" sign is two & with no space between them:', answerCode: 'boolean ready = !moving && !atTop;' },
  { kind: 'think', prompt: 'Why might a team let EITHER driver stop the robot (gamepad1.b || gamepad2.b), but need BOTH things to be true before lifting an arm?',
    answer: 'Stopping is always safe, so it should be easy: any driver can do it. Lifting can cause damage, so it should only happen when everything is right. Safe actions use ||; risky actions use &&.' }
];
const robot = [
  'Add a safety rule to a motor: it can only run forward when a button is held AND a touch sensor is NOT pressed. Test that the sensor really stops it.',
  'Try the "one press at a time" trick from the reading: count presses of A in telemetry.'
];
const mission = { title: 'Make the robot follow safety rules', text: 'Some actions need more than one thing to be true. Teach the robot rules like "lift only if the button is pressed AND the arm is not at the top".' };
const judge = [
  { q: 'How do you keep your mechanisms from breaking themselves?',
    a: 'We combine conditions. For example, the arm only lifts when the driver presses the button AND a sensor says it is not at the top. We check these rules with a truth table, so we know the robot does the right thing in every combination.' }
];
const online = [
  { site: 'CSAwesome: free interactive Java book', url: 'https://runestone.academy/ns/books/published/csawesome2/csawesome2.html',
    task: 'Open Unit 2, section 2.5 (Compound Boolean Expressions). Run the examples with && and ||, then do the practice questions.' },
  { site: 'CodingBat: free Java practice problems', url: 'https://codingbat.com/java/Warmup-1',
    task: 'Solve "monkeyTrouble" and "makes10". Both need && or ||. Press "Go" to test.' }
];

export default { Read, Try, tryTitle: 'The safety rule', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
