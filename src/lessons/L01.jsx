// LESSON 1: What is a program?
import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, RotateCcw, RotateCw, Undo2, Play, Trash2 } from 'lucide-react';
import { Button, Note } from '../components/ui.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>A <b>program</b> is a list of exact instructions. A computer does <b>exactly</b> what you tell it, not what you meant. If you say "go forward 2 steps" and the target is 3 steps away, the robot stops one step short. It will not "figure out" what you wanted.</p>
      <p>Every FTC robot has the same few important parts:</p>
      <ul>
        <li><b>Control Hub</b>: the robot's brain. Our Java program runs here.</li>
        <li><b>Driver Hub</b>: the screen the drivers hold. You pick a program here and press <b>INIT</b>, then <b>START</b>.</li>
        <li><b>Gamepads</b>: plug into the Driver Hub. Their buttons and sticks are sent to the robot.</li>
      </ul>
      <p>Each program you can pick on the Driver Hub is called an <b>OpMode</b>. There are two kinds:</p>
      <ul>
        <li><b>Autonomous</b>: the robot drives itself, with no driver (the first 30 seconds of a match).</li>
        <li><b>TeleOp</b>: the drivers control the robot with gamepads.</li>
      </ul>
      <p>We write the code on a laptop in <b>Android Studio</b>, then send it to the Control Hub (this is called <b>deploying</b>). The robot keeps the code even after it is turned off.</p>
      <Note>Think of it like a recipe. The recipe (program) has to say every step, in the right order, or the cake does not turn out.</Note>
    </div>
  );
}

// ---------- TRY: program a robot on a grid ----------
const LEVELS = [
  { size: 5, start: [0, 4], goal: [0, 1], blocks: [], hint: 'Get the robot to the star. It starts facing up.' },
  { size: 5, start: [0, 4], goal: [4, 0], blocks: [[1, 2], [2, 2], [3, 2], [2, 1]], hint: 'Now drive around the wall (gray squares) to reach the star.' }
];
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // up, right, down, left

function Try({ onDone }) {
  const [lv, setLv] = useState(0);
  const L = LEVELS[lv];
  const [prog, setProg] = useState([]);
  const [bot, setBot] = useState({ x: L.start[0], y: L.start[1], d: 0 });
  const [msg, setMsg] = useState(L.hint);
  const [running, setRunning] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const reset = (level = lv) => {
    clearTimeout(timer.current);
    const l = LEVELS[level];
    setBot({ x: l.start[0], y: l.start[1], d: 0 }); setRunning(false); setMsg(l.hint);
  };
  const add = (c) => { if (!running && prog.length < 20) setProg([...prog, c]); };

  const run = () => {
    reset();
    setRunning(true);
    let b = { x: L.start[0], y: L.start[1], d: 0 };
    let i = 0;
    const tick = () => {
      if (i >= prog.length) {
        setRunning(false);
        if (b.x === L.goal[0] && b.y === L.goal[1]) {
          setMsg(lv === 0 ? 'You reached the star! Try level 2.' : 'Level 2 done! You wrote a real program.');
          onDone();
        } else setMsg('The robot did exactly what you said, but it is not on the star. Change the program and run again.');
        return;
      }
      const c = prog[i++];
      if (c === 'L') b = { ...b, d: (b.d + 3) % 4 };
      if (c === 'R') b = { ...b, d: (b.d + 1) % 4 };
      if (c === 'F') {
        const nx = b.x + DIRS[b.d][0]; const ny = b.y + DIRS[b.d][1];
        const blocked = nx < 0 || ny < 0 || nx >= L.size || ny >= L.size || L.blocks.some(([bx, by]) => bx === nx && by === ny);
        if (blocked) { setBot(b); setRunning(false); setMsg(`Bump! Step ${i} drove into a wall. Fix that step.`); return; }
        b = { ...b, x: nx, y: ny };
      }
      setBot(b);
      timer.current = setTimeout(tick, 450);
    };
    timer.current = setTimeout(tick, 300);
  };

  const cell = 52;
  const label = { F: 'Forward', L: 'Turn left', R: 'Turn right' };
  return (
    <div>
      <div className="flex gap-2 mb-3">
        {LEVELS.map((_, k) => (
          <Button key={k} variant={k === lv ? 'primary' : 'quiet'} onClick={() => { setLv(k); setProg([]); reset(k); }}>Level {k + 1}</Button>
        ))}
      </div>
      <div className="relative mx-auto mb-3 rounded-lg overflow-hidden border border-mist" style={{ width: cell * L.size, height: cell * L.size }}>
        {Array.from({ length: L.size * L.size }, (_, k) => {
          const x = k % L.size; const y = Math.floor(k / L.size);
          const isBlock = L.blocks.some(([bx, by]) => bx === x && by === y);
          const isGoal = L.goal[0] === x && L.goal[1] === y;
          return (
            <div key={k} className={`absolute border border-mist/60 flex items-center justify-center text-2xl ${isBlock ? 'bg-steel/60' : (x + y) % 2 ? 'bg-field' : 'bg-paper'}`}
              style={{ left: x * cell, top: y * cell, width: cell, height: cell }}>{isGoal ? '⭐' : ''}</div>
          );
        })}
        <div className="absolute flex items-center justify-center transition-all duration-300"
          style={{ left: bot.x * cell, top: bot.y * cell, width: cell, height: cell }}>
          <div className="w-9 h-9 rounded-md bg-brand text-white flex items-center justify-center shadow transition-transform duration-300" style={{ transform: `rotate(${bot.d * 90}deg)` }}>
            <ArrowUp className="w-6 h-6" />
          </div>
        </div>
      </div>
      <p className="text-[15px] min-h-12 mb-2">{msg}</p>
      <div className="grid grid-cols-3 gap-2 mb-3">
        <Button variant="quiet" onClick={() => add('L')} disabled={running}><RotateCcw className="w-4 h-4" /> Left</Button>
        <Button variant="quiet" onClick={() => add('F')} disabled={running}><ArrowUp className="w-4 h-4" /> Forward</Button>
        <Button variant="quiet" onClick={() => add('R')} disabled={running}><RotateCw className="w-4 h-4" /> Right</Button>
      </div>
      <div className="rounded-lg bg-ink text-white font-mono text-sm p-3 min-h-16 mb-3">
        <div className="text-white/60 mb-1">// my program</div>
        {prog.length === 0 ? <div className="text-white/50">(empty: tap the buttons above)</div>
          : prog.map((c, k) => <div key={k}>{k + 1}. {label[c]}</div>)}
      </div>
      <div className="flex gap-2">
        <Button variant="quiet" onClick={() => setProg(prog.slice(0, -1))} disabled={running || !prog.length}><Undo2 className="w-4 h-4" /> Undo</Button>
        <Button variant="quiet" onClick={() => { setProg([]); reset(); }} disabled={running}><Trash2 className="w-4 h-4" /> Clear</Button>
        <Button variant="go" className="flex-1" onClick={run} disabled={running || !prog.length}><Play className="w-4 h-4" /> Run</Button>
      </div>
    </div>
  );
}

const quiz = [
  { q: 'What is a program?', options: ['A list of exact instructions for a computer', 'A picture of the robot', 'The robot\'s battery', 'A kind of gamepad'], answer: 0,
    why: 'A program is a list of exact instructions. The computer follows every step, in order.' },
  { q: 'Which part of the robot runs our Java program?', options: ['The gamepad', 'The Driver Hub', 'The Control Hub', 'The battery'], answer: 2,
    why: 'The Control Hub is the robot\'s brain. The Driver Hub only sends commands to it.' },
  { q: 'Where does the driver pick a program and press START?', options: ['On the Control Hub', 'On the Driver Hub', 'In Android Studio', 'On the gamepad'], answer: 1,
    why: 'The Driver Hub shows the list of OpModes and has the INIT and START buttons.' },
  { q: 'For the first 30 seconds of a match the robot drives itself. What kind of OpMode is that?', options: ['TeleOp', 'Autonomous', 'Telemetry', 'Android Studio'], answer: 1,
    why: 'Autonomous means "by itself". TeleOp is when the drivers use gamepads.' },
  { q: 'The target is 3 squares ahead. Your program says "Forward, Forward". What happens?', options: ['The robot figures it out and goes 3 squares', 'The robot stops 1 square short', 'The robot goes backward', 'The program will not run'], answer: 1,
    why: 'A computer does exactly what you say, not what you mean. Two steps forward means two steps.' }
];

const keywords = [
  ['program', 'a list of exact instructions for a computer'],
  ['Control Hub', 'the computer on the robot that runs our code'],
  ['Driver Hub', 'the screen the drivers hold; it starts and stops programs'],
  ['OpMode', 'one program you can pick on the Driver Hub'],
  ['Autonomous', 'an OpMode where the robot drives itself'],
  ['TeleOp', 'an OpMode where drivers control the robot with gamepads'],
  ['deploy', 'send the code from the laptop to the Control Hub']
];
const mistakes = [
  'Thinking the robot "knows" what you meant. It only does what you wrote.',
  'Mixing up the Control Hub (on the robot, runs the code) and the Driver Hub (in the drivers\' hands).',
  'Forgetting to deploy: changing code on the laptop does nothing until it is sent to the robot.'
];
const remember = [
  'A program is a list of exact steps, run in order.',
  'Our code runs on the Control Hub. The Driver Hub picks it and starts it.',
  'Autonomous = robot alone. TeleOp = drivers with gamepads.'
];

const practice = [
  { kind: 'write', prompt: 'A robot faces up. The target is 2 squares up and then 1 square to the right. Write the program using only Forward, Turn left and Turn right.',
    hint: 'Do the "up" part first. Which way does the robot need to turn to face right?',
    answer: 'Forward, Forward, Turn right, Forward. (Turn right, Forward, Turn left, Forward, Forward also works: there is often more than one correct program.)' },
  { kind: 'predict', prompt: 'A robot faces up and runs: Turn right, Turn right, Forward. Where does it end, and which way is it facing?',
    hint: 'Two right turns make a half turn.',
    answer: 'One square below where it started, facing down. Two right turns point it the opposite way.' },
  { kind: 'fix', prompt: 'This program should end one square up and one square to the RIGHT. It ends on the left instead. Which step is wrong?',
    code: '1. Forward\n2. Turn left\n3. Forward',
    hint: 'Look at the turn.',
    answer: 'Step 2 should be "Turn right". The robot did exactly what it was told: it turned left.' },
  { kind: 'think', prompt: 'Name the part: (a) runs our Java code, (b) where the driver presses START, (c) sends the stick positions.',
    answer: '(a) the Control Hub, (b) the Driver Hub, (c) the gamepad (through the Driver Hub).' },
  { kind: 'think', prompt: 'Write the steps for something you do every day, like brushing your teeth, as exact instructions. How many steps did you need? Which step would a robot get wrong if you skipped it?',
    answer: 'There is no single right answer. Most people need 10 or more steps, and they forget "take the cap off" or "turn on the water". That is exactly what programming feels like!' }
];
const robot = [
  'Find the Control Hub on the robot and the Driver Hub in the driver station.',
  'Open the OpMode list on the Driver Hub. Find one Autonomous and one TeleOp.',
  'Ask a teammate to show you how code is deployed from Android Studio.'
];

const mission = { title: 'Program a delivery robot', text: 'Your robot has to reach a target square, but it only understands exact steps. Learn how robots follow programs, then write one that gets there without bumping into a wall.' };
const judge = [
  { q: 'What is the difference between Autonomous and TeleOp?',
    a: 'In Autonomous, the first 30 seconds, the robot runs a program all by itself with no drivers. In TeleOp, the drivers control it with gamepads, and our code turns the stick and button inputs into motor and servo commands.' },
  { q: 'Where does your code run?',
    a: 'On the Control Hub, the computer on the robot. We write the code in Android Studio on a laptop and deploy it to the Control Hub. The Driver Hub only picks the OpMode and starts and stops it.' }
];

const online = [
  { site: 'FTCSim: free FTC robot simulator', url: 'https://ftcsim.org/',
    task: 'Press Play Now and start the FTC Intro course. Follow the guided tour until your robot drives on the field. Notice that it does exactly what the program says, nothing more.' }
];

export default { Read, Try, tryTitle: 'Program a robot on a grid', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
