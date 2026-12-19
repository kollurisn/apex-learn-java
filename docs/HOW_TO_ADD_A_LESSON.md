# How to add a lesson

Every lesson is one file in `src/lessons/`, named with its number: `L08.jsx` for lesson 8.

## 1. Copy a lesson

Copy `src/lessons/L07.jsx` to `src/lessons/L08.jsx`. A lesson file has these parts:

```jsx
function Read() { ... }          // step 1: the reading page
const keywords = [ ['word', 'meaning'], ... ];   // shown under the reading
const mistakes = [ '...', ... ];                  // "Common mistakes" box
const remember = [ '...', ... ];                  // "Remember" box (3 short points)
function Try({ onDone }) { ... } // step 2: the activity. Call onDone() when the student finishes it.
const practice = [ ... ];        // step 3: 4 or 5 exercises (see below)
const robot = [ '...', ... ];    // step 3: things to try on a real robot at a meeting
const online = [ { site, url, task }, ... ];  // step 3: free websites, each with ONE exact task
const quiz = [ ... ];            // step 4: exactly 5 questions
const mission = { title: '...', text: '...' };   // shown at the top of the lesson
const judge = [ { q: 'judge question', a: 'a strong answer' } ];  // step 5: Explain it like a judge
export default { Read, Try, tryTitle: 'Name of the activity', quiz, keywords, mistakes, remember, practice, robot, mission, judge, online };
```

Step 5 shows the judge questions, then the same "Still have a question?" box for every lesson.
The lesson's badge (icon and name) is set in `src/lessons/index.js`.

## Practice exercises

```js
{ kind: 'predict',            // 'predict', 'fix' (find the bug), 'write' (write code) or 'think'
  prompt: 'What is in b at the end?',
  code: 'int a = 5;\nint b = a;',   // optional
  hint: 'One step at a time.',       // optional
  answer: 'b is 5 because ...',
  answerCode: '...' }                // optional: code shown with the answer
```

Mix the kinds. Every lesson should have at least one "write" and one "fix".

## 2. Write the quiz

Each question looks like this:

```js
{ q: 'The question?',
  code: 'optional code to show',          // leave this line out if there is no code
  options: ['A', 'B', 'C', 'D'],
  answer: 1,                              // 0 = first option, 1 = second, ...
  why: 'One or two sentences that explain the right answer.' }
```

Good quiz questions make students **predict** ("what is in x?"), **find a bug**, or explain **why**.
At least one question per lesson should be a "find the bug" question.

## 3. Turn the lesson on

In `src/lessons/index.js`, add `load: () => import('./L08.jsx')` to lesson 8's line.
Lessons without `load` show "Soon" on the Home screen.

## 4. Check it

```
npm run dev
```

Open the address it prints, do the whole lesson on a phone-sized window, and run `npm run build`
before you push.

## Building blocks you can reuse

| File | What it does |
| --- | --- |
| `components/CodeBlock.jsx` | Shows Java code with colors and line numbers; can highlight a line |
| `components/StepTracer.jsx` | "Step through the code": highlights a line and shows the variable boxes |
| `components/Quiz.jsx` | The 5-question quiz (used automatically) |
| `components/ui.jsx` | Card, Button, Title, Note |

## Writing rules

- Short sentences, middle-school words. Explain a new word the first time it is used.
- Keep lessons **generic**: they must work for any FTC team and any season. Use common robot parts (drive motors, arm, claw, intake) and say "game piece", never a piece or field element from one season's game.
- Every lesson ends with something to try on a real robot at a meeting.
