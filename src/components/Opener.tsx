import { useMemo, useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { ink } from '../lib/fluid';
import { rng } from '../lib/brush';
import type { Chapter, Theme } from '../content';
import { Rich } from './Rich';
import { Crops, Seal } from './Seal';

/** Chapter title sheet: a bristled glyph painted downward by scroll. */
export function Opener({ ch }: { ch: Chapter }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.fromTo(
        q('.op-glyph'),
        { '--p': '-20%' },
        { '--p': '125%', ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'center 35%', scrub: 1 } },
      );
      gsap.to(q('.op-glyph-wrap'), {
        yPercent: -14,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
      });
      gsap.fromTo(
        q('.op-num'),
        { yPercent: 40, opacity: 0 },
        { yPercent: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 25%', scrub: 1 } },
      );
      gsap.fromTo(
        q('.op-title .wi'),
        { yPercent: 115, opacity: 0, rotate: 5 },
        {
          yPercent: 0,
          opacity: 1,
          rotate: 0,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('.op-title')[0], start: 'top 92%', end: 'top 45%', scrub: 1 },
        },
      );
      gsap.fromTo(
        q('.op-fade'),
        { opacity: 0, y: 34 },
        { opacity: 1, y: 0, stagger: 0.12, scrollTrigger: { trigger: q('.op-foot')[0], start: 'top 95%', end: 'top 60%', scrub: 1 } },
      );
      gsap.fromTo(
        q('.op-script'),
        { clipPath: 'inset(0% 100% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: q('.op-script')[0], start: 'top 95%', end: 'top 55%', scrub: 1 } },
      );
      gsap.fromTo(
        q('.seal'),
        { scale: 1.9, opacity: 0, rotate: -16 },
        {
          scale: 1,
          opacity: 1,
          rotate: -4,
          duration: 0.55,
          ease: 'back.out(2.2)',
          scrollTrigger: { trigger: q('.op-foot')[0], start: 'top 75%', toggleActions: 'play none none reverse' },
        },
      );
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top 55%',
        onEnter: () => ink.burst(window.innerWidth * 0.66, window.innerHeight * 0.45, 0.8),
      });
    },
    { scope: root },
  );

  return (
    <section
      className="op"
      ref={root}
      id={ch.id}
      data-theme={ch.theme}
      data-folio={ch.subs[0].folio}
      data-label={`Chapter ${ch.numeral} · ${ch.title}`}
    >
      <div className="op-fog" aria-hidden />
      <Crops />
      <div className="op-grid">
        <div className="op-head">
          <div className="op-kicker lbl">
            <span>Chapter</span>
            <span className="rule" />
            <span>
              Folios {String(ch.subs[0].folio).padStart(2, '0')} and {String(ch.subs[1].folio).padStart(2, '0')}
            </span>
          </div>
          <div className="op-num f-display">{ch.numeral}</div>
          <h2 className="op-title f-display">
            <Rich text={ch.title} />
          </h2>
        </div>
        <div className="op-glyph-wrap" aria-hidden>
          <div className="op-glyph f-brush">{ch.glyph}</div>
        </div>
        <div className="op-foot">
          <p className="op-summary f-serif op-fade">{ch.summary}</p>
          <div className="op-marg op-fade">
            <span className="op-deva f-deva">{ch.sanskrit}</span>
            <span className="lbl">{ch.gloss}</span>
          </div>
          <Seal glyph={ch.glyph} />
        </div>
      </div>
      <div className="op-script f-copper" aria-hidden>
        {ch.preview}
      </div>
    </section>
  );
}

/** Liquid seam between a paper sheet and an obsidian one: the upper sheet drips into the lower. */
export function InkEdge({ from, to, seed }: { from: Theme; to: Theme; seed: number }) {
  const root = useRef<HTMLDivElement>(null);
  const drips = useMemo(() => {
    const r = rng(seed);
    const arr: { x: number; w: number; len: number }[] = [];
    let x = -10;
    while (x < 1600) {
      const w = 10 + r() * 44;
      const long = r() < 0.3;
      arr.push({ x, w, len: 40 + r() * (long ? 190 : 90) });
      x += w + 6 + r() * 70;
    }
    return arr;
  }, [seed]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 95%', end: 'bottom 20%', scrub: 1 } });
      const bodies = q('.drip-body');
      const bulbs = q('.drip-bulb');
      drips.forEach((d, i) => {
        const at = (i % 5) * 0.06;
        tl.fromTo(bodies[i], { attr: { height: 0 } }, { attr: { height: d.len }, ease: 'power1.in', duration: 1 }, at);
        tl.fromTo(bulbs[i], { attr: { cy: 0 } }, { attr: { cy: d.len }, ease: 'power1.in', duration: 1 }, at);
      });
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top 70%',
        onEnter: () => {
          const y = root.current?.getBoundingClientRect().top ?? window.innerHeight * 0.6;
          ink.rain(Math.max(40, y), 4, 0.55);
        },
      });
    },
    { scope: root },
  );

  return (
    <div className="ink-edge" ref={root} data-theme={to} aria-hidden>
      <svg viewBox="0 0 1600 260" preserveAspectRatio="xMidYMin slice" className={`edge-${from}`}>
        <g filter="url(#goo)">
          <rect x="-40" y="-20" width="1680" height="44" />
          {drips.map((d, i) => (
            <g key={i}>
              <rect className="drip-body" x={d.x} y="0" width={d.w * 0.56} height="0" rx={d.w * 0.28} />
              <circle className="drip-bulb" cx={d.x + d.w * 0.28} cy="0" r={d.w * 0.42} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
