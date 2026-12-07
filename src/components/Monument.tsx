import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { ink } from '../lib/fluid';
import type { Theme } from '../content';
import { BrushStroke } from './BrushStroke';
import { Rich } from './Rich';

export type MonumentProps = {
  id: string;
  numeral: string;
  title: string;
  theme: Theme;
  art: 'ichi' | 'ghost';
  ghost?: string;
  text: string;
  body?: string;
  foot: string;
};

/** A held sheet: monumental words resolve one by one while a stroke paints behind them. */
export function Monument({ sub }: { sub: MonumentProps }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 1 },
      });
      tl.fromTo(q('.mon-kicker'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4 }, 0)
        .to(q('.mon-art [data-draw]'), { attr: { 'stroke-dashoffset': 0 }, duration: 2.2, stagger: 0.3, ease: 'power1.inOut' }, 0)
        .fromTo(
          q('.ghost'),
          { attr: { 'stroke-dashoffset': 3200 }, fillOpacity: 0 },
          { attr: { 'stroke-dashoffset': 0 }, fillOpacity: 1, duration: 2.6, ease: 'power1.inOut' },
          0,
        )
        .fromTo(
          q('.mon-text .wi'),
          { opacity: 0.1, filter: 'blur(5px)', yPercent: 18 },
          { opacity: 1, filter: 'blur(0px)', yPercent: 0, stagger: 0.08, duration: 0.5, ease: 'power2.out' },
          0.25,
        )
        .fromTo(q('.mon-body'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5 }, '>-0.15')
        .fromTo(q('.mon-foot'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, '>-0.1')
        .to(q('.mon-art'), { scale: 1.08, duration: 3.4, ease: 'none' }, 0);

      ScrollTrigger.create({
        trigger: root.current,
        start: 'top 40%',
        onEnter: () => ink.rain(window.innerHeight * 0.05, 5, 0.75),
      });
    },
    { scope: root },
  );

  return (
    <section className="mon" ref={root} id={sub.id} data-theme={sub.theme}>
      <div className="mon-sticky">
        <div className="mon-fog" aria-hidden />
        <div className="mon-art" aria-hidden>
          {sub.art === 'ichi' ? (
            <svg viewBox="0 0 1600 600">
              <g filter="url(#ink-rough)">
                <BrushStroke pts={[[110, 300], [480, 276], [980, 268], [1480, 248]]} w={132} seed={3} entry={0.05} exit={0.2} hairs={16} jitter={0.07} />
              </g>
            </svg>
          ) : (
            <svg viewBox="0 0 1600 600">
              <text x="800" y="330" textAnchor="middle" dominantBaseline="central" className="ghost f-pen" strokeDasharray="3200" strokeDashoffset="3200">
                {sub.ghost}
              </text>
            </svg>
          )}
        </div>
        <div className="mon-inner">
          <div className="mon-kicker lbl">
            <span>{sub.numeral}</span>
            <span className="rule" />
            <span>{sub.title}</span>
          </div>
          <h2 className="mon-text f-display">
            <Rich text={sub.text} />
          </h2>
          {sub.body && <p className="mon-body f-serif">{sub.body}</p>}
          <div className="mon-foot lbl">{sub.foot}</div>
        </div>
      </div>
    </section>
  );
}
