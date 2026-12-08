import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from './lib/gsap';
import { initScroll } from './lib/scroll';
import { installFog } from './lib/fog';
import { useScrollReveals } from './lib/useScrollReveals';
import { RouterProvider, parseLocation, useRouter } from './lib/router';
import { Loader } from './components/Loader';
import { Cursor, InkFluid, Masthead, Rail, type RailSection } from './components/Chrome';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { WhatWeWritePage } from './pages/WhatWeWritePage';
import { ScriptsPage } from './pages/ScriptsPage';
import { HowWeWritePage } from './pages/HowWeWritePage';
import { WorkPage } from './pages/WorkPage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { WorkWithUsPage } from './pages/WorkWithUsPage';
import { FaqPage } from './pages/FaqPage';
import { StartPage } from './pages/StartPage';
import { NotFoundPage } from './pages/NotFoundPage';

const HOME_SECTIONS: RailSection[] = [
  { id: 'sec-hero', numeral: '01', label: 'Hero' },
  { id: 'sec-proof', numeral: '02', label: 'Proof' },
  { id: 'sec-problem', numeral: '03', label: 'Problem' },
  { id: 'sec-agitation', numeral: '04', label: 'Cost' },
  { id: 'sec-solution', numeral: '05', label: 'Process' },
  { id: 'sec-features', numeral: '06', label: 'Craft' },
  { id: 'sec-banned', numeral: '34', label: 'Banned' },
  { id: 'sec-why', numeral: '07', label: 'Why us' },
  { id: 'sec-faq', numeral: '08', label: 'FAQ' },
  { id: 'sec-cta', numeral: '09', label: 'Start' },
];

function SvgDefs() {
  return (
    <svg className="defs" aria-hidden width="0" height="0">
      <defs>
        <filter id="ink-rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="goo" x="-10%" y="-20%" width="120%" height="160%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b" />
          <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="g" />
          <feComposite in="SourceGraphic" in2="g" operator="atop" />
        </filter>
      </defs>
    </svg>
  );
}

function AppShell() {
  const { route } = useRouter();
  const isInitialHome = parseLocation(window.location.pathname, window.location.search).page === 'home';
  const [opened, setOpened] = useState(!isInitialHome);
  const [done, setDone] = useState(!isInitialHome);
  const shellRef = useRef<HTMLDivElement>(null);
  const routeKey = route.page + (route.page === 'case-study' ? route.slug : '');

  useScrollReveals(shellRef, routeKey, done);

  useEffect(() => {
    initScroll();
    installFog();
    history.scrollRestoration = 'manual';
  }, []);

  useEffect(() => {
    if (!done) return;
    document.body.classList.remove('is-loading');
    initScroll().start();
    ScrollTrigger.refresh();
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 450);
    return () => clearTimeout(t);
  }, [done]);

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage ready={opened} />;
      case 'what-we-write':
        return <WhatWeWritePage />;
      case 'scripts':
        return <ScriptsPage />;
      case 'how-we-write':
        return <HowWeWritePage />;
      case 'work':
        return <WorkPage />;
      case 'case-study':
        return <CaseStudyPage slug={route.slug} />;
      case 'work-with-us':
        return <WorkWithUsPage />;
      case 'faq':
        return <FaqPage />;
      case 'start':
        return <StartPage initialMode={route.mode} />;
      case '404':
        return <NotFoundPage />;
    }
  };

  return (
    <>
      <SvgDefs />
      <div className="grain" aria-hidden />
      <InkFluid />
      <Cursor />
      <Masthead />
      <Rail sections={route.page === 'home' ? HOME_SECTIONS : undefined} />
      <div ref={shellRef}>
        <main key={routeKey}>{renderPage()}</main>
        <Footer />
      </div>
      {!done && <Loader onOpen={() => setOpened(true)} onDone={() => setDone(true)} />}
    </>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AppShell />
    </RouterProvider>
  );
}
