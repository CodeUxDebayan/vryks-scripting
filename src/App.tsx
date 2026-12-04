import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { ScrollTrigger, useGSAP } from './lib/gsap';
import { initScroll, setFolio } from './lib/scroll';
import { installFog } from './lib/fog';
import { chapters, type Chapter, type Sub, type Theme } from './content';
import { Loader } from './components/Loader';
import { Cursor, InkFluid, Masthead, Rail } from './components/Chrome';
import { Hero } from './components/Hero';
import { InkEdge, Opener } from './components/Opener';
import { PlateStage } from './components/PlateStage';
import { Corridor } from './components/Corridor';
import { Colophon, Monument } from './components/Monument';

function renderSub(s: Sub, ch: Chapter) {
  switch (s.kind) {
    case 'plate':
      return <PlateStage sub={s} chapter={ch} />;
    case 'corridor':
      return <Corridor sub={s} />;
    case 'monument':
      return <Monument sub={s} />;
    case 'colophon':
      return <Colophon sub={s} />;
  }
}

function Footer() {
  return (
    <footer className="foot" data-theme="paper">
      <span className="f-copper foot-mark">Vryks</span>
      <span className="lbl">Scripting · a living codex in five chapters and ten folios</span>
      <span className="lbl">© 2026 · All copy is placeholder</span>
    </footer>
  );
}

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

export default function App() {
  const [opened, setOpened] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    initScroll();
    installFog();
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!done) return;
    document.body.classList.remove('is-loading');
    initScroll().start();
    ScrollTrigger.refresh();
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => clearTimeout(t);
  }, [done]);

  // the running folio in the masthead follows whichever sheet holds the centre
  useGSAP(() => {
    document.querySelectorAll<HTMLElement>('[data-folio]').forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (s) => s.isActive && setFolio(Number(el.dataset.folio), el.dataset.label ?? ''),
      });
    });
  });

  const blocks: { key: string; theme: Theme; el: ReactNode }[] = [{ key: 'hero', theme: 'paper', el: <Hero ready={opened} /> }];
  chapters.forEach((ch) => {
    blocks.push({ key: ch.id, theme: ch.theme, el: <Opener ch={ch} /> });
    ch.subs.forEach((s) => blocks.push({ key: s.id, theme: s.theme, el: renderSub(s, ch) }));
  });
  blocks.push({ key: 'foot', theme: 'paper', el: <Footer /> });

  return (
    <>
      <SvgDefs />
      <div className="grain" aria-hidden />
      <InkFluid />
      <Cursor />
      <Masthead />
      <Rail />
      <main>
        {blocks.map((b, i) => (
          <Fragment key={b.key}>
            {i > 0 && blocks[i - 1].theme !== b.theme && <InkEdge from={blocks[i - 1].theme} to={b.theme} seed={i * 13 + 5} />}
            {b.el}
          </Fragment>
        ))}
      </main>
      {!done && <Loader onOpen={() => setOpened(true)} onDone={() => setDone(true)} />}
    </>
  );
}
