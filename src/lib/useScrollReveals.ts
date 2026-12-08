import type { RefObject } from 'react';
import { gsap, reduced, useGSAP } from './gsap';

const STAGGER_GROUPS: [string, string, number][] = [
  ['.logo-strip', '.logo-chip', 0.04],
  ['.testimonial-grid', '.spec-card', 0.07],
  ['.results-strip', '.result-cell', 0.07],
  ['.studio-strip', '.studio-stat', 0.06],
  ['.features-grid', '.feature-cell', 0.05],
  ['.idx-wide', '.idx-row', 0.04],
  ['.banned-words', '.banned-word', 0.012],
  ['.why-table tbody', 'tr', 0.05],
  ['.why-callouts', '.why-card', 0.07],
  ['.faq-list', '.faq-item', 0.045],
  ['.service-plates', '.service-plate', 0.07],
  ['.formats-grid', '.format-cell', 0.055],
  ['.rules-list', '.rule-row', 0.06],
  ['.wont-manifesto', '.wont-row', 0.06],
  ['.opener-grid', '.opener-card', 0.065],
  ['.cases-grid', '.case-card', 0.07],
  ['.models-grid', '.model-card', 0.08],
  ['.happens-grid', '.happens-cell', 0.07],
  ['.case-split', '.case-box', 0.08],
  ['.case-pieces', '.case-piece', 0.08],
];

/**
 * Attaches GSAP ScrollTrigger word reveals, lead fades, staggered grid entrances,
 * and subtle parallax drift across all page sections inside `scope`.
 */
export function useScrollReveals(scope: RefObject<HTMLElement | null>, key: string, enabled = true) {
  useGSAP(
    () => {
      if (!enabled || reduced || !scope.current) return;

      // 1. Word-by-word scroll reveals for editorial headings (no blur filter to avoid text compositing flicker)
      scope.current
        .querySelectorAll<HTMLElement>('.sec .sec-h2, .sec .sec-h3, .problem-headline, .banned-title, .case-test-quote, .colo-title, .foot-line')
        .forEach((heading) => {
          const words = heading.querySelectorAll<HTMLElement>('.wi');
          if (words.length > 0) {
            gsap.fromTo(
              words,
              { opacity: 0, y: 20 },
              {
                opacity: 1,
                y: 0,
                stagger: 0.03,
                duration: 0.75,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                  trigger: heading,
                  start: 'top 94%',
                  toggleActions: 'play none none none',
                },
              },
            );
          } else {
            gsap.fromTo(
              heading,
              { opacity: 0, y: 22 },
              {
                opacity: 1,
                y: 0,
                duration: 0.75,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                  trigger: heading,
                  start: 'top 94%',
                  toggleActions: 'play none none none',
                },
              },
            );
          }
        });

      // 2. Smooth upward reveal for leads, kickers, quotes, and bodies
      scope.current
        .querySelectorAll<HTMLElement>(
          '.sec .sec-lead, .sec .sec-kicker, .sec-head-row > .muted-lbl, .banned-body, .pricing-body, .start-alt-body, .case-before-quote, .cases-note, .colo-lead, .colo-cta-row, .foot-body',
        )
        .forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: el,
                start: 'top 95%',
                toggleActions: 'play none none none',
              },
            },
          );
        });

      // 3. Staggered entrances for cards, rows, and grids
      STAGGER_GROUPS.forEach(([parentSel, childSel, stagger]) => {
        scope.current?.querySelectorAll<HTMLElement>(parentSel).forEach((parent) => {
          const items = parent.querySelectorAll<HTMLElement>(childSel);
          if (!items.length) return;
          gsap.fromTo(
            items,
            { opacity: 0, y: 22 },
            {
              opacity: 1,
              y: 0,
              stagger,
              duration: 0.68,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: parent,
                start: 'top 94%',
                toggleActions: 'play none none none',
              },
            },
          );
        });
      });

      // 4. Subtle scroll-scrubbed drift on large numerals so numbers respond to scroll
      scope.current
        .querySelectorAll<HTMLElement>('.result-num, .studio-stat-num, .case-card-metric, .rule-num')
        .forEach((num) => {
          gsap.fromTo(
            num,
            { y: 10 },
            {
              y: -10,
              ease: 'none',
              scrollTrigger: {
                trigger: num,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        });
    },
    { scope, dependencies: [key, enabled], revertOnUpdate: true },
  );
}
