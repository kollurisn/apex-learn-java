// LESSON 3: Comments
import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button, Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

function Read() {
  return (
    <div className="prose-lesson">
      <p>A <b>comment</b> is a note for people. The robot skips it completely.</p>
      <ul>
        <li><code>//</code> starts a comment. Everything after it on that line is skipped.</li>
        <li><code>/*</code> starts a comment that can cover many lines, and <code>*/</code> ends it.</li>
      </ul>
      <CodeBlock code={`/* Claw settings.
   Measured on the robot with the claw empty. */
double clawOpen = 0.60;     // wide enough to pick up a game piece
double clawClosed = 0.20;   // holds the game piece tight`} />
      <p><b>Good comments explain WHY</b>, not just what. "// wait 0.5 s so the robot stops shaking before it shoots" helps a teammate. "// set x" does not.</p>
      <p>Comments have a second job: <b>turning a line off</b> without deleting it. For example, this hides an OpMode from the Driver Hub list:</p>
      <CodeBlock code={`//@Autonomous(name = "Test Auto")`} />
      <Note>Put the <code>//</code> back to remove it, and the line works again. Nothing was lost.</Note>
    </div>
  );
}

const CODE = `// Hello Apex: our first OpMode
@TeleOp(name = "Hello Apex")
public class HelloApex extends OpMode {

    /* init runs once when INIT is pressed.
       We only show a message here. */
    @Override
    public void init() {
        telemetry.addData("Status", "Ready!");  // shown on the Driver Hub
    }

    @Override
    public void loop() {
        // telemetry.addData("Debug", "on");
        telemetry.addData("Hello", "Apex Warriors");
    }
}`;
const COMMENT_LINES = [1, 5, 6, 14];   // lines that are ONLY a comment

function Try({ onDone }) {
  const [found, setFound] = useState([]);
  const [robotView, setRobotView] = useState(false);
  const tap = (n) => {
    if (found.includes(n)) return;
    if (COMMENT_LINES.includes(n)) {
      const f = [...found, n];
      setFound(f);
      if (f.length === COMMENT_LINES.length) onDone();
    }
  };
  // what the robot "sees": comments removed
  const robotCode = CODE.split('\n').map((ln) => (/^\s*(\/\/|\/\*|\S*\*\/)/.test(ln) || /^\s+\w.*\*\/\s*$/.test(ln) ? '' : ln.replace(/\s*\/\/.*$/, ''))).join('\n');
  const left = COMMENT_LINES.length - found.length;
  return (
    <div>
      <p className="text-[15px] mb-1"><b>Game:</b> tap every line that is <b>only</b> a comment. There are {COMMENT_LINES.length}.</p>
      <p className="text-sm text-steel mb-1">{left > 0 ? `${left} left to find` : 'All found! Now press the button to see the code the way the robot sees it.'}</p>
      {robotView ? <CodeBlock code={robotCode} /> : <CodeBlock code={CODE} onLineTap={tap} marked={found} />}
      <Button variant="quiet" className="w-full" onClick={() => setRobotView(!robotView)}>
        {robotView ? <><EyeOff className="w-4 h-4" /> Show the comments again</> : <><Eye className="w-4 h-4" /> Show what the robot sees</>}
      </Button>
      {robotView && <p className="text-[15px] mt-2">The robot sees only the code. Line 9 lost its note, and line 14 (the "Debug" line) is turned off. The robot will never show "Debug".</p>}
    </div>
  );
}

const quiz = [
  { q: 'What does the robot do with a comment?', options: ['Runs it first', 'Skips it completely', 'Shows it on the Driver Hub', 'Saves it for later'], answer: 1,
    why: 'Comments are only for people. The robot ignores them.' },
  { q: 'Which of these starts a one-line comment?', options: ['##', '//', '<!--', '**'], answer: 1,
    why: 'In Java, // starts a comment that goes to the end of the line.' },
  { q: 'What happens when the robot reaches this line?', code: '// motor.setPower(1.0);', options: ['The motor goes full speed', 'The motor goes half speed', 'Nothing: the line is turned off', 'The program crashes'], answer: 2,
    why: 'The // turns the whole line into a comment, so the robot skips it. This is called "commenting out" a line.' },
  { q: 'Which comment is the MOST helpful to a teammate?', options: ['// set x', '// line 12', '// wait 0.5 s so the robot stops shaking before it shoots', '// code'], answer: 2,
    why: 'Good comments explain WHY. Anyone can see what the code does; the reason is the part that is hard to guess.' },
  { q: 'How do you write a comment that covers several lines?', options: ['/* at the start and */ at the end', '// at the end of the last line', '"" around the lines', 'You cannot'], answer: 0,
    why: '/* opens a multi-line comment and */ closes it.' }
];

const keywords = [
  ['comment', 'a note for people; the robot skips it'],
  ['//', 'starts a comment that lasts to the end of the line'],
  ['/* ... */', 'a comment that can cover many lines'],
  ['comment out', 'put // in front of a line to turn it off without deleting it']
];
const mistakes = [
  'Opening a comment with /* and forgetting the closing */. Everything after it becomes a comment.',
  'Writing comments that only repeat the code ("// set power to 0.5"). Explain WHY instead.',
  'Forgetting that a commented-out line is OFF. If something "does nothing", check for a // in front of it.'
];
const remember = [
  'The robot ignores comments; people read them.',
  'Good comments explain WHY.',
  '// in front of a line turns it off; remove it to turn the line back on.'
];

const practice = [
  { kind: 'write', prompt: 'Add a helpful comment to each line, explaining why the number was chosen.',
    code: 'double armUp = 0.80;\ndouble armDown = 0.10;\narm.setPosition(armDown);',
    hint: 'Think about what the arm needs to do at each position.',
    answer: 'One good answer:',
    answerCode: 'double armUp = 0.80;     // high enough to clear the wall\ndouble armDown = 0.10;   // just touches the floor to pick up\narm.setPosition(armDown); // start low so the robot fits the size box' },
  { kind: 'predict', prompt: 'Which lines does the robot actually run?',
    code: 'telemetry.addData("A", "one");\n/* telemetry.addData("B", "two");\ntelemetry.addData("C", "three"); */\ntelemetry.addData("D", "four");',
    answer: 'Only lines 1 and 4. Lines 2 and 3 are inside /* ... */, so the Driver Hub shows A and D only.' },
  { kind: 'fix', prompt: 'After this change, almost the whole program stopped working and will not build. Why?',
    code: '/* slow mode for testing\ndouble speed = 0.3;\nmotor.setPower(speed);',
    hint: 'A /* comment needs something to end it.',
    answer: 'The comment is never closed with */. Everything after /* becomes a comment, including the rest of the program. Add */ at the end of the first line: /* slow mode for testing */' },
  { kind: 'think', prompt: 'Which comment helps a teammate more, and why?',
    code: 'power = power * 0.5;  // multiply power by 0.5\npower = power * 0.5;  // half speed near the wall so we do not crash',
    answer: 'The second one. Anyone can see the code multiplies by 0.5; the comment explains the reason, which is the part a teammate cannot guess.' }
];
const robot = [
  'Open a real OpMode from your team\'s code. Find three comments. Does each one explain WHY, or only WHAT?',
  'Find a line that is commented out. Ask a teammate why it was turned off.'
];

const mission = { title: 'Leave notes for your teammates', text: 'A line in the code is turned off and nobody remembers why. Learn how comments work, then find out what the robot really reads.' };
const judge = [
  { q: 'How do you make sure other team members can understand your code?',
    a: 'We write comments that explain WHY, not just what, for example why a servo position was chosen. We use clear names, and we turn off test code with // instead of deleting it, so we can switch it back on later.' }
];

const online = [
  { site: 'CSAwesome: free interactive Java book', url: 'https://runestone.academy/ns/books/published/csawesome2/csawesome2.html',
    task: 'Open Unit 1, section 1.8 (Documentation with Comments). Read the part about comments and do its practice questions.' },
  { site: 'Codecademy: Intro to Java (free course)', url: 'https://www.codecademy.com/learn/java-introduction',
    task: 'In the Hello World lesson, find the exercise about comments. Add a // comment and a /* */ comment to your program and run it: the output should not change.' }
];

export default { Read, Try, tryTitle: 'Find the comments', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
