import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, finePointer, reduced } from '../lib/gsap';
import { FluidSim, ink } from '../lib/fluid';
import { scrollToTarget } from '../lib/scroll';
import { chapters } from '../content';

/** Full-screen liquid ink layer. Pointer speed stirs it; clicks bloom it. */
export function InkFluid() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (reduced || !ref.current) {
      ink.enabled = false;
      return;
    }
    let sim: FluidSim | null = null;
    try {
      sim = new FluidSim(ref.current);
    } catch {
      ink.enabled = false;
      ref.current.style.display = 'none';
      return;
    }
    ink.attach(sim);
    let lx = 0;
    let ly = 0;
    let has = false;
    const move = (e: PointerEvent) => {
      if (!has) {
        lx = e.clientX;
        ly = e.clientY;
        has = true;
        return;
      }
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      const sp = Math.hypot(dx, dy);
      if (sp < 2) return;
      const amt = sp > 22 ? Math.min(0.32, (sp - 22) / 420) : 0;
      ink.splat(e.clientX, e.clientY, (dx / window.innerWidth) * 5200, (dy / window.innerHeight) * 5200, amt, 0.0014);
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      ink.burst(e.clientX, e.clientY, 0.7);
    };
    let t = 0;
    const resize = () => {
      clearTimeout(t);
      t = window.setTimeout(() => sim?.resize(), 250);
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('resize', resize);
      ink.attach(null);
      sim?.destroy();
    };
  }, []);
  return <canvas className="ink-fluid" ref={ref} aria-hidden />;
}

/** A brush-tip cursor: a dot of ink and a wet ring that names what it is over. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!finePointer || !dot.current || !ring.current) return;
    document.documentElement.classList.add('cursor-on');
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3' });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' });
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.55, ease: 'power3' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.55, ease: 'power3' });
    let current: string | null = null;
    const move = (e: PointerEvent) => {
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    };
    const over = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.('[data-cursor]');
      const next = el?.getAttribute('data-cursor') ?? null;
      if (next === current) return;
      current = next;
      ring.current!.classList.toggle('is-on', !!next);
      if (label.current) label.current.textContent = next ?? '';
    };
    const down = () => ring.current?.classList.add('is-down');
    const up = () => ring.current?.classList.remove('is-down');
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', over, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => {
      document.documentElement.classList.remove('cursor-on');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, []);
  if (!finePointer) return null;
  return (
    <>
      <div className="cur-dot" ref={dot} aria-hidden />
      <div className="cur-ring" ref={ring} aria-hidden>
        <span ref={label} className="cur-label" />
      </div>
    </>
  );
}

export function Masthead() {
  return (
    <header className="mh">
      <a
        className="mh-brand"
        href="#top"
        data-cursor="Top"
        onClick={(e) => {
          e.preventDefault();
          scrollToTarget(0, 2.8);
        }}
      >
        <span className="mh-mark f-copper">Vryks</span>
        <span className="lbl mh-sub">Scripting</span>
      </a>
      <div className="mh-center lbl" aria-live="polite">
        <span id="mh-label">Prologue</span>
      </div>
      <div className="mh-folio">
        <span className="lbl">Folio</span>
        <span id="mh-num" className="f-display">
          00
        </span>
        <span className="lbl mh-of">of 10</span>
      </div>
    </header>
  );
}

/** Vertical chapter rail with a hairline that fills like a wick. */
export function Rail() {
  const fill = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (s) => fill.current && (fill.current.style.transform = `scaleY(${s.progress})`),
    });
    return () => st.kill();
  }, []);
  return (
    <nav className="rail" aria-label="Chapters">
      {chapters.map((c) => (
        <button key={c.id} className="rail-btn f-display" data-cursor={c.title} onClick={() => scrollToTarget('#' + c.id)}>
          {c.numeral}
        </button>
      ))}
      <div className="rail-line">
        <div className="rail-fill" ref={fill} />
      </div>
    </nav>
  );
}
