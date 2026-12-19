// ONE LESSON: five steps. 1 Read, 2 Try, 3 Practice, 4 Check (quiz), 5 Ask.
import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Trash2, Check } from 'lucide-react';
import { Card, Button, Note } from '../components/ui.jsx';
import Quiz from '../components/Quiz.jsx';
import Practice from '../components/Practice.jsx';
import LessonExtras from '../components/LessonExtras.jsx';
import { useProgress, mark, recordQuiz, addQuestion, removeQuestion } from '../lib/progress.js';
import { LESSONS, lessonByN, BOOK_URL } from '../lessons/index.js';
import { go } from '../lib/nav.js';

const STEPS = ['Read', 'Try', 'Practice', 'Check', 'Ask'];
const LAST = STEPS.length - 1;

function AskStep({ n }) {
  const p = useProgress();
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  const mine = p.questions.filter((q) => q.lesson === n);
  return (
    <div>
      <p className="text-[15px] mb-2">Anything confusing in this lesson? Write it here. It is saved on this device, and your mentor sees it when you show your QR code at your next meeting.</p>
      <textarea value={text} onChange={(e) => { setText(e.target.value); setSaved(false); }} maxLength={200} rows={3}
        placeholder="Example: Why does loop() run 50 times a second and not just once?"
        className="w-full p-3 rounded-lg border border-mist bg-paper text-base" />
      <div className="flex items-center gap-2 mt-2">
        <Button disabled={!text.trim()} onClick={() => { addQuestion(n, text); setText(''); setSaved(true); }}>Save my question</Button>
        {saved && <span className="text-sm text-leaf flex items-center gap-1"><Check className="w-4 h-4" /> Saved</span>}
      </div>
      {mine.length > 0 && (
        <div className="mt-4">
          <div className="text-sm font-semibold mb-1">My questions for this lesson</div>
          <ul className="space-y-2">
            {mine.map((q) => (
              <li key={q.id} className="flex items-start gap-2 bg-field rounded-lg p-2 text-[15px]">
                <span className={`flex-1 ${q.answered ? 'line-through text-steel' : ''}`}>{q.text}</span>
                <button aria-label="Delete question" onClick={() => removeQuestion(q.id)} className="p-1 text-steel"><Trash2 className="w-4 h-4" /></button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function LessonScreen({ n }) {
  const meta = lessonByN(n);
  const p = useProgress();
  const [mod, setMod] = useState(null);
  const [step, setStep] = useState(0);
  const [quizKey, setQuizKey] = useState(0);

  useEffect(() => {
    setMod(null); setStep(0);
    if (meta?.load) meta.load().then((m) => setMod(m.default));
  }, [n]);

  if (!meta) return <Card>That lesson does not exist. <Button variant="quiet" onClick={() => go('')}>Back to lessons</Button></Card>;
  if (!meta.load) return <Card><p className="mb-3">Lesson {n}, "{meta.title}", is coming soon.</p><Button variant="quiet" onClick={() => go('')}>Back to lessons</Button></Card>;
  if (!mod) return <Card>Loading lesson…</Card>;

  const s = p.lessons[n] || {};
  const ready = LESSONS.filter((l) => l.load);
  const idx = ready.findIndex((l) => l.n === n);
  const nextLesson = ready[idx + 1];
  const { Read, Try, quiz, tryTitle, keywords, mistakes, remember, practice, robot } = mod;

  const goStep = (k) => {
    if (k > step && step === 0) mark(n, 'read');
    setStep(k);
    window.scrollTo(0, 0);
  };

  return (
    <div className="space-y-3">
      <div>
        <button onClick={() => go('')} className="text-sm text-steel flex items-center gap-1 mb-1"><ChevronLeft className="w-4 h-4" /> All lessons</button>
        <div className="text-sm text-steel">Lesson {n}{s.done ? ' · done ✓' : ''}</div>
        <h1 className="font-display font-bold text-3xl leading-tight">{meta.title}</h1>
      </div>

      <div className="grid grid-cols-5 gap-1">
        {STEPS.map((t, k) => {
          const ok = (k === 0 && s.read) || (k === 1 && s.tried) || (k === 2 && s.practiced) || (k === 3 && s.done);
          return (
            <button key={t} onClick={() => goStep(k)}
              className={`min-h-11 px-0.5 rounded-lg text-xs sm:text-sm font-semibold border leading-tight ${step === k ? 'bg-ink text-white border-ink' : 'bg-paper border-mist'}`}>
              {k + 1}. {t}{ok ? ' ✓' : ''}
            </button>
          );
        })}
      </div>

      <Card>
        {step === 0 && (
          <>
            <Read />
            <LessonExtras keywords={keywords} mistakes={mistakes} remember={remember} />
            {meta.book && (
              <a href={BOOK_URL} target="_blank" rel="noopener" className="mt-4 flex items-center gap-2 text-sm text-blue font-semibold">
                <ExternalLink className="w-4 h-4" /> Go deeper (optional): "Learn Java for FTC", Chapter {meta.book}
              </a>
            )}
          </>
        )}
        {step === 1 && (
          <>
            <h2 className="font-display font-bold text-xl mb-2">{tryTitle}</h2>
            <Try onDone={() => mark(n, 'tried')} />
            {s.tried && <div className="mt-3"><Note tone="good">Nice! You finished the activity. Next: practice.</Note></div>}
          </>
        )}
        {step === 2 && (
          <>
            <h2 className="font-display font-bold text-xl mb-2">Practice</h2>
            <Practice exercises={practice} robot={robot} onDone={() => mark(n, 'practiced')} />
          </>
        )}
        {step === 3 && <Quiz key={quizKey} questions={quiz} onFinish={(score) => recordQuiz(n, score)} />}
        {step === 4 && <AskStep n={n} />}
      </Card>

      <div className="flex gap-2">
        {step > 0 && <Button variant="quiet" onClick={() => goStep(step - 1)}><ChevronLeft className="w-4 h-4" /> Back</Button>}
        {step < LAST
          ? <Button className="flex-1" onClick={() => { goStep(step + 1); if (step + 1 === 3) setQuizKey((k) => k + 1); }}>Next: {STEPS[step + 1]} <ChevronRight className="w-4 h-4" /></Button>
          : nextLesson
            ? <Button variant="go" className="flex-1" onClick={() => go(`lesson/${nextLesson.n}`)}>Next lesson: {nextLesson.title} <ChevronRight className="w-4 h-4" /></Button>
            : <Button variant="go" className="flex-1" onClick={() => go('')}>Back to all lessons</Button>}
      </div>
    </div>
  );
}
