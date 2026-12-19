// HELP: a quick start, the most common questions, and the full guide (PDF).
// The PDF is made from docs/handout/Apex_Learn_Java_Guide.tex and copied to public/help/.
import React from 'react';
import { FileText, Download } from 'lucide-react';
import { Card, Title } from '../components/ui.jsx';

const GUIDE = 'help/Apex_Learn_Java_Guide.pdf';

const FAQ = [
  ['My progress is gone.', 'Progress is saved on one device and one browser. Use the same iPad or laptop and the same browser every time. Clearing website data erases it.'],
  ['I don\'t see the newest lessons.', 'Close the app completely and open it again with internet. New lessons load by themselves.'],
  ['A lesson says "Coming soon".', 'It is not written yet. It unlocks by itself when it is added.'],
  ['The quiz says I need 4 out of 5.', 'Read the "why" notes, then tap "Try the quiz again". Your best score is kept.'],
  ['My mentor can\'t scan my QR code.', 'Turn your screen brightness up and hold the device still, about 20 to 30 cm from the camera.'],
  ['A "Practice online" website won\'t open.', 'Those websites need internet. Some ask you to sign in with your email first.']
];

export default function HelpScreen() {
  const url = import.meta.env.BASE_URL + GUIDE;
  return (
    <div className="space-y-4">
      <a href={url} target="_blank" rel="noopener" className="block rounded-xl bg-ink text-white p-4 hover:opacity-95">
        <span className="flex items-center gap-2 font-display font-bold text-xl"><FileText className="w-6 h-6" /> Open the full guide</span>
        <span className="block text-sm text-white/75 mt-1">How to use the app, step by step, with pictures of every screen. 19 pages, works offline.</span>
      </a>
      <a href={url} download="Apex_Learn_Java_Guide.pdf" className="flex items-center gap-2 text-blue font-semibold px-1"><Download className="w-4 h-4" /> Download the guide (PDF)</a>

      <Card>
        <Title>Quick start</Title>
        <ol className="list-decimal pl-5 space-y-1 text-[15px]">
          <li>Add the app to your Home Screen (iPad: Share button, then "Add to Home Screen").</li>
          <li>Type your name on the Home screen, then tap the yellow <b>Start</b> button.</li>
          <li>Do every lesson in order, all 5 steps: <b>Read, Try, Practice, Check, Explain</b>.</li>
          <li>Get 4 out of 5 on the quiz to finish a lesson and earn its badge.</li>
          <li>Save your questions in step 5. At the meeting, show the QR code in <b>My progress</b>.</li>
        </ol>
      </Card>

      <Card>
        <Title>Common questions</Title>
        <dl className="space-y-3 text-[15px]">
          {FAQ.map(([q, a]) => (
            <div key={q}><dt className="font-semibold">{q}</dt><dd className="text-steel">{a}</dd></div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
