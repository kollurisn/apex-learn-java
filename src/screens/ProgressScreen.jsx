// MY PROGRESS: lessons done, quiz scores, my questions, and the QR code for the mentor.
import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { CheckCircle2, Trash2, Pencil } from 'lucide-react';
import { Card, Title, Button, Note } from '../components/ui.jsx';
import { useProgress, progressSummary, summaryLink, toggleAnswered, removeQuestion, setName, resetAll } from '../lib/progress.js';
import { LESSONS, lessonByN } from '../lessons/index.js';
import { LevelCard, BadgeGrid } from '../components/LevelBadges.jsx';

function QRCard({ p }) {
  const [img, setImg] = useState('');
  const link = summaryLink(progressSummary(p));
  useEffect(() => {
    QRCode.toDataURL(link, { errorCorrectionLevel: 'L', margin: 1, width: 320 }).then(setImg).catch(() => setImg(''));
  }, [link]);
  return (
    <Card>
      <Title sub="At the meeting, your mentor scans this with a phone camera.">Show my mentor</Title>
      {img ? <img src={img} alt="QR code with my progress" className="mx-auto w-64 h-64" /> : <p className="text-sm text-steel">Making the QR code…</p>}
      <p className="text-sm text-steel text-center mt-2">It shows your name, level, badges, the lessons you finished, your quiz scores and your open questions.</p>
    </Card>
  );
}

export default function ProgressScreen() {
  const p = useProgress();
  const [editing, setEditing] = useState(false);
  const [nm, setNm] = useState(p.name);
  const done = LESSONS.filter((l) => p.lessons[l.n]?.done);
  const scores = LESSONS.filter((l) => p.lessons[l.n]?.best != null);
  const openQs = p.questions.filter((q) => !q.answered);

  return (
    <div className="space-y-4">
      <Card>
        {editing ? (
          <form className="flex gap-2 mb-3" onSubmit={(e) => { e.preventDefault(); setName(nm); setEditing(false); }}>
            <input value={nm} onChange={(e) => setNm(e.target.value)} maxLength={24} className="flex-1 min-h-11 px-3 rounded-lg border border-mist text-base" />
            <Button type="submit">Save</Button>
          </form>
        ) : (
          <Title right={<button aria-label="Change name" onClick={() => { setNm(p.name); setEditing(true); }} className="p-2 text-steel"><Pencil className="w-4 h-4" /></button>}>
            {p.name || 'My progress'}
          </Title>
        )}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-field rounded-lg p-2"><div className="font-display font-bold text-3xl">{done.length}</div><div className="text-xs text-steel">lessons done</div></div>
          <div className="bg-field rounded-lg p-2"><div className="font-display font-bold text-3xl">{scores.length ? (scores.reduce((a, l) => a + p.lessons[l.n].best, 0) / scores.length).toFixed(1) : '–'}</div><div className="text-xs text-steel">average best score (of 5)</div></div>
          <div className="bg-field rounded-lg p-2"><div className="font-display font-bold text-3xl">{openQs.length}</div><div className="text-xs text-steel">open questions</div></div>
        </div>
      </Card>

      <Card>
        <Title sub="Faded badges show how to earn them.">Level and badges</Title>
        <div className="mb-3"><LevelCard doneCount={done.length} /></div>
        <BadgeGrid p={p} />
      </Card>

      <QRCard p={p} />

      <Card>
        <Title sub="Tick a question when it has been answered.">My questions</Title>
        {p.questions.length === 0 ? <p className="text-[15px] text-steel">No questions yet. You can write one in step 4 of any lesson.</p> : (
          <ul className="space-y-2">
            {p.questions.map((q) => (
              <li key={q.id} className="flex items-start gap-2 bg-field rounded-lg p-2">
                <button aria-label={q.answered ? 'Mark as not answered' : 'Mark as answered'} onClick={() => toggleAnswered(q.id)}
                  className={`mt-0.5 w-6 h-6 shrink-0 rounded-md border-2 flex items-center justify-center ${q.answered ? 'bg-leaf border-leaf text-white' : 'border-steel'}`}>
                  {q.answered && <CheckCircle2 className="w-4 h-4" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-steel">Lesson {q.lesson}: {lessonByN(q.lesson)?.title}</div>
                  <div className={`text-[15px] ${q.answered ? 'line-through text-steel' : ''}`}>{q.text}</div>
                </div>
                <button aria-label="Delete question" onClick={() => removeQuestion(q.id)} className="p-1 text-steel"><Trash2 className="w-4 h-4" /></button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <Title>Start over</Title>
        <Note tone="warn">This erases your name, scores and questions on this device. It cannot be undone.</Note>
        <Button variant="danger" className="mt-3" onClick={() => { if (window.confirm('Erase all my progress on this device?')) resetAll(); }}>Erase my progress</Button>
      </Card>
    </div>
  );
}
