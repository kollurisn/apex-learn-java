// LESSON 2: Your first OpMode
import React, { useEffect, useRef, useState } from 'react';
import { Play, Square, Power } from 'lucide-react';
import { Button, Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

const HELLO = `@TeleOp(name = "Hello Apex")
public class HelloApex extends OpMode {

    @Override
    public void init() {
        telemetry.addData("Status", "Ready!");
    }

    @Override
    public void loop() {
        telemetry.addData("Hello", "Apex Warriors");
    }
}`;

function Read() {
  return (
    <div className="prose-lesson">
      <p>Here is a whole OpMode. It is short, but every real robot program has these same parts.</p>
      <CodeBlock code={HELLO} />
      <ul>
        <li><code>@TeleOp(name = "Hello Apex")</code> puts this program in the <b>TeleOp</b> list on the Driver Hub, with the name "Hello Apex".</li>
        <li><code>public class HelloApex extends OpMode</code> says: "this is an OpMode called HelloApex".</li>
        <li><code>init()</code> runs <b>once</b>, when the driver presses <b>INIT</b>. We get things ready here.</li>
        <li><code>loop()</code> runs <b>again and again</b>, about 50 times every second, from <b>START</b> until <b>STOP</b>. This is where the robot reacts to the gamepad.</li>
        <li><code>telemetry.addData(...)</code> shows a line of text on the Driver Hub screen. It is how the robot talks back to us.</li>
      </ul>
      <p>The curly braces <code>{'{ }'}</code> show where each part starts and ends. Every <code>{'{'}</code> needs a matching <code>{'}'}</code>.</p>
      <p>The words <code>public</code>, <code>void</code> and <code>@Override</code> are part of how Java is written. You do not need to understand them yet; we will come back to them in the lessons on methods and classes.</p>
      <Note>Every real TeleOp works the same way: get ready in init(), then read the gamepad and move the robot in loop(), about 50 times a second.</Note>
    </div>
  );
}

// ---------- TRY: press INIT, START, STOP and watch what runs ----------
function Try({ onDone }) {
  const [phase, setPhase] = useState('off');   // off -> init -> running -> stopped
  const [loops, setLoops] = useState(0);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);

  const pressInit = () => { clearInterval(timer.current); setLoops(0); setPhase('init'); };
  const pressStart = () => {
    setPhase('running');
    const t0 = Date.now();
    timer.current = setInterval(() => setLoops(Math.floor((Date.now() - t0) / 20)), 100);   // 50 loops per second
  };
  const pressStop = () => { clearInterval(timer.current); setPhase('stopped'); onDone(); };

  const hot = phase === 'init' ? 6 : phase === 'running' ? 11 : undefined;
  const tele = phase === 'init' ? [['Status', 'Ready!']] : phase === 'running' ? [['Hello', 'Apex Warriors']] : [];
  const say = {
    off: 'Press INIT on the Driver Hub below.',
    init: 'init() ran ONE time and showed "Ready!". The robot now waits for START.',
    running: 'loop() is running again and again. Watch the counter climb about 50 times a second!',
    stopped: 'STOP pressed. loop() does not run anymore. Press INIT to try again.'
  }[phase];

  return (
    <div>
      <CodeBlock code={HELLO} hot={hot} />
      <div className="rounded-xl bg-ink text-white p-3 mb-3">
        <div className="flex items-center justify-between text-xs text-white/60 mb-2">
          <span>Driver Hub</span><span>Hello Apex</span>
        </div>
        <div className="bg-black/40 rounded-lg p-2 font-mono text-sm min-h-14 mb-3">
          {tele.length === 0 ? <span className="text-white/40">(no telemetry yet)</span>
            : tele.map(([k, v]) => <div key={k}>{k} : {v}</div>)}
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Button variant="quiet" onClick={pressInit} disabled={phase === 'init' || phase === 'running'}><Power className="w-4 h-4" /> INIT</Button>
          <Button variant="go" onClick={pressStart} disabled={phase !== 'init'}><Play className="w-4 h-4" /> START</Button>
          <Button variant="danger" onClick={pressStop} disabled={phase !== 'running'}><Square className="w-4 h-4" /> STOP</Button>
        </div>
      </div>
      <div className="flex items-center gap-3 mb-2">
        <div className="font-display font-bold text-3xl w-24 text-center">{loops}</div>
        <div className="text-sm text-steel">times <code className="font-mono">loop()</code> has run</div>
      </div>
      <p className="text-[15px]">{say}</p>
    </div>
  );
}

const quiz = [
  { q: 'When does init() run?', options: ['Once, when the driver presses INIT', 'Again and again after START', 'Only when STOP is pressed', 'Every time a button is pressed'], answer: 0,
    why: 'init() runs one time, when INIT is pressed. It is for getting things ready.' },
  { q: 'After START, how often does loop() run?', options: ['Only once', 'Again and again, about 50 times a second, until STOP', 'Once every minute', 'Only when telemetry changes'], answer: 1,
    why: 'loop() repeats very fast until STOP. That is how the robot keeps reacting to the gamepad.' },
  { q: 'What does this line do?', code: 'telemetry.addData("Status", "Ready!");', options: ['Turns on a motor', 'Shows "Status : Ready!" on the Driver Hub', 'Starts the OpMode', 'Saves a file'], answer: 1,
    why: 'Telemetry is text sent back to the Driver Hub screen.' },
  { q: 'What does @TeleOp(name = "Hello Apex") do?', options: ['Makes the robot drive by itself', 'Puts the program in the TeleOp list as "Hello Apex"', 'Prints Hello Apex 50 times', 'Nothing, it is a comment'], answer: 1,
    why: 'The @TeleOp line tells the Driver Hub to list this OpMode, and what to call it.' },
  { q: 'Find the problem: a student puts the code that spins the shooter inside init(). What happens?', options: ['The shooter waits for START', 'The shooter spins as soon as INIT is pressed, before START', 'The shooter never spins', 'The code will not build'], answer: 1,
    why: 'init() runs at INIT. Motors that move must wait for START, so their code goes in loop(), not init(). Moving at INIT also breaks the game rules.' }
];

const keywords = [
  ['init()', 'runs once when INIT is pressed; used to get ready'],
  ['loop()', 'runs again and again after START, until STOP'],
  ['telemetry', 'text the robot sends back to the Driver Hub screen'],
  ['@TeleOp', 'puts the OpMode in the TeleOp list, with a name'],
  ['{ }', 'curly braces: show where a block of code starts and ends']
];
const mistakes = [
  'Putting code that moves the robot in init(). It runs before START, which is not allowed in a match.',
  'Spelling the methods differently, like Loop() or Init(). Java cares about capital letters.',
  'Forgetting a closing curly brace }. The code will not build.'
];
const remember = [
  'INIT runs init() once. START begins loop(). STOP ends it.',
  'loop() runs about 50 times every second.',
  'telemetry.addData("Label", value) shows a line on the Driver Hub.'
];

const practice = [
  { kind: 'predict', prompt: 'loop() runs about 50 times a second. If TeleOp lasts 2 minutes, about how many times does loop() run?',
    hint: '2 minutes is 120 seconds.',
    answer: 'About 50 × 120 = 6,000 times. That is why the robot can react so quickly to the gamepad.' },
  { kind: 'write', prompt: 'Change the OpMode so INIT shows "Status : Waiting for START" and loop() shows "Driver : " with your name.',
    hint: 'Only the text inside the quotes changes. Keep the label first, then the value.',
    answer: 'Change the two telemetry lines:',
    answerCode: '@Override\npublic void init() {\n    telemetry.addData("Status", "Waiting for START");\n}\n\n@Override\npublic void loop() {\n    telemetry.addData("Driver", "Maya");\n}' },
  { kind: 'fix', prompt: 'This code will not build. Why?', code: '@Override\npublic void Loop() {\n    telemetry.addData("Hello", "World");\n}',
    hint: 'Look very closely at the method name.',
    answer: 'It says Loop() with a capital L. Java is case-sensitive, so Loop is a different name from loop. @Override says "this replaces a method from OpMode", but OpMode has no method called Loop, so the build stops. Change it to loop().' },
  { kind: 'fix', prompt: 'This code will not build either. What is missing?', code: '@Override\npublic void init() {\n    telemetry.addData("Status", "Ready!");\n\n@Override\npublic void loop() {\n    telemetry.addData("Hello", "Apex");\n}',
    hint: 'Count the { and the }.',
    answer: 'init() has no closing brace. Add } after the telemetry line in init(). Every { needs its own }.' },
  { kind: 'think', prompt: 'Why should code that spins a motor go in loop() and not in init()?',
    answer: 'init() runs at INIT, before the match starts. Robots must not move before START. Also, init() runs only once, so the robot could not react to the gamepad later.' }
];
const robot = [
  'With a teammate, type the Hello OpMode into Android Studio, deploy it, and run it from the Driver Hub.',
  'Add a third telemetry line with your team number, deploy again, and check that it shows up.'
];

const mission = { title: 'Make the robot talk', text: 'Get your first OpMode to say hello on the Driver Hub screen, and find out exactly WHEN each part of the code runs.' };
const judge = [
  { q: 'How does a TeleOp program work?',
    a: 'It has two main parts. init() runs once when we press INIT, to get things ready. loop() runs about 50 times a second after START: each time it reads the gamepads, sets the motors, and sends telemetry back to the Driver Hub.' },
  { q: 'How do you know what the robot is "thinking" while it runs?',
    a: 'We use telemetry. The code sends values like motor power or sensor readings to the Driver Hub screen, so we can see what the robot sees and find problems quickly.' }
];

const online = [
  { site: 'FTCSim: free FTC robot simulator', url: 'https://ftcsim.org/',
    task: 'In the FTC Intro course, look at a full program. Find the part that runs once before START and the part that repeats while the OpMode is running. These match init() and loop() from this lesson.' },
  { site: 'Codecademy: Intro to Java (free course)', url: 'https://www.codecademy.com/learn/java-introduction',
    task: 'Sign up with your email and do the first lesson (Hello World). Write your first program that prints a message, just like telemetry shows a message on the Driver Hub.' }
];

export default { Read, Try, tryTitle: 'Press INIT, START and STOP', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
