# Apex Learn Java

Live: https://kollurisn.github.io/apex-learn-java

Short lessons that teach Java for FTC from scratch, made by Apex Warriors (Team 30451) for our own team.
Students study at home on a phone, iPad or laptop and bring their questions to the next meeting.
Add it to your Home Screen to use it like an app, even without internet.

## How a lesson works

Every lesson takes about 15 minutes and has 4 steps:

| Step | What the student does |
| --- | --- |
| 1. Read | One short page in plain words, with a small code example |
| 2. Try | A hands-on activity: drive a robot on a grid, press INIT/START, sort values, drag a joystick |
| 3. Check | A 5-question quiz. Every answer shows "why". 4 out of 5 finishes the lesson |
| 4. Ask | Write a question; it is saved for the next meeting |

## Levels and badges

Students move up 5 levels (Rookie, Driver, Builder, Engineer, Expert) as they finish lessons, and earn a badge for every lesson plus special badges (first question, perfect quiz, practice, explaining out loud).

## Progress and the mentor page

- Progress is saved only on the student's device (no accounts, works offline).
- In **My progress** the student shows a QR code. A mentor scans it with a phone camera; the app opens the
  **mentor page** with the student's level, badges, finished lessons, scores and open questions. The mentor can save each
  student to a team progress board on their own device.

## Lessons

22 lessons in 3 parts (Java basics, hardware, thinking like a robot). Ready now: all of Part A, Java basics (lessons 1 to 13).
The full list is in `src/lessons/index.js`.

The order follows the free book "Learn Java for FTC" by Alan G. Smith
(https://github.com/alan412/LearnJavaForFTC). The lessons, activities and quizzes are our own;
each lesson links to the matching book chapter as optional reading.

## Help

The **Help** tab has a quick start, common questions, and a full illustrated guide (PDF, `public/help/`).
Its source is in `docs/handout/`.

## For the team: how to change the app

See `docs/HOW_TO_ADD_A_LESSON.md`.

```
npm install      # once
npm run dev      # try it on your laptop at the address it prints
npm run build    # check that everything builds
```

Pushing to `main` on GitHub publishes the app automatically (GitHub Actions, `.github/workflows/deploy.yml`).
