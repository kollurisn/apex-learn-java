// LESSON 5: Strings and telemetry
import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button, Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>A <b>String</b> is text: letters, words, spaces, even digits. You write a String inside <b>double quotes</b>. <code>String</code> starts with a capital S.</p>
      <CodeBlock code={`String teamName = "Robo Rockets";
String status = "Ready!";`} />
      <p>The <code>+</code> sign <b>joins</b> Strings together. This is called <b>concatenation</b>. If one side is a String, Java turns the other side (a number or a boolean) into text and joins them:</p>
      <CodeBlock code={`double power = 0.75;
String msg = "Power is " + power;    // "Power is 0.75"
String hi = "Hi, " + teamName + "!";  // "Hi, Robo Rockets!"`} />
      <p>Notice the space before the closing quote in <code>"Power is "</code>. Java joins exactly what you give it; without that space you get <code>"Power is0.75"</code>.</p>
      <p><b>Telemetry</b> is how the robot shows text on the Driver Hub. It is your window into the robot's brain:</p>
      <CodeBlock code={`telemetry.addData("Power", power);       // Power : 0.75
telemetry.addData("Arm up", armUp);      // Arm up : false
telemetry.addLine("Press A to shoot");   // a line with no value`} />
      <p><code>addData</code> takes a <b>label</b> (a String) and a <b>value</b> (anything). <code>addLine</code> shows a line of text by itself. In an OpMode, everything you add during one <code>loop()</code> is shown together on the screen.</p>
      <Note>Telemetry is the number one tool for finding bugs. When the robot does something strange, show the numbers and look!</Note>
    </div>
  );
}

// ---------- TRY: build a Driver Hub screen ----------
const VALUES = [
  { name: 'power', type: 'double', v: '0.75' },
  { name: 'armUp', type: 'boolean', v: 'false' },
  { name: 'pieces', type: 'int', v: '2' },
  { name: 'status', type: 'String', v: 'Ready!' }
];

function Try({ onDone }) {
  const [label, setLabel] = useState('Power');
  const [val, setVal] = useState(0);
  const [lines, setLines] = useState([]);
  const [first, setFirst] = useState('Score: ');
  const [num, setNum] = useState(5);
  const [mode, setMode] = useState('joined');   // joined | added

  const add = () => {
    if (!label.trim() || lines.length >= 6) return;
    const next = [...lines, { label: label.trim(), ...VALUES[val] }];
    setLines(next);
    if (next.length >= 3) onDone();
  };
  const code = [
    ...VALUES.map((x) => `${x.type} ${x.name} = ${x.type === 'String' ? `"${x.v}"` : x.v};`),
    '',
    ...lines.map((l) => `telemetry.addData("${l.label}", ${l.name});`)
  ].join('\n');
  const joined = mode === 'joined' ? `${first}${num}${num}` : `${first}${num + num}`;
  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-display font-bold text-lg mb-1">1. Build a Driver Hub screen</h3>
        <p className="text-[15px] mb-2">Pick a label and a variable, then tap <b>Add line</b>. Add at least 3 lines.</p>
        <div className="flex flex-wrap gap-2 mb-2">
          <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={16} aria-label="Label"
            className="flex-1 min-w-28 min-h-11 px-3 rounded-lg border border-mist bg-paper text-base" />
          <select value={val} onChange={(e) => setVal(Number(e.target.value))} aria-label="Variable"
            className="min-h-11 px-2 rounded-lg border border-mist bg-paper font-mono">
            {VALUES.map((x, k) => <option key={x.name} value={k}>{x.name}</option>)}
          </select>
          <Button onClick={add} disabled={!label.trim() || lines.length >= 6}><Plus className="w-4 h-4" /> Add line</Button>
        </div>
        <CodeBlock code={code} />
        <div className="rounded-xl bg-ink text-white p-3">
          <div className="text-xs text-white/60 mb-2">Driver Hub</div>
          <div className="bg-black/40 rounded-lg p-2 font-mono text-sm min-h-16">
            {lines.length === 0 ? <span className="text-white/40">(no telemetry yet)</span>
              : lines.map((l, k) => <div key={k}>{l.label} : {l.v}</div>)}
          </div>
        </div>
        {lines.length > 0 && <Button variant="quiet" className="mt-2" onClick={() => setLines([])}><Trash2 className="w-4 h-4" /> Clear the screen</Button>}
      </div>
      <div>
        <h3 className="font-display font-bold text-lg mb-1">2. The + surprise</h3>
        <p className="text-[15px] mb-2">Change the text and the number, then switch between the two lines of code.</p>
        <div className="flex gap-2 mb-2">
          <input value={first} onChange={(e) => setFirst(e.target.value)} maxLength={14} aria-label="Text"
            className="flex-1 min-h-11 px-3 rounded-lg border border-mist bg-paper text-base font-mono" />
          <input type="number" value={num} onChange={(e) => setNum(Math.max(0, Math.min(99, Number(e.target.value) || 0)))} aria-label="Number"
            className="w-20 min-h-11 px-3 rounded-lg border border-mist bg-paper text-base font-mono" />
        </div>
        <div className="grid grid-cols-2 gap-2 mb-1">
          <Button variant={mode === 'joined' ? 'primary' : 'quiet'} onClick={() => setMode('joined')}>no ( )</Button>
          <Button variant={mode === 'added' ? 'primary' : 'quiet'} onClick={() => setMode('added')}>with ( )</Button>
        </div>
        <CodeBlock code={mode === 'joined' ? `String s = "${first}" + ${num} + ${num};` : `String s = "${first}" + (${num} + ${num});`} />
        <p className="text-[15px]">s is <b className="font-mono bg-field px-1 rounded">"{joined}"</b>. {mode === 'joined'
          ? 'Java works left to right: text + number gives text, so the second number is glued on as text too.'
          : 'The ( ) make Java add the numbers first, then join the answer to the text.'}</p>
      </div>
    </div>
  );
}

const quiz = [
  { q: 'Which line makes a String correctly?', options: ['String name = Robo;', 'string name = "Robo";', 'String name = "Robo";', 'String name = \'Robo\';'], answer: 2,
    why: 'Strings go in double quotes, and String starts with a capital S.' },
  { q: 'What is in msg?', code: 'double power = 0.5;\nString msg = "Power: " + power;', options: ['"Power: power"', '"Power: 0.5"', '"Power:0.5"', 'It does not build'], answer: 1,
    why: 'The value inside power (0.5) is turned into text and joined. The space is there because "Power: " ends with a space.' },
  { q: 'What is in s?', code: 'String s = "Score: " + 2 + 3;', options: ['"Score: 5"', '"Score: 23"', '"Score: 2 3"', 'It does not build'], answer: 1,
    why: 'Java goes left to right. "Score: " + 2 is text, then + 3 glues on "3". Use ( ) to add first: "Score: " + (2 + 3).' },
  { q: 'What does telemetry.addData("Arm up", armUp); show when armUp is true?', options: ['Arm up : armUp', 'Arm up : true', 'true : Arm up', 'Nothing'], answer: 1,
    why: 'The first part is the label; the second part is the value inside the variable.' },
  { q: 'Find the bug: the Driver Hub shows "Speed0.8". What should the code be?', code: 'telemetry.addLine("Speed" + speed);', options: ['telemetry.addLine("Speed " + speed);', 'telemetry.addLine(Speed + speed);', 'telemetry.addLine("Speed" - speed);', 'telemetry.addLine("speed");'], answer: 0,
    why: 'Java joins exactly what you give it. Add a space (or ": ") inside the quotes.' }
];

const keywords = [
  ['String', 'text, written inside double quotes'],
  ['concatenation', 'joining Strings with +'],
  ['telemetry', 'text the robot shows on the Driver Hub'],
  ['addData(label, value)', 'shows "label : value"'],
  ['addLine(text)', 'shows one line of text']
];
const mistakes = [
  'Forgetting the quotes: String name = Robo; makes Java look for a variable called Robo.',
  'Writing string with a small s. It is String.',
  'Forgetting a space: "Power" + 0.5 gives "Power0.5".',
  '"Score: " + 2 + 3 gives "Score: 23", not "Score: 5". Use ( ) to add first.'
];
const remember = [
  'Strings go in "double quotes".',
  '+ with a String joins text, left to right.',
  'telemetry.addData("Label", value) is your best bug-finding tool.'
];

const practice = [
  { kind: 'predict', prompt: 'What is in s?', code: 'String s = 1 + 2 + " pieces";',
    hint: 'Left to right: what is 1 + 2 before any text shows up?',
    answer: '"3 pieces". Java adds 1 + 2 = 3 first (both numbers), then joins " pieces". Compare with " pieces" + 1 + 2, which gives " pieces12".' },
  { kind: 'write', prompt: 'Write telemetry lines that show: the robot\'s name ("Robo"), the motor power (variable power), and whether the claw is closed (variable clawClosed).',
    answer: 'One good answer:', answerCode: 'telemetry.addData("Robot", "Robo");\ntelemetry.addData("Power", power);\ntelemetry.addData("Claw closed", clawClosed);' },
  { kind: 'fix', prompt: 'This will not build. Why?', code: 'String status = Ready;',
    hint: 'How does Java know Ready is text?',
    answer: 'Ready needs quotes: String status = "Ready"; Without quotes, Java thinks Ready is the name of a variable, and there is none.' },
  { kind: 'write', prompt: 'Make one String called report that reads like: Arm at 0.4, pieces: 2  (use the variables armPos and pieces).',
    hint: 'Join four parts: text, a variable, text, a variable.',
    answer: 'Join text and variables, with spaces inside the quotes:', answerCode: 'String report = "Arm at " + armPos + ", pieces: " + pieces;' },
  { kind: 'think', prompt: 'The robot drives crooked and nobody knows why. How could telemetry help you find the problem?',
    answer: 'Show the power sent to each wheel (and the gamepad values) on the Driver Hub. If one wheel gets a different number than the others, you have found where to look.' }
];
const robot = [
  'Make an OpMode that shows your name, the time the OpMode has been running, and the left stick values in telemetry.',
  'Ask a driver to move the sticks while you watch the numbers change on the Driver Hub.'
];
const mission = { title: 'Give the robot a voice', text: 'Make the robot tell you what it is thinking, in words and numbers, right on the Driver Hub screen.' };
const judge = [
  { q: 'How do you find out what is wrong when the robot does something unexpected?',
    a: 'We use telemetry. The code sends values like motor powers, sensor readings and the current step of the program to the Driver Hub screen. We compare what we see with what we expected, and the difference shows us where the bug is.' }
];
const CSA = 'https://runestone.academy/ns/books/published/csawesome2/csawesome2.html';
const online = [
  { site: 'CSAwesome: free interactive Java book', url: CSA,
    task: 'Open Unit 1, section 1.15 (Strings). Read the part about joining Strings with +, run the examples, and do the practice questions.' },
  { site: 'CSAwesome: free interactive Java book', url: CSA,
    task: 'Open Unit 1, section 1.3 (Expressions and Output). Run the println examples and change the text they print.' }
];

export default { Read, Try, tryTitle: 'Make the robot talk on the Driver Hub', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
