// Small building blocks used by every screen. Change the look here once, it changes everywhere.
import React from 'react';

export function Card({ children, className = '', ...rest }) {
  return <section className={`bg-paper rounded-xl border border-mist/70 p-4 ${className}`} {...rest}>{children}</section>;
}

export function Title({ children, sub, right }) {
  return (
    <div className="flex items-end justify-between gap-3 mb-3">
      <div>
        <h2 className="font-display font-bold text-xl leading-tight">{children}</h2>
        {sub && <p className="text-sm text-steel">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

const variants = {
  primary: 'bg-ink text-white',
  go: 'bg-pollen text-ink',
  quiet: 'bg-field text-ink border border-mist',
  danger: 'bg-paper text-brand border border-brand/40'
};
export function Button({ variant = 'primary', className = '', children, ...rest }) {
  return (
    <button className={`inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-lg font-semibold disabled:opacity-40 ${variants[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

// A friendly tip box
export function Note({ children, tone = 'tip' }) {
  const look = tone === 'warn' ? 'bg-pollen/15 border-pollen' : tone === 'good' ? 'bg-leaf/10 border-leaf' : 'bg-blue/5 border-blue/40';
  return <div className={`rounded-lg border-l-4 px-3 py-2 text-[15px] leading-snug ${look}`}>{children}</div>;
}
