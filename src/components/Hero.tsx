import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { gsap, useGSAP, reduced, finePointer } from '../lib/gsap';
import { DryBrush } from '../lib/drybrush';
import { ink } from '../lib/fluid';
import { circlePath } from '../lib/brush';
import { Link } from '../lib/router';
import { homeHero } from '../content';
import { BrushStroke, Hair } from './BrushStroke';
import { ActionButton } from './PagePrimitives';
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
        yPercent: -14,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      });
      if (preview.current) gsap.set(preview.current, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
      const px = preview.current ? gsap.quickTo(preview.current, 'x', { duration: 0.7, ease: 'power3' }) : null;
      const py = preview.current ? gsap.quickTo(preview.current, 'y', { duration: 0.7, ease: 'power3' }) : null;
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

  useGSAP(
    () => {
      if (!ready) return;
      const tl = gsap.timeline({ delay: 0.04 });
      tl.fromTo(
        '.hero-title .wi',
        { opacity: 0, yPercent: 42, filter: 'blur(8px)' },
        { opacity: 1, yPercent: 0, filter: 'blur(0px)', stagger: 0.075, duration: 1.05, ease: 'power3.out' },
      )
        .fromTo('.hero-pre .wi', { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.85, ease: 'power3.out' }, 0.05)
        .to('.hero-curves [data-draw]', { attr: { 'stroke-dashoffset': 0 }, duration: 2.2, stagger: 0.25, ease: 'power2.inOut' }, 0)
        .fromTo('.hero-lead .wi', { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.015, duration: 0.65, ease: 'power2.out' }, 0.6)
        .fromTo('.hero-actions', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.85)
        .fromTo('.idx-row', { opacity: 0, y: 28 }, { opacity: 1, y: 0, stagger: 0.07, duration: 0.85, ease: 'power3.out' }, 0.75)
        .fromTo('.hero-fade', { opacity: 0 }, { opacity: 1, stagger: 0.1, duration: 0.9 }, 0.9)
        .fromTo('.hero .seal', { scale: 1.8, opacity: 0, rotate: -16 }, { scale: 1, opacity: 1, rotate: -5, duration: 0.55, ease: 'back.out(2.2)' }, 1.4)
        .add(() => {
          const s = root.current?.querySelector('.hero .seal')?.getBoundingClientRect();
          if (s) ink.burst(s.left + s.width / 2, s.top + s.height / 2, 0.55);
        }, 1.5);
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
      { clipPath: `circle(${R}px at ${x}px ${y}px)`, duration: 0.75, ease: 'power3.out' },
    );
    if (finePointer) {
      setPv(i);
      gsap.to(preview.current, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power3.out' });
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
    gsap.to(inv, { clipPath: `circle(0px at ${x}px ${y}px)`, duration: 0.55, ease: 'power3.inOut' });
    gsap.to(preview.current, { autoAlpha: 0, scale: 0.85, duration: 0.35 });
  };

  const row = (c: (typeof homeHero.indexEntries)[number], inverted: boolean) => (
    <div className={inverted ? 'idx-layer idx-inv' : 'idx-layer'} aria-hidden={inverted || undefined}>
      <span className="idx-num f-display">{c.num}</span>
      {inverted ? (
        <span className="idx-title idx-script f-copper">{c.preview}</span>
      ) : (
        <span className="idx-title f-display">{c.title}</span>
      )}
      <span className={inverted ? 'idx-glyph f-wild' : 'idx-glyph f-brush'}>{c.glyph}</span>
      <span className="idx-folio lbl">Open →</span>
    </div>
  );

  const active = homeHero.indexEntries[pv];

  return (
    <section className="hero" ref={root} data-theme="paper" id="sec-hero" data-cursor="Paint">
      <div className="hero-layers" aria-hidden>
        <div className="hl hl-shu f-brush" data-depth="1.2">
          書
        </div>
        <div className="hl hl-ei f-wild" data-depth="0.55">
          文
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
          <span className="lbl">{homeHero.eyebrow}</span>
          <span className="lbl hero-top-r">Researched first · 35 checks · Kolkata / Global</span>
        </div>

        <div className="hero-title-wrap">
          <p className="hero-pre f-display">
            <Rich text={homeHero.headlinePre} />
          </p>
          <h1 className="hero-title hero-headline f-display">
            <Rich text={homeHero.headlineMain} />
          </h1>
        </div>

        <aside className="hero-vert hero-fade" aria-hidden>
          <span className="hero-vert-cjk f-jp">言葉の力</span>
          <Seal glyph="書" size="sm" />
        </aside>

        <div className="hero-bottom">
          <div className="hero-left">
            <p className="hero-lead f-serif">
              <Rich text={homeHero.subheadline} />
            </p>
            <div className="hero-actions">
              <ActionButton to={homeHero.button1.to} label={homeHero.button1.label} variant="solid" cursor="Book" />
              <ActionButton to={homeHero.button2.to} label={homeHero.button2.label} variant="outline" cursor="Work" />
            </div>
            <p className="hero-hint lbl hero-fade">
              <span className="hero-hint-dot" />
              {homeHero.microcopy}
            </p>
          </div>

          <div className="hero-index">
            <div className="idx-head lbl hero-fade">
              <span>Inside the studio</span>
            </div>
            <ul className="idx">
              {homeHero.indexEntries.map((entry, i) => (
                <li
                  key={entry.to}
                  className="idx-row"
                  data-cursor="Open"
                  onPointerEnter={(e) => enter(e, i)}
                  onPointerLeave={leave}
                >
                  <Link to={entry.to} className="idx-btn" aria-label={entry.title}>
                    {row(entry, false)}
                  </Link>
                  {row(entry, true)}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="hero-scroll hero-fade" aria-hidden>
          <span className="lbl">Scroll to read</span>
          <span className="hero-scroll-line" />
        </div>
      </div>

      <div className="idx-preview" ref={preview} aria-hidden>
        <span className="idx-pv-glyph f-brush">{active.glyph}</span>
        <span className="idx-pv-word f-copper">{active.preview}</span>
        <span className="idx-pv-meta lbl">{active.title}</span>
      </div>
    </section>
  );
}
