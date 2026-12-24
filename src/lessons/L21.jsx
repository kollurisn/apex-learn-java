// LESSON 21: The camera
import React, { useRef, useState } from 'react';
import { Note, Button } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>A camera lets the robot <b>see</b> where things are. The easiest things for a robot to see are <b>AprilTags</b>: black-and-white squares, a bit like QR codes. Each tag has an <b>ID number</b>, and the field has tags in known places.</p>
      <p>When the camera finds a tag, the vision code gives you numbers about it. Names differ between camera systems, but the ideas are the same:</p>
      <ul>
        <li><b>ID</b>: which tag it is.</li>
        <li><b>Horizontal angle</b> (often called <i>tx</i> or <i>bearing</i>): how far left or right of the center the tag is, in degrees.</li>
        <li><b>Vertical angle</b> (<i>ty</i>): how far up or down.</li>
        <li><b>Size / area</b> or <b>range</b>: bigger tag in the picture = closer.</li>
      </ul>
      <Note tone="warn">Check the sign! Some systems say "tag to the right" is positive, others say "left" is positive. Show the number in telemetry and move the tag to find out.</Note>
      <p><b>Aiming</b> is a small control loop (like Lesson 20). The error is the angle. Turn a little toward the tag, look again, repeat:</p>
      <CodeBlock code={`// tx: degrees the tag is to the RIGHT of center (in this example)
if (tagSeen) {
    double turn = kP * tx;            // tag right → turn right
    turn = Math.max(-0.4, Math.min(0.4, turn));
    drive(0, 0, turn);                // y, x, rx from Lesson 19
    if (Math.abs(tx) < 2) {
        // lined up: ready to score
    }
} else {
    drive(0, 0, 0);                   // no tag: do not guess
}`} />
      <Note>Always handle "no tag seen". The camera can lose the tag when a robot drives in front of it. Stop, or keep doing the last safe thing, but never act on old numbers.</Note>
    </div>
  );
}

const FOV = 60;   // camera sees 60° from left edge to right edge in this example

function Try({ onDone }) {
  const [tagX, setTagX] = useState(120);      // tag center in camera pixels (0..200)
  const [size, setSize] = useState(36);
  const [kP, setKP] = useState(0.02);
  const [log, setLog] = useState([]);
  const drag = useRef(false);
  const svgRef = useRef(null);
  const seen = useRef({ left: false, right: false, aimed: false, done: false });
  const visible = tagX > -size / 2 && tagX < 200 + size / 2;
  const tx = ((tagX - 100) / 100) * (FOV / 2);
  const ty = 0;
  const area = visible ? ((size * size) / (200 * 150)) * 100 : 0;
  const check = () => { const s = seen.current; if (s.left && s.right && s.aimed && !s.done) { s.done = true; onDone(); } };
  const moveTo = (clientX) => {
    const r = svgRef.current.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * 200;
    setTagX(x);
    if (x < 70) seen.current.left = true;
    if (x > 130) seen.current.right = true;
    check();
  };
  const aimStep = () => {
    if (!visible) { setLog((l) => [...l.slice(-5), 'no tag: turn = 0']); return; }
    const turn = Math.max(-0.4, Math.min(0.4, kP * tx));
    const degTurned = turn * 25;                 // this robot turns about 25° per loop at full turn power
    const newX = tagX - (degTurned / (FOV / 2)) * 100;
    setTagX(newX);
    const newTx = ((newX - 100) / 100) * (FOV / 2);
    setLog((l) => [...l.slice(-5), `tx ${tx.toFixed(1)}° → turn ${turn.toFixed(2)}`]);
    if (Math.abs(newTx) < 2) { seen.current.aimed = true; check(); }
  };
  return (
    <div>
      <p className="text-[15px] mb-2"><b>Drag the tag</b> to the left and to the right of the camera picture and watch tx. Then press <b>Run one aim loop</b> until the robot is lined up (|tx| &lt; 2°). Try a big kP too.</p>
      <svg ref={svgRef} viewBox="0 0 200 150" className="w-full max-w-md mx-auto block rounded-lg bg-ink touch-none select-none mb-2"
        onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); moveTo(e.clientX); }}
        onPointerMove={(e) => { if (drag.current) moveTo(e.clientX); }}
        onPointerUp={() => { drag.current = false; }} role="img" aria-label="camera view">
        <line x1="100" y1="0" x2="100" y2="150" stroke="#C9A227" strokeDasharray="4 3" />
        <line x1="0" y1="75" x2="200" y2="75" stroke="#ffffff33" />
        {visible && (
          <g transform={`translate(${tagX - size / 2} ${75 - size / 2})`}>
            <rect width={size} height={size} fill="#fff" />
            <rect x={size * 0.12} y={size * 0.12} width={size * 0.76} height={size * 0.76} fill="#000" />
            <rect x={size * 0.3} y={size * 0.25} width={size * 0.18} height={size * 0.18} fill="#fff" />
            <rect x={size * 0.52} y={size * 0.5} width={size * 0.2} height={size * 0.2} fill="#fff" />
            <rect x={size * 0.25} y={size * 0.55} width={size * 0.14} height={size * 0.14} fill="#fff" />
            <rect x="-2" y="-2" width={size + 4} height={size + 4} fill="none" stroke="#4CAF50" strokeWidth="2" />
          </g>
        )}
        <text x="4" y="12" fontSize="9" fill="#fff">camera</text>
        {!visible && <text x="100" y="80" fontSize="10" fill="#fff" textAnchor="middle">no tag seen</text>}
      </svg>
      <div className="rounded-xl bg-ink text-white p-3 font-mono text-[13px] space-y-1 mb-2">
        <div>tag seen: {String(visible)}{visible ? '   id: 7' : ''}</div>
        <div>tx: {visible ? tx.toFixed(1) : '--'}°   ty: {visible ? ty.toFixed(1) : '--'}°   area: {visible ? area.toFixed(1) : '--'}%</div>
        <div>turn = kP × tx = {visible ? Math.max(-0.4, Math.min(0.4, kP * tx)).toFixed(2) : '0 (no tag)'}</div>
        <div className={visible && Math.abs(tx) < 2 ? 'text-leaf' : 'text-white/50'}>{visible && Math.abs(tx) < 2 ? 'LINED UP' : 'not lined up'}</div>
      </div>
      <label className="block text-sm font-semibold">Distance (tag size): closer ↔ farther</label>
      <input type="range" min="14" max="80" value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full mb-2" aria-label="tag size" />
      <label className="block text-sm font-semibold">kP: <span className="font-mono">{kP.toFixed(3)}</span></label>
      <input type="range" min="0.005" max="0.08" step="0.005" value={kP} onChange={(e) => setKP(Number(e.target.value))} className="w-full mb-2" aria-label="kP" />
      <Button className="w-full mb-2" onClick={aimStep}>Run one aim loop</Button>
      {log.length > 0 && <div className="font-mono text-xs text-steel">{log.map((l, i) => <div key={i}>{l}</div>)}</div>}
    </div>
  );
}

const quiz = [
  { q: 'What is an AprilTag?', options: ['A sticker that makes the robot faster', 'A black-and-white square with an ID that a camera can find', 'A kind of motor', 'A color sensor'], answer: 1,
    why: 'AprilTags are like simple QR codes. The camera finds them, reads the ID and works out where they are.' },
  { q: 'In this lesson, tx = +12° means...', options: ['The tag is 12° to the right of center', 'The tag is 12 cm away', 'The robot turned 12°', 'Tag number 12'], answer: 0,
    why: 'tx is the horizontal angle from the center of the picture. In this lesson, positive means right.' },
  { q: 'The tag looks bigger in the picture than before. What happened?', options: ['The robot got closer', 'The robot got farther', 'The tag ID changed', 'The camera turned off'], answer: 0,
    why: 'Closer things look bigger, so the area (or range) tells you about distance.' },
  { q: 'What should the aiming code do when no tag is seen?', options: ['Keep turning with the last tx', 'Stop or do something safe, and never use old numbers', 'Turn at full power', 'Crash'], answer: 1,
    why: 'Old numbers can be wrong. Without a tag, stop turning (or do the last safe thing).' },
  { q: 'Your aiming wobbles left and right past the tag. What should you change?', options: ['Raise kP', 'Lower kP', 'Change the tag ID', 'Remove the clamp'], answer: 1,
    why: 'Just like the speed controller in Lesson 20, too much kP over-reacts. Lower it.' }
];
const keywords = [
  ['AprilTag', 'a black-and-white square with an ID that a camera can find'],
  ['tx / bearing', 'how far left or right the tag is, in degrees'],
  ['ty', 'how far up or down the tag is, in degrees'],
  ['area / range', 'how big the tag looks, or how far away it is'],
  ['aiming loop', 'turn = kP × angle, again and again until lined up']
];
const mistakes = [
  'Guessing the sign of the angle instead of testing it with telemetry.',
  'Using old numbers when the tag is no longer seen.',
  'No clamp on the turn power, so a big angle gives a wild spin.',
  'Not checking the tag ID, so the robot aims at the wrong tag.'
];
const remember = [
  'Camera numbers: ID, horizontal angle, vertical angle, size or range.',
  'Aiming: turn = kP × angle, clamp it, stop when close enough.',
  'No tag = do not guess.'
];
const practice = [
  { kind: 'predict', prompt: 'kP = 0.02 and tx = 10°. What turn power does the aim code give? Which way does the robot turn?',
    answer: 'turn = 0.02 × 10 = 0.2, a gentle turn to the right (toward the tag).' },
  { kind: 'write', prompt: 'Only aim if the tag seen has ID 7. Write the if.',
    answer: 'One good answer:', answerCode: 'if (tagSeen && tagId == 7) {\n    double turn = kP * tx;\n    drive(0, 0, turn);\n} else {\n    drive(0, 0, 0);\n}' },
  { kind: 'think', prompt: 'During TeleOp, how could the driver use aiming without losing control of the robot?',
    answer: 'Only aim while the driver holds a button (for example the right bumper). When it is held and a tag is seen, the code sets the turn; the driver still controls forward and strafe. Let go and the driver controls turning again.' },
  { kind: 'think', prompt: 'Why might a team check the tag\'s area (distance) before shooting, not only tx?',
    answer: 'Lined up is not enough: the shot also depends on distance. The area or range tells the robot if it is in its good shooting zone, or which speed to use.' }
];
const robot = [
  'Point your robot\'s camera at an AprilTag and show its ID and angles in telemetry. Move the tag left: does the angle go up or down?',
  'Find in your team\'s code what happens when no tag is seen.'
];
const mission = { title: 'Let the robot see', text: 'A camera and an AprilTag tell the robot exactly where a target is. Learn to read the numbers and aim.' };
const judge = [
  { q: 'How does your robot use its camera?',
    a: 'The camera finds AprilTags and gives us the tag ID, the horizontal angle and the distance. To aim, we use a small control loop: turn = kP times the angle, clamped, until the angle is under 2 degrees. If no tag is seen we stop turning, so the robot never acts on old data.' }
];
const online = [
  { site: 'FTC Docs: AprilTag Introduction', url: 'https://ftc-docs.firstinspires.org/apriltag-intro',
    task: 'Read "What is AprilTag?". Find the tag family the FTC SDK uses.' },
  { site: 'FTC Docs: Understanding AprilTag Detection Values', url: 'https://ftc-docs.firstinspires.org/apriltag-detection-values',
    task: 'Find what "bearing" means and which way is positive. Compare it to tx in this lesson.' }
];

export default { Read, Try, tryTitle: 'Aim at the tag', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
