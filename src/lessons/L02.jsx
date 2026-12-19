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
      <Note>Our real TeleOp works the same way: getting ready in init, then reading the gamepad and driving in loop, 50 times a second.</Note>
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

export default { Read, Try, tryTitle: 'Press INIT, START and STOP', quiz };
