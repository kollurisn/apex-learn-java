# How to add a lesson

Every lesson is one file in `src/lessons/`, named with its number: `L08.jsx` for lesson 8.

## 1. Copy a lesson

Copy `src/lessons/L07.jsx` to `src/lessons/L08.jsx`. A lesson file has four parts:

```jsx
function Read() { ... }          // step 1: the short reading page
function Try({ onDone }) { ... } // step 2: the activity. Call onDone() when the student finishes it.
const quiz = [ ... ];            // step 3: exactly 5 questions
export default { Read, Try, tryTitle: 'Name of the activity', quiz };
```

Step 4 (Ask) is the same for every lesson, so there is nothing to write for it.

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
- Use our robot when it helps: our gate values, our flywheel, our autonomous.
- Say "pollen" and "nectar", never other names for game pieces.
