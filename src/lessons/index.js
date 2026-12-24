// ============================================================================
// THE LESSON LIST. Every lesson is listed here, in order.
// A lesson with "load" is ready; the others show as "coming soon".
// To add a lesson: make src/lessons/L08.jsx (copy L07.jsx as a start),
// then add  load: () => import('./L08.jsx')  to its line below.
// "book" = the chapter in "Learn Java for FTC" (optional reading).
// "badge" = the badge a student earns when the lesson is done.
// ============================================================================
export const PARTS = [
  { id: 'A', title: 'Part A: Java basics', sub: 'No robot needed' },
  { id: 'B', title: 'Part B: Hardware', sub: 'Motors, servos, sensors' },
  { id: 'C', title: 'Part C: Thinking like a robot', sub: 'How our real robot code works' }
];

export const LESSONS = [
  { n: 1,  part: 'A', book: 1,  title: 'What is a program?', about: 'Exact instructions, the Control Hub, the Driver Hub, OpModes', load: () => import('./L01.jsx'), badge: { icon: '🧭', name: 'Instruction Giver' } },
  { n: 2,  part: 'A', book: 1,  title: 'Your first OpMode', about: 'init(), loop() and telemetry', load: () => import('./L02.jsx'), badge: { icon: '🚦', name: 'OpMode Starter' } },
  { n: 3,  part: 'A', book: 1,  title: 'Comments', about: 'Notes for people that the robot skips', load: () => import('./L03.jsx'), badge: { icon: '📝', name: 'Note Taker' } },
  { n: 4,  part: 'A', book: 2,  title: 'Variables', about: 'Named boxes: int, double, boolean', load: () => import('./L04.jsx'), badge: { icon: '📦', name: 'Box Master' } },
  { n: 5,  part: 'A', book: 2,  title: 'Strings and telemetry', about: 'Words in code and on the Driver Hub screen', badge: { icon: '💬', name: 'Robot Talker' }, load: () => import('./L05.jsx') },
  { n: 6,  part: 'A', book: 2,  title: 'Scope', about: 'Where a variable lives', badge: { icon: '🏠', name: 'Scope Scout' }, load: () => import('./L06.jsx') },
  { n: 7,  part: 'A', book: 3,  title: 'The gamepad', about: 'Sticks, buttons, and why "up" is negative', load: () => import('./L07.jsx'), badge: { icon: '🎮', name: 'Gamepad Ace' } },
  { n: 8,  part: 'A', book: 3,  title: 'Math in code', about: '+ - * /, the integer-division trap, +=', badge: { icon: '➗', name: 'Math Wizard' }, load: () => import('./L08.jsx') },
  { n: 9,  part: 'A', book: 4,  title: 'Decisions', about: 'if, else, else if', badge: { icon: '🔀', name: 'Decision Maker' }, load: () => import('./L09.jsx') },
  { n: 10, part: 'A', book: 4,  title: 'Combining conditions', about: '&& (and), || (or), ! (not)', badge: { icon: '🔗', name: 'Logic Linker' }, load: () => import('./L10.jsx') },
  { n: 11, part: 'A', book: 4,  title: 'Loops', about: 'while and for', badge: { icon: '🔁', name: 'Loop Runner' }, load: () => import('./L11.jsx') },
  { n: 12, part: 'A', book: 5,  title: 'Methods', about: 'Give a job a name: parameters and return', badge: { icon: '🛠️', name: 'Method Maker' }, load: () => import('./L12.jsx') },
  { n: 13, part: 'A', book: 5,  title: 'Classes and objects', about: 'Build a mechanism class', badge: { icon: '🧱', name: 'Class Builder' }, load: () => import('./L13.jsx') },
  { n: 14, part: 'B', book: 6,  title: 'The config file and hardwareMap', about: 'How code finds each motor and servo', badge: { icon: '🗺️', name: 'Hardware Mapper' }, load: () => import('./L14.jsx') },
  { n: 15, part: 'B', book: 7,  title: 'Motors', about: 'Power, direction, encoders', badge: { icon: '⚡', name: 'Motor Master' }, load: () => import('./L15.jsx') },
  { n: 16, part: 'B', book: 8,  title: 'Servos', about: 'Positions from 0 to 1: claws, arms and gates', badge: { icon: '🦾', name: 'Servo Pro' }, load: () => import('./L16.jsx') },
  { n: 17, part: 'B', book: 9,  title: 'Sensors', about: 'Touch, distance, color, IMU', badge: { icon: '📡', name: 'Sensor Scout' }, load: () => import('./L17.jsx') },
  { n: 18, part: 'C', book: 12, title: 'State machines', about: 'enum + switch: how an autonomous works step by step', badge: { icon: '🤖', name: 'Auto Architect' }, load: () => import('./L18.jsx') },
  { n: 19, part: 'C', book: 20, title: 'Mecanum drive math', about: 'How four wheels make the robot slide', badge: { icon: '🦀', name: 'Crab Driver' }, load: () => import('./L19.jsx') },
  { n: 20, part: 'C', book: 24, title: 'Control: holding a motor at the right speed', about: 'Open loop, bang-bang, P and PIDF', badge: { icon: '🎯', name: 'Control Champion' }, load: () => import('./L20.jsx') },
  { n: 21, part: 'C', book: 23, title: 'The camera', about: 'AprilTags: find, measure and aim', badge: { icon: '📷', name: 'Vision Spotter' }, load: () => import('./L21.jsx') },
  { n: 22, part: 'C', book: null, title: 'Final project', about: 'Read a real robot program and explain it', badge: { icon: '🏅', name: 'Code Explainer' }, load: () => import('./L22.jsx') }
];

export const lessonByN = (n) => LESSONS.find((l) => l.n === Number(n));
export const BOOK_URL = 'https://github.com/alan412/LearnJavaForFTC';
