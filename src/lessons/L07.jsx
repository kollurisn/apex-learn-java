// LESSON 7: The gamepad
import React, { useEffect, useRef, useState } from 'react';
import { Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>The gamepad tells the robot what your hands are doing. The robot reads it every time <code>loop()</code> runs.</p>
      <ul>
        <li>Each <b>stick</b> gives two numbers from <b>-1 to 1</b>: <code>gamepad1.left_stick_x</code> (left and right) and <code>gamepad1.left_stick_y</code> (up and down). In the middle, both are 0.</li>
        <li><b>Buttons</b> like <code>gamepad1.a</code> are a <code>boolean</code>: <code>true</code> while pressed, <code>false</code> when not.</li>
        <li><b>Triggers</b> like <code>gamepad1.right_trigger</code> go from <b>0</b> (not pressed) to <b>1</b> (pressed all the way).</li>
        <li>Other buttons work like <code>a</code>: <code>b</code>, <code>x</code>, <code>y</code>, <code>dpad_up</code>, <code>left_bumper</code> and more.</li>
      </ul>
      <p><b>The surprise:</b> pushing a stick <b>up</b> gives <b>-1</b>, not +1. Down gives +1. That is why robot code so often has a minus sign:</p>
      <CodeBlock code={`double power = -gamepad1.left_stick_y;   // up on the stick = drive forward
motor.setPower(power);`} />
      <p><code>gamepad1</code> is the first driver's gamepad. The second driver uses <code>gamepad2</code>, which works the same way. Many teams let driver 1 drive and driver 2 run the arm, intake or shooter.</p>
      <Note>Without the minus sign, pushing up makes the robot drive backward. Try it in step 2!</Note>
    </div>
  );
}

const clamp = (v) => Math.max(-1, Math.min(1, v));
const f2 = (v) => (Math.abs(v) < 0.005 ? '0.00' : v.toFixed(2));

function Try({ onDone }) {
  const [stick, setStick] = useState({ x: 0, y: 0 });
  const [minus, setMinus] = useState(true);
  const [a, setA] = useState(false);
  const [trig, setTrig] = useState(0);
  const [pos, setPos] = useState(50);        // robot position on the track, 0..100
  const dragging = useRef(false);
  const pad = useRef(null);
  const tried = useRef({ up: false, flip: false });
  const power = minus ? -stick.y : stick.y;

  // move the little robot: power 1 = 30% of the track per second
  useEffect(() => {
    const id = setInterval(() => setPos((p) => Math.max(0, Math.min(100, p - power * 3))), 100);
    return () => clearInterval(id);
  }, [power]);

  useEffect(() => {
    if (stick.y < -0.6) tried.current.up = true;
    if (stick.y < -0.6 && !minus) tried.current.flip = true;
    if (tried.current.up && tried.current.flip && !tried.current.done) { tried.current.done = true; onDone(); }
  }, [stick, minus, onDone]);

  const move = (e) => {
    if (!dragging.current || !pad.current) return;
    const r = pad.current.getBoundingClientRect();
    const R = r.width / 2;
    let x = (e.clientX - r.left - R) / (R - 22);
    let y = (e.clientY - r.top - R) / (R - 22);
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    setStick({ x: clamp(x), y: clamp(y) });
  };
  const end = () => { dragging.current = false; setStick({ x: 0, y: 0 }); };

  const size = 180;
  return (
    <div>
      <p className="text-[15px] mb-3">Drag the stick. Push it <b>up</b> and watch the numbers. Then turn the minus sign <b>off</b> and push up again.</p>
      <div className="flex flex-wrap items-start gap-4 mb-3">
        <div ref={pad} className="relative rounded-full bg-ink touch-none select-none shrink-0" style={{ width: size, height: size }}
          onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
          onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
          <div className="absolute inset-4 rounded-full border border-white/20" />
          <div className="absolute text-white/50 text-xs left-1/2 -translate-x-1/2 top-1">UP</div>
          <div className="absolute w-14 h-14 rounded-full bg-steel border-4 border-white/80 shadow-lg"
            style={{ left: size / 2 - 28 + stick.x * (size / 2 - 22), top: size / 2 - 28 + stick.y * (size / 2 - 22) }} />
        </div>
        <div className="flex-1 min-w-40 font-mono text-[15px] space-y-1">
          <div>left_stick_x = <b>{f2(stick.x)}</b></div>
          <div>left_stick_y = <b className={stick.y < -0.05 ? 'text-brand' : ''}>{f2(stick.y)}</b></div>
          <div>a = <b>{String(a)}</b></div>
          <div>right_trigger = <b>{f2(trig)}</b></div>
          <button onPointerDown={() => setA(true)} onPointerUp={() => setA(false)} onPointerLeave={() => setA(false)}
            className={`mt-2 w-12 h-12 rounded-full font-bold text-lg touch-none select-none ${a ? 'bg-leaf text-white' : 'bg-leaf/20 text-leaf border-2 border-leaf'}`}>A</button>
          <label className="block text-sm font-sans mt-2">Trigger
            <input type="range" min="0" max="1" step="0.01" value={trig} onChange={(e) => setTrig(Number(e.target.value))} className="w-full" />
          </label>
        </div>
      </div>

      <button onClick={() => setMinus(!minus)} aria-pressed={minus}
        className={`w-full min-h-12 px-3 rounded-lg border font-semibold flex items-center justify-between mb-2 ${minus ? 'bg-ink text-white border-ink' : 'bg-gold/20 border-gold'}`}>
        <span>Minus sign is {minus ? 'ON' : 'OFF'}</span><span className="text-sm font-normal">tap to switch</span>
      </button>
      <CodeBlock code={`double power = ${minus ? '-' : ''}gamepad1.left_stick_y;   // power = ${f2(power)}
motor.setPower(power);`} />

      <div className="relative h-14 rounded-lg bg-field border border-mist overflow-hidden mb-2">
        <div className="absolute inset-y-0 left-2 flex items-center text-xs text-steel">back</div>
        <div className="absolute inset-y-0 right-2 flex items-center text-xs text-steel">forward</div>
        <div className="absolute top-2 w-12 h-10 rounded-md bg-brand text-white text-xs font-bold flex items-center justify-center transition-all duration-100"
          style={{ left: `calc(${(100 - pos) / 100} * (100% - 48px))` }}>ROBOT</div>
      </div>
      <p className="text-[15px] min-h-12">
        {power > 0.05 ? 'The robot drives forward.' : power < -0.05 ? 'The robot drives BACKWARD.' : 'The robot is stopped.'}
        {stick.y < -0.6 && !minus && ' You pushed UP, but it went backward: that is the missing minus sign bug!'}
      </p>
    </div>
  );
}

const quiz = [
  { q: 'You push the left stick all the way UP. What is gamepad1.left_stick_y?', options: ['1', '-1', '0', '100'], answer: 1,
    why: 'Up on a stick is -1. Down is +1. That surprises almost everyone the first time.' },
  { q: 'What type of value is gamepad1.a?', options: ['int', 'double', 'boolean', 'String'], answer: 2,
    why: 'A button is either pressed (true) or not pressed (false), so it is a boolean.' },
  { q: 'The stick is pushed HALFWAY DOWN. What is in power?', code: 'double power = -gamepad1.left_stick_y;', options: ['0.5', '-0.5', '1', '0'], answer: 1,
    why: 'Halfway down makes left_stick_y = 0.5. The minus sign turns it into -0.5, so the robot backs up slowly.' },
  { q: 'What numbers can a trigger give?', options: ['-1 to 1', '0 to 1', '0 to 100', 'Only true or false'], answer: 1,
    why: 'A trigger goes from 0 (not pressed) to 1 (pressed all the way). It never goes negative.' },
  { q: 'Find the bug: the robot drives BACKWARD when the driver pushes the stick up. What is the fix?', code: 'motor.setPower(gamepad1.left_stick_y);', options: ['Use gamepad2 instead', 'Add a minus sign: -gamepad1.left_stick_y', 'Use left_stick_x', 'Put the line in init()'], answer: 1,
    why: 'Up is -1, so without a minus sign "up" means negative power, which is backward. The minus sign flips it.' }
];

const keywords = [
  ['gamepad1 / gamepad2', 'the first and second driver\'s gamepads'],
  ['left_stick_x', 'left and right on the left stick: -1 (left) to 1 (right)'],
  ['left_stick_y', 'up and down on the left stick: -1 (UP) to 1 (down)'],
  ['a, b, x, y', 'buttons: true while pressed'],
  ['right_trigger', 'how far the trigger is pressed: 0 to 1']
];
const mistakes = [
  'Forgetting the minus sign on the y stick, so "up" drives backward.',
  'Trying to put a button (boolean) into a double: double x = gamepad1.a; does not build.',
  'Using gamepad1 when the second driver should control that part (gamepad2).'
];
const remember = [
  'Sticks: -1 to 1. Triggers: 0 to 1. Buttons: true or false.',
  'Stick UP is -1, so write -gamepad1.left_stick_y to drive forward.',
  'The robot reads the gamepad every time loop() runs.'
];

const practice = [
  { kind: 'predict', prompt: 'The RIGHT stick is pushed all the way to the LEFT. What is gamepad1.right_stick_x?',
    answer: '-1. For x, left is -1 and right is 1. (Only y is "upside down".)' },
  { kind: 'predict', prompt: 'The left stick is pushed all the way UP. What is in power?', code: 'double power = -gamepad1.left_stick_y * 0.5;',
    hint: 'First find left_stick_y, then the minus sign, then × 0.5.',
    answer: '0.5. Stick up is -1; the minus makes it 1; times 0.5 gives 0.5. This is a common "slow mode" trick.' },
  { kind: 'write', prompt: 'Write one line that makes a motor run BACKWARD as the LEFT trigger is pressed (more press = faster).',
    hint: 'Triggers are 0 to 1. Backward means negative power.',
    answer: 'Use the trigger value with a minus sign:', answerCode: 'motor.setPower(-gamepad1.left_trigger);' },
  { kind: 'write', prompt: 'Write the telemetry lines that show both numbers of the left stick on the Driver Hub.',
    answer: 'One line for each value:', answerCode: 'telemetry.addData("Left X", gamepad1.left_stick_x);\ntelemetry.addData("Left Y", gamepad1.left_stick_y);' },
  { kind: 'fix', prompt: 'This line will not build. Why?', code: 'double shoot = gamepad1.a;',
    hint: 'What type is a button?',
    answer: 'gamepad1.a is a boolean (true/false), not a number. Use boolean shoot = gamepad1.a; instead.' }
];
const robot = [
  'Make an OpMode that shows all four stick values and the A button in telemetry. Move each stick and write down the numbers you see.',
  'Check with your own eyes: does pushing a stick UP really show a negative number?',
  'Ask your drivers which controls are on gamepad1 and which are on gamepad2.'
];

const mission = { title: 'Hand the robot to the drivers', text: 'When the driver pushes the stick forward, the robot must drive forward, not backward! Find out how the gamepad talks to the code.' };
const judge = [
  { q: 'How do the drivers\' controls turn into robot movement?',
    a: 'Every time loop() runs, the code reads the gamepad. Sticks give numbers from -1 to 1 and buttons give true or false. We turn those into motor powers. Pushing a stick up gives -1, so we flip the sign to drive forward. We can also scale the numbers, like half power for careful moves.' }
];

const online = [
  { site: 'FTCSim: free FTC robot simulator', url: 'https://ftcsim.org/',
    task: 'Open the FTC Movement course and drive the robot. If the program reads gamepad1 left stick Y, check whether there is a minus sign in front of it. Now you know why!' }
];

export default { Read, Try, tryTitle: 'Drive with a gamepad', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
