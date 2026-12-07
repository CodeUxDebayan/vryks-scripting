import { useMemo, useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { ink } from '../lib/fluid';
import { rng } from '../lib/brush';
import type { Theme } from '../content';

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
