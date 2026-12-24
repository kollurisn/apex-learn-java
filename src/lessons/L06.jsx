// LESSON 6: Scope
import React, { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { Button, Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>Every variable lives in a <b>home</b>: the curly braces <code>{'{ }'}</code> where it was made. This home is called its <b>scope</b>. Outside its braces, the variable does not exist.</p>
      <CodeBlock code={`public class Counter extends OpMode {
    int presses = 0;               // lives in the WHOLE class

    @Override
    public void init() { }

    @Override
    public void loop() {
        double power = 0.5;        // lives only inside loop()
        presses = presses + 1;
        telemetry.addData("Presses", presses);
    }
}`} />
      <ul>
        <li><code>presses</code> is made <b>inside the class but outside every method</b>. It is called a <b>field</b>. It is made once, when the OpMode starts, and keeps its value the whole time.</li>
        <li><code>power</code> is made <b>inside loop()</b>. It is called a <b>local variable</b>. It is made fresh every time loop() runs, and thrown away at the closing brace.</li>
      </ul>
      <p>That is why the place you make a variable matters so much. Remember: loop() runs about 50 times a second. A local variable inside loop() starts over 50 times a second!</p>
      <Note>Rule of thumb: if the robot must <b>remember</b> something from one loop to the next (a count, a mode, a timer), make it a field at the top of the class.</Note>
    </div>
  );
}

// ---------- TRY: where should the counter live? ----------
function Try({ onDone }) {
  const [where, setWhere] = useState('loop');     // 'loop' | 'class'
  const [runs, setRuns] = useState([]);           // value shown after each loop()
  const [field, setField] = useState(0);
  const [seen, setSeen] = useState({ loop: false, class: false });

  const runOnce = () => {
    let shown;
    if (where === 'class') { shown = field + 1; setField(shown); } else { shown = 1; }
    const r = [...runs, shown].slice(-8);
    setRuns(r);
    if (r.length >= 5) {
      const s = { ...seen, [where]: true }; setSeen(s);
      if (s.loop && s.class) onDone();
    }
  };
  const reset = (w) => { setWhere(w); setRuns([]); setField(0); };
  const code = where === 'loop'
    ? `public class Counter extends OpMode {

    @Override
    public void loop() {
        int count = 0;            // made fresh every loop
        count = count + 1;
        telemetry.addData("Count", count);
    }
}`
    : `public class Counter extends OpMode {
    int count = 0;                // made once, kept

    @Override
    public void loop() {
        count = count + 1;
        telemetry.addData("Count", count);
    }
}`;
  return (
    <div>
      <p className="text-[15px] mb-2">A student wants to count how many times loop() has run. Pick where to make <code className="font-mono">count</code>, then run loop() at least 5 times. Try <b>both</b>.</p>
      <div className="grid grid-cols-2 gap-2 mb-2">
        <Button variant={where === 'loop' ? 'primary' : 'quiet'} onClick={() => reset('loop')}>Inside loop()</Button>
        <Button variant={where === 'class' ? 'primary' : 'quiet'} onClick={() => reset('class')}>At the top of the class</Button>
      </div>
      <CodeBlock code={code} hot={where === 'loop' ? 5 : 2} />
      <div className="flex gap-2 mb-3">
        <Button variant="go" className="flex-1" onClick={runOnce}><Play className="w-4 h-4" /> Run loop() once</Button>
        <Button variant="quiet" onClick={() => reset(where)}><RotateCcw className="w-4 h-4" /> Reset</Button>
      </div>
      <div className="rounded-xl bg-ink text-white p-3 mb-2">
        <div className="text-xs text-white/60 mb-1">Driver Hub after each loop()</div>
        <div className="flex flex-wrap gap-2 font-mono">
          {runs.length === 0 ? <span className="text-white/40 text-sm">(not run yet)</span>
            : runs.map((v, k) => <span key={k} className="bg-black/40 rounded px-2 py-1">Count : {v}</span>)}
        </div>
      </div>
      <p className="text-[15px] min-h-12">
        {runs.length >= 3 && where === 'loop' && 'It is stuck at 1! The box is made fresh with 0 every loop, so it can never count past 1.'}
        {runs.length >= 3 && where === 'class' && 'Now it counts up. The box is made once and remembers its value between loops.'}
      </p>
    </div>
  );
}

const quiz = [
  { q: 'What does "scope" mean?', options: ['How big a number can be', 'The part of the code where a variable exists', 'How fast the code runs', 'The name of a variable'], answer: 1,
    why: 'A variable only exists inside the curly braces where it was made. That area is its scope.' },
  { q: 'A variable is made inside loop(). What happens to it at the end of each loop()?', options: ['It keeps its value forever', 'It is thrown away, and made fresh next time', 'It moves to init()', 'It becomes a field'], answer: 1,
    why: 'A local variable lives only until the closing brace of its method. Next loop, a brand-new one is made.' },
  { q: 'The robot must remember whether "slow mode" is on, from one loop to the next. Where should slowMode be made?', options: ['Inside loop()', 'Inside an if', 'At the top of the class, outside every method', 'Inside telemetry'], answer: 2,
    why: 'A field (made in the class, outside the methods) keeps its value for the whole OpMode.' },
  { q: 'What does the Driver Hub show after loop() has run 3 times?', code: 'public void loop() {\n    int taps = 0;\n    taps = taps + 1;\n    telemetry.addData("Taps", taps);\n}', options: ['Taps : 3', 'Taps : 1', 'Taps : 0', 'It does not build'], answer: 1,
    why: 'taps is made fresh with 0 every loop, so it is always 0 + 1 = 1.' },
  { q: 'Find the bug: this will not build. Why?', code: 'public void init() {\n    double speed = 0.6;\n}\n\npublic void loop() {\n    motor.setPower(speed);\n}', options: ['speed lives only inside init(), so loop() cannot see it', 'setPower needs an int', 'loop() must come first', 'double cannot be 0.6'], answer: 0,
    why: 'speed was made inside init(), so its home ends at init()\'s closing brace. Make it a field at the top of the class instead.' }
];

const keywords = [
  ['scope', 'the part of the code where a variable exists: its { } home'],
  ['local variable', 'made inside a method; thrown away at the method\'s closing brace'],
  ['field', 'made in the class, outside every method; kept for the whole OpMode']
];
const mistakes = [
  'Making a counter or a "mode" inside loop(): it resets 50 times a second.',
  'Using a variable outside the braces where it was made: the code does not build.',
  'Making two variables with the same name in the same home: Java says it already exists.'
];
const remember = [
  'A variable lives inside the { } where it was made.',
  'Inside loop() = made fresh every loop. At the top of the class = remembered.',
  'If the robot must remember it, make it a field.'
];

const practice = [
  { kind: 'predict', prompt: 'After loop() runs 4 times, what does the Driver Hub show?', code: 'int laps = 0;\n\npublic void loop() {\n    laps = laps + 1;\n    telemetry.addData("Laps", laps);\n}',
    answer: 'Laps : 4. laps is a field, so it keeps counting: 1, 2, 3, 4.' },
  { kind: 'fix', prompt: 'The driver presses Y to turn on slow mode, but slow mode never stays on. Fix it.', code: 'public void loop() {\n    boolean slowMode = false;\n    if (gamepad1.y) {\n        slowMode = true;\n    }\n    // ... use slowMode to set the power\n}',
    hint: 'Where is slowMode made? What happens to it every loop?',
    answer: 'Move boolean slowMode = false; to the top of the class (a field). Then it stays true after Y is released.' },
  { kind: 'think', prompt: 'Look at this class. Which variables are fields, and which are local?', code: 'public class Drive extends OpMode {\n    DcMotor leftMotor;\n    double maxSpeed = 0.8;\n\n    public void loop() {\n        double forward = -gamepad1.left_stick_y;\n        leftMotor.setPower(forward * maxSpeed);\n    }\n}',
    answer: 'Fields: leftMotor and maxSpeed (made in the class). Local: forward (made inside loop(), new every loop). That is fine here, because forward is read from the stick every loop anyway.' },
  { kind: 'write', prompt: 'Write the lines for a field called shots that starts at 0, and code in loop() that adds 1 to it when gamepad1.a is pressed and shows it in telemetry.',
    hint: 'One line at the top of the class, three or four lines in loop(). You will learn if properly in Lesson 9; for now just copy the pattern.',
    answer: 'One good answer (note: holding A adds 1 every loop, about 50 times a second; Lesson 10 shows how to count one press at a time):', answerCode: 'int shots = 0;\n\npublic void loop() {\n    if (gamepad1.a) {\n        shots = shots + 1;\n    }\n    telemetry.addData("Shots", shots);\n}' }
];
const robot = [
  'Try the counter both ways on a real robot (inside loop() and as a field) and watch the Driver Hub.',
  'In your team\'s TeleOp, find two fields and one local variable. Why was each one made where it is?'
];
const mission = { title: 'Fix the forgetful robot', text: 'The robot keeps forgetting things the driver told it a moment ago. Find out where variables live, and why some of them forget.' };
const judge = [
  { q: 'How does your robot remember something, like which mode it is in, while it runs?',
    a: 'We store it in a field: a variable made at the top of the OpMode class, outside the methods. Fields keep their value for the whole match. Variables made inside loop() are made fresh about 50 times a second, so we only use those for values we read again every loop, like the stick positions.' }
];
const online = [
  { site: 'CSAwesome: free interactive Java book', url: 'https://runestone.academy/ns/books/published/csawesome2/csawesome2.html',
    task: 'Open Unit 3, section 3.8 (Scope and Access). Read the part about local variables, then answer the questions about where each variable can be used.' }
];

export default { Read, Try, tryTitle: 'Where should the counter live?', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
