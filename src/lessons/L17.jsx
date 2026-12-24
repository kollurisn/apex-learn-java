// LESSON 17: Sensors
import React, { useRef, useState } from 'react';
import { Note, Button } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>Motors and servos let the robot <b>act</b>. Sensors let it <b>notice</b>. The pattern is always the same: <b>read</b> a value, then <b>decide</b> with an <code>if</code>.</p>
      <p><b>Touch sensor</b>: is it pressed? A <code>boolean</code>. Great as a "limit switch" so an arm never goes too far.</p>
      <CodeBlock code={`TouchSensor limit = hardwareMap.get(TouchSensor.class, "arm_limit");

if (limit.isPressed()) {
    arm.setPower(0);          // reached the end: stop
}`} />
      <p><b>Distance sensor</b>: how far away is something? A <code>double</code>, in the unit you ask for.</p>
      <CodeBlock code={`DistanceSensor dist = hardwareMap.get(DistanceSensor.class, "front_dist");
double cm = dist.getDistance(DistanceUnit.CM);
if (cm < 10) drive.setPower(0);   // close to the wall`} />
      <p><b>Color sensor</b>: how much red, green and blue light comes back. Compare the numbers to decide what color something is.</p>
      <CodeBlock code={`ColorSensor color = hardwareMap.get(ColorSensor.class, "color");
if (color.blue() > color.red()) { /* looks blue */ }`} />
      <p><b>IMU</b> (built into the Control Hub): which way is the robot facing? The <b>heading</b> (yaw) is in degrees.</p>
      <CodeBlock code={`IMU imu = hardwareMap.get(IMU.class, "imu");
// (in init: tell the IMU how the hub is mounted, then imu.resetYaw())
double heading = imu.getRobotYawPitchRollAngles().getYaw(AngleUnit.DEGREES);`} />
      <Note>Always show sensor values in telemetry first. Seeing the real numbers on the Driver Hub tells you what "close" or "blue" means for <i>your</i> robot, under <i>your</i> lights.</Note>
    </div>
  );
}

function Try({ onDone }) {
  const [pressed, setPressed] = useState(false);
  const [cm, setCm] = useState(40);
  const [rgb, setRgb] = useState([120, 110, 90]);
  const [heading, setHeading] = useState(0);
  const seen = useRef({ t: false, d: false, c: false, i: false, done: false });
  const mark = (k) => { seen.current[k] = true; const s = seen.current; if (s.t && s.d && s.c && s.i && !s.done) { s.done = true; onDone(); } };
  const SAMPLES = [['red piece', [420, 130, 110]], ['blue piece', [90, 160, 430]], ['nothing', [120, 110, 90]]];
  const what = rgb[2] > rgb[0] * 1.5 ? 'BLUE' : rgb[0] > rgb[2] * 1.5 ? 'RED' : 'none';
  return (
    <div>
      <p className="text-[15px] mb-2">Try all <b>four sensors</b>. Watch the telemetry: that is what your code would see.</p>
      <div className="grid sm:grid-cols-2 gap-3 mb-3">
        <div className="rounded-xl border border-mist p-3">
          <div className="font-semibold mb-1">Touch</div>
          <button onPointerDown={() => { setPressed(true); mark('t'); }} onPointerUp={() => setPressed(false)} onPointerLeave={() => setPressed(false)}
            className={`w-full min-h-14 rounded-lg font-semibold ${pressed ? 'bg-red text-white' : 'bg-mist'}`}>{pressed ? 'PRESSED' : 'Hold to press'}</button>
          <div className="text-sm mt-1">{pressed ? 'arm stops' : 'arm can move'}</div>
        </div>
        <div className="rounded-xl border border-mist p-3">
          <div className="font-semibold mb-1">Distance</div>
          <svg viewBox="0 0 200 40" className="w-full h-10" aria-hidden="true">
            <rect x="190" y="0" width="10" height="40" fill="#5B6670" />
            <rect x={190 - 10 - cm * 1.4} y="10" width="20" height="20" rx="3" fill={cm < 10 ? '#B92219' : '#1E2328'} />
          </svg>
          <input type="range" min="2" max="120" value={cm} onChange={(e) => { setCm(Number(e.target.value)); mark('d'); }} className="w-full" aria-label="distance" />
        </div>
        <div className="rounded-xl border border-mist p-3">
          <div className="font-semibold mb-1">Color</div>
          <div className="flex flex-wrap gap-2">
            {SAMPLES.map(([n, v]) => <Button key={n} variant="quiet" onClick={() => { setRgb(v); mark('c'); }}>{n}</Button>)}
          </div>
          <div className="mt-2 h-6 rounded" style={{ background: `rgb(${rgb.map((x) => Math.min(255, x / 2)).join(',')})` }} />
        </div>
        <div className="rounded-xl border border-mist p-3">
          <div className="font-semibold mb-1">IMU heading</div>
          <div className="flex items-center gap-2">
            <svg viewBox="-30 -30 60 60" className="w-16 h-16 shrink-0" aria-hidden="true">
              <circle r="28" fill="#EEF0EF" />
              <g transform={`rotate(${-heading})`}><rect x="-12" y="-14" width="24" height="28" rx="3" fill="#1E2328" /><path d="M0 -22 L6 -12 L-6 -12 Z" fill="#B92219" /></g>
            </svg>
            <input type="range" min="-180" max="180" value={heading} onChange={(e) => { setHeading(Number(e.target.value)); mark('i'); }} className="w-full" aria-label="heading" />
          </div>
          <div className="text-xs text-steel">Turning left (counterclockwise) makes the heading go up.</div>
        </div>
      </div>
      <div className="rounded-xl bg-ink text-white p-3 font-mono text-[13px] space-y-1 mb-2">
        <div className="text-white/60 text-xs">Driver Hub telemetry</div>
        <div>Touch pressed: {String(pressed)}</div>
        <div>Distance cm: {cm.toFixed(1)}{cm < 10 ? '  → STOP' : ''}</div>
        <div>Color r/g/b: {rgb.join(' / ')}  → {what}</div>
        <div>Heading: {heading.toFixed(1)}°</div>
      </div>
    </div>
  );
}

const quiz = [
  { q: 'What type of value does touchSensor.isPressed() give?', options: ['double', 'boolean (true or false)', 'String', 'int from 0 to 100'], answer: 1,
    why: 'A touch sensor is either pressed or not, so it gives true or false.' },
  { q: 'An arm motor should stop when it hits its limit switch. Which code does that?', options: ['if (limit.isPressed()) arm.setPower(0);', 'if (arm.isPressed()) limit.setPower(0);', 'limit.setPower(0);', 'arm.setPower(limit);'], answer: 0,
    why: 'Read the sensor, then decide: if the switch is pressed, set the arm power to 0.' },
  { q: 'Which sensor tells the robot which way it is facing?', options: ['Touch sensor', 'Color sensor', 'IMU', 'Distance sensor'], answer: 2,
    why: 'The IMU inside the Control Hub measures turning. Its yaw is the robot\'s heading in degrees.' },
  { q: 'The color sensor reads red 90, green 160, blue 430. What is it most likely looking at?', options: ['Something red', 'Something blue', 'Nothing', 'A wall'], answer: 1,
    why: 'Much more blue light comes back than red, so it is most likely blue.' },
  { q: 'Why show sensor values in telemetry before writing the if?', options: ['Telemetry makes sensors more accurate', 'To see the real numbers on your robot, so you choose good thresholds', 'Java needs it', 'It saves battery'], answer: 1,
    why: 'Real readings under your lights tell you what number means "close" or "blue" for your robot.' }
];
const keywords = [
  ['sensor', 'a device that measures something about the world'],
  ['isPressed()', 'touch sensor: true when pressed'],
  ['getDistance(DistanceUnit.CM)', 'distance sensor reading in cm'],
  ['red() / green() / blue()', 'how much of each color the color sensor sees'],
  ['IMU / heading (yaw)', 'which way the robot faces, in degrees'],
  ['threshold', 'the number you compare a reading to, like 10 cm']
];
const mistakes = [
  'Guessing a threshold instead of reading real values in telemetry first.',
  'Using == with a double reading (it is almost never exactly equal). Use < or >.',
  'Forgetting that lighting changes color readings between your shop and the competition.',
  'Not resetting the IMU heading at the start, so "0" means some old direction.'
];
const remember = [
  'Read a value, then decide with an if.',
  'Telemetry first, threshold second.',
  'Touch = boolean, distance = double, IMU = heading in degrees.'
];
const practice = [
  { kind: 'write', prompt: 'Drive forward at power 0.4 until the distance sensor reads less than 15 cm, then stop. Write it for loop().',
    answer: 'One good answer:', answerCode: 'double cm = dist.getDistance(DistanceUnit.CM);\nif (cm < 15) {\n    drive.setPower(0);\n} else {\n    drive.setPower(0.4);\n}' },
  { kind: 'fix', prompt: 'The robot never stops. Why?', code: 'if (dist.getDistance(DistanceUnit.CM) == 10.0) {\n    drive.setPower(0);\n}',
    answer: 'The reading is a double like 9.87 or 10.04; it is almost never exactly 10.0, so the if is almost never true. Use < 10 instead of == 10.0.' },
  { kind: 'think', prompt: 'Your arm uses encoder ticks to stop at the top, but sometimes the count drifts. How could a touch sensor help?',
    answer: 'Put a limit switch at the bottom (or top). When it is pressed, stop the motor and reset the encoder to 0. That gives a true starting point every time and protects the arm.' },
  { kind: 'predict', prompt: 'The robot faces heading 0°, then turns left a quarter turn. About what heading does the IMU show?',
    answer: 'About +90°. In the FTC robot coordinate system, turning left (counterclockwise) makes yaw go up.' }
];
const robot = [
  'Make a "sensor test" OpMode that shows every sensor on your robot in telemetry.',
  'Write down real readings: distance to a wall at 10 cm and 30 cm, color values for each game piece, heading after a quarter turn.'
];
const mission = { title: 'Give the robot senses', text: 'A robot that can feel, see distance, see color and know its heading can make its own decisions.' };
const judge = [
  { q: 'What sensors do you use, and why?',
    a: 'We use the IMU for heading so our autonomous turns are accurate, and a limit switch so the arm cannot drive past its end and break. We picked every threshold by first showing the real sensor values in telemetry on our own robot.' }
];
const online = [
  { site: 'FTC Docs: Universal IMU Interface', url: 'https://ftc-docs.firstinspires.org/programming_resources/imu/imu.html',
    task: 'Read the introduction and find the three ways to tell the IMU how the hub is mounted. Which one matches your robot?' },
  { site: 'REV Hello Robot: OnBot Java (touch sensor)', url: 'https://docs.revrobotics.com/duo-control/hello-robot-java',
    task: 'Open "Programming Touch Sensors" from the list and find how they show the touch sensor in telemetry.' }
];

export default { Read, Try, tryTitle: 'Sensor lab', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
