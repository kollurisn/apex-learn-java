// MENTOR VIEW: opens when a mentor scans a student's QR code.
// The mentor can save each student's summary to a list on THEIR device.
import React, { useState } from 'react';
import { CheckCircle2, Trash2, UserPlus } from 'lucide-react';
import { Card, Title, Button, Note } from '../components/ui.jsx';
import { readSummary, getRoster, saveToRoster, removeFromRoster } from '../lib/progress.js';
import { LESSONS, lessonByN } from '../lessons/index.js';
import { levelFor, badgeById } from '../lib/badges.js';
import { go } from '../lib/nav.js';

function StudentCard({ s, onSave, onRemove }) {
  return (
    <Card>
      <Title sub={`Progress from ${s.t}`} right={onRemove && <button aria-label="Remove student" onClick={onRemove} className="p-2 text-steel"><Trash2 className="w-4 h-4" /></button>}>{s.name}</Title>
      <p className="text-[15px] mb-1"><b>{s.d.length}</b> of {LESSONS.length} lessons done · {levelFor(s.d.length).icon} Level {levelFor(s.d.length).index + 1}: {levelFor(s.d.length).name}</p>
      {(s.b || []).length > 0 && <p className="text-xl mb-2" title="Badges">{(s.b || []).map((id) => badgeById(id)?.icon).filter(Boolean).join(' ')}</p>}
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

// TEAM BOARD: everyone at a glance, sorted by name (not a ranking).
function TeamBoard({ roster }) {
  const list = [...roster].sort((a, b) => a.name.localeCompare(b.name));
  const total = list.reduce((a, r) => a + r.d.length, 0);
  const openQs = list.reduce((a, r) => a + r.q.length, 0);
  return (
    <Card>
      <Title sub="Saved on this device only. Scan a student again to update.">Team progress board</Title>
      {list.length === 0 ? <p className="text-[15px] text-steel">No students saved yet. Scan a student's QR code to add them.</p> : (
        <>
          <div className="grid grid-cols-3 gap-2 text-center mb-3">
            <div className="bg-field rounded-lg p-2"><div className="font-display font-bold text-2xl">{list.length}</div><div className="text-xs text-steel">students</div></div>
            <div className="bg-field rounded-lg p-2"><div className="font-display font-bold text-2xl">{total}</div><div className="text-xs text-steel">lessons done by the team</div></div>
            <div className="bg-field rounded-lg p-2"><div className="font-display font-bold text-2xl">{openQs}</div><div className="text-xs text-steel">questions to answer</div></div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[15px]">
              <thead><tr className="text-left text-xs text-steel"><th className="py-1">Student</th><th>Level</th><th className="text-center">Done</th><th className="text-center">Avg</th><th className="text-center">Qs</th></tr></thead>
              <tbody>
                {list.map((r) => {
                  const sc = Object.values(r.s || {});
                  const lv = levelFor(r.d.length);
                  return (
                    <tr key={r.name} className="border-t border-mist/70">
                      <td className="py-2 font-semibold">{r.name}<div className="text-xs text-steel font-normal">{r.t}</div></td>
                      <td>{lv.icon} {lv.name}</td>
                      <td className="text-center">{r.d.length}</td>
                      <td className="text-center">{sc.length ? (sc.reduce((a, b) => a + b, 0) / sc.length).toFixed(1) : '–'}</td>
                      <td className="text-center">{r.q.length}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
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
      <TeamBoard roster={roster} />
      {roster.map((r) => (
        <StudentCard key={r.name} s={r} onRemove={() => { removeFromRoster(r.name); setRoster(getRoster()); }} />
      ))}
      <Button variant="quiet" onClick={() => go('')}>Back to lessons</Button>
    </div>
  );
}
