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
      <CodeBlock code={`/* Gate settings for our shooter.
   Measured on the robot on 12/10. */
double gateHold = 0.38;     // gate closed
double gatePollen = 0.26;   // open for pollen`} />
      <p><b>Good comments explain WHY</b>, not just what. "// wait 0.5 s so the robot stops shaking before it shoots" helps a teammate. "// set x" does not.</p>
      <p>Comments have a second job: <b>turning a line off</b> without deleting it. Our team does this to hide OpModes from the Driver Hub list:</p>
      <CodeBlock code={`//@Autonomous(name = "Auto - Away From Flower - Fast")`} />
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

export default { Read, Try, tryTitle: 'Find the comments', quiz };
