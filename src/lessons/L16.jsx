// LESSON 16: Servos
import React, { useEffect, useRef, useState } from 'react';
import { Note, Button } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>A <b>servo</b> is a small motor with a built-in brain: you tell it a <b>position</b> and it goes there and holds. Servos are great for claws, wrists, gates and flippers.</p>
      <p>Positions are numbers from <code>0.0</code> to <code>1.0</code>. They are not degrees! Each servo turns its whole range across those numbers. Many servos turn about 180° to 300°, depending on the model and its settings.</p>
      <CodeBlock code={`Servo claw = hardwareMap.get(Servo.class, "claw");

claw.setPosition(0.0);   // one end
claw.setPosition(0.5);   // the middle
claw.setPosition(1.0);   // the other end`} />
      <p><b>Name your positions.</b> Find the right numbers on the real robot, then store them as constants so nobody has to remember "was open 0.32 or 0.38?":</p>
      <CodeBlock code={`static final double CLAW_OPEN = 0.35;
static final double CLAW_CLOSED = 0.62;

if (gamepad2.a) claw.setPosition(CLAW_CLOSED);
if (gamepad2.b) claw.setPosition(CLAW_OPEN);`} />
      <p><b>Continuous rotation servos</b> (CRServo) are different: they spin like a little motor. You give them a <b>power</b> from -1.0 to 1.0, not a position:</p>
      <CodeBlock code={`CRServo roller = hardwareMap.get(CRServo.class, "roller");
roller.setPower(1.0);    // spin
roller.setPower(0);      // stop`} />
      <Note tone="warn">Do not push a servo into something solid (like a closed claw squeezing too hard). It keeps trying to reach its position, gets hot, and can break. Pick a closed position that just grips.</Note>
      <Note>setPosition only sends a target. The code goes straight on to the next line while the servo is still moving, so give it time before the next step depends on it.</Note>
    </div>
  );
}

function Try({ onDone }) {
  const [range, setRange] = useState(270);
  const [target, setTarget] = useState(0.5);
  const [pos, setPos] = useState(0.5);
  const [open, setOpen] = useState(0.35);
  const [closed, setClosed] = useState(0.62);
  const [cr, setCr] = useState(0);
  const [spin, setSpin] = useState(0);
  const seen = useRef({ low: false, high: false, preset: false, cr: false, done: false });
  const st = useRef({ target, cr }); st.current = { target, cr };
  useEffect(() => {
    const id = setInterval(() => {
      setPos((p) => { const e = st.current.target - p; return Math.abs(e) < 0.004 ? st.current.target : p + Math.sign(e) * Math.min(Math.abs(e), 0.025); });
      setSpin((a) => (a + st.current.cr * 18) % 360);
    }, 40);
    return () => clearInterval(id);
  }, []);
  const check = () => { const s = seen.current; if (s.low && s.high && s.preset && s.cr && !s.done) { s.done = true; onDone(); } };
  const go = (v) => { setTarget(v); if (v <= 0.1) seen.current.low = true; if (v >= 0.9) seen.current.high = true; check(); };
  const deg = pos * range - range / 2;
  const gap = Math.max(0, (1 - pos) * 34);
  return (
    <div>
      <p className="text-[15px] mb-2">Move the servo to <b>both ends</b>, use the <b>OPEN / CLOSED</b> buttons, and spin the <b>CRServo</b>. Change the servo's range and see how the same number gives a different angle.</p>
      <div className="grid sm:grid-cols-2 gap-3 mb-3">
        <div className="rounded-xl border border-mist p-2">
          <svg viewBox="-60 -60 120 80" className="w-full h-40" aria-hidden="true">
            <path d={arc(range)} fill="#EEF0EF" stroke="#C9CFCC" />
            <g transform={`rotate(${deg})`}>
              <rect x="-4" y="-50" width="8" height="50" rx="4" fill="#B92219" />
            </g>
            <circle r="8" fill="#1E2328" />
          </svg>
          <div className="font-mono text-sm text-center">position {pos.toFixed(2)} → about {Math.round(pos * range)}° of {range}°</div>
        </div>
        <div className="rounded-xl border border-mist p-2">
          <svg viewBox="-60 -50 120 80" className="w-full h-40" aria-hidden="true">
            <rect x="-8" y="10" width="16" height="22" fill="#5B6670" />
            <rect x={-10 - gap} y="-30" width="10" height="42" rx="3" fill="#1E2328" />
            <rect x={gap} y="-30" width="10" height="42" rx="3" fill="#1E2328" />
          </svg>
          <div className="text-sm text-center">claw (same servo)</div>
        </div>
      </div>
      <label className="block text-sm font-semibold">claw.setPosition(<span className="font-mono">{target.toFixed(2)}</span>)</label>
      <input type="range" min="0" max="1" step="0.01" value={target} onChange={(e) => go(Number(e.target.value))} className="w-full mb-2" aria-label="servo position" />
      <div className="flex flex-wrap gap-2 mb-2">
        <Button variant="quiet" onClick={() => { go(open); seen.current.preset = true; check(); }}>OPEN ({open.toFixed(2)})</Button>
        <Button variant="quiet" onClick={() => { go(closed); seen.current.preset = true; check(); }}>CLOSED ({closed.toFixed(2)})</Button>
        <Button variant="quiet" onClick={() => setOpen(target)}>Save as OPEN</Button>
        <Button variant="quiet" onClick={() => setClosed(target)}>Save as CLOSED</Button>
      </div>
      <label className="block text-sm font-semibold">Servo range: {range}°</label>
      <input type="range" min="90" max="300" step="10" value={range} onChange={(e) => setRange(Number(e.target.value))} className="w-full mb-3" aria-label="servo range" />
      <div className="rounded-lg border border-mist p-3 mb-2 flex items-center gap-3">
        <svg viewBox="-30 -30 60 60" className="w-16 h-16 shrink-0" aria-hidden="true">
          <g transform={`rotate(${spin})`}><circle r="26" fill="#EEF0EF" stroke="#1E2328" strokeWidth="3" /><line y2="-24" stroke="#B92219" strokeWidth="5" /></g>
        </svg>
        <div className="flex-1">
          <label className="block text-sm font-semibold">roller.setPower(<span className="font-mono">{cr.toFixed(2)}</span>) — CRServo</label>
          <input type="range" min="-1" max="1" step="0.1" value={cr} onChange={(e) => { setCr(Number(e.target.value)); if (Math.abs(Number(e.target.value)) > 0.2) { seen.current.cr = true; check(); } }} className="w-full" aria-label="crservo power" />
        </div>
      </div>
      <CodeBlock code={`static final double CLAW_OPEN = ${open.toFixed(2)};\nstatic final double CLAW_CLOSED = ${closed.toFixed(2)};\nclaw.setPosition(${target.toFixed(2)});\nroller.setPower(${cr.toFixed(1)});`} />
    </div>
  );
}
function arc(range) {
  const r = 52, a0 = (-range / 2 - 90) * Math.PI / 180, a1 = (range / 2 - 90) * Math.PI / 180;
  const big = range > 180 ? 1 : 0;
  return `M0 0 L${r * Math.cos(a0)} ${r * Math.sin(a0)} A${r} ${r} 0 ${big} 1 ${r * Math.cos(a1)} ${r * Math.sin(a1)} Z`;
}

const quiz = [
  { q: 'What numbers does servo.setPosition(...) use?', options: ['0 to 180 degrees', '0.0 to 1.0', '-1.0 to 1.0', '0 to 100 percent'], answer: 1,
    why: 'A regular servo takes a position from 0.0 to 1.0, spread across its whole range of turning.' },
  { q: 'Which kind of servo do you give a power, like a small motor?', options: ['A regular servo', 'A continuous rotation servo (CRServo)', 'Any servo at position 1.0', 'None'], answer: 1,
    why: 'A CRServo spins. setPower(1.0) spins it one way, -1.0 the other, 0 stops it.' },
  { q: 'Why store positions as constants like CLAW_OPEN = 0.35?', options: ['It makes the servo faster', 'One clear name, one place to change the number', 'Java needs it', 'To save battery'], answer: 1,
    why: 'Named constants make the code readable and let you tune a value in one place.' },
  { q: 'Two servos are the same model but one is set to a 180° range and the other to 300°. What happens with setPosition(0.5)?', options: ['Both turn to 90°', 'Each goes to the middle of its own range, so the angles differ', 'Both turn to 150°', 'Nothing'], answer: 1,
    why: '0.5 means "middle of the range". Middle of 180° is 90°; middle of 300° is 150°.' },
  { q: 'The claw servo gets warm and buzzes while it holds a game piece. What is a likely cause?', options: ['The closed position pushes the claw into something solid', 'The battery is too full', 'Telemetry is on', 'The servo is a CRServo'], answer: 0,
    why: 'It keeps trying to reach a position it cannot reach. Choose a closed position that just grips.' }
];
const keywords = [
  ['servo', 'a motor that goes to a position and holds'],
  ['setPosition(p)', 'move a servo to p, from 0.0 to 1.0'],
  ['range', 'how far the servo turns from 0.0 to 1.0'],
  ['CRServo', 'a servo that spins; takes setPower(-1.0 to 1.0)'],
  ['static final', 'a constant: a value that never changes while the program runs']
];
const mistakes = [
  'Thinking setPosition(90) means 90 degrees. Positions go from 0.0 to 1.0.',
  'Configuring a CRServo as a regular Servo (or the other way around).',
  'Squeezing a claw so hard that the servo stalls and heats up.',
  'Starting the next step before the servo has had time to move.'
];
const remember = [
  'Servo: setPosition(0.0 to 1.0). CRServo: setPower(-1.0 to 1.0).',
  'Find the numbers on the robot, then name them as constants.',
  'Do not make a servo push against something solid.'
];
const practice = [
  { kind: 'predict', prompt: 'A servo turns 300° across 0.0 to 1.0. About how many degrees is setPosition(0.25)?',
    answer: 'About 75°: a quarter of 300°.' },
  { kind: 'write', prompt: 'Write code so gamepad2.x opens the gate (0.1) and gamepad2.y closes it (0.7). Use constants.',
    answer: 'One good answer:', answerCode: 'static final double GATE_OPEN = 0.1;\nstatic final double GATE_CLOSED = 0.7;\n\nif (gamepad2.x) gate.setPosition(GATE_OPEN);\nif (gamepad2.y) gate.setPosition(GATE_CLOSED);' },
  { kind: 'write', prompt: 'A CRServo intake should spin in while the right bumper is held, spin out while the left bumper is held, and stop otherwise.',
    answer: 'One good answer:', answerCode: 'if (gamepad1.right_bumper) intake.setPower(1.0);\nelse if (gamepad1.left_bumper) intake.setPower(-1.0);\nelse intake.setPower(0);' },
  { kind: 'think', prompt: 'Your team replaced a broken claw servo with a new one of the same model, and now OPEN and CLOSED are wrong. Why, and what do you do?',
    answer: 'The new servo\'s horn sits at a slightly different angle on its gear, so the same numbers point somewhere else. Re-find OPEN and CLOSED on the robot and update the constants in one place.' }
];
const robot = [
  'Show a servo\'s position in telemetry while a gamepad button nudges it up and down by 0.01. Find the best OPEN and CLOSED numbers.',
  'Check in the configuration whether each servo is set up as a Servo or a Continuous Rotation Servo.'
];
const mission = { title: 'Grab, flip and hold', text: 'Servos move to exact positions and stay there. Learn to find, name and use those positions.' };
const judge = [
  { q: 'How did you pick your servo positions?',
    a: 'We use a test OpMode that nudges the servo with the gamepad and shows its position on the Driver Hub. When it looks right on the robot, we write that number down and store it as a named constant like CLAW_OPEN, so we only change it in one place.' }
];
const online = [
  { site: 'REV Hello Robot: programming servos (Java)', url: 'https://docs.revrobotics.com/duo-control/hello-robot-java/part-1/programming-servos',
    task: 'Read the servo basics and "Using a Gamepad with a Servo". Find how they make one button set a position.' }
];

export default { Read, Try, tryTitle: 'Servo lab', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
