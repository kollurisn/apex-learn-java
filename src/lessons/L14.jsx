// LESSON 14: The config file and hardwareMap
import React, { useState } from 'react';
import { Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>Before code can move a motor, it has to <b>find</b> the motor. That happens in two places that must agree with each other.</p>
      <p><b>1. The configuration file</b> (on the Driver Hub: <i>⋮ menu → Configure Robot</i>). Here you tell the Control Hub what is plugged into each port and give every device a <b>name</b>:</p>
      <CodeBlock code={`Control Hub
  Motors:   port 0  →  left_drive    (DC motor)
            port 1  →  right_drive   (DC motor)
  Servos:   port 0  →  claw          (Servo)
  I2C bus 0: imu`} />
      <p>Save the configuration and make sure it is the <b>active</b> one (its name shows on the Driver Hub main screen).</p>
      <p><b>2. hardwareMap in your code.</b> In <code>init()</code>, you ask the <code>hardwareMap</code> for each device by its <b>type</b> and its <b>exact name</b>:</p>
      <CodeBlock code={`DcMotor leftDrive;
Servo claw;

@Override
public void init() {
    leftDrive = hardwareMap.get(DcMotor.class, "left_drive");
    claw = hardwareMap.get(Servo.class, "claw");
}`} />
      <ul>
        <li>The name in quotes must match the configuration <b>exactly</b>, letter for letter. Capital letters count: <code>"Claw"</code> is not <code>"claw"</code>.</li>
        <li>The type (<code>DcMotor.class</code>, <code>Servo.class</code>, ...) must match the kind of device configured on that port.</li>
        <li>The variable name in Java (<code>leftDrive</code>) can be different from the configured name (<code>"left_drive"</code>). Only the text in quotes has to match.</li>
      </ul>
      <Note tone="warn">If a name does not match, the OpMode stops at INIT with an error like <i>"Unable to find a hardware device with name ..."</i>. This is the most common error for new programmers, and now you know how to fix it!</Note>
    </div>
  );
}

const DEVICES = [
  { port: 'Motor port 0', kind: 'DcMotor', name: 'left_drive' },
  { port: 'Motor port 1', kind: 'DcMotor', name: 'right_drive' },
  { port: 'Servo port 0', kind: 'Servo', name: 'claw' },
  { port: 'Digital port 1', kind: 'TouchSensor', name: 'arm_limit' }
];
const CODE_ROWS = [
  { v: 'leftDrive', kind: 'DcMotor', start: 'left_drive' },
  { v: 'rightDrive', kind: 'DcMotor', start: 'Right_Drive' },
  { v: 'claw', kind: 'Servo', start: 'claw ' },
  { v: 'armLimit', kind: 'DcMotor', start: 'arm_limit' }
];

function Try({ onDone }) {
  const [rows, setRows] = useState(CODE_ROWS.map((r) => ({ ...r, name: r.start })));
  const [result, setResult] = useState(null);
  const set = (k, field, val) => { setRows(rows.map((r, i) => (i === k ? { ...r, [field]: val } : r))); setResult(null); };
  const init = () => {
    for (const r of rows) {
      const d = DEVICES.find((x) => x.name === r.name);
      if (!d) { setResult({ ok: false, msg: `Unable to find a hardware device with name "${r.name}"` }); return; }
      if (d.kind !== r.kind) { setResult({ ok: false, msg: `"${r.name}" is a ${d.kind}, but the code asks for a ${r.kind}` }); return; }
    }
    setResult({ ok: true, msg: 'INIT OK: every device was found. The robot is ready.' });
    onDone();
  };
  return (
    <div>
      <p className="text-[15px] mb-2">The configuration on the robot is on the left. The code on the right has <b>3 mistakes</b>. Press INIT, read the error, fix it, and press INIT again until the robot is ready.</p>
      <div className="grid sm:grid-cols-2 gap-3 mb-3">
        <div className="rounded-xl bg-ink text-white p-3">
          <div className="text-xs text-white/60 mb-2">Driver Hub: active configuration "MyRobot"</div>
          {DEVICES.map((d) => (
            <div key={d.name} className="flex justify-between font-mono text-[13px] py-1 border-b border-white/10 last:border-0">
              <span className="text-white/60">{d.port}</span><span>{d.name}</span><span className="text-gold">{d.kind}</span>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-mist p-3 space-y-2">
          <div className="text-xs text-steel">init() in the code</div>
          {rows.map((r, k) => (
            <div key={r.v} className="font-mono text-[13px]">
              <div>{r.v} = hardwareMap.get(</div>
              <div className="flex flex-wrap gap-1 pl-3 items-center">
                <select value={r.kind} onChange={(e) => set(k, 'kind', e.target.value)} className="min-h-9 rounded border border-mist px-1">
                  {['DcMotor', 'Servo', 'TouchSensor'].map((t) => <option key={t}>{t}</option>)}
                </select>.class, "
                <input value={r.name} onChange={(e) => set(k, 'name', e.target.value)} className="w-28 min-h-9 rounded border border-mist px-1" aria-label={`name for ${r.v}`} />");
              </div>
            </div>
          ))}
        </div>
      </div>
      <button onClick={init} className="w-full min-h-12 rounded-lg bg-gold font-semibold mb-2">INIT</button>
      {result && (
        <div className={`rounded-lg p-3 font-mono text-[13px] ${result.ok ? 'bg-leaf/15 border border-leaf' : 'bg-red/10 border border-red'}`}>{result.msg}</div>
      )}
      <p className="text-sm text-steel mt-2">Hint: look for capital letters, extra spaces, and a sensor asked for as the wrong type.</p>
    </div>
  );
}

const quiz = [
  { q: 'The configuration says the claw servo is named "claw". Which line finds it?', options: ['claw = hardwareMap.get(Servo.class, "Claw");', 'claw = hardwareMap.get(Servo.class, "claw");', 'claw = hardwareMap.get(DcMotor.class, "claw");', 'claw = "claw";'], answer: 1,
    why: 'The type must be Servo and the name in quotes must match exactly, including small letters.' },
  { q: 'Where do you give each device its name?', options: ['In Android Studio', 'In the configuration file on the Driver Hub (Configure Robot)', 'On the gamepad', 'In telemetry'], answer: 1,
    why: 'The configuration file, made on the Driver Hub, says what is on each port and what it is called.' },
  { q: 'The OpMode stops at INIT with "Unable to find a hardware device with name left_drive". What is the most likely cause?', options: ['The battery is low', 'The name in the code does not match the active configuration', 'The gamepad is unplugged', 'loop() has a bug'], answer: 1,
    why: 'This error means the name in quotes is not in the active configuration. Check spelling, capitals, and that the right configuration is active.' },
  { q: 'Can the Java variable name be different from the configured name?', code: 'DcMotor leftDrive = hardwareMap.get(DcMotor.class, "left_drive");', options: ['No, they must be the same', 'Yes, only the text in quotes must match the configuration', 'Only on Tuesdays', 'Only for servos'], answer: 1,
    why: 'leftDrive is just the name of the box in your code. "left_drive" is the name the configuration knows.' },
  { q: 'In which method should hardwareMap.get(...) usually go?', options: ['init()', 'loop()', 'stop()', 'Inside telemetry'], answer: 0,
    why: 'Find the hardware once, when the OpMode starts (INIT). Searching again 50 times a second in loop() is wasteful.' }
];
const keywords = [
  ['configuration file', 'says what device is on each port and what it is called'],
  ['active configuration', 'the configuration the robot is using right now'],
  ['hardwareMap', 'finds a configured device by type and name'],
  ['DcMotor.class / Servo.class', 'tells hardwareMap what type of device you want']
];
const mistakes = [
  'A different spelling or capital letter: "Claw" vs "claw".',
  'An extra space inside the quotes: "claw ".',
  'Asking for the wrong type, like a touch sensor as a DcMotor.',
  'Editing a configuration but not saving it or not making it active.'
];
const remember = [
  'Configuration name and code name (in quotes) must match exactly.',
  'Find the hardware once, in init().',
  '"Unable to find a hardware device" = check the names and the active configuration.'
];
const practice = [
  { kind: 'write', prompt: 'The configuration has a DC motor named "arm_motor" and a servo named "wrist". Write the lines to find both in init().',
    answer: 'One good answer:', answerCode: 'DcMotor arm;\nServo wrist;\n\n@Override\npublic void init() {\n    arm = hardwareMap.get(DcMotor.class, "arm_motor");\n    wrist = hardwareMap.get(Servo.class, "wrist");\n}' },
  { kind: 'fix', prompt: 'The configuration names this motor "intake". Find the two mistakes.', code: 'intake = hardwareMap.get(Servo.class, "Intake");',
    answer: 'The type should be DcMotor.class (it is a motor), and the name should be "intake" with a small i.' },
  { kind: 'think', prompt: 'Your team swapped the Control Hub, and now every OpMode fails at INIT. The code did not change. What would you check first?',
    answer: 'That the new Control Hub has the right configuration: same device names, same ports, saved and set as the active configuration. A new hub starts with no configuration.' },
  { kind: 'think', prompt: 'Why is it smart for a team to agree on a naming style (like left_drive, right_drive, arm_motor) and write it down?',
    answer: 'Everyone types the same names, so code from one teammate works with the configuration made by another. It also makes the configuration easy to rebuild on a new hub.' }
];
const robot = [
  'Open Configure Robot on the Driver Hub and write down every device name and port of your robot.',
  'Find where your team\'s code calls hardwareMap.get(...) for each of those names.'
];
const mission = { title: 'Teach the code to find the robot\'s parts', text: 'The code cannot move a motor it cannot find. Learn how the configuration and hardwareMap connect each name to a real port.' };
const judge = [
  { q: 'How does your code know which motor is which?',
    a: 'Each device is named in the robot\'s configuration file on the Driver Hub, for example left_drive on motor port 0. In init(), our code uses hardwareMap.get with the device type and that exact name. We keep a written list of names and ports so the configuration can be rebuilt quickly if we change a hub.' }
];
const online = [
  { site: 'FTC Docs: creating a configuration file', url: 'https://ftc-docs.firstinspires.org/hardware_and_software_configuration/configuring/getting_started/getting-started.html',
    task: 'Read how to create a configuration file using the Driver Station. Then follow it on your team\'s robot at the next meeting.' },
  { site: 'REV Hello Robot: configuration and hardwareMap (Java)', url: 'https://docs.revrobotics.com/duo-control/hello-robot-java/configuration',
    task: 'Read how a motor, a servo and a touch sensor are configured, and find the part about names being case sensitive.' }
];

export default { Read, Try, tryTitle: 'Fix the INIT errors', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
