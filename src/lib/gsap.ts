import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP as useGSAPNow } from '@gsap/react';
import { useEffect, useState } from 'react';

// scripts/prerender.mjs renders without a DOM, where plugin registration would crash.
if (!(globalThis as { __SSR__?: boolean }).__SSR__) {
  gsap.registerPlugin(ScrollTrigger, useGSAPNow);
  gsap.config({ nullTargetWarn: false });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

// useGSAP runs in a layout effect, so its forced style/layout reads block first paint (and LCP).
// This variant waits until after the first frame; Loader keeps useGSAPNow so its intro starts at once.
let painted = false;
export function useGSAP(cb: Parameters<typeof useGSAPNow>[0], cfg: { scope?: any; dependencies?: unknown[]; revertOnUpdate?: boolean } = {}) {
  const [go, setGo] = useState(painted);
  useEffect(() => {
    if (go) return;
    let t = 0;
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        t = window.setTimeout(() => {
          painted = true;
          setGo(true);
        }, 0);
      });
    });
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(t);
    };
  }, [go]);
  return useGSAPNow(
    (ctx, safe) => {
      if (go) return (cb as any)(ctx, safe);
    },
    { ...cfg, dependencies: [go, ...(cfg.dependencies ?? [])] },
  );
}

export { gsap, ScrollTrigger, useGSAPNow };

export const reduced =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const finePointer =
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

