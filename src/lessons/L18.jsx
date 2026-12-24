// LESSON 18: State machines
import React, { useState } from 'react';
import { Note, Button } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import Parsons from '../components/Parsons.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>An autonomous program is a list of steps: drive, turn, raise the arm, drop, park. A <b>state machine</b> is a neat way to write those steps so the robot always knows <b>which step it is on</b>.</p>
      <p>First, list the steps with an <code>enum</code> (a type with a fixed set of named values):</p>
      <CodeBlock code={`enum State { DRIVE, TURN, RAISE_ARM, DROP, PARK, DONE }
State state = State.DRIVE;     // the step we start on`} />
      <p>Then, in <code>loop()</code>, a <code>switch</code> runs the code for the current state. Each state checks "am I finished?" and, if yes, moves to the next state:</p>
      <CodeBlock code={`switch (state) {
    case DRIVE:
        drive.setPower(0.5);
        if (drive.getCurrentPosition() > 1500) {
            drive.setPower(0);
            state = State.TURN;         // next step
        }
        break;
    case TURN:
        // ... turn until the heading is right, then:
        state = State.RAISE_ARM;
        break;
    // ... more cases ...
    case DONE:
        break;
}
telemetry.addData("State", state);`} />
      <ul>
        <li>loop() runs again and again (many times a second). Each time, it runs <b>just a little</b> of the current state and returns. It never waits.</li>
        <li>Because it never waits, other things (telemetry, a stop button, a second mechanism) keep working.</li>
        <li><code>break;</code> ends each case. Without it, Java falls into the next case by accident.</li>
      </ul>
      <Note>Show the state in telemetry. When the robot gets stuck, the Driver Hub tells you exactly which step it is stuck in.</Note>
    </div>
  );
}

const STATES = ['DRIVE', 'TURN', 'RAISE_ARM', 'DROP', 'PARK', 'DONE'];
const PARSONS = [
  'switch (state) {',
  '    case DRIVE:',
  '        drive.setPower(0.5);',
  '        if (drive.getCurrentPosition() > 1500) state = State.PARK;',
  '        break;',
  '    case PARK:',
  '        drive.setPower(0);',
  '        break;',
  '}'
];

function Try({ onDone }) {
  const [s, setS] = useState({ state: 'DRIVE', x: 10, turn: 0, arm: 0, drop: false, loops: 0, wait: 0 });
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const step = () => {
    setS((p) => {
      const n = { ...p, loops: p.loops + 1 };
      if (p.state === 'DRIVE') { n.x = p.x + 18; if (n.x >= 100) n.state = 'TURN'; }
      else if (p.state === 'TURN') { n.turn = p.turn + 30; if (n.turn >= 90) n.state = 'RAISE_ARM'; }
      else if (p.state === 'RAISE_ARM') { n.arm = p.arm + 0.34; if (n.arm >= 1) { n.arm = 1; n.state = 'DROP'; } }
      else if (p.state === 'DROP') { n.drop = true; n.wait = p.wait + 1; if (n.wait >= 2) n.state = 'PARK'; }
      else if (p.state === 'PARK') { n.arm = 0; n.state = 'DONE'; }
      if (n.state === 'DONE' && !a) { setA(true); if (b) onDone(); }
      return n;
    });
  };
  const reset = () => setS({ state: 'DRIVE', x: 10, turn: 0, arm: 0, drop: false, loops: 0, wait: 0 });
  const hot = { DRIVE: 3, TURN: 7, RAISE_ARM: 11, DROP: 15, PARK: 19, DONE: 23 }[s.state];
  const code = `switch (state) {
  case DRIVE:
    drive forward a little
    if (far enough) state = TURN;
    break;
  case TURN:
    turn a little
    if (heading >= 90) state = RAISE_ARM;
    break;
  case RAISE_ARM:
    raise arm a little
    if (arm at top) state = DROP;
    break;
  case DROP:
    open claw
    if (waited) state = PARK;
    break;
  case PARK:
    lower arm
    state = DONE;
    break;
  case DONE:
    do nothing
    break;
}`;
  return (
    <div>
      <p className="text-[15px] mb-2">Each press of <b>Next loop</b> is one run of loop(). Watch the robot do a little each time, and watch <b>state</b> change. Run it to DONE.</p>
      <div className="flex flex-wrap gap-1 mb-2">
        {STATES.map((n) => <span key={n} className={`px-2 py-1 rounded font-mono text-xs ${n === s.state ? 'bg-gold font-bold' : 'bg-mist'}`}>{n}</span>)}
      </div>
      <svg viewBox="0 0 160 70" className="w-full h-36 rounded-lg bg-field mb-2" aria-hidden="true">
        <rect x="128" y="8" width="24" height="14" fill="#C9A227" />
        <text x="140" y="18" fontSize="6" textAnchor="middle">goal</text>
        <rect x="8" y="52" width="26" height="12" fill="none" stroke="#fff" strokeDasharray="2 2" />
        <text x="21" y="60" fontSize="5" fill="#fff" textAnchor="middle">park</text>
        <g transform={`translate(${s.state === 'DONE' ? 21 : s.x + 16} ${s.state === 'DONE' ? 52 : 45}) rotate(${-s.turn})`}>
          <rect x="-9" y="-9" width="18" height="18" rx="2" fill="#1E2328" />
          <rect x="-1.5" y={-9 - 12 * s.arm} width="3" height={12 * s.arm + 2} fill="#B92219" />
        </g>
        {s.drop && <circle cx="140" cy="27" r="3" fill="#fff" />}
      </svg>
      <div className="font-mono text-sm mb-2">loop count: {s.loops} · state = {s.state}</div>
      <div className="flex gap-2 mb-3">
        <Button className="flex-1" onClick={step} disabled={s.state === 'DONE'}>Next loop</Button>
        <Button variant="quiet" onClick={reset}>Start over</Button>
      </div>
      <CodeBlock code={code} hot={hot} />
      <h3 className="font-semibold mt-4 mb-1">Build a small state machine</h3>
      <Parsons lines={PARSONS} seed={18} onDone={() => { setB(true); if (a) onDone(); }} />
    </div>
  );
}

const quiz = [
  { q: 'What is an enum good for in a state machine?', options: ['Doing math', 'Listing a fixed set of named steps', 'Reading sensors', 'Making the robot faster'], answer: 1,
    why: 'An enum like enum State { DRIVE, TURN, PARK } lists every step by name, and nothing else is allowed.' },
  { q: 'How does a state machine move to the next step?', options: ['It waits 2 seconds', 'The current state sets state = State.NEXT when it is finished', 'loop() stops', 'The driver presses a button'], answer: 1,
    why: 'Each state checks if its job is done. If it is, it changes the state variable, and next loop() runs the new case.' },
  { q: 'What happens if you forget break; at the end of a case?', options: ['Nothing', 'Java keeps going into the next case by accident', 'The robot stops', 'It does not build'], answer: 1,
    why: 'Without break, Java "falls through" and runs the next case\'s code too.' },
  { q: 'Why should each state do only a little and not wait inside loop()?', options: ['Waiting is not allowed in Java', 'So loop() returns quickly and telemetry, stop and other mechanisms keep working', 'To save memory', 'Because states are small'], answer: 1,
    why: 'loop() is called again and again. If one call waits, everything else freezes until it ends.' },
  { q: 'The robot stops in the middle of autonomous. What is the fastest way to find out where it got stuck?', options: ['Read every line of code', 'Show the state in telemetry', 'Restart the robot', 'Change the battery'], answer: 1,
    why: 'telemetry.addData("State", state) tells you which step it is stuck in, so you know which "finished?" check never became true.' }
];
const keywords = [
  ['state machine', 'a program that is always in one named step and moves between steps'],
  ['enum', 'a type with a fixed list of named values'],
  ['switch / case', 'run the code for the matching value'],
  ['break', 'end of a case: do not fall into the next one'],
  ['transition', 'changing from one state to the next']
];
const mistakes = [
  'Forgetting break; so two cases run.',
  'A "finished?" check that can never become true, so the robot is stuck forever in one state.',
  'Waiting (sleep or a while loop) inside a state in an iterative OpMode, which freezes everything else.',
  'Not stopping the motor when leaving a state, so it keeps running in the next one.'
];
const remember = [
  'enum lists the steps; switch runs the current one.',
  'Each state: do a little, check if done, then change state.',
  'Show the state in telemetry.'
];
const practice = [
  { kind: 'write', prompt: 'Write an enum for an intake sequence: OPEN_CLAW, LOWER, CLOSE_CLAW, RAISE, DONE.',
    answer: 'One good answer:', answerCode: 'enum IntakeState { OPEN_CLAW, LOWER, CLOSE_CLAW, RAISE, DONE }\nIntakeState intake = IntakeState.OPEN_CLAW;' },
  { kind: 'write', prompt: 'Write the case for LOWER: power the arm at -0.4 until a touch sensor "bottom" is pressed, then stop it and go to CLOSE_CLAW.',
    answer: 'One good answer:', answerCode: 'case LOWER:\n    arm.setPower(-0.4);\n    if (bottom.isPressed()) {\n        arm.setPower(0);\n        intake = IntakeState.CLOSE_CLAW;\n    }\n    break;' },
  { kind: 'fix', prompt: 'The robot drives and turns at the same time. Why?', code: 'case DRIVE:\n    drive.setPower(0.5);\n    if (ticks > 1500) state = State.TURN;\ncase TURN:\n    turnRobot();\n    break;',
    answer: 'The DRIVE case is missing break; so it falls through and runs TURN\'s code every loop too. Add break; at the end of DRIVE (and stop the drive motor before changing state).' },
  { kind: 'think', prompt: 'How could you add a timeout so the robot does not get stuck forever in DRIVE if it hits a wall?',
    answer: 'Record the time when entering DRIVE (for example with an ElapsedTime). In the case, check: if far enough OR more than 3 seconds have passed, stop and move to the next state.' }
];
const robot = [
  'Draw your team\'s autonomous as boxes (states) and arrows (what makes it move on). Does each arrow have a clear "finished?" check?',
  'Find whether your team\'s code shows the current state in telemetry. If not, add it.'
];
const mission = { title: 'Plan the autonomous, step by step', text: 'A state machine keeps a long sequence tidy: the robot always knows which step it is on and when to move on.' };
const judge = [
  { q: 'How is your autonomous organized?',
    a: 'It is a state machine. Each step, like DRIVE, TURN or DROP, is a named state. Each state does a little every loop and checks if it is finished, then moves to the next state. We show the current state on the Driver Hub, so if the robot stops we know exactly which step to fix. Some states have timeouts so the robot cannot get stuck.' },
  { q: 'Why not just write the steps one after another?',
    a: 'A state machine never waits inside loop(), so telemetry, safety checks and other mechanisms keep running. It also makes it easy to add, skip or reorder steps.' }
];
const online = [
  { site: 'gm0: Finite State Machines', url: 'https://gm0.org/en/latest/docs/software/concepts/finite-state-machines.html',
    task: 'Read "What is a Finite State Machine?" and the first code example. Draw its states as boxes and arrows.' },
  { site: 'CSAwesome: if statements (review)', url: 'https://runestone.academy/ns/books/published/csawesome2/csawesome2.html',
    task: 'Review section 2.3 (if) — each case in a state machine is really an "if I am in this state" decision.' }
];

export default { Read, Try, tryTitle: 'Step the state machine', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
