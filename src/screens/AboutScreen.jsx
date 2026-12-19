// ABOUT: how to use the app, where the ideas come from, and the mentor page.
import React from 'react';
import { ExternalLink } from 'lucide-react';
import { Card, Title, Button } from '../components/ui.jsx';
import { BOOK_URL } from '../lessons/index.js';
import { go } from '../lib/nav.js';

export default function AboutScreen() {
  return (
    <div className="space-y-4">
      <Card>
        <Title>How to use this app</Title>
        <ol className="list-decimal pl-5 space-y-1 text-[15px]">
          <li>Do one lesson at a time, in order. Each one takes about 20 to 30 minutes.</li>
          <li>Every lesson has 5 steps: <b>Read</b>, <b>Try</b> (an activity), <b>Practice</b> (exercises with hints and answers), <b>Check</b> (a 5-question quiz) and <b>Explain</b> (explain it like a judge, and save any question).</li>
          <li>Get 4 out of 5 on the quiz to finish a lesson. You can try as many times as you like.</li>
          <li>Stuck? Write your question in step 5. At your next meeting, open <b>My progress</b> and show your mentor the QR code.</li>
          <li>Each Practice step ends with ideas to try on a real robot at a meeting.</li>
        </ol>
        <p className="text-sm text-steel mt-3">More help, with pictures of every screen: the <b>Help</b> tab. Your progress is saved only on this device. It works without internet after the first visit. Tip: add the app to your Home Screen.</p>
      </Card>
      <Card>
        <Title>Want to read more?</Title>
        <p className="text-[15px] mb-2">The lessons follow the order of the free book <b>"Learn Java for FTC"</b> by Alan G. Smith. The lessons, activities and quizzes in this app are our own; the book goes deeper and has more exercises.</p>
        <a href={BOOK_URL} target="_blank" rel="noopener" className="flex items-center gap-2 text-blue font-semibold"><ExternalLink className="w-4 h-4" /> Get the free book (PDF)</a>
      </Card>
      <Card>
        <Title sub="For coaches and mentors">Mentor page</Title>
        <p className="text-[15px] mb-3">Scan a student's QR code with your phone camera to see their progress and questions. Saved students are listed on the mentor page.</p>
        <Button variant="quiet" onClick={() => go('mentor')}>Open the mentor page</Button>
      </Card>
      <p className="text-center text-xs text-steel">Apex Learn Java · made by FTC Team 30451 Apex Warriors for new FTC students, any team, any season · Version {__BUILD__}</p>
    </div>
  );
}
