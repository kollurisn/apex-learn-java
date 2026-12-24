// LESSON 15: Motors
import React, { useEffect, useRef, useState } from 'react';
import { Note, Button } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>DC motors spin wheels, intakes, arms and lifts. The basic command is <b>setPower</b>, from <code>-1.0</code> (full backward) through <code>0</code> (stop) to <code>1.0</code> (full forward):</p>
      <CodeBlock code={`DcMotor arm = hardwareMap.get(DcMotor.class, "arm");

arm.setPower(0.5);    // half speed forward
arm.setPower(-0.5);   // half speed backward
arm.setPower(0);      // stop`} />
      <p><b>Direction.</b> On a drivetrain, the left and right motors face opposite ways, so "forward" for one is "backward" for the other. Reverse one side once, in init(), and then 1.0 means "forward" for both:</p>
      <CodeBlock code={`leftDrive.setDirection(DcMotor.Direction.REVERSE);`} />
      <p><b>Stopping.</b> At power 0, a motor can <b>BRAKE</b> (stop quickly and hold) or <b>FLOAT</b> (coast to a stop). Arms and lifts usually want BRAKE:</p>
      <CodeBlock code={`arm.setZeroPowerBehavior(DcMotor.ZeroPowerBehavior.BRAKE);`} />
      <p><b>Encoders</b> count how far the motor has turned, in <b>ticks</b>. Each motor model has its own number of ticks per turn (check its data sheet). You can read the count, reset it, and even tell the motor to drive to a target count by itself:</p>
      <CodeBlock code={`arm.setMode(DcMotor.RunMode.STOP_AND_RESET_ENCODER);  // count = 0
int ticks = arm.getCurrentPosition();                   // read the count

arm.setTargetPosition(500);                       // where to go
arm.setMode(DcMotor.RunMode.RUN_TO_POSITION);    // go there by itself
arm.setPower(0.6);                               // with this much power
// arm.isBusy() is true until it gets there`} />
      <Note>Encoders turn "drive for 2 seconds" (which changes with the battery) into "drive 24 inches" (which does not). That is why good autonomous programs use them.</Note>
    </div>
  );
}

const TPR = 537.7;   // ticks per turn of an example motor

function Try({ onDone }) {
  const [power, setPower] = useState(0);
  const [reverse, setReverse] = useState(false);
  const [brake, setBrake] = useState(true);
  const [ticks, setTicks] = useState(0);
  const [mode, setMode] = useState('RUN');      // RUN | TO_POS
  const [target, setTarget] = useState(800);
  const speed = useRef(0);
  const st = useRef({ power, reverse, brake, mode, target });
  st.current = { power, reverse, brake, mode, target };
  const did = useRef({ fwd: false, back: false, pos: false, done: false });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      const s = st.current;
      setTicks((t) => {
        let cmd;
        if (s.mode === 'TO_POS') {
          const err = s.target - t;
          cmd = Math.abs(err) < 6 ? 0 : Math.sign(err) * Math.min(Math.abs(s.power) || 0.6, Math.abs(err) / 120 + 0.08);
          setBusy(Math.abs(err) >= 6);
          if (Math.abs(err) < 6 && !did.current.pos) { did.current.pos = true; check(); }
        } else {
          cmd = s.power * (s.reverse ? -1 : 1);
        }
        const goal = cmd * 2600 / 60 / 20 * TPR / 1;          // ticks per 50 ms tick at this power (about 312 rpm max)
        const k = cmd === 0 && !s.brake ? 0.08 : 0.35;        // FLOAT coasts, BRAKE stops quickly
        speed.current += (goal * 0.06 - speed.current) * k;
        return Math.round(t + speed.current);
      });
    }, 50);
    return () => clearInterval(id);
  }, []);
  const check = () => { const d = did.current; if (d.fwd && d.back && d.pos && !d.done) { d.done = true; onDone(); } };
  const changePower = (v) => {
    setPower(v); setMode('RUN');
    if (v > 0.2) did.current.fwd = true;
    if (v < -0.2) did.current.back = true;
    check();
  };
  const angle = ((ticks / TPR) * 360) % 360;
  const code = mode === 'TO_POS'
    ? `motor.setTargetPosition(${target});\nmotor.setMode(DcMotor.RunMode.RUN_TO_POSITION);\nmotor.setPower(0.6);\n// isBusy() = ${busy}`
    : `motor.setDirection(DcMotor.Direction.${reverse ? 'REVERSE' : 'FORWARD'});\nmotor.setZeroPowerBehavior(DcMotor.ZeroPowerBehavior.${brake ? 'BRAKE' : 'FLOAT'});\nmotor.setPower(${power.toFixed(2)});`;
  return (
    <div>
      <p className="text-[15px] mb-2">Run the motor <b>forward</b>, then <b>backward</b>, then use <b>RUN_TO_POSITION</b> to send it to a target. Watch the encoder count.</p>
      <div className="flex items-center gap-4 mb-3">
        <svg viewBox="-50 -50 100 100" className="w-28 h-28 shrink-0" aria-hidden="true">
          <circle r="46" fill="#EEF0EF" stroke="#1E2328" strokeWidth="3" />
          <g transform={`rotate(${angle})`}>
            {[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1="0" y1="0" x2="0" y2="-40" stroke="#5B6670" strokeWidth="4" transform={`rotate(${a})`} />)}
            <line x1="0" y1="0" x2="0" y2="-42" stroke="#B92219" strokeWidth="6" strokeLinecap="round" />
          </g>
          <circle r="7" fill="#1E2328" />
        </svg>
        <div className="font-mono text-[15px] space-y-1">
          <div>getCurrentPosition() = <b>{ticks}</b></div>
          <div>turns = <b>{(ticks / TPR).toFixed(2)}</b></div>
          <div className="text-xs text-steel">({TPR} ticks per turn in this example)</div>
        </div>
      </div>
      <label className="block text-sm font-semibold">setPower: <span className="font-mono">{power.toFixed(2)}</span></label>
      <input type="range" min="-1" max="1" step="0.05" value={power} onChange={(e) => changePower(Number(e.target.value))} className="w-full mb-2" aria-label="power" />
      <div className="flex flex-wrap gap-2 mb-3">
        <Button variant="quiet" onClick={() => changePower(0)}>Power 0</Button>
        <Button variant={reverse ? 'primary' : 'quiet'} onClick={() => setReverse(!reverse)}>Direction: {reverse ? 'REVERSE' : 'FORWARD'}</Button>
        <Button variant={brake ? 'primary' : 'quiet'} onClick={() => setBrake(!brake)}>At 0: {brake ? 'BRAKE' : 'FLOAT'}</Button>
        <Button variant="quiet" onClick={() => { setTicks(0); speed.current = 0; setMode('RUN'); setPower(0); }}>STOP_AND_RESET_ENCODER</Button>
      </div>
      <div className="rounded-lg border border-mist p-3 mb-2">
        <label className="block text-sm font-semibold">setTargetPosition: <span className="font-mono">{target}</span></label>
        <input type="range" min="-2000" max="2000" step="50" value={target} onChange={(e) => setTarget(Number(e.target.value))} className="w-full mb-2" aria-label="target" />
        <Button variant="go" className="w-full" onClick={() => { did.current.pos = false; setMode('TO_POS'); }}>RUN_TO_POSITION</Button>
      </div>
      <CodeBlock code={code} />
    </div>
  );
}

const quiz = [
  { q: 'What does motor.setPower(-1.0) do?', options: ['Stops the motor', 'Full speed backward', 'Full speed forward', 'Half speed'], answer: 1,
    why: 'Power goes from -1.0 (full backward) to 1.0 (full forward). 0 is stop.' },
  { q: 'Both drive motors get setPower(1.0), but the robot spins in a circle. What is the usual fix?', options: ['Use setPower(2.0)', 'Reverse one side with setDirection(DcMotor.Direction.REVERSE)', 'Use FLOAT', 'Reset the encoders'], answer: 1,
    why: 'The motors face opposite ways, so the same power turns their wheels in opposite directions. Reverse one side once in init().' },
  { q: 'What does an encoder count?', options: ['The battery voltage', 'How far the motor has turned, in ticks', 'The number of buttons pressed', 'The robot\'s speed in mph'], answer: 1,
    why: 'An encoder counts ticks as the motor shaft turns. More ticks = turned further.' },
  { q: 'An arm drops down by itself when the driver lets go of the stick. Which setting helps?', options: ['ZeroPowerBehavior.BRAKE', 'ZeroPowerBehavior.FLOAT', 'Direction.REVERSE', 'setPower(1.0)'], answer: 0,
    why: 'BRAKE makes the motor resist turning at power 0, so the arm holds better. (Heavy arms may still need a little holding power.)' },
  { q: 'After RUN_TO_POSITION with a target of 500, what is motor.isBusy() while the motor is still moving?', options: ['false', 'true', '500', '0'], answer: 1,
    why: 'isBusy() is true until the motor reaches its target. Programs often wait or check this before the next step.' }
];
const keywords = [
  ['setPower(p)', 'run the motor: -1.0 to 1.0'],
  ['setDirection', 'which way counts as forward'],
  ['BRAKE / FLOAT', 'stop quickly and hold, or coast, at power 0'],
  ['encoder', 'counts how far the motor turned, in ticks'],
  ['getCurrentPosition()', 'read the tick count'],
  ['RUN_TO_POSITION', 'the motor drives itself to a target tick count']
];
const mistakes = [
  'Forgetting to reverse one side of the drive: the robot spins instead of going straight.',
  'Setting RUN_TO_POSITION before setTargetPosition: the SDK needs the target first.',
  'Using time ("drive 2 seconds") when distance matters: it changes with the battery.',
  'Forgetting to reset the encoder at the start, so the counts start from an old number.'
];
const remember = [
  'Power -1.0 to 1.0. Reverse one side of the drive.',
  'Encoders measure distance in ticks.',
  'Target first, then RUN_TO_POSITION, then power.'
];
const practice = [
  { kind: 'predict', prompt: 'A motor has 537.7 ticks per turn. getCurrentPosition() shows 1613. About how many turns has it made?',
    hint: 'Divide ticks by ticks per turn.', answer: 'About 3 turns: 1613 / 537.7 ≈ 3.0.' },
  { kind: 'write', prompt: 'In init(), find the motors "left_drive" and "right_drive", reverse the left one, and set both to BRAKE.',
    answer: 'One good answer:', answerCode: 'left = hardwareMap.get(DcMotor.class, "left_drive");\nright = hardwareMap.get(DcMotor.class, "right_drive");\nleft.setDirection(DcMotor.Direction.REVERSE);\nleft.setZeroPowerBehavior(DcMotor.ZeroPowerBehavior.BRAKE);\nright.setZeroPowerBehavior(DcMotor.ZeroPowerBehavior.BRAKE);' },
  { kind: 'write', prompt: 'Send an arm motor to tick 1200 at power 0.5 using RUN_TO_POSITION.',
    answer: 'Target first, then the mode, then the power:', answerCode: 'arm.setTargetPosition(1200);\narm.setMode(DcMotor.RunMode.RUN_TO_POSITION);\narm.setPower(0.5);' },
  { kind: 'fix', prompt: 'The driver pushes the stick up but the arm goes down. Give two different ways to fix it.',
    answer: 'Flip the sign in the code (use -gamepad2.left_stick_y if it is missing, or remove it if it is wrong), or reverse the motor with arm.setDirection(DcMotor.Direction.REVERSE) in init().' },
  { kind: 'think', prompt: 'Why is "drive until the encoder reads 1500 ticks" better than "drive for 1.5 seconds" in autonomous?',
    answer: 'Time depends on battery charge, friction and weight: a full battery goes further in 1.5 s than a weak one. Encoder ticks measure the actual distance the wheel turned, so the robot ends up in the same place every time.' }
];
const robot = [
  'Show a drive motor\'s getCurrentPosition() in telemetry. Turn the wheel exactly once by hand: how many ticks is one turn?',
  'Try BRAKE and FLOAT on the drive: push the robot gently at power 0 and feel the difference.'
];
const mission = { title: 'Make it move, and know how far', text: 'Motors make the robot move. Encoders tell it exactly how far it moved. Learn to command both.' };
const judge = [
  { q: 'How does your robot know how far it has driven?',
    a: 'Our drive motors have encoders that count ticks as the wheels turn. We reset them at the start and convert ticks to inches using the ticks per turn and the wheel size. That is much more repeatable than driving for a fixed time, because time changes with the battery.' }
];
const online = [
  { site: 'REV Hello Robot: programming motors (Java)', url: 'https://docs.revrobotics.com/duo-control/hello-robot-java/part-1/programming-motors',
    task: 'Read the motor basics and the gamepad-control pages. Find the line that sets the power from the joystick.' },
  { site: 'REV Hello Robot: using an encoder', url: 'https://docs.revrobotics.com/duo-control/hello-robot-java/part-3/using-encoder',
    task: 'Read "What is an Encoder?" and find how the tutorial turns encoder ticks into a distance.' }
];

export default { Read, Try, tryTitle: 'Drive a motor and read its encoder', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
