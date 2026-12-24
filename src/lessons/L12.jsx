// LESSON 12: Methods
import React, { useState } from 'react';
import { Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import Parsons from '../components/Parsons.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>A <b>method</b> is a set of steps with a name. Instead of writing the same five lines in three places, you write them once, give them a name, and then <b>call</b> the name. You have already used methods: <code>init()</code>, <code>loop()</code>, <code>telemetry.addData(...)</code>, <code>motor.setPower(...)</code>.</p>
      <CodeBlock code={`// making (defining) a method
void stopAll() {
    leftMotor.setPower(0);
    rightMotor.setPower(0);
}

// using (calling) it, anywhere in the class
stopAll();`} />
      <p><b>Parameters</b> are inputs: values you hand to the method in the ( ). Inside, they work like local variables:</p>
      <CodeBlock code={`void drive(double power) {
    leftMotor.setPower(power);
    rightMotor.setPower(power);
}

drive(0.5);     // power is 0.5 inside the method
drive(-0.3);    // now power is -0.3`} />
      <p>A method can also give an answer back with <b>return</b>. The word before the name says what type comes back; <code>void</code> means "nothing comes back":</p>
      <CodeBlock code={`double inchesToTicks(double inches) {
    return inches * 44.75;          // the answer goes back to the caller
}

double ticks = inchesToTicks(24);   // ticks is 1074.0`} />
      <Note>Good method names are verbs that say what happens: <code>openClaw()</code>, <code>driveForward(…)</code>, <code>isArmAtTop()</code>. When a teammate reads <code>openClaw();</code>, they know what it does without looking inside.</Note>
    </div>
  );
}

const PARSONS = [
  'double clampPower(double power) {',
  '    if (power > 1.0) {',
  '        return 1.0;',
  '    }',
  '    return power;',
  '}'
];

function Machine({ onDone }) {
  const [inches, setInches] = useState(24);
  const [calls, setCalls] = useState([]);
  const call = () => {
    const c = [...calls, inches].slice(-4); setCalls(c);
    if (c.length >= 2) onDone();
  };
  const ticks = (x) => Math.round(x * 44.75 * 100) / 100;
  return (
    <div>
      <p className="text-[15px] mb-2">This method is a little machine: a number goes <b>in</b>, the method does its steps, and an answer comes <b>out</b>. Pick a value and call it at least twice.</p>
      <CodeBlock code={`double inchesToTicks(double inches) {
    return inches * 44.75;
}`} />
      <label className="block text-sm font-semibold">inches = <span className="font-mono">{inches}</span></label>
      <input type="range" min="0" max="48" value={inches} onChange={(e) => setInches(Number(e.target.value))} className="w-full mb-2" aria-label="inches" />
      <div className="flex items-center gap-2 mb-3 font-mono text-sm">
        <span className="rounded-lg bg-blue/10 border border-blue/40 px-2 py-2">{inches}</span>
        <span>→</span>
        <span className="rounded-lg bg-ink text-white px-3 py-2 font-semibold">inchesToTicks</span>
        <span>→</span>
        <span className="rounded-lg bg-leaf/15 border border-leaf px-2 py-2">{ticks(inches)}</span>
      </div>
      <button onClick={call} className="w-full min-h-11 rounded-lg bg-gold font-semibold mb-2">Call: double t = inchesToTicks({inches});</button>
      {calls.length > 0 && (
        <div className="rounded-lg bg-field p-2 font-mono text-sm space-y-0.5">
          {calls.map((c, k) => <div key={k}>inchesToTicks({c}) returned {ticks(c)}</div>)}
        </div>
      )}
    </div>
  );
}

function Try({ onDone }) {
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-display font-bold text-lg mb-1">1. The method machine</h3>
        <Machine onDone={() => { setA(true); if (b) onDone(); }} />
      </div>
      <div>
        <h3 className="font-display font-bold text-lg mb-1">2. Build a method</h3>
        <p className="text-[15px] mb-1">Put the lines in order to make a method that never lets the power go above 1.0.</p>
        <Parsons lines={PARSONS} seed={12} onDone={() => { setB(true); if (a) onDone(); }} />
      </div>
    </div>
  );
}

const quiz = [
  { q: 'Why do programmers write methods?', options: ['To make the code longer', 'To give a set of steps a name and reuse it', 'Because Java needs at least 10 methods', 'To make the robot faster'], answer: 1,
    why: 'A method lets you write steps once and call them by name wherever you need them. The code is shorter and easier to read and fix.' },
  { q: 'What does void mean in front of a method?', options: ['The method is empty', 'The method gives nothing back', 'The method is broken', 'The method returns 0'], answer: 1,
    why: 'void means the method does its steps but does not return an answer.' },
  { q: 'What is in t?', code: 'double twice(double x) {\n    return x * 2;\n}\n\ndouble t = twice(0.4);', options: ['0.4', '0.8', '2', 'x * 2'], answer: 1,
    why: '0.4 goes in as x. The method returns 0.4 × 2 = 0.8, which is put in t.' },
  { q: 'In drive(double power), what is power?', options: ['A parameter: the value handed in when the method is called', 'A field of the class', 'A return value', 'A comment'], answer: 0,
    why: 'Parameters are the inputs in the ( ). Each call can hand in a different value.' },
  { q: 'Find the bug: this will not build. Why?', code: 'double half(double x) {\n    x / 2;\n}', options: ['It needs return: return x / 2;', 'double should be int', 'x must be called power', 'Methods cannot divide'], answer: 0,
    why: 'The method promises to give back a double, so it must return one. Without return, the answer is thrown away and Java complains.' }
];

const keywords = [
  ['method', 'a named set of steps'],
  ['define', 'write the method: its name, inputs and steps'],
  ['call', 'use the method by its name: stopAll();'],
  ['parameter', 'an input value handed to the method in ( )'],
  ['return', 'give an answer back to whoever called the method'],
  ['void', 'the method gives nothing back']
];
const mistakes = [
  'Forgetting the ( ) when calling: stopAll; does not build. Write stopAll();',
  'Forgetting return in a method that promises a value (like double).',
  'Handing in the wrong type: drive("fast") when the method wants a double.',
  'Defining a method inside another method. Methods sit side by side inside the class.'
];
const remember = [
  'Define once, call many times.',
  'Parameters go in; return sends an answer out.',
  'void = no answer comes back.'
];

const practice = [
  { kind: 'predict', prompt: 'What does the Driver Hub show?', code: 'int addThree(int n) {\n    return n + 3;\n}\n\ntelemetry.addData("A", addThree(4));\ntelemetry.addData("B", addThree(addThree(1)));',
    hint: 'For B, work from the inside out.',
    answer: 'A : 7 and B : 7. For B, addThree(1) is 4, then addThree(4) is 7.' },
  { kind: 'write', prompt: 'Write a void method openClaw() that sets the claw servo to 0.6, and a method closeClaw() that sets it to 0.2.',
    answer: 'One good answer:', answerCode: 'void openClaw() {\n    claw.setPosition(0.6);\n}\n\nvoid closeClaw() {\n    claw.setPosition(0.2);\n}' },
  { kind: 'write', prompt: 'Write a method slow(double power) that returns half of power. Then use it to set a motor.',
    answer: 'One good answer:', answerCode: 'double slow(double power) {\n    return power * 0.5;\n}\n\nmotor.setPower(slow(-gamepad1.left_stick_y));' },
  { kind: 'fix', prompt: 'This code will not build. Why?', code: 'void stopAll() {\n    leftMotor.setPower(0);\n    rightMotor.setPower(0);\n}\n\n// in loop():\nif (gamepad1.b) {\n    stopAll;\n}',
    answer: 'The call is missing its ( ). Write stopAll(); with parentheses. Without them, Java does not see a method call at all.' },
  { kind: 'think', prompt: 'Your TeleOp has the same 4 lines to stop the drive in 5 different places. Why is a stopDrive() method better?',
    answer: 'You write the 4 lines once. If something changes (a new motor, a different stop power), you fix it in one place instead of five, and you cannot forget one. The code is shorter and says what it does.' }
];
const robot = [
  'In your team\'s robot code, find 3 methods. For each one, say its parameters and what it returns (or void).',
  'Move two lines of code you use often into a method with a good name, and call it.'
];
const mission = { title: 'Teach the robot new words', text: 'Instead of repeating the same steps again and again, give them a name like openClaw() and use the name. That is a method.' };
const judge = [
  { q: 'How is your code organized so the whole team can work on it?',
    a: 'We put repeated steps into methods with clear names, like openClaw() or driveForward(power). Each method does one job, so the main loop reads almost like sentences, and if something needs fixing, we change it in one place.' }
];
const online = [
  { site: 'CSAwesome: free interactive Java book', url: 'https://runestone.academy/ns/books/published/csawesome2/csawesome2.html',
    task: 'Open Unit 3, section 3.5 (Methods: How to Write Them). Run the examples, then do the questions about parameters and return.' },
  { site: 'CodingBat: free Java practice problems', url: 'https://codingbat.com/java/Warmup-1',
    task: 'Every CodingBat problem is a method! Solve "sumDouble" and "nearHundred": read the method\'s parameters, then write the return.' }
];

export default { Read, Try, tryTitle: 'Methods in action', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
