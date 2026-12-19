// The boxes under every reading: key words, common mistakes, and "remember".
import React from 'react';
import { BookMarked, TriangleAlert, Star } from 'lucide-react';

export default function LessonExtras({ keywords = [], mistakes = [], remember = [] }) {
  return (
    <div className="space-y-3 mt-4">
      {keywords.length > 0 && (
        <div className="rounded-xl border border-mist p-3">
          <div className="flex items-center gap-2 font-display font-bold text-lg mb-1"><BookMarked className="w-5 h-5" /> Key words</div>
          <dl className="text-[15px] space-y-1">
            {keywords.map(([t, d]) => (
              <div key={t}><dt className="inline font-semibold font-mono">{t}</dt><dd className="inline">: {d}</dd></div>
            ))}
          </dl>
        </div>
      )}
      {mistakes.length > 0 && (
        <div className="rounded-xl border border-red/40 bg-red/5 p-3">
          <div className="flex items-center gap-2 font-display font-bold text-lg mb-1"><TriangleAlert className="w-5 h-5 text-red" /> Common mistakes</div>
          <ul className="list-disc pl-5 text-[15px] space-y-1">{mistakes.map((m, i) => <li key={i}>{m}</li>)}</ul>
        </div>
      )}
      {remember.length > 0 && (
        <div className="rounded-xl bg-gold/15 border border-gold p-3">
          <div className="flex items-center gap-2 font-display font-bold text-lg mb-1"><Star className="w-5 h-5" /> Remember</div>
          <ul className="list-disc pl-5 text-[15px] space-y-1">{remember.map((m, i) => <li key={i}>{m}</li>)}</ul>
        </div>
      )}
    </div>
  );
}
