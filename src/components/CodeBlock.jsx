// Shows Java code with simple colors and line numbers.
// hot = line number to highlight (for "step through the code" lessons).
// dim = list of line numbers to fade out.
import React from 'react';

const KEYWORDS = new Set(['public', 'private', 'class', 'extends', 'void', 'int', 'double', 'boolean', 'String', 'if', 'else', 'while', 'for',
  'return', 'new', 'true', 'false', 'import', 'package', 'static', 'final', 'switch', 'case', 'break', 'enum', 'this', 'null']);

function paint(line) {
  // comments first: everything after // is a comment
  const ci = line.indexOf('//');
  const code = ci >= 0 ? line.slice(0, ci) : line;
  const comment = ci >= 0 ? line.slice(ci) : '';
  const parts = [];
  const re = /("[^"]*")|(@\w+)|(\b\d+(\.\d+)?\b)|(\b[A-Za-z_]\w*\b)|(\s+)|([^\sA-Za-z_\d"]+)/g;
  let m; let i = 0;
  while ((m = re.exec(code))) {
    const t = m[0];
    let cls = '';
    if (m[1]) cls = 'text-leaf';
    else if (m[2]) cls = 'text-steel';
    else if (m[3]) cls = 'text-blue';
    else if (m[5] && KEYWORDS.has(t)) cls = 'text-brand font-semibold';
    parts.push(<span key={i++} className={cls}>{t}</span>);
  }
  if (/^\s*(\/\*|\*)/.test(line)) return <span className="text-steel italic">{line}</span>;
  if (comment) parts.push(<span key={i++} className="text-steel italic">{comment}</span>);
  return parts;
}

export default function CodeBlock({ code, hot, dim = [], onLineTap, marked = [] }) {
  const lines = code.replace(/\n$/, '').split('\n');
  return (
    <pre className="bg-paper border border-mist rounded-lg overflow-x-auto text-[13.5px] leading-6 font-mono py-2 my-3">
      {lines.map((ln, idx) => {
        const n = idx + 1;
        const isHot = hot === n;
        const isMarked = marked.includes(n);
        const tap = onLineTap ? () => onLineTap(n) : undefined;
        return (
          <div key={n} onClick={tap}
            className={`flex pr-3 ${isHot ? 'bg-pollen/30' : ''} ${isMarked ? 'bg-blue/15' : ''} ${dim.includes(n) ? 'opacity-30' : ''} ${tap ? 'cursor-pointer hover:bg-field' : ''}`}>
            <span className="select-none w-9 shrink-0 text-right pr-3 text-mist">{n}</span>
            <code className="whitespace-pre">{paint(ln)}</code>
          </div>
        );
      })}
    </pre>
  );
}
