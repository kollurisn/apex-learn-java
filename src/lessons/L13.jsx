// LESSON 13: Classes and objects
import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button, Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

const CLAW = `public class Claw {
    private Servo servo;           // field: each claw has its own servo
    private boolean closed = false;

    // constructor: runs once, when a new Claw is made
    public Claw(HardwareMap hardwareMap, String name) {
        servo = hardwareMap.get(Servo.class, name);
    }

    public void open() {
        servo.setPosition(0.6);
        closed = false;
    }

    public void close() {
        servo.setPosition(0.2);
        closed = true;
    }

    public boolean isClosed() {
        return closed;
    }
}`;

function Read() {
  return (
    <div className="prose-lesson">
      <p>A <b>class</b> is a <b>blueprint</b>. An <b>object</b> is a real thing built from the blueprint. One cookie cutter (class) can make many cookies (objects); each cookie is separate.</p>
      <p>Every OpMode you write is already a class. Good robot code also makes a class for each <b>mechanism</b>: the claw, the arm, the drive. All the claw's code lives in one place:</p>
      <CodeBlock code={CLAW} />
      <ul>
        <li><b>Fields</b> (<code>servo</code>, <code>closed</code>): what each object remembers. <code>private</code> means only the class itself can touch them.</li>
        <li><b>Constructor</b> (same name as the class, no return type): runs once when the object is made, to set it up.</li>
        <li><b>Methods</b> (<code>open()</code>, <code>close()</code>, <code>isClosed()</code>): what the object can do.</li>
      </ul>
      <p>In the OpMode, you make objects with <code>new</code> and use them with a dot:</p>
      <CodeBlock code={`Claw leftClaw;
Claw rightClaw;

public void init() {
    leftClaw = new Claw(hardwareMap, "left_claw");
    rightClaw = new Claw(hardwareMap, "right_claw");
}

public void loop() {
    if (gamepad2.a) { leftClaw.close(); }
    if (gamepad2.b) { rightClaw.close(); }
    telemetry.addData("Left closed", leftClaw.isClosed());
}`} />
      <Note>This is how <code>telemetry.addData(...)</code> and <code>motor.setPower(...)</code> work too: <code>telemetry</code> and <code>motor</code> are objects, and the part after the dot is a method of their class.</Note>
    </div>
  );
}

// ---------- TRY: make objects from the blueprint ----------
function Try({ onDone }) {
  const [objs, setObjs] = useState([]);      // [{ name, closed }]
  const [log, setLog] = useState([]);
  const names = ['leftClaw', 'rightClaw', 'backClaw'];
  const make = () => {
    if (objs.length >= 3) return;
    const name = names[objs.length];
    setObjs([...objs, { name, closed: false }]);
    setLog([...log, `${name} = new Claw(hardwareMap, "${name.replace('Claw', '_claw')}");`].slice(-6));
  };
  const act = (k, m) => {
    const next = objs.map((o, i) => (i === k ? { ...o, closed: m === 'close' } : o));
    setObjs(next);
    setLog([...log, `${objs[k].name}.${m}();`].slice(-6));
    if (next.length >= 2 && next.some((o) => o.closed) && next.some((o) => !o.closed)) onDone();
  };
  return (
    <div>
      <p className="text-[15px] mb-2">The <b>Claw</b> class is the blueprint. Make at least two Claw objects, then close one and leave the other open. Each object remembers its own state.</p>
      <div className="rounded-xl border-2 border-dashed border-steel p-3 mb-3 flex items-center gap-3">
        <div className="flex-1">
          <div className="font-mono font-bold">class Claw</div>
          <div className="text-xs text-steel">fields: servo, closed · methods: open(), close(), isClosed()</div>
        </div>
        <Button onClick={make} disabled={objs.length >= 3}><Plus className="w-4 h-4" /> new Claw</Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
        {objs.map((o, k) => (
          <div key={o.name} className="rounded-xl border border-mist bg-paper p-3">
            <div className="font-mono font-semibold mb-1">{o.name}</div>
            <div className="h-16 flex items-center justify-center mb-2" aria-hidden="true">
              <div className="flex items-end gap-0">
                <div className="w-3 h-12 bg-steel rounded-sm transition-transform origin-bottom" style={{ transform: `rotate(${o.closed ? 12 : -28}deg)` }} />
                <div className="w-3 h-12 bg-steel rounded-sm transition-transform origin-bottom ml-3" style={{ transform: `rotate(${o.closed ? -12 : 28}deg)` }} />
              </div>
            </div>
            <div className="text-xs font-mono mb-2">closed = <b>{String(o.closed)}</b></div>
            <div className="grid grid-cols-2 gap-1">
              <Button variant="quiet" onClick={() => act(k, 'open')}>open()</Button>
              <Button variant="quiet" onClick={() => act(k, 'close')}>close()</Button>
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-lg bg-ink text-white font-mono text-[13px] p-2 min-h-16">
        <div className="text-white/50">// the code you just "ran"</div>
        {log.map((l, k) => <div key={k}>{l}</div>)}
      </div>
    </div>
  );
}

const quiz = [
  { q: 'What is the difference between a class and an object?', options: ['They are the same thing', 'A class is the blueprint; an object is a thing built from it', 'An object is the blueprint; a class is built from it', 'A class is a kind of variable'], answer: 1,
    why: 'The class describes what every claw has and can do. Each object (leftClaw, rightClaw) is one real claw made from it.' },
  { q: 'Which line makes a new Claw object?', options: ['Claw leftClaw;', 'leftClaw = new Claw(hardwareMap, "left_claw");', 'leftClaw.close();', 'class Claw { }'], answer: 1,
    why: 'new builds an object from the class and runs its constructor.' },
  { q: 'What is a constructor?', options: ['A method that runs once, when a new object is made', 'A method that runs 50 times a second', 'A field', 'The robot\'s builder'], answer: 0,
    why: 'The constructor has the same name as the class and sets up each new object, for example by finding its servo.' },
  { q: 'leftClaw.close() runs, then rightClaw.open() runs. What is leftClaw.isClosed()?', options: ['true', 'false', 'It depends on rightClaw', 'It does not build'], answer: 0,
    why: 'Each object has its own fields. Opening rightClaw does not change leftClaw.' },
  { q: 'Find the bug: the program crashes on the first press of A. Why?', code: 'Claw claw;\n\npublic void loop() {\n    if (gamepad1.a) {\n        claw.close();\n    }\n}', options: ['claw was never made with new, so there is no object to close', 'close() should be Close()', 'gamepad1.a is wrong', 'Claw needs to be a String'], answer: 0,
    why: 'Claw claw; only makes an empty name. Without claw = new Claw(...) in init(), there is no claw object, and Java crashes with a NullPointerException.' }
];

const keywords = [
  ['class', 'a blueprint: what things of this kind have and can do'],
  ['object', 'one real thing made from a class'],
  ['new', 'builds an object from a class'],
  ['constructor', 'runs once when an object is made, to set it up'],
  ['field', 'something each object remembers'],
  ['private', 'only the class itself can use this'],
  ['dot ( . )', 'use an object\'s method: claw.open()']
];
const mistakes = [
  'Declaring an object but never making it with new: the robot crashes (NullPointerException).',
  'Giving a constructor a return type (like void): then it is not a constructor any more.',
  'Putting all mechanism code in the OpMode. A class per mechanism keeps code tidy and reusable.',
  'Calling a method on the class instead of the object: Claw.close() instead of leftClaw.close().'
];
const remember = [
  'Class = blueprint. Object = the real thing. new = build it.',
  'Each object has its own fields.',
  'One class per mechanism: Claw, Arm, Drive.'
];

const practice = [
  { kind: 'predict', prompt: 'What does the Driver Hub show?', code: 'Claw a = new Claw(hardwareMap, "a");\nClaw b = new Claw(hardwareMap, "b");\na.close();\nb.close();\nb.open();\ntelemetry.addData("a", a.isClosed());\ntelemetry.addData("b", b.isClosed());',
    answer: 'a : true and b : false. Each claw remembers its own closed field.' },
  { kind: 'write', prompt: 'Add a method toggle() to the Claw class: if the claw is closed, open it; otherwise close it.',
    hint: 'Use the closed field and the methods that already exist.',
    answer: 'One good answer:', answerCode: 'public void toggle() {\n    if (closed) {\n        open();\n    } else {\n        close();\n    }\n}' },
  { kind: 'write', prompt: 'Write the blueprint of a small class Light with a boolean field on (starts false), and methods turnOn(), turnOff() and isOn().',
    answer: 'One good answer:', answerCode: 'public class Light {\n    private boolean on = false;\n\n    public void turnOn() {\n        on = true;\n    }\n\n    public void turnOff() {\n        on = false;\n    }\n\n    public boolean isOn() {\n        return on;\n    }\n}' },
  { kind: 'fix', prompt: 'This constructor never runs, and the servo is never found. Why?', code: 'public class Claw {\n    private Servo servo;\n\n    public void Claw(HardwareMap hardwareMap) {\n        servo = hardwareMap.get(Servo.class, "claw");\n    }\n}',
    hint: 'Look at the word before the name.',
    answer: 'A constructor has no return type. With void in front, Java treats it as an ordinary method called Claw that nobody calls. Remove void: public Claw(HardwareMap hardwareMap) { ... }' },
  { kind: 'think', prompt: 'Why do many FTC teams make one class per mechanism (Claw, Arm, Drive) instead of putting all the code in the OpMode?',
    answer: 'Each mechanism\'s code lives in one place, so it is easy to find and fix. The same class can be used in TeleOp and autonomous without copying code. Different teammates can work on different classes at the same time.' }
];
const robot = [
  'Look at your team\'s robot code: which mechanism classes does it have? Find one constructor and one method.',
  'With a teammate, turn the claw (or any servo) code from your TeleOp into a small class with open() and close().'
];
const mission = { title: 'Build robot parts out of code', text: 'Real robots are built from parts. Good robot code is too: learn to make a blueprint (a class) for a claw, and build as many claws as you need from it.' };
const judge = [
  { q: 'How is your robot code structured?',
    a: 'Each mechanism has its own class, like Claw or Arm. A class holds that mechanism\'s hardware and gives it simple methods such as open() or lift(). Our OpModes make objects from these classes and call their methods, so TeleOp and autonomous share the same code and each part is easy to test and fix.' }
];
const CSA = 'https://runestone.academy/ns/books/published/csawesome2/csawesome2.html';
const online = [
  { site: 'CSAwesome: free interactive Java book', url: CSA,
    task: 'Open Unit 1, sections 1.12 (Objects - Instances of Classes) and 1.13 (Constructors). Do the practice questions about making objects with new.' },
  { site: 'CSAwesome: free interactive Java book', url: CSA,
    task: 'Open Unit 3, section 3.3 (Anatomy of a Java Class). Find the fields, constructor and methods in its examples, just like in the Claw class.' }
];

export default { Read, Try, tryTitle: 'Build objects from a blueprint', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
