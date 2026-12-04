import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { gsap, useGSAP, reduced, finePointer } from '../lib/gsap';
import { DryBrush } from '../lib/drybrush';
import { ink } from '../lib/fluid';
import { scrollToTarget } from '../lib/scroll';
import { circlePath } from '../lib/brush';
import { chapters, hero } from '../content';
import { BrushStroke, Hair } from './BrushStroke';
import { Rich } from './Rich';
import { Crops, Seal } from './Seal';

export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [pv, setPv] = useState(0);

  useEffect(() => {
    if (reduced || !canvas.current || !root.current) return;
    const p = new DryBrush(canvas.current, root.current);
    return () => p.destroy();
  }, []);

  // layered parallax: pointer drives x/y, scroll drives yPercent
  useGSAP(
    () => {
      const layers = gsap.utils.toArray<HTMLElement>('[data-depth]', root.current);
      const qx = layers.map((l) => gsap.quickTo(l, 'x', { duration: 1.4, ease: 'power3' }));
      const qy = layers.map((l) => gsap.quickTo(l, 'y', { duration: 1.4, ease: 'power3' }));
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        layers.forEach((l, i) => {
          const d = Number(l.dataset.depth);
          qx[i](-nx * d * 80);
          qy[i](-ny * d * 56);
        });
      };
      if (!reduced) window.addEventListener('pointermove', onMove, { passive: true });
      layers.forEach((l) =>
        gsap.to(l, {
          yPercent: Number(l.dataset.depth) * -26,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        }),
      );
      gsap.to('.hero-title-wrap', {
        yPercent: -18,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      });
      if (preview.current) gsap.set(preview.current, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
      const px = preview.current ? gsap.quickTo(preview.current, 'x', { duration: 0.7, ease: 'power3' }) : null;
      const py = preview.current ? gsap.quickTo(preview.current, 'y', { duration: 0.7, ease: 'power3' }) : null;
      // the preview floats over the open sheet, left of the index, never on the row being read
      const follow = (e: PointerEvent) => {
        px?.(Math.max(window.innerWidth * 0.2, e.clientX - window.innerWidth * 0.3));
        py?.(e.clientY - 40);
      };
      window.addEventListener('pointermove', follow, { passive: true });
      return () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointermove', follow);
      };
    },
    { scope: root },
  );

  // the intro, once the scroll curtains have parted
  useGSAP(
    () => {
      if (!ready) return;
      const tl = gsap.timeline({ delay: 0.05 });
      tl.fromTo('.hero-title', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 2.6, ease: 'power2.inOut' })
        .fromTo('.hero-pre .wi', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.07, duration: 1, ease: 'power3.out' }, 0.1)
        .to('.hero-curves [data-draw]', { attr: { 'stroke-dashoffset': 0 }, duration: 2.8, stagger: 0.3, ease: 'power2.inOut' }, 0)
        .fromTo('.hero-lead .wi', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.022, duration: 0.8, ease: 'power2.out' }, 1)
        .fromTo('.idx-row', { opacity: 0, y: 34 }, { opacity: 1, y: 0, stagger: 0.09, duration: 1, ease: 'power3.out' }, 1.1)
        .fromTo('.hero-fade', { opacity: 0 }, { opacity: 1, stagger: 0.12, duration: 1.2 }, 1.3)
        .fromTo('.hero .seal', { scale: 1.9, opacity: 0, rotate: -16 }, { scale: 1, opacity: 1, rotate: -5, duration: 0.6, ease: 'back.out(2.2)' }, 2.2)
        .add(() => {
          const s = root.current?.querySelector('.hero .seal')?.getBoundingClientRect();
          if (s) ink.burst(s.left + s.width / 2, s.top + s.height / 2, 0.6);
        }, 2.3);
    },
    { scope: root, dependencies: [ready] },
  );

  const enter = (e: RPointerEvent<HTMLLIElement>, i: number) => {
    const row = e.currentTarget;
    const inv = row.querySelector('.idx-inv');
    const r = row.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 24;
    gsap.killTweensOf(inv);
    gsap.fromTo(
      inv,
      { clipPath: `circle(0px at ${x}px ${y}px)` },
      { clipPath: `circle(${R}px at ${x}px ${y}px)`, duration: 0.8, ease: 'power3.out' },
    );
    if (finePointer) {
      setPv(i);
      gsap.to(preview.current, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power3.out' });
      ink.splat(e.clientX, e.clientY, 0, 0, 0.55, 0.0008);
    }
  };
  const leave = (e: RPointerEvent<HTMLLIElement>) => {
    const row = e.currentTarget;
    const inv = row.querySelector('.idx-inv');
    const r = row.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    gsap.killTweensOf(inv);
    gsap.to(inv, { clipPath: `circle(0px at ${x}px ${y}px)`, duration: 0.6, ease: 'power3.inOut' });
    gsap.to(preview.current, { autoAlpha: 0, scale: 0.85, duration: 0.4 });
  };

  const row = (c: (typeof chapters)[number], inverted: boolean) => (
    <div className={inverted ? 'idx-layer idx-inv' : 'idx-layer'} aria-hidden={inverted || undefined}>
      <span className="idx-num f-display">{c.numeral}</span>
      {inverted ? (
        <span className="idx-title idx-script f-copper">{c.preview}</span>
      ) : (
        <span className="idx-title f-display">{c.title}</span>
      )}
      <span className={inverted ? 'idx-glyph f-wild' : 'idx-glyph f-brush'}>{c.glyph}</span>
      <span className="idx-folio lbl">Folio {String(c.subs[0].folio).padStart(2, '0')}</span>
    </div>
  );

  const c = chapters[pv];

  return (
    <section className="hero" ref={root} data-theme="paper" id="top" data-folio="0" data-label="Prologue" data-cursor="Paint">
      <div className="hero-layers" aria-hidden>
        <div className="hl hl-shu f-brush" data-depth="1.2">
          书
        </div>
        <div className="hl hl-ei f-wild" data-depth="0.55">
          永
        </div>
        <div className="hl hl-deva f-deva" data-depth="2">
          अक्षर
          <small className="lbl">akṣara · imperishable</small>
        </div>
        <div className="hl hl-sansui f-jp" data-depth="1.6">
          山水
        </div>
        <svg className="hl hero-curves" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" data-depth="0.8">
          <Hair d={circlePath(1250, 330, 232)} className="faint" />
          <Hair d={circlePath(1250, 330, 160)} className="faint" />
          <BrushStroke pts={[[-40, 780], [300, 660], [700, 712], [1100, 572], [1500, 610], [1700, 486]]} w={14} seed={71} hairs={7} exit={0.3} />
          <BrushStroke pts={[[180, 990], [600, 870], [1000, 906], [1660, 770]]} w={6} seed={72} hairs={3} />
          <Hair d="M40 120C300 60 520 180 820 110S1300 40 1560 130" className="faint" />
        </svg>
      </div>
      <canvas className="hero-canvas" ref={canvas} aria-hidden />
      <Crops />

      <div className="hero-content">
        <div className="hero-top hero-fade">
          <span className="lbl">{hero.eyebrow}</span>
          <span className="lbl hero-top-r">Prologue · ten folios · five chapters</span>
        </div>

        <div className="hero-title-wrap">
          <p className="hero-pre f-display">
            <Rich text={hero.pre} />
          </p>
          <h1 className="hero-title f-copper">{hero.title}</h1>
        </div>

        <aside className="hero-vert hero-fade" aria-label={hero.verticalGloss}>
          <span className="hero-vert-cjk f-jp">{hero.vertical}</span>
          <Seal glyph="書" size="sm" />
        </aside>

        <div className="hero-bottom">
          <div className="hero-left">
            <p className="hero-lead f-serif">
              <Rich text={hero.lead} />
            </p>
            <p className="hero-hint lbl hero-fade">
              <span className="hero-hint-dot" />
              {hero.hint}
            </p>
          </div>
          <div className="hero-index">
            <div className="idx-head lbl hero-fade">
              <span>Index of chapters</span>
              <span>Hover to ink · click to open</span>
            </div>
            <ul className="idx">
              {chapters.map((ch, i) => (
                <li
                  key={ch.id}
                  className="idx-row"
                  data-cursor="Open"
                  onPointerEnter={(e) => enter(e, i)}
                  onPointerLeave={leave}
                >
                  <button
                    className="idx-btn"
                    onClick={() => scrollToTarget('#' + ch.id)}
                    aria-label={`Chapter ${ch.numeral}: ${ch.title}`}
                  >
                    {row(ch, false)}
                  </button>
                  {row(ch, true)}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="hero-scroll hero-fade" aria-hidden>
          <span className="lbl">Unroll the codex</span>
          <span className="hero-scroll-line" />
        </div>
      </div>

      <div className="idx-preview" ref={preview} aria-hidden>
        <span className="idx-pv-glyph f-brush">{c.glyph}</span>
        <span className="idx-pv-word f-copper">{c.preview}</span>
        <span className="idx-pv-meta lbl">
          Chapter {c.numeral} · {c.sanskrit} · {c.gloss}
        </span>
      </div>
    </section>
  );
}
