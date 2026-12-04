import Lenis from 'lenis';
import { gsap, ScrollTrigger, reduced } from './gsap';

let lenis: Lenis | null = null;

export function initScroll() {
  if (lenis) return lenis;
  lenis = new Lenis({ lerp: reduced ? 1 : 0.085, smoothWheel: !reduced, touchMultiplier: 1.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  return lenis;
}

export const getLenis = () => lenis;

export function scrollToTarget(target: string | number | HTMLElement, duration = 2.4) {
  if (lenis) {
    lenis.scrollTo(target, { duration: reduced ? 0 : duration, easing: (t) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'smooth' });
  else {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: 'smooth' });
  }
}

/** Updates the masthead folio counter and running chapter label. */
export function setFolio(num: number, label: string) {
  const n = document.getElementById('mh-num');
  const l = document.getElementById('mh-label');
  if (n) n.textContent = String(num).padStart(2, '0');
  if (l && l.textContent !== label) {
    l.textContent = label;
    l.animate(
      [
        { opacity: 0, transform: 'translateY(8px)', filter: 'blur(4px)' },
        { opacity: 1, transform: 'none', filter: 'blur(0px)' },
      ],
      { duration: 600, easing: 'cubic-bezier(.2,.7,.2,1)' },
    );
  }
}
