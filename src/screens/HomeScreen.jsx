// HOME: say hi, show progress, and list every lesson in order.
import React, { useState } from 'react';
import { CheckCircle2, Lock, ChevronRight, BookOpen, Hand, PencilLine, ListChecks, MessageCircleQuestion } from 'lucide-react';
import { Card, Button, Title } from '../components/ui.jsx';
import { useProgress, setName } from '../lib/progress.js';
import { LESSONS, PARTS } from '../lessons/index.js';
import { go } from '../lib/nav.js';
import { LevelCard, BadgeGrid } from '../components/LevelBadges.jsx';

function NameCard() {
  const [v, setV] = useState('');
  return (
    <Card>
      <Title sub="Only saved on this device. A nickname is fine.">Welcome! What should we call you?</Title>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (v.trim()) setName(v); }}>
        <input value={v} onChange={(e) => setV(e.target.value)} maxLength={24} placeholder="First name or nickname"
          className="flex-1 min-h-11 px-3 rounded-lg border border-mist bg-paper text-base" />
        <Button type="submit" disabled={!v.trim()}>Save</Button>
      </form>
    </Card>
  );
}

export default function HomeScreen() {
  const p = useProgress();
  const ready = LESSONS.filter((l) => l.load);
  const doneCount = LESSONS.filter((l) => p.lessons[l.n]?.done).length;
  const next = ready.find((l) => !p.lessons[l.n]?.done);

  return (
    <div className="space-y-4">
      {!p.name && <NameCard />}

      <Card>
        <Title sub={`${doneCount} of ${LESSONS.length} lessons done`}>{p.name ? `Hi, ${p.name}!` : 'Your lessons'}</Title>
        <div className="mb-4"><LevelCard doneCount={doneCount} /></div>
        {next
          ? <Button variant="go" className="w-full text-lg" onClick={() => go(`lesson/${next.n}`)}>{doneCount ? 'Continue' : 'Start'}: Lesson {next.n}, {next.title} <ChevronRight className="w-5 h-5" /></Button>
          : <p className="text-[15px]">You finished every lesson that is ready. More are coming soon!</p>}
        <div className="grid grid-cols-5 gap-1 mt-4 text-center text-xs text-steel">
          {[[BookOpen, 'Read'], [Hand, 'Try'], [PencilLine, 'Practice'], [ListChecks, 'Check'], [MessageCircleQuestion, 'Explain']].map(([Icon, t], k) => (
            <div key={t}><Icon className="w-6 h-6 mx-auto text-ink mb-1" />{k + 1}. {t}</div>
          ))}
        </div>
        <p className="text-sm text-steel mt-2 text-center">Every lesson takes about 20 to 30 minutes. Each lesson starts with a mission and ends with explaining it like a judge. Stuck? Save your question and bring it to your next meeting.</p>
      </Card>

      <Card>
        <Title sub="Earned badges. See them all in My progress." right={<button onClick={() => go('progress')} className="text-sm text-blue font-semibold">All badges</button>}>My badges</Title>
        <BadgeGrid p={p} onlyEarned />
      </Card>

      {PARTS.map((part) => (
        <Card key={part.id}>
          <Title sub={part.sub}>{part.title}</Title>
          <ul className="divide-y divide-mist/70">
            {LESSONS.filter((l) => l.part === part.id).map((l) => {
              const s = p.lessons[l.n] || {};
              const open = !!l.load;
              return (
                <li key={l.n}>
                  <button disabled={!open} onClick={() => go(`lesson/${l.n}`)}
                    className={`w-full flex items-center gap-3 py-3 px-1 text-left rounded-lg ${open ? 'hover:bg-field' : 'opacity-50'}`}>
                    <span className={`flex items-center justify-center w-10 h-10 rounded-full font-display font-bold text-lg shrink-0 ${s.done ? 'bg-leaf text-white' : 'bg-field'}`}>
                      {s.done ? <CheckCircle2 className="w-6 h-6" /> : l.n}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display font-bold text-lg leading-tight">{l.title}{s.done && l.badge ? <span className="ml-1" title={l.badge.name}>{l.badge.icon}</span> : null}</span>
                      <span className="block text-sm text-steel">{l.about}</span>
                    </span>
                    {open
                      ? (s.best != null ? <span className="text-sm font-semibold text-steel shrink-0">{s.best}/5</span> : <ChevronRight className="w-5 h-5 text-steel shrink-0" />)
                      : <span className="flex items-center gap-1 text-xs text-steel shrink-0"><Lock className="w-4 h-4" /> Coming soon</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
      <p className="text-center text-xs text-steel">Version {__BUILD__}</p>
    </div>
  );
}
