import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { ink } from '../lib/fluid';
import { scrollToTarget } from '../lib/scroll';
import { ensoPts } from '../lib/brush';
import type { ColophonSub, MonumentSub } from '../content';
import { BrushStroke } from './BrushStroke';
import { Rich } from './Rich';
import { Seal } from './Seal';

/** A held sheet: monumental words resolve one by one while a stroke paints behind them. */
export function Monument({ sub }: { sub: MonumentSub }) {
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
          { opacity: 0.08, filter: 'blur(5px)', yPercent: 18 },
          { opacity: 1, filter: 'blur(0px)', yPercent: 0, stagger: 0.09, duration: 0.5, ease: 'power2.out' },
          0.3,
        )
        .fromTo(q('.mon-foot'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, '>-0.2')
        .to(q('.mon-art'), { scale: 1.08, duration: 3.4, ease: 'none' }, 0);

      ScrollTrigger.create({
        trigger: root.current,
        start: 'top 40%',
        onEnter: () => ink.rain(window.innerHeight * 0.05, 5, 0.8),
      });
    },
    { scope: root },
  );

  return (
    <section className="mon" ref={root} id={sub.id} data-theme={sub.theme} data-folio={sub.folio} data-label={`${sub.numeral} · ${sub.title}`}>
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
            <span>Folio {String(sub.folio).padStart(2, '0')}</span>
            <span className="rule" />
            <span>
              {sub.numeral} · {sub.title}
            </span>
          </div>
          <p className="mon-text f-display">
            <Rich text={sub.text} />
          </p>
          <div className="mon-foot lbl">{sub.foot}</div>
        </div>
      </div>
    </section>
  );
}

export function Colophon({ sub }: { sub: ColophonSub }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.to(q('.colo-art [data-draw]'), {
        attr: { 'stroke-dashoffset': 0 },
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'center 45%', scrub: 1 },
      });
      gsap.fromTo(
        q('.colo-title .wi, .colo-lead .wi'),
        { opacity: 0.06, yPercent: 40 },
        {
          opacity: 1,
          yPercent: 0,
          stagger: 0.02,
          ease: 'power2.out',
          scrollTrigger: { trigger: q('.colo-text')[0], start: 'top 85%', end: 'center 55%', scrub: 1 },
        },
      );
      gsap.fromTo(
        q('.colo-meta > div'),
        { opacity: 0, x: -20 },
        { opacity: 1, x: 0, stagger: 0.1, scrollTrigger: { trigger: q('.colo-meta')[0], start: 'top 90%', end: 'top 60%', scrub: 1 } },
      );
      gsap.fromTo(
        q('.colo-sign'),
        { clipPath: 'inset(0% 100% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: q('.colo-sign')[0], start: 'top 92%', end: 'top 60%', scrub: 1 } },
      );
      const seal = q('.colo-art .seal')[0];
      gsap.fromTo(
        seal,
        { scale: 2.4, opacity: 0, rotate: -20 },
        {
          scale: 1,
          opacity: 1,
          rotate: -6,
          duration: 0.6,
          ease: 'back.out(2)',
          scrollTrigger: {
            trigger: q('.colo-art')[0],
            start: 'center 60%',
            toggleActions: 'play none none reverse',
            onEnter: () => {
              const r = seal.getBoundingClientRect();
              window.setTimeout(() => ink.burst(r.left + r.width / 2, r.top + r.height / 2, 1.1), 260);
            },
          },
        },
      );
    },
    { scope: root },
  );

  return (
    <section className="colo" ref={root} id={sub.id} data-theme={sub.theme} data-folio={sub.folio} data-label={`${sub.numeral} · ${sub.title}`}>
      <div className="colo-art">
        <svg viewBox="0 0 800 800" aria-hidden>
          <g filter="url(#ink-rough)">
            <BrushStroke pts={ensoPts(400, 400, 300, -60, 332, 99, 0.05)} w={62} seed={99} entry={0.05} exit={0.34} hairs={14} />
          </g>
        </svg>
        <Seal glyph="書" size="lg" />
      </div>
      <div className="colo-text">
        <div className="colo-kicker lbl">
          <span>Folio {String(sub.folio).padStart(2, '0')}</span>
          <span className="rule" />
          <span>{sub.numeral}</span>
        </div>
        <h2 className="colo-title f-display">
          <Rich text="Seal and *colophon*" />
        </h2>
        <p className="colo-lead f-serif">
          <Rich text={sub.lead} />
        </p>
        <dl className="colo-meta">
          {sub.meta.map(([k, v]) => (
            <div key={k}>
              <dt className="lbl">{k}</dt>
              <dd className="f-serif">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="colo-end">
          <span className="colo-sign f-copper">{sub.signature}</span>
          <button
            className="colo-close lbl"
            data-cursor="Close"
            onClick={(e) => {
              ink.burst(e.clientX, e.clientY, 1.3);
              scrollToTarget(0, 3.4);
            }}
          >
            <span>Close the volume</span>
            <svg viewBox="0 0 40 40" aria-hidden>
              <path d="M20 34V6M8 18L20 6L32 18" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
