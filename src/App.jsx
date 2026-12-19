// ============================================================================
// APEX LEARN JAVA: the main frame (header, tabs) and the page switcher.
// The address bar remembers the page:  #lesson/7  #progress  #help  #about  #mentor
// ============================================================================
import React, { useEffect, useState } from 'react';
import { BookOpen, Trophy, LifeBuoy, Info } from 'lucide-react';
import HomeScreen from './screens/HomeScreen.jsx';
import LessonScreen from './screens/LessonScreen.jsx';
import ProgressScreen from './screens/ProgressScreen.jsx';
import MentorScreen from './screens/MentorScreen.jsx';
import AboutScreen from './screens/AboutScreen.jsx';
import HelpScreen from './screens/HelpScreen.jsx';

function readHash() {
  const [page, ...rest] = window.location.hash.replace(/^#\/?/, '').split('/');
  return { page: page || 'home', arg: rest.join('/') };
}
import { go } from './lib/nav.js';

const NAV = [
  { page: 'home', label: 'Lessons', icon: BookOpen },
  { page: 'progress', label: 'My progress', icon: Trophy },
  { page: 'help', label: 'Help', icon: LifeBuoy },
  { page: 'about', label: 'About', icon: Info }
];

export default function App() {
  const [route, setRoute] = useState(readHash);
  useEffect(() => {
    const on = () => { setRoute(readHash()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  let screen;
  if (route.page === 'lesson') screen = <LessonScreen n={Number(route.arg)} />;
  else if (route.page === 'progress') screen = <ProgressScreen />;
  else if (route.page === 'mentor') screen = <MentorScreen code={route.arg} />;
  else if (route.page === 'about') screen = <AboutScreen />;
  else if (route.page === 'help') screen = <HelpScreen />;
  else screen = <HomeScreen />;

  const active = route.page === 'lesson' ? 'home' : route.page;
  return (
    <div className="min-h-screen pb-20">
      <header className="bg-ink text-white">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <img src={import.meta.env.BASE_URL + 'apex-logo.png'} alt="" className="w-9 h-9 rounded-md bg-white object-contain" />
          <button onClick={() => go('')} className="text-left">
            <div className="font-display font-bold text-xl leading-none">Apex Learn Java</div>
            <div className="text-xs text-white/60">Java for FTC, from scratch</div>
          </button>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-3 sm:px-4 py-4">{screen}</main>
      <nav className="fixed bottom-0 inset-x-0 bg-paper border-t border-mist" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="max-w-3xl mx-auto grid grid-cols-4">
          {NAV.map(({ page, label, icon: Icon }) => (
            <button key={page} onClick={() => go(page === 'home' ? '' : page)}
              className={`flex flex-col items-center gap-0.5 py-2 text-xs font-semibold ${active === page ? 'text-brand' : 'text-steel'}`}>
              <Icon className="w-6 h-6" />{label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
