// MENTOR VIEW: opens when a mentor scans a student's QR code.
// The mentor can save each student's summary to a list on THEIR device.
import React, { useState } from 'react';
import { CheckCircle2, Trash2, UserPlus } from 'lucide-react';
import { Card, Title, Button, Note } from '../components/ui.jsx';
import { readSummary, getRoster, saveToRoster, removeFromRoster } from '../lib/progress.js';
import { LESSONS, lessonByN } from '../lessons/index.js';
import { go } from '../lib/nav.js';

function StudentCard({ s, onSave, onRemove }) {
  return (
    <Card>
      <Title sub={`Progress from ${s.t}`} right={onRemove && <button aria-label="Remove student" onClick={onRemove} className="p-2 text-steel"><Trash2 className="w-4 h-4" /></button>}>{s.name}</Title>
      <p className="text-[15px] mb-2"><b>{s.d.length}</b> of {LESSONS.length} lessons done</p>
      <div className="flex flex-wrap gap-1 mb-3">
        {LESSONS.filter((l) => l.load || s.s[l.n] != null).map((l) => (
          <span key={l.n} className={`text-xs px-2 py-1 rounded-md border ${s.d.includes(l.n) ? 'bg-leaf/15 border-leaf' : 'bg-field border-mist'}`}>
            {s.d.includes(l.n) && <CheckCircle2 className="w-3 h-3 inline mr-0.5" />}L{l.n}{s.s[l.n] != null ? ` · ${s.s[l.n]}/5` : ''}
          </span>
        ))}
      </div>
      <div className="text-sm font-semibold mb-1">Open questions</div>
      {s.q.length === 0 ? <p className="text-sm text-steel">None.</p> : (
        <ul className="space-y-1">
          {s.q.map(([n, text], k) => (
            <li key={k} className="bg-field rounded-lg p-2 text-[15px]"><span className="text-xs text-steel block">Lesson {n}: {lessonByN(n)?.title}</span>{text}</li>
          ))}
        </ul>
      )}
      {onSave && <Button className="mt-3 w-full" onClick={onSave}><UserPlus className="w-4 h-4" /> Save to my student list</Button>}
    </Card>
  );
}

export default function MentorScreen({ code }) {
  const [roster, setRoster] = useState(getRoster);
  const [saved, setSaved] = useState(false);
  const s = code ? readSummary(code) : null;
  return (
    <div className="space-y-4">
      <h1 className="font-display font-bold text-3xl">Mentor view</h1>
      {code && !s && <Note tone="warn">This QR code could not be read. Ask the student to open "My progress" again.</Note>}
      {s && <StudentCard s={s} onSave={saved ? null : () => { saveToRoster(s); setRoster(getRoster()); setSaved(true); }} />}
      {saved && <Note tone="good">Saved. Scan the next student, or see everyone below.</Note>}
      <Card>
        <Title sub="Saved on this device only. Scan a student again to update.">My students ({roster.length})</Title>
        {roster.length === 0 && <p className="text-[15px] text-steel">No students saved yet.</p>}
      </Card>
      {roster.map((r) => (
        <StudentCard key={r.name} s={r} onRemove={() => { removeFromRoster(r.name); setRoster(getRoster()); }} />
      ))}
      <Button variant="quiet" onClick={() => go('')}>Back to lessons</Button>
    </div>
  );
}
