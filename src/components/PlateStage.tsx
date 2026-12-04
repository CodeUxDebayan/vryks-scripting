import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { ink } from '../lib/fluid';
import { fontClass, type Beat, type Chapter, type Frame, type PlateSub } from '../content';
import { InkstoneArt, LatinArt, MountainsArt, YongArt } from './Art';
import { Rich } from './Rich';

const ART = { inkstone: InkstoneArt, yong: YongArt, mountains: MountainsArt, latin: LatinArt };

function glyphPlacement(sub: PlateSub, f: Frame) {
  const len = [...f.glyph].length;
  if (sub.glyphMode === 'corner') return { x: 516, y: 118, size: 112 };
  if (f.kind === 'latin') return { x: 300, y: 372, size: Math.min(210, 560 / (len * 0.4)) };
  return { x: 300, y: 330, size: len > 1 ? 480 / len : 270 };
}

function BeatBlock({ b, i, total, label }: { b: Beat; i: number; total: number; label: string }) {
  return (
    <article className="beat" data-beat={i}>
      <div className="beat-fog" aria-hidden />
      <div className="beat-meta lbl">
        <span>{label}</span>
        <span className="beat-rule" />
        <span>
          Line {String(i + 1).padStart(2, '0')} of {String(total).padStart(2, '0')}
        </span>
      </div>
      <p className="beat-text f-display">
        <Rich text={b.text} />
      </p>
      {b.note && (
        <aside className="beat-note">
          <svg className="beat-note-arrow" viewBox="0 0 70 44" aria-hidden>
            <path d="M6 40C16 24 32 12 60 6M48 2L61 6L52 15" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} data-mark-path="" />
          </svg>
          <span className="beat-note-label lbl">Curator’s note</span>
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

export function PlateStage({ sub, chapter }: { sub: PlateSub; chapter: Chapter }) {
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
        if (i === current) return;
        const first = current === -1;
        current = i;
        frames.forEach((f, k) => {
          const text = f.querySelector('text');
          gsap.killTweensOf([f, text]);
          if (k === i) {
            gsap.set(f, { autoAlpha: 1 });
            if (text) {
              gsap.fromTo(
                text,
                { attr: { 'stroke-dashoffset': 2600 }, fillOpacity: 0 },
                { attr: { 'stroke-dashoffset': 0 }, duration: 2, ease: 'power2.inOut' },
              );
              gsap.to(text, { fillOpacity: 1, duration: 1.1, delay: 1.05, ease: 'power1.out' });
            }
          } else gsap.to(f, { autoAlpha: 0, duration: 0.5 });
        });
        caps.forEach((c, k) =>
          gsap.to(c, { autoAlpha: k === i ? 1 : 0, y: k === i ? 0 : k < i ? -14 : 14, duration: 0.7, ease: 'power3.out' }),
        );
        if (counter) counter.textContent = `State ${i + 1} of ${n}`;
        const invert = !!sub.frames[i]?.invert;
        gsap.to(inv, {
          clipPath: invert ? 'circle(150% at 50% 42%)' : 'circle(0% at 50% 42%)',
          duration: 1.5,
          ease: 'power3.inOut',
        });
        // only the inversion is announced with ink; ordinary state changes stay quiet
        if (!first && invert && plate) {
          const r = plate.getBoundingClientRect();
          if (r.width > 0 && r.top < window.innerHeight && r.bottom > 0)
            ink.burst(r.left + r.width / 2, r.top + r.height * 0.42, 0.55);
        }
      };
      show(0);

      // the plate painting is driven directly by scroll position
      gsap.to(q('.plate-art [data-draw]'), {
        attr: { 'stroke-dashoffset': 0 },
        ease: 'none',
        stagger: 0.6,
        duration: 1,
        scrollTrigger: { trigger: root.current, start: 'top 65%', end: 'bottom bottom', scrub: 1.2 },
      });
      gsap.fromTo(
        q('.plate-art'),
        { scale: 1.06 },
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
          { opacity: 0.06, yPercent: 36 },
          {
            opacity: 1,
            yPercent: 0,
            stagger: 0.05,
            ease: 'power2.out',
            scrollTrigger: { trigger: b, start: 'top 82%', end: 'top 30%', scrub: 0.8 },
          },
        );
        if (sub.turned) {
          b.querySelectorAll('.ln').forEach((ln, k) => {
            gsap.fromTo(
              ln,
              { rotate: k % 2 ? 5 : -5, xPercent: k % 2 ? 5 : -5 },
              {
                rotate: k % 2 ? 0.8 : -1.2,
                xPercent: 0,
                ease: 'power2.out',
                scrollTrigger: { trigger: ln, start: 'top 95%', end: 'top 62%', scrub: 1 },
              },
            );
          });
        }
        gsap.fromTo(
          b.querySelector('.beat-fog'),
          { opacity: 1 },
          { opacity: 0, ease: 'none', scrollTrigger: { trigger: b, start: 'top 88%', end: 'top 36%', scrub: true } },
        );
        const margin = b.querySelector('.beat-margin');
        if (margin)
          gsap.fromTo(
            margin,
            { yPercent: 40, opacity: 0 },
            { yPercent: -40, opacity: 1, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: true } },
          );
        ScrollTrigger.create({
          trigger: b,
          start: 'top 48%',
          onEnter: () => b.classList.add('is-marked'),
          onLeaveBack: () => b.classList.remove('is-marked'),
        });
      });

      gsap.fromTo(
        q('.stage-head .wi'),
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('.stage-head')[0], start: 'top 85%', end: 'bottom 55%', scrub: 1 },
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
      data-folio={sub.folio}
      data-label={`${sub.numeral} · ${sub.title}`}
    >
      <div className="stage-plate-col">
        <figure className="plate">
          <div className="plate-top lbl">
            <span>Plate {sub.plateNo}</span>
            <span className="plate-top-mid">{chapter.title}</span>
            <span className="plate-count">State 1 of {n}</span>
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
            {sub.art === 'mountains' && <div className="plate-mist" aria-hidden />}
          </div>
          <figcaption className="plate-caps">
            {sub.frames.map((f, i) => (
              <div className="plate-cap" key={i}>
                <div className="plate-reading f-display">{f.reading}</div>
                <p className="plate-caption f-serif">{f.caption}</p>
              </div>
            ))}
          </figcaption>
          <div className="plate-invert" aria-hidden />
        </figure>
      </div>

      <div className="stage-text">
        <header className="stage-head">
          <div className="stage-num lbl">
            Folio {String(sub.folio).padStart(2, '0')} · {sub.numeral}
          </div>
          <h3 className="stage-title f-display">
            <Rich text={sub.title} />
          </h3>
          <p className="stage-kicker f-serif">{sub.kicker}</p>
        </header>
        {sub.beats.map((b, i) => (
          <BeatBlock key={i} b={b} i={i} total={sub.beats.length} label={sub.numeral} />
        ))}
        <div className="stage-tail" />
      </div>
    </section>
  );
}
