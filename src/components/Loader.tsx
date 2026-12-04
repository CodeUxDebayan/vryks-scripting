import { useRef } from 'react';
import { gsap, useGSAP, reduced } from '../lib/gsap';
import { ink } from '../lib/fluid';
import { circlePath, ensoPts } from '../lib/brush';
import { loaderCopy } from '../content';
import { BrushStroke, Hair } from './BrushStroke';
import { Rich } from './Rich';

const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];

/**
 * Opening a Codex volume, in five stages:
 * the inkstone ripples, the ensō paints while the turns are counted,
 * the seal-glyph surfaces, the epigraph arrives word by word,
 * and the two halves of the scroll part on their rollers.
 */
export function Loader({ onOpen, onDone }: { onOpen: () => void; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const num = q('.ld-num')[0];
      const folio = q('.ld-folio')[0];
      const stages = q('.ld-status span');
      const count = { v: 0 };
      let stage = -1;
      let fontsReady = false;
      const fonts: Promise<unknown> = document.fonts?.ready ?? Promise.resolve();
      fonts.then(() => (fontsReady = true));

      gsap.fromTo(
        q('.ld-ripple'),
        { scale: 0.25, opacity: 0.7 },
        { scale: 1, opacity: 0, duration: 2.8, repeat: -1, stagger: 0.93, ease: 'power1.out' },
      );

      const showStage = (i: number) => {
        if (i === stage) return;
        stage = i;
        stages.forEach((s, k) =>
          gsap.to(s, { autoAlpha: k === i ? 1 : 0, y: k === i ? 0 : k < i ? -12 : 12, duration: 0.5, ease: 'power2.out' }),
        );
      };
      showStage(0);

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      tl.fromTo(q('.ld-top > *'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.12, duration: 0.8 })
        .to(q('.ld-stone [data-draw]'), { attr: { 'stroke-dashoffset': 0 }, duration: 1.6, stagger: 0.18, ease: 'power2.inOut' }, 0.1)
        .fromTo(q('.ld-counter'), { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.2)
        .to(
          count,
          {
            v: 100,
            duration: 2.5,
            ease: 'power1.inOut',
            onUpdate: () => {
              const v = Math.round(count.v);
              num.textContent = String(v).padStart(3, '0');
              folio.textContent = ROMAN[Math.min(9, Math.floor(v / 10))];
              showStage(v < 34 ? 0 : v < 67 ? 1 : 2);
            },
          },
          0.3,
        )
        .to(q('.ld-enso [data-draw]'), { attr: { 'stroke-dashoffset': 0 }, duration: 2.5, ease: 'power1.inOut' }, 0.3)
        .fromTo(
          q('.ld-glyph'),
          { opacity: 0, scale: 1.18, filter: 'blur(16px)' },
          { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.3, ease: 'power3.out' },
          1.8,
        )
        .to(q('.ld-counter, .ld-status'), { opacity: 0, y: -10, duration: 0.5 }, 2.9)
        .to(q('.ld-art, .ld-glyph'), { scale: 0.82, y: '-9vh', duration: 1.1, ease: 'power3.inOut' }, 2.8)
        .fromTo(
          q('.ld-epi .wi'),
          { opacity: 0, yPercent: 60, filter: 'blur(8px)' },
          { opacity: 1, yPercent: 0, filter: 'blur(0px)', stagger: 0.06, duration: 0.7 },
          3.1,
        )
        .fromTo(q('.ld-attr'), { opacity: 0 }, { opacity: 1, duration: 0.8 }, '>-0.3')
        .add(() => {
          if (!fontsReady) {
            tl.pause();
            fonts.then(() => tl.resume());
          }
        }, '+=0.35')
        .to(q('.ld-stage'), { opacity: 0, scale: 0.97, filter: 'blur(10px)', duration: 0.6, ease: 'power2.in' }, '+=0.2')
        .to(q('.ld-roller'), { opacity: 1, duration: 0.3 }, '<0.2')
        .add(() => ink.burst(window.innerWidth / 2, window.innerHeight / 2, 1.2))
        .to(q('.ld-curtain-l'), { xPercent: -101, duration: 1.4, ease: 'power4.inOut' }, '<')
        .to(q('.ld-curtain-r'), { xPercent: 101, duration: 1.4, ease: 'power4.inOut' }, '<')
        .add(onOpen, '-=1.0')
        .add(onDone);

      if (reduced) tl.timeScale(5);
    },
    { scope: root },
  );

  return (
    <div className="ld" ref={root} role="status" aria-label="Opening the codex">
      <div className="ld-curtain ld-curtain-l">
        <span className="ld-roller" />
      </div>
      <div className="ld-curtain ld-curtain-r">
        <span className="ld-roller" />
      </div>
      <div className="ld-stage">
        <div className="ld-top lbl">
          <span>Vryks</span>
          <span>Codex of Scripting</span>
          <span>Volume I</span>
        </div>
        <div className="ld-center">
          <svg className="ld-art" viewBox="0 0 600 600" aria-hidden>
            <g className="ld-ripples">
              {[0, 1, 2].map((i) => (
                <circle key={i} className="ld-ripple" cx="300" cy="300" r="290" />
              ))}
            </g>
            <g className="ld-stone">
              <Hair d={circlePath(300, 300, 196)} />
              <Hair d={circlePath(300, 300, 118)} className="faint" />
            </g>
            <g className="ld-enso">
              <BrushStroke pts={ensoPts(300, 300, 236, -70, 326, 5)} w={30} seed={5} exit={0.36} hairs={9} />
            </g>
          </svg>
          <div className="ld-glyph f-brush" aria-hidden>
            书
          </div>
        </div>
        <div className="ld-counter">
          <span className="lbl">Folio</span>
          <span className="ld-folio f-display">i</span>
          <span className="ld-num f-display">000</span>
          <span className="lbl">turns of the inkstone</span>
        </div>
        <div className="ld-status f-display">
          {loaderCopy.stages.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        <p className="ld-epi f-display">
          <Rich text={loaderCopy.epigraph} />
        </p>
        <div className="ld-attr lbl">{loaderCopy.attribution}</div>
      </div>
    </div>
  );
}
