import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { ink } from '../lib/fluid';
import { fontClass, type Beat, type Frame, type PlateSub } from '../content';
import { InkstoneArt, LatinArt, MountainsArt, YongArt } from './Art';
import { ActionButton } from './PagePrimitives';
import { Rich } from './Rich';

function stripMarks(s: string) {
  return s.replace(/(\*|\(\(|\)\)|__|~~|==|\^\^)/g, '');
}

const ART = { inkstone: InkstoneArt, yong: YongArt, mountains: MountainsArt, latin: LatinArt };

type StageBeat = Beat & { title?: string; checks?: string[] };
export type StagePlateSub = Omit<PlateSub, 'beats'> & {
  beats: StageBeat[];
  cta?: { label: string; to: string };
};

function glyphPlacement(sub: StagePlateSub, f: Frame) {
  const len = [...f.glyph].length;
  if (sub.glyphMode === 'corner') return { x: 516, y: 118, size: 112 };
  if (f.kind === 'latin') return { x: 300, y: 372, size: Math.min(180, 520 / Math.max(1, len * 0.45)) };
  return { x: 300, y: 330, size: len > 1 ? 480 / len : 260 };
}

function BeatBlock({ b, i, total, label }: { b: StageBeat; i: number; total: number; label: string }) {
  return (
    <article className="beat" data-beat={i}>
      <div className="beat-fog" aria-hidden />
      <div className="beat-meta lbl">
        <span>{label}</span>
        <span className="beat-rule" />
        <span>
          {String(i + 1).padStart(2, '0')} of {String(total).padStart(2, '0')}
          {b.title ? ` · ${b.title}` : ''}
        </span>
      </div>
      <p className="beat-text f-display">
        <Rich text={b.text} />
      </p>
      {b.checks && b.checks.length > 0 && (
        <ul className="beat-checks">
          {b.checks.map((c) => (
            <li key={c} className="f-serif">
              <span className="lbl">✓</span>
              <span>{c}</span>
            </li>
          ))}
        </ul>
      )}
      {b.note && (
        <aside className="beat-note">
          <svg className="beat-note-arrow" viewBox="0 0 70 44" aria-hidden>
            <path d="M6 40C16 24 32 12 60 6M48 2L61 6L52 15" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} data-mark-path="" />
          </svg>
          <span className="beat-note-label lbl">Studio note</span>
          <span className="beat-note-text f-serif">{b.note}</span>
        </aside>
      )}
      {b.margin && (
        <span className={`beat-margin ${fontClass(b.marginKind)}`} aria-hidden>
          {b.margin}
        </span>
      )}
    </article>
  );
}

export function PlateStage({ sub, chapterTitle }: { sub: StagePlateSub; chapterTitle: string }) {
  const root = useRef<HTMLElement>(null);
  const Art = ART[sub.art];
  const n = sub.frames.length;

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const frames = q('.plate-frame');
      const caps = q('.plate-cap');
      const inv = q('.plate-invert')[0];
      const counter = q('.plate-count')[0];
      const plate = q('.plate')[0];
      let current = -1;

      const show = (i: number) => {
        const idx = Math.min(i, n - 1);
        if (idx === current) return;
        const first = current === -1;
        current = idx;
        frames.forEach((f, k) => {
          const text = f.querySelector('text');
          gsap.killTweensOf([f, text]);
          if (k === idx) {
            gsap.set(f, { autoAlpha: 1 });
            if (text) {
              gsap.fromTo(
                text,
                { attr: { 'stroke-dashoffset': 2600 }, fillOpacity: 0 },
                { attr: { 'stroke-dashoffset': 0 }, duration: 1.6, ease: 'power2.inOut' },
              );
              gsap.to(text, { fillOpacity: 1, duration: 0.9, delay: 0.8, ease: 'power1.out' });
            }
          } else gsap.to(f, { autoAlpha: 0, duration: 0.45 });
        });
        caps.forEach((c, k) =>
          gsap.to(c, { autoAlpha: k === idx ? 1 : 0, y: k === idx ? 0 : k < idx ? -14 : 14, duration: 0.6, ease: 'power3.out' }),
        );
        if (counter) counter.textContent = `Step ${idx + 1} of ${n}`;
        const invert = !!sub.frames[idx]?.invert;
        if (inv) {
          gsap.to(inv, {
            clipPath: invert ? 'circle(150% at 50% 42%)' : 'circle(0% at 50% 42%)',
            duration: 1.3,
            ease: 'power3.inOut',
          });
        }
        if (!first && invert && plate) {
          const r = plate.getBoundingClientRect();
          if (r.width > 0 && r.top < window.innerHeight && r.bottom > 0)
            ink.burst(r.left + r.width / 2, r.top + r.height * 0.42, 0.55);
        }
      };
      show(0);

      gsap.to(q('.plate-art [data-draw]'), {
        attr: { 'stroke-dashoffset': 0 },
        ease: 'none',
        stagger: 0.5,
        duration: 1,
        scrollTrigger: { trigger: root.current, start: 'top 65%', end: 'bottom bottom', scrub: 1.1 },
      });
      gsap.fromTo(
        q('.plate-art'),
        { scale: 1.05 },
        { scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true } },
      );

      q('.beat').forEach((b, i) => {
        ScrollTrigger.create({
          trigger: b,
          start: 'top 62%',
          end: 'bottom 62%',
          onToggle: (s) => s.isActive && show(i),
        });

        const words = b.querySelectorAll('.beat-text .wi');
        gsap.fromTo(
          words,
          { opacity: 0.14, yPercent: 28 },
          {
            opacity: 1,
            yPercent: 0,
            stagger: 0.035,
            ease: 'power2.out',
            scrollTrigger: { trigger: b, start: 'top 84%', end: 'top 38%', scrub: 0.7 },
          },
        );
        gsap.fromTo(
          b.querySelector('.beat-fog'),
          { opacity: 1 },
          { opacity: 0, ease: 'none', scrollTrigger: { trigger: b, start: 'top 88%', end: 'top 42%', scrub: true } },
        );
        const margin = b.querySelector('.beat-margin');
        if (margin)
          gsap.fromTo(
            margin,
            { yPercent: 36, opacity: 0 },
            { yPercent: -36, opacity: 1, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: true } },
          );
        ScrollTrigger.create({
          trigger: b,
          start: 'top 54%',
          onEnter: () => b.classList.add('is-marked'),
          onLeaveBack: () => b.classList.remove('is-marked'),
        });
      });

      gsap.fromTo(
        q('.stage-head .wi'),
        { yPercent: 60, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          stagger: 0.04,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('.stage-head')[0], start: 'top 92%', toggleActions: 'play none none none' },
        },
      );
    },
    { scope: root },
  );

  return (
    <section
      className={`stage${sub.turned ? ' is-turned' : ''}`}
      ref={root}
      id={sub.id}
      data-theme={sub.theme}
    >
      <div className="stage-plate-col">
        <figure className="plate">
          <div className="plate-top lbl">
            <span>Plate {sub.plateNo}</span>
            <span className="plate-top-mid">{chapterTitle}</span>
            <span className="plate-count">Step 1 of {n}</span>
          </div>
          <div className="plate-art-wrap">
            <svg className="plate-art" viewBox="0 0 600 720" aria-hidden>
              <g filter="url(#ink-rough)">
                <Art />
              </g>
              {sub.glyphMode !== 'none' && (
                <g className="plate-glyphs">
                  {sub.frames.map((f, i) => {
                    const p = glyphPlacement(sub, f);
                    return (
                      <g className="plate-frame" key={i} style={{ opacity: 0, visibility: 'hidden' }}>
                        <text
                          x={p.x}
                          y={p.y}
                          fontSize={p.size}
                          textAnchor="middle"
                          dominantBaseline="central"
                          className={`pf-text ${fontClass(f.kind)}`}
                          strokeDasharray="2600"
                          strokeDashoffset="2600"
                        >
                          {f.glyph}
                        </text>
                      </g>
                    );
                  })}
                </g>
              )}
            </svg>
          </div>
          <figcaption className="plate-caps">
            {sub.frames.map((f, i) => (
              <div className="plate-cap" key={i}>
                <div className="plate-reading f-display">{f.reading}</div>
                <p className="plate-caption f-serif">{stripMarks(f.caption)}</p>
              </div>
            ))}
          </figcaption>
          <div className="plate-invert" aria-hidden />
        </figure>
      </div>

      <div className="stage-text">
        <header className="stage-head">
          <div className="stage-num lbl">{sub.numeral}</div>
          <h2 className="stage-title f-display">
            <Rich text={sub.title} />
          </h2>
          <p className="stage-kicker f-serif">{sub.kicker}</p>
        </header>
        {sub.beats.map((b, i) => (
          <BeatBlock key={i} b={b} i={i} total={sub.beats.length} label={sub.numeral} />
        ))}
        {sub.cta && (
          <div className="stage-cta">
            <ActionButton to={sub.cta.to} label={sub.cta.label} variant="solid" cursor="Process" />
          </div>
        )}
        <div className="stage-tail" />
      </div>
    </section>
  );
}
