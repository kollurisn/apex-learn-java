// Level card and badge grid, used on Home and My progress.
import React from 'react';
import { levelFor, allBadges, LEVELS } from '../lib/badges.js';

export function LevelCard({ doneCount }) {
  const lv = levelFor(doneCount);
  const from = lv.at; const to = lv.next ? lv.next.at : lv.at;
  const pct = lv.next ? ((doneCount - from) / (to - from)) * 100 : 100;
  return (
    <div className="rounded-xl bg-field p-3 flex items-center gap-3">
      <div className="text-4xl" aria-hidden="true">{lv.icon}</div>
      <div className="flex-1 min-w-0">
        <div className="font-display font-bold text-xl leading-tight">Level {lv.index + 1}: {lv.name}</div>
        <div className="text-sm text-steel">{lv.about}</div>
        {lv.next && (
          <>
            <div className="h-2 rounded-full bg-paper overflow-hidden mt-2"><div className="h-full bg-gold rounded-full" style={{ width: `${pct}%` }} /></div>
            <div className="text-xs text-steel mt-1">{lv.toNext} more lesson{lv.toNext === 1 ? '' : 's'} to {lv.next.icon} {lv.next.name}</div>
          </>
        )}
      </div>
    </div>
  );
}

export function BadgeGrid({ p, onlyEarned = false }) {
  const list = allBadges(p).filter((b) => !onlyEarned || b.earned);
  if (onlyEarned && list.length === 0) return <p className="text-sm text-steel">No badges yet. Finish Lesson 1 to earn your first one!</p>;
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
      {list.map((b) => (
        <div key={b.id} title={b.how} className={`rounded-xl border p-2 text-center ${b.earned ? 'bg-gold/15 border-gold' : 'bg-field border-mist opacity-50'}`}>
          <div className={`text-3xl ${b.earned ? '' : 'grayscale'}`} aria-hidden="true">{b.icon}</div>
          <div className="text-xs font-semibold leading-tight mt-1">{b.name}</div>
          {!b.earned && <div className="text-[11px] text-steel leading-tight mt-0.5">{b.how}</div>}
        </div>
      ))}
    </div>
  );
}

export const LEVEL_LIST = LEVELS;
