// LESSON 19: Mecanum drive math
import React, { useRef, useState } from 'react';
import { Note, Button } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p><b>Mecanum wheels</b> have small rollers set at an angle. By spinning the four wheels in different combinations, the robot can drive forward, slide sideways (<b>strafe</b>), turn, or all three at once.</p>
      <p>The driver gives three numbers from the gamepad:</p>
      <ul>
        <li><code>y</code>: forward/backward (left stick up/down; remember up is negative, so flip it)</li>
        <li><code>x</code>: strafe left/right (left stick left/right)</li>
        <li><code>rx</code>: turn (right stick left/right)</li>
      </ul>
      <p>Each wheel's power is a mix of the three:</p>
      <CodeBlock code={`double y  = -gamepad1.left_stick_y;
double x  =  gamepad1.left_stick_x;
double rx =  gamepad1.right_stick_x;

double fl = y + x + rx;   // front left
double bl = y - x + rx;   // back left
double fr = y - x - rx;   // front right
double br = y + x - rx;   // back right`} />
      <p><b>Keep it in range.</b> Full forward plus full strafe gives 2.0, but motors only take up to 1.0. Divide all four by the biggest one (or by 1 if they all fit). That keeps the <b>same mix</b> but shrinks it to fit:</p>
      <CodeBlock code={`double max = Math.max(Math.abs(fl), Math.max(Math.abs(bl),
             Math.max(Math.abs(fr), Math.abs(br))));
max = Math.max(max, 1.0);
frontLeft.setPower(fl / max);
backLeft.setPower(bl / max);
frontRight.setPower(fr / max);
backRight.setPower(br / max);`} />
      <Note>The right side motors usually need setDirection(REVERSE) in init(), so that positive power means "forward" on every wheel. Test each wheel alone first!</Note>
      <Note tone="warn">Real mecanum strafing loses some grip, so it is a bit slower than driving forward. Some teams multiply x by a small factor (like 1.1) to make up for it.</Note>
    </div>
  );
}

function Wheel({ x, y, p, label }) {
  const len = Math.abs(p) * 22;
  const dir = p >= 0 ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-7" y="-12" width="14" height="24" rx="3" fill="#5B6670" />
      {Math.abs(p) > 0.02 && (
        <g>
          <line x1="0" y1="0" x2="0" y2={dir * len} stroke={p >= 0 ? '#2F7D32' : '#B92219'} strokeWidth="4" />
          <path d={`M-5 ${dir * len} L5 ${dir * len} L0 ${dir * (len + 7)} Z`} fill={p >= 0 ? '#2F7D32' : '#B92219'} />
        </g>
      )}
      <text x={x < 50 ? -14 : 14} y="4" fontSize="7" textAnchor={x < 50 ? 'end' : 'start'} fontFamily="monospace">{label} {p.toFixed(2)}</text>
    </g>
  );
}

const MOVES = [
  ['Forward', 1, 0, 0], ['Strafe right', 0, 1, 0], ['Turn right', 0, 0, 1], ['Forward + strafe', 1, 1, 0]
];

function Try({ onDone }) {
  const [y, setY] = useState(0);
  const [x, setX] = useState(0);
  const [rx, setRx] = useState(0);
  const seen = useRef(new Set());
  const raw = { fl: y + x + rx, bl: y - x + rx, fr: y - x - rx, br: y + x - rx };
  const max = Math.max(1, ...Object.values(raw).map(Math.abs));
  const p = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, v / max]));
  const pick = (m) => { setY(m[1]); setX(m[2]); setRx(m[3]); seen.current.add(m[0]); if (seen.current.size >= 4) onDone(); };
  const motion = Math.abs(rx) > 0.1 && Math.abs(y) < 0.1 && Math.abs(x) < 0.1 ? (rx > 0 ? 'turns right (clockwise)' : 'turns left')
    : Math.abs(x) > 0.1 && Math.abs(y) < 0.1 && Math.abs(rx) < 0.1 ? (x > 0 ? 'slides right' : 'slides left')
    : Math.abs(y) > 0.1 && Math.abs(x) < 0.1 && Math.abs(rx) < 0.1 ? (y > 0 ? 'drives forward' : 'drives backward')
    : (y || x || rx) ? 'mixes moves' : 'stands still';
  return (
    <div>
      <p className="text-[15px] mb-2">Try all four <b>example moves</b>, then play with the sliders. Green arrow = wheel spins forward, red = backward. Watch the numbers get divided by max when they go over 1.</p>
      <div className="flex flex-wrap gap-2 mb-2">
        {MOVES.map((m) => <Button key={m[0]} variant="quiet" onClick={() => pick(m)}>{m[0]}</Button>)}
        <Button variant="quiet" onClick={() => { setY(0); setX(0); setRx(0); }}>Stop</Button>
      </div>
      <svg viewBox="-30 0 160 100" className="w-full max-w-md mx-auto h-64 block" aria-hidden="true">
        <rect x="30" y="22" width="40" height="56" rx="4" fill="#1E2328" />
        <path d="M50 26 L56 36 L44 36 Z" fill="#C9A227" />
        <Wheel x={26} y={32} p={p.fl} label="fl" />
        <Wheel x={26} y={68} p={p.bl} label="bl" />
        <Wheel x={74} y={32} p={p.fr} label="fr" />
        <Wheel x={74} y={68} p={p.br} label="br" />
      </svg>
      <div className="text-center font-semibold mb-2">The robot {motion}.</div>
      {[['y (forward)', y, setY], ['x (strafe)', x, setX], ['rx (turn)', rx, setRx]].map(([n, v, set]) => (
        <div key={n}>
          <label className="block text-sm font-semibold">{n}: <span className="font-mono">{v.toFixed(2)}</span></label>
          <input type="range" min="-1" max="1" step="0.05" value={v} onChange={(e) => set(Number(e.target.value))} className="w-full" aria-label={n} />
        </div>
      ))}
      <CodeBlock code={`fl = ${y.toFixed(2)} + ${x.toFixed(2)} + ${rx.toFixed(2)} = ${raw.fl.toFixed(2)}
bl = ${y.toFixed(2)} - ${x.toFixed(2)} + ${rx.toFixed(2)} = ${raw.bl.toFixed(2)}
fr = ${y.toFixed(2)} - ${x.toFixed(2)} - ${rx.toFixed(2)} = ${raw.fr.toFixed(2)}
br = ${y.toFixed(2)} + ${x.toFixed(2)} - ${rx.toFixed(2)} = ${raw.br.toFixed(2)}
max = ${max.toFixed(2)}   → divide each by ${max.toFixed(2)}`} />
    </div>
  );
}

const quiz = [
  { q: 'y = 0, x = 1, rx = 0. What are fl, bl, fr, br?', options: ['1, 1, 1, 1', '1, -1, -1, 1', '-1, 1, 1, -1', '1, 1, -1, -1'], answer: 1,
    why: 'fl = 0+1+0 = 1, bl = 0-1+0 = -1, fr = 0-1-0 = -1, br = 0+1-0 = 1. That is a strafe to the right.' },
  { q: 'y = 0, x = 0, rx = 1. What does the robot do?', options: ['Drives forward', 'Slides sideways', 'Turns in place', 'Nothing'], answer: 2,
    why: 'Left wheels get +1, right wheels get -1: the two sides go opposite ways, so the robot spins.' },
  { q: 'y = 1, x = 1, rx = 0 gives fl = 2. Why do we divide by max?', options: ['To make the robot faster', 'Motors only take -1 to 1; dividing keeps the same mix but fits it in range', 'Java needs it', 'To turn'], answer: 1,
    why: 'setPower above 1 is clipped, which changes the mix. Dividing all four by the biggest keeps the direction right.' },
  { q: 'Why is y = -gamepad1.left_stick_y (with a minus)?', options: ['Pushing the stick up gives a negative number', 'To go slower', 'Mecanum wheels need it', 'It is a typo'], answer: 0,
    why: 'On FTC gamepads, up on a stick reads as negative. The minus makes "stick up" mean "forward".' },
  { q: 'When you push only forward, the robot drifts sideways. What should you check first?', options: ['The battery color', 'That each wheel spins the right way (directions) and the rollers form an X from above', 'The telemetry font', 'The IMU'], answer: 1,
    why: 'A wrong motor direction or a wheel on the wrong corner breaks the mix. Test each wheel alone.' }
];
const keywords = [
  ['mecanum wheel', 'a wheel with angled rollers that lets the robot slide sideways'],
  ['strafe', 'drive sideways without turning'],
  ['y, x, rx', 'forward, strafe and turn amounts from the gamepad'],
  ['normalize', 'divide by the biggest value so every power fits in -1 to 1'],
  ['holonomic', 'able to move in any direction while facing any way']
];
const mistakes = [
  'Forgetting the minus on left_stick_y, so forward and backward are swapped.',
  'Not reversing the right side motors, so the robot spins when it should go straight.',
  'Skipping the divide by max, so combined moves get clipped and drift.',
  'Mixing up which motor is fl/bl/fr/br in the configuration.'
];
const remember = [
  'fl = y + x + rx, bl = y - x + rx, fr = y - x - rx, br = y + x - rx.',
  'Divide all four by max(|biggest|, 1).',
  'Test each wheel alone before testing the mix.'
];
const practice = [
  { kind: 'predict', prompt: 'y = 0.5, x = 0, rx = 0.5. Work out fl, bl, fr, br (before dividing). What does the robot do?',
    answer: 'fl = 1.0, bl = 1.0, fr = 0, br = 0. The left side drives and the right side stops, so the robot drives forward while turning right (an arc).' },
  { kind: 'predict', prompt: 'y = 1, x = 1, rx = 0. What are the powers after dividing by max?',
    answer: 'Before: fl 2, bl 0, fr 0, br 2. max = 2, so after: fl 1, bl 0, fr 0, br 1. The robot drives diagonally forward-right.' },
  { kind: 'write', prompt: 'Write the four lines that compute max and make sure it is at least 1.',
    answer: 'One good answer:', answerCode: 'double max = Math.max(Math.abs(fl), Math.abs(bl));\nmax = Math.max(max, Math.abs(fr));\nmax = Math.max(max, Math.abs(br));\nmax = Math.max(max, 1.0);' },
  { kind: 'think', prompt: 'Your driver wants a "slow mode" for careful lining up while the right bumper is held. How could you add it?',
    answer: 'Multiply y, x and rx (or the four powers) by something like 0.4 when gamepad1.right_bumper is true, before setting the powers.' }
];
const robot = [
  'Write a test OpMode that spins one wheel at a time with four buttons. Check each wheel turns forward with positive power.',
  'Drive forward, then strafe, then turn. Does each move look clean? If strafing drifts, check directions and the roller X pattern.'
];
const mission = { title: 'Drive in any direction', text: 'With four numbers and three lines of math, the robot can slide, spin and drive at once. Learn the mix.' };
const judge = [
  { q: 'How does your drive code work?',
    a: 'We read three values from the gamepad: forward, strafe and turn. Each mecanum wheel\'s power is a sum or difference of those three. Then we divide all four by the biggest one so they stay between -1 and 1 and the direction stays right. We tested each wheel alone first to get the motor directions right.' }
];
const online = [
  { site: 'gm0: Mecanum TeleOp tutorial', url: 'https://gm0.org/en/latest/docs/software/tutorials/mecanum-drive.html',
    task: 'Read "Mecanum Physics" and "Deriving Mecanum Control Equations". Compare their final code to the code in this lesson.' },
  { site: 'FTCSim', url: 'https://ftcsim.org/',
    task: 'Drive a mecanum robot in the simulator. Try forward, strafe and turn at the same time, and watch how it moves.' }
];

export default { Read, Try, tryTitle: 'Mix the wheels', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
