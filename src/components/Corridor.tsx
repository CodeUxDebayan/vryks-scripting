import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { fontClass, type CorridorSub, type Panel } from '../content';
import { Landscape } from './Art';
import { Rich, Scrawl } from './Rich';
import { Seal } from './Seal';

const HAND: Record<'copper' | 'pen' | 'brush', string> = { copper: 'f-copper', pen: 'f-pen', brush: 'f-brushL' };

function PanelView({ p, first }: { p: Panel; first: boolean }) {
  const reveal = first ? 'v' : 'h';
  switch (p.type) {
    case 'title':
      return (
        <div className="panel panel-title">
          <div className="pt-kicker lbl" data-depth="0.3">
            {p.kicker}
          </div>
          <h3 className="pt-title f-display" data-reveal={reveal}>
            <Rich text={p.title} />
          </h3>
          <p className="pt-lead f-serif" data-reveal={reveal}>
            <Rich text={p.lead} />
          </p>
          <div className="pt-hint lbl">
            <span>Keep scrolling to walk the corridor</span>
            <svg viewBox="0 0 120 20" className="pt-arrow" aria-hidden>
              <path d="M2 11C30 8 70 13 112 9M100 2L114 9L101 17" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />
            </svg>
          </div>
        </div>
      );
    case 'glyph':
      return (
        <div className="panel panel-glyph">
          <div className={`pg-glyph ${fontClass(p.kind)}`} data-depth="-0.7" aria-hidden>
            {p.glyph}
          </div>
          <div className="pg-body">
            <div className="pg-reading lbl">{p.reading}</div>
            <div className="pg-gloss f-copper" data-depth="0.4">
              {p.gloss}
            </div>
            <p className="pg-text f-serif" data-reveal={reveal}>
              <Rich text={p.text} />
            </p>
          </div>
        </div>
      );
    case 'specimen':
      return (
        <div className="panel panel-spec">
          <div className="spec" data-depth="0.18">
            <div className="spec-row lbl">
              <span>Catalogued specimen</span>
              <span>{p.no}</span>
            </div>
            <div className="spec-word-row">
              <span className={`spec-word ${HAND[p.hand]}`} data-wipe="">
                {p.word}
              </span>
            </div>
            <div className="spec-grid">
              {p.meta.map(([k, v]) => (
                <div className="spec-cell" key={k}>
                  <span className="lbl">{k}</span>
                  <span className="spec-v f-serif">{v}</span>
                </div>
              ))}
            </div>
            <div className="spec-row lbl">
              <span>Written once</span>
              <span>Not corrected</span>
            </div>
          </div>
          <p className="spec-cap f-serif" data-reveal={reveal}>
            <Rich text={p.caption} />
          </p>
        </div>
      );
    case 'quote':
      return (
        <div className="panel panel-quote">
          <span className="pq-mark f-copper" data-depth="-0.5" aria-hidden>
            “
          </span>
          <blockquote className="pq-text f-display" data-reveal={reveal}>
            <Rich text={p.text} />
          </blockquote>
          <div className="pq-by lbl">
            <span className="rule" />
            {p.by}
          </div>
          <span className="pq-flourish mk-standalone" aria-hidden>
            <Scrawl kind="fl" />
          </span>
        </div>
      );
    case 'verse':
      return (
        <div className="panel panel-verse">
          <div className="pv-cols" aria-hidden>
            {p.columns.map((c, i) => (
              <span className="pv-col f-wild" key={i} data-depth={i % 2 ? '0.5' : '-0.3'}>
                {c}
              </span>
            ))}
          </div>
          <div className="pv-trans">
            <p className="pv-text f-display" data-reveal={reveal}>
              <Rich text={p.translation} />
            </p>
            <span className="lbl pv-by">{p.by}</span>
            <Seal glyph={p.columns[0].slice(0, 1)} size="sm" />
          </div>
        </div>
      );
  }
}

export function Corridor({ sub }: { sub: CorridorSub }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const pin = q('.cor-pin')[0] as HTMLElement;
      const track = q('.cor-track')[0] as HTMLElement;
      const panels = q('.panel');
      const backdrop = q('.cor-backdrop')[0] as unknown as SVGSVGElement | undefined;
      const fill = q('.cor-progress-fill')[0] as HTMLElement;
      const counter = q('.cor-count')[0];
      const walls = sub.panels.length;
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const skew = gsap.quickSetter(panels, 'skewX', 'deg') as (v: number) => void;
      const proxy = { s: 0 };
      const draws = backdrop ? gsap.timeline({ paused: true }) : null;
      if (backdrop && draws)
        draws.to(backdrop.querySelectorAll('[data-draw]'), { attr: { 'stroke-dashoffset': 0 }, ease: 'none', stagger: 0.35, duration: 1 });

      const tween = gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        onUpdate: function (this: gsap.core.Tween) {
          const p = this.progress();
          fill.style.transform = `scaleX(${p})`;
          if (counter) counter.textContent = String(Math.min(walls, Math.floor(p * walls * 0.999) + 1)).padStart(2, '0');
          if (backdrop) {
            const bw = backdrop.clientWidth;
            gsap.set(backdrop, { x: -p * Math.max(0, bw - window.innerWidth) });
            draws?.progress(Math.min(1, p * 1.15 + 0.08));
          }
        },
        scrollTrigger: {
          trigger: root.current,
          pin,
          start: 'top top',
          end: () => '+=' + dist(),
          scrub: 0.9,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const s = gsap.utils.clamp(-8, 8, self.getVelocity() / -320);
            if (Math.abs(s) > Math.abs(proxy.s)) {
              proxy.s = s;
              gsap.to(proxy, { s: 0, duration: 0.9, ease: 'power3', overwrite: true, onUpdate: () => skew(proxy.s) });
            }
          },
        },
      });

      // depth layers drift against the walk
      q('.panel [data-depth]').forEach((el) => {
        const d = Number((el as HTMLElement).dataset.depth);
        gsap.fromTo(
          el,
          { x: () => d * 180 },
          {
            x: () => -d * 180,
            ease: 'none',
            scrollTrigger: { trigger: el.closest('.panel'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
          },
        );
      });

      // text arrives word by word as each wall comes into view
      q('[data-reveal]').forEach((el) => {
        const words = el.querySelectorAll('.wi');
        const vertical = (el as HTMLElement).dataset.reveal === 'v';
        gsap.fromTo(
          words,
          { opacity: 0.05, yPercent: 45 },
          {
            opacity: 1,
            yPercent: 0,
            stagger: 0.05,
            ease: 'power2.out',
            scrollTrigger: vertical
              ? { trigger: root.current, start: 'top 75%', end: 'top 5%', scrub: 1 }
              : { trigger: el, containerAnimation: tween, start: 'left 90%', end: 'left 40%', scrub: 1 },
          },
        );
      });

      q('[data-wipe]').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(-30% 100% -40% -5%)' },
          {
            clipPath: 'inset(-30% -5% -40% -5%)',
            ease: 'none',
            scrollTrigger: { trigger: el, containerAnimation: tween, start: 'left 85%', end: 'left 30%', scrub: 1 },
          },
        );
      });

      q('.pq-flourish [data-mark-path], .pt-arrow path').forEach((el) => {
        gsap.fromTo(
          el,
          { attr: { 'stroke-dashoffset': 1 } },
          {
            attr: { 'stroke-dashoffset': 0 },
            ease: 'none',
            scrollTrigger: { trigger: el.closest('.panel'), containerAnimation: tween, start: 'left 60%', end: 'center 40%', scrub: 1 },
          },
        );
      });

      ScrollTrigger.create({
        trigger: root.current,
        start: 'top 60%',
        end: 'bottom top',
        onEnter: () => pin.classList.add('is-in'),
      });
    },
    { scope: root },
  );

  return (
    <section
      className={`cor${sub.backdrop ? ' cor-scroll' : ''}`}
      ref={root}
      id={sub.id}
      data-theme={sub.theme}
      data-folio={sub.folio}
      data-label={`${sub.numeral} · ${sub.title}`}
    >
      <div className="cor-pin">
        {sub.backdrop === 'mountains' && <Landscape seed={sub.folio * 7} />}
        <div className="cor-head lbl">
          <span>
            Folio {String(sub.folio).padStart(2, '0')} · {sub.numeral} · {sub.title}
          </span>
          <span>
            Wall <span className="cor-count">01</span> of {String(sub.panels.length).padStart(2, '0')}
          </span>
        </div>
        <div className="cor-track">
          {sub.panels.map((p, i) => (
            <PanelView key={i} p={p} first={i === 0} />
          ))}
          <div className="panel panel-end" aria-hidden />
        </div>
        <div className="cor-progress">
          <div className="cor-progress-fill" />
        </div>
      </div>
    </section>
  );
}
