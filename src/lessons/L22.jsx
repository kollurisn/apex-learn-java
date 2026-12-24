// LESSON 22: Final project: a full TeleOp, line by line
import React, { useRef, useState } from 'react';
import { Note } from '../components/ui.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

const CODE = `@TeleOp(name = "Main TeleOp")
public class MainTeleOp extends OpMode {
    // ----- hardware -----
    DcMotor frontLeft, backLeft, frontRight, backRight;
    DcMotor arm;
    Servo claw;
    TouchSensor armBottom;

    // ----- tuned numbers -----
    static final double CLAW_OPEN = 0.35;
    static final double CLAW_CLOSED = 0.62;
    static final int ARM_LOW = 0;
    static final int ARM_HIGH = 1200;

    @Override
    public void init() {
        frontLeft  = hardwareMap.get(DcMotor.class, "front_left");
        backLeft   = hardwareMap.get(DcMotor.class, "back_left");
        frontRight = hardwareMap.get(DcMotor.class, "front_right");
        backRight  = hardwareMap.get(DcMotor.class, "back_right");
        arm        = hardwareMap.get(DcMotor.class, "arm");
        claw       = hardwareMap.get(Servo.class, "claw");
        armBottom  = hardwareMap.get(TouchSensor.class, "arm_bottom");

        frontRight.setDirection(DcMotor.Direction.REVERSE);
        backRight.setDirection(DcMotor.Direction.REVERSE);
        arm.setZeroPowerBehavior(DcMotor.ZeroPowerBehavior.BRAKE);
        arm.setMode(DcMotor.RunMode.STOP_AND_RESET_ENCODER);
        claw.setPosition(CLAW_CLOSED);
        telemetry.addData("Status", "Ready");
    }

    @Override
    public void loop() {
        // ----- drive (gamepad 1) -----
        double y  = -gamepad1.left_stick_y;
        double x  =  gamepad1.left_stick_x;
        double rx =  gamepad1.right_stick_x;
        double speed = gamepad1.right_bumper ? 0.4 : 1.0;
        drive(y * speed, x * speed, rx * speed);

        // ----- claw (gamepad 2) -----
        if (gamepad2.a) claw.setPosition(CLAW_CLOSED);
        if (gamepad2.b) claw.setPosition(CLAW_OPEN);

        // ----- arm (gamepad 2) -----
        if (gamepad2.dpad_up)   moveArm(ARM_HIGH);
        if (gamepad2.dpad_down) moveArm(ARM_LOW);
        if (armBottom.isPressed() && arm.getTargetPosition() == ARM_LOW) {
            arm.setPower(0);
        }

        // ----- telemetry -----
        telemetry.addData("Arm ticks", arm.getCurrentPosition());
        telemetry.addData("Arm at bottom", armBottom.isPressed());
        telemetry.addData("Slow mode", gamepad1.right_bumper);
    }

    void drive(double y, double x, double rx) {
        double fl = y + x + rx, bl = y - x + rx;
        double fr = y - x - rx, br = y + x - rx;
        double max = Math.max(1.0, Math.max(Math.max(Math.abs(fl), Math.abs(bl)),
                                            Math.max(Math.abs(fr), Math.abs(br))));
        frontLeft.setPower(fl / max);
        backLeft.setPower(bl / max);
        frontRight.setPower(fr / max);
        backRight.setPower(br / max);
    }

    void moveArm(int target) {
        arm.setTargetPosition(target);
        arm.setMode(DcMotor.RunMode.RUN_TO_POSITION);
        arm.setPower(0.6);
    }
}`;

const STOPS = [
  { from: 1, to: 2, title: 'The OpMode', lesson: 2, text: '@TeleOp puts it in the Driver Hub list as "Main TeleOp". It extends OpMode, so it has init() and loop().' },
  { from: 3, to: 7, title: 'Fields for the hardware', lesson: 6, text: 'These boxes live in the class (fields), so both init() and loop() can use them. Four drive motors, an arm motor, a claw servo and a touch sensor.' },
  { from: 9, to: 13, title: 'Named, tuned numbers', lesson: 16, text: 'static final constants. Found on the real robot, written once. Change CLAW_OPEN here and every use changes.' },
  { from: 17, to: 23, title: 'Finding the hardware', lesson: 14, text: 'hardwareMap.get with the type and the exact configured name. If a name does not match, INIT stops with an error.' },
  { from: 25, to: 29, title: 'Setting up', lesson: 15, text: 'Reverse the right side so 1.0 means forward on every wheel. BRAKE so the arm holds. Reset the arm encoder to 0 at the start. Close the claw.' },
  { from: 30, to: 30, title: 'Telemetry in init', lesson: 5, text: 'Tells the drivers the robot is ready before they press START.' },
  { from: 35, to: 40, title: 'Driving with slow mode', lesson: 19, text: 'Read y, x, rx (y flipped because stick-up is negative). While the right bumper is held, everything is multiplied by 0.4 for careful lining up. Then the drive() method does the mecanum math.' },
  { from: 42, to: 44, title: 'The claw', lesson: 9, text: 'Two simple ifs on gamepad 2: A closes, B opens. The second driver runs the mechanisms so the first can focus on driving.' },
  { from: 46, to: 51, title: 'The arm', lesson: 17, text: 'D-pad up and down send the arm to HIGH or LOW with RUN_TO_POSITION. A safety check: if the bottom switch is pressed while going to LOW, cut the power.' },
  { from: 53, to: 56, title: 'Telemetry in loop', lesson: 5, text: 'The numbers a driver or programmer needs to see: arm ticks, the bottom switch and slow mode.' },
  { from: 59, to: 68, title: 'The drive() method', lesson: 12, text: 'One job with a name: mix y, x, rx into four wheel powers and divide by max so they fit in -1 to 1. Called once per loop.' },
  { from: 70, to: 74, title: 'The moveArm() method', lesson: 15, text: 'Target first, then RUN_TO_POSITION, then power. One method, used by two buttons.' }
];

function Read() {
  return (
    <div className="prose-lesson">
      <p>This is it: a complete driver-controlled OpMode that uses almost everything from the course. It drives a mecanum robot, opens and closes a claw, moves an arm to two heights, protects the arm with a touch sensor, and reports to the Driver Hub.</p>
      <p>It is <b>generic</b>: no season, no game. Every season's robot has a drivetrain, a mechanism or two, and sensors, so the same shape fits again and again.</p>
      <p>In <b>Try</b>, you will tour the code. Tap each section and read what it does and which lesson it comes from. If you can explain every section out loud, you can explain your robot's code to anyone, including judges.</p>
      <Note>The final project is yours: after the tour, change this program to fit your own robot (its names, its mechanisms, its buttons) and run it at the next meeting.</Note>
      <p>Your final project checklist:</p>
      <ul>
        <li>The configuration names on your robot match the names in <code>init()</code>.</li>
        <li>Each wheel spins forward with positive power (test one at a time).</li>
        <li>Servo positions and arm targets are found on the robot and stored as constants.</li>
        <li>Every mechanism has a safety plan (a limit, a clamp, a stop).</li>
        <li>Telemetry shows what you need to fix problems.</li>
        <li>You can explain every section in your own words.</li>
      </ul>
    </div>
  );
}

function Try({ onDone }) {
  const [open, setOpen] = useState(null);
  const [seen, setSeen] = useState([]);
  const done = useRef(false);
  const tap = (n) => {
    const k = STOPS.findIndex((s) => n >= s.from && n <= s.to);
    if (k < 0) return;
    setOpen(k);
    if (!seen.includes(k)) {
      const next = [...seen, k];
      setSeen(next);
      if (next.length === STOPS.length && !done.current) { done.current = true; onDone(); }
    }
  };
  const marked = seen.flatMap((k) => { const s = STOPS[k]; return Array.from({ length: s.to - s.from + 1 }, (_, i) => s.from + i); });
  const s = open !== null ? STOPS[open] : null;
  return (
    <div>
      <p className="text-[15px] mb-2">Tap a line to open its section. Visit <b>all {STOPS.length} sections</b>. ({seen.length} of {STOPS.length} seen.)</p>
      <div className="sticky top-0 z-10 rounded-xl border-2 border-gold bg-white p-3 mb-2 min-h-24">
        {s ? (
          <div>
            <div className="font-semibold">{s.title} <span className="text-xs text-steel">(lines {s.from}{s.to > s.from ? `–${s.to}` : ''}, Lesson {s.lesson})</span></div>
            <div className="text-[15px]">{s.text}</div>
          </div>
        ) : <div className="text-steel">Tap any line of the code below.</div>}
      </div>
      <div className="flex flex-wrap gap-1 mb-1">
        {STOPS.map((x, k) => (
          <button key={k} onClick={() => tap(x.from)} className={`text-xs px-2 py-1 rounded ${seen.includes(k) ? 'bg-leaf/20' : 'bg-mist'}`}>{x.title}</button>
        ))}
      </div>
      <CodeBlock code={CODE} onLineTap={tap} marked={marked} hot={s ? s.from : undefined} />
    </div>
  );
}

const quiz = [
  { q: 'Why are frontLeft, arm, claw and the others declared at the top of the class, not inside init()?', options: ['Java needs all variables at the top', 'As fields, both init() and loop() can use them', 'It makes them faster', 'So they are constants'], answer: 1,
    why: 'A variable made inside init() would disappear when init() ends (scope). Fields belong to the whole class.' },
  { q: 'What does the line  double speed = gamepad1.right_bumper ? 0.4 : 1.0;  do?', options: ['Always sets speed to 0.4', 'speed is 0.4 while the right bumper is held, otherwise 1.0', 'Makes the bumper rumble', 'It does not build'], answer: 1,
    why: 'It is a short if/else: condition ? valueIfTrue : valueIfFalse. That is the slow mode.' },
  { q: 'Why are the two right drive motors reversed in init()?', options: ['They are broken', 'They face the other way, so reversing makes 1.0 mean forward on every wheel', 'To make the robot turn', 'To save battery'], answer: 1,
    why: 'Motors on opposite sides are mirror images. Reversing one side makes the math simple.' },
  { q: 'Which part protects the arm from driving into the bottom of the robot?', options: ['claw.setPosition(CLAW_CLOSED)', 'The armBottom.isPressed() check that sets the arm power to 0', 'telemetry.addData', 'The drive() method'], answer: 1,
    why: 'When the bottom switch is pressed while going to LOW, the code cuts the arm power.' },
  { q: 'Why are drive() and moveArm() separate methods?', options: ['Java does not allow long loop() methods', 'Each job has a name, loop() stays short, and the code is reused (two buttons call moveArm)', 'Methods are faster', 'To hide the code from judges'], answer: 1,
    why: 'Methods give a job a clear name and let you use it from more than one place.' }
];
const keywords = [
  ['TeleOp', 'the driver-controlled period, and the OpMode for it'],
  ['field', 'a variable that belongs to the whole class'],
  ['constant', 'a named number that never changes (static final)'],
  ['slow mode', 'a button that scales the drive down for careful moves'],
  ['safety check', 'code that stops a mechanism before it can break something']
];
const mistakes = [
  'Copying this code without changing the names to match your own configuration.',
  'Keeping the example servo positions and arm targets instead of finding your own.',
  'Removing the safety check because "it works without it" in testing.',
  'Writing everything in loop() instead of methods, so it gets long and hard to fix.'
];
const remember = [
  'Fields at the top, constants next, init() finds and sets up, loop() reads and acts.',
  'Methods for each job; telemetry for every important number.',
  'If you can explain every section, you understand your robot\'s code.'
];
const practice = [
  { kind: 'write', prompt: 'Add an intake CRServo named "intake": gamepad2 right trigger above 0.5 spins it in, left trigger above 0.5 spins it out, otherwise stop. Which three places of the program do you change?',
    answer: 'A field (CRServo intake;), a line in init() (intake = hardwareMap.get(CRServo.class, "intake");), and code in loop():', answerCode: 'if (gamepad2.right_trigger > 0.5) intake.setPower(1.0);\nelse if (gamepad2.left_trigger > 0.5) intake.setPower(-1.0);\nelse intake.setPower(0);' },
  { kind: 'write', prompt: 'Add a third arm height ARM_MID = 600 on dpad_right.',
    answer: 'One good answer:', answerCode: 'static final int ARM_MID = 600;   // with the other constants\n\nif (gamepad2.dpad_right) moveArm(ARM_MID);   // in loop()' },
  { kind: 'think', prompt: 'The drivers say the arm "falls a little" after reaching HIGH. Where in the program would you look, and what could you try?',
    answer: 'In moveArm() and init(): check the arm stays in RUN_TO_POSITION with some power (0.6 holds it), that BRAKE is set, and that ARM_HIGH is reachable. A heavier arm may need more holding power or a counterweight/spring in the design.' },
  { kind: 'think', prompt: 'How would you turn the arm presets into a state machine (Lesson 18), and why might you want to?',
    answer: 'Make enum ArmState { LOW, MID, HIGH } and a field armState. Buttons change armState; one switch in loop() sets the target for that state. It is easier to add steps (for example "open claw, then lower") and to show the arm state in telemetry.' }
];
const robot = [
  'Change this program to fit your robot: names, directions, buttons, servo positions and arm targets. Run it and fix what does not work.',
  'Explain each section of your version out loud to a teammate or mentor.'
];
const mission = { title: 'Put it all together', text: 'One full program, every lesson in it. Tour it, explain it, then make it your own robot\'s code.' };
const judge = [
  { q: 'Can you walk us through your TeleOp code?',
    a: 'At the top we declare the hardware as fields and our tuned numbers as constants. init() finds each device by its configured name, reverses the right side of the drive, sets the arm to BRAKE and resets its encoder. loop() reads the gamepads: gamepad 1 drives with mecanum math in a drive() method and has a slow mode; gamepad 2 runs the claw and moves the arm to presets with RUN_TO_POSITION. A limit switch protects the arm, and telemetry shows the arm ticks and switch.' },
  { q: 'What happens if a sensor fails during a match?',
    a: 'The arm still goes to its encoder targets, so the robot keeps working. The limit switch is an extra safety, not the only way the arm knows where it is. We would see it in telemetry and fix it before the next match.' },
  { q: 'How do you make sure the code matches the robot?',
    a: 'We keep a written list of configuration names and ports, test each motor alone, and find every servo position and arm target on the real robot before saving it as a constant.' },
  { q: 'What would you improve next?',
    a: 'We would like to use a state machine for scoring sequences, and a control loop with the camera or IMU to help the driver line up. Each is a small, testable step on top of this code.' }
];
const online = [
  { site: 'REV Hello Robot: robot control full program', url: 'https://docs.revrobotics.com/duo-control/hello-robot-java/part-2/robot-control-full-program',
    task: 'Compare their full program to this one. Which parts are the same shape (fields, init, loop)? What do they do differently?' },
  { site: 'FTCSim', url: 'https://ftcsim.org/',
    task: 'Drive the simulator robot for 5 minutes. Then write down three things you would add to a TeleOp to make driving easier.' }
];

export default { Read, Try, tryTitle: 'Tour the full program', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
