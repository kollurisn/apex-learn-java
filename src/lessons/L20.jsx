// LESSON 20: Control: holding a motor at the right speed
import React, { useMemo, useRef, useState } from 'react';
import { Note, Button } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>Say a launcher wheel must spin at <b>3000 RPM</b>. Setting a power is not enough: the real speed changes with the battery, friction, and every time a game piece slows the wheel down. <b>Control</b> means the code keeps measuring and correcting.</p>
      <p>Everything starts with the <b>error</b>: the difference between where you want to be and where you are.</p>
      <CodeBlock code={`double error = target - current;   // e.g. 3000 - 2800 = 200`} />
      <p>Four ways to pick the power, from simple to smart:</p>
      <ul>
        <li><b>Open loop</b>: guess a power and never check. <code>power = 0.6;</code> Changes with the battery.</li>
        <li><b>Bang-bang</b>: full power if too slow, zero if too fast. Simple, but it wobbles above and below the target.</li>
        <li><b>P (proportional)</b>: power grows with the error. <code>power = kP * error;</code> Big error, big push; small error, small push. On its own, it usually settles a bit <b>below</b> the target.</li>
        <li><b>P + F (feedforward)</b>: start from a good guess for the target, and let P fix the rest. <code>power = kF * target + kP * error;</code></li>
      </ul>
      <CodeBlock code={`// runs every loop()
double current = launcher.getVelocity();      // ticks per second
double error = target - current;
double power = kF * target + kP * error;
launcher.setPower(Math.max(-1, Math.min(1, power)));`} />
      <Note>The full version is called <b>PID</b>: P looks at the error now, I at the error added up over time, D at how fast the error is changing. Many FTC mechanisms work well with just P and F. The SDK can also run a velocity loop inside the motor for you with <code>setVelocity</code>.</Note>
      <Note tone="warn">Tuning means changing kP a little at a time and watching. Too small: slow and short of the target. Too big: overshoot and wobble.</Note>
    </div>
  );
}

const MODES = [
  ['open', 'Open loop'], ['bang', 'Bang-bang'], ['p', 'P only'], ['pf', 'P + F']
];
const TARGET = 3000;

function simulate(mode, kP, volts) {
  const dt = 0.02, tau = 0.35, maxRpm = 6000 * volts / 13;
  let w = 0;
  const pts = [], seen = [];
  for (let k = 0; k <= 250; k++) {
    const t = k * dt;
    seen.push(w);
    const measured = seen[Math.max(0, seen.length - 1 - 3)];   // the speed reading lags a little
    const err = TARGET - measured;
    let u;
    if (mode === 'open') u = 0.5;                       // tuned once on a 13 V battery: 0.5 × 6000 = 3000
    else if (mode === 'bang') u = err > 0 ? 1 : 0;
    else if (mode === 'p') u = kP * err;
    else u = (TARGET / 6000) + kP * err;
    u = Math.max(-1, Math.min(1, u));
    w += ((u * maxRpm - w) / tau) * dt;
    if (Math.abs(t - 3) < dt / 2) w -= 700;             // a game piece goes through: the wheel slows
    pts.push([t, w]);
  }
  return pts;
}

function Try({ onDone }) {
  const [mode, setMode] = useState('open');
  const [kP, setKP] = useState(0.0008);
  const [volts, setVolts] = useState(13);
  const seen = useRef(new Set(['open']));
  const pts = useMemo(() => simulate(mode, kP, volts), [mode, kP, volts]);
  const pick = (m) => { setMode(m); seen.current.add(m); if (seen.current.size >= 4) onDone(); };
  const X = (t) => 30 + t * 54, Y = (w) => 150 - w / 30;
  const line = pts.map(([t, w]) => `${X(t).toFixed(1)},${Y(w).toFixed(1)}`).join(' ');
  const end = pts.slice(-25).reduce((s, p) => s + p[1], 0) / 25;
  const peak = Math.max(...pts.filter((p) => p[0] < 3).map((p) => p[1]));
  const code = mode === 'open' ? 'power = 0.5;'
    : mode === 'bang' ? 'if (current < target) power = 1;\nelse power = 0;'
    : mode === 'p' ? `power = ${kP.toFixed(4)} * (target - current);`
    : `power = target / 6000.0 + ${kP.toFixed(4)} * (target - current);`;
  return (
    <div>
      <p className="text-[15px] mb-2">Try <b>all four controllers</b>. At 3 seconds a game piece goes through and slows the wheel. Then lower the <b>battery</b> and see who still hits the target. Change <b>kP</b> for P and P+F.</p>
      <div className="flex flex-wrap gap-2 mb-2">
        {MODES.map(([m, n]) => <Button key={m} variant={mode === m ? 'primary' : 'quiet'} onClick={() => pick(m)}>{n}</Button>)}
      </div>
      <svg viewBox="0 0 310 170" className="w-full h-56 rounded-lg border border-mist mb-1" role="img" aria-label="wheel speed over time">
        {[0, 1000, 2000, 3000, 4000].map((v) => (
          <g key={v}><line x1="30" x2="300" y1={Y(v)} y2={Y(v)} stroke="#E3E6E4" /><text x="26" y={Y(v) + 3} fontSize="8" textAnchor="end">{v}</text></g>
        ))}
        {[0, 1, 2, 3, 4, 5].map((t) => <text key={t} x={X(t)} y="162" fontSize="8" textAnchor="middle">{t}s</text>)}
        <line x1="30" x2="300" y1={Y(TARGET)} y2={Y(TARGET)} stroke="#C9A227" strokeWidth="2" strokeDasharray="5 3" />
        <text x="298" y={Y(TARGET) - 4} fontSize="8" textAnchor="end">target 3000</text>
        <line x1={X(3)} x2={X(3)} y1="20" y2="150" stroke="#B92219" strokeDasharray="2 3" />
        <polyline points={line} fill="none" stroke="#1E2328" strokeWidth="2" />
      </svg>
      <div className="font-mono text-sm mb-2">peak before 3 s: {Math.round(peak)} RPM · at the end: {Math.round(end)} RPM ({end > TARGET ? '+' : ''}{Math.round(end - TARGET)})</div>
      <label className="block text-sm font-semibold">Battery: {volts.toFixed(1)} V</label>
      <input type="range" min="11.5" max="13.5" step="0.1" value={volts} onChange={(e) => setVolts(Number(e.target.value))} className="w-full mb-2" aria-label="battery" />
      <label className="block text-sm font-semibold">kP: <span className="font-mono">{kP.toFixed(4)}</span> {mode === 'open' || mode === 'bang' ? '(not used by this controller)' : ''}</label>
      <input type="range" min="0.0001" max="0.003" step="0.0001" value={kP} onChange={(e) => setKP(Number(e.target.value))} className="w-full mb-2" aria-label="kP" />
      <CodeBlock code={code} />
    </div>
  );
}

const quiz = [
  { q: 'The target is 3000 RPM and the wheel is at 2700 RPM. What is the error?', options: ['-300', '300', '5700', '0.9'], answer: 1,
    why: 'error = target - current = 3000 - 2700 = 300.' },
  { q: 'What does a P controller do when the error gets smaller?', options: ['Pushes harder', 'Pushes less', 'Stops checking', 'Switches to full power'], answer: 1,
    why: 'power = kP × error, so a smaller error gives a smaller push.' },
  { q: 'Why does open loop (a fixed power) miss the target when the battery is low?', options: ['It does not measure the speed, so it cannot correct', 'Open loop needs more kP', 'Low batteries spin faster', 'It is the wrong motor'], answer: 0,
    why: 'Open loop never looks at the speed. Less battery means less speed for the same power, and nothing fixes it.' },
  { q: 'What does feedforward (F) add?', options: ['A random number', 'A good starting guess of the power needed for the target', 'A timer', 'A second motor'], answer: 1,
    why: 'kF × target gives most of the power right away; P only has to fix the small leftover error.' },
  { q: 'You raise kP and the wheel now overshoots and wobbles. What should you do?', options: ['Raise kP more', 'Lower kP a little', 'Remove the encoder', 'Use bang-bang'], answer: 1,
    why: 'Too much kP over-reacts. Lower it in small steps until the wheel settles quickly without wobbling.' }
];
const keywords = [
  ['error', 'target minus current'],
  ['open loop', 'set a power and never check the result'],
  ['closed loop / feedback', 'measure, compare to the target, correct, again and again'],
  ['bang-bang', 'full power when below the target, zero when above'],
  ['kP', 'how hard the controller pushes for each unit of error'],
  ['feedforward (kF)', 'a starting guess of the power needed']
];
const mistakes = [
  'Writing current - target instead of target - current, so the controller pushes the wrong way.',
  'Changing kP by huge jumps instead of small steps.',
  'Forgetting to clamp the power to -1..1.',
  'Measuring speed in one unit (RPM) and the target in another (ticks per second).'
];
const remember = [
  'error = target - current.',
  'P: power = kP × error. P+F: power = kF × target + kP × error.',
  'Tune in small steps and watch a graph or telemetry.'
];
const practice = [
  { kind: 'predict', prompt: 'kP = 0.001, target 3000, current 2500. What power does a P controller give?',
    answer: 'error = 500, power = 0.001 × 500 = 0.5.' },
  { kind: 'predict', prompt: 'Same as above but with F: kF = 1/6000. What power now?',
    answer: 'kF × target = 3000/6000 = 0.5, plus kP × error = 0.5, total 1.0 (full power) until the error shrinks.' },
  { kind: 'write', prompt: 'Write a bang-bang controller for a launcher motor using launcher.getVelocity() and a target in ticks per second.',
    answer: 'One good answer:', answerCode: 'double current = launcher.getVelocity();\nif (current < target) {\n    launcher.setPower(1.0);\n} else {\n    launcher.setPower(0);\n}' },
  { kind: 'think', prompt: 'Why might the team wait until the launcher is "close enough" to the target speed before feeding a game piece?',
    answer: 'A shot at the wrong speed goes too short or too far. Checking that |target - current| is small (for example within 50 RPM) before feeding makes shots repeatable.' }
];
const robot = [
  'Show a motor\'s getVelocity() and its target in telemetry. Drop a game piece through the mechanism and watch the speed dip and recover.',
  'If your team uses a controller, find kP (and kF) in the code. Try a small change and describe what you see.'
];
const mission = { title: 'Hold the speed, no matter what', text: 'Batteries drain and game pieces slow the wheel. A control loop measures and corrects, again and again, so every shot is the same.' };
const judge = [
  { q: 'How do you keep your launcher at the right speed?',
    a: 'We use a closed-loop controller. Every loop we read the wheel speed from the encoder, compute the error from the target, and set power = feedforward + kP times the error. The feedforward gets us close right away and P fixes the rest, so it recovers quickly after each shot even when the battery is lower.' },
  { q: 'How did you tune it?',
    a: 'We started with kP very small and raised it in small steps while watching the speed in telemetry. We stopped just before it started to overshoot and wobble.' }
];
const online = [
  { site: 'gm0: Control Loops', url: 'https://gm0.org/en/latest/docs/software/concepts/control-loops.html',
    task: 'Read "What is Error?" and the PID section. Find which term the page says is the least important for FTC.' },
  { site: 'CodingBat Warmup-1', url: 'https://codingbat.com/java/Warmup-1',
    task: 'Solve 3 problems that use Math.abs or comparisons. You will use the same ideas to check "close enough to the target".' }
];

export default { Read, Try, tryTitle: 'Controller race', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
