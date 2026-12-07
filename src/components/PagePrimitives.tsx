import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { ink } from '../lib/fluid';
import { ensoPts } from '../lib/brush';
import { Link } from '../lib/router';
import { BrushStroke } from './BrushStroke';
import { Rich } from './Rich';
import { Crops, Seal } from './Seal';
import type { Theme } from '../content';

export function ActionButton({
  to,
  label,
  variant = 'solid',
  cursor = 'Go',
  onClick,
}: {
  to?: string;
  label: string;
  variant?: 'solid' | 'outline';
  cursor?: string;
  onClick?: () => void;
}) {
  const cls = `btn-pill lbl ${variant === 'solid' ? 'btn-pill-solid' : 'btn-pill-outline'}`;
  const burst = (e: React.MouseEvent<HTMLElement>) => {
    ink.burst(e.clientX, e.clientY, 0.85);
    onClick?.();
  };

  if (to) {
    return (
      <Link to={to} className={cls} data-cursor={cursor} onClick={burst}>
        <span>{label}</span>
        <svg viewBox="0 0 24 24" className="btn-arrow" aria-hidden>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </Link>
    );
  }
  return (
    <button type="button" className={cls} data-cursor={cursor} onClick={burst}>
      <span>{label}</span>
      <svg viewBox="0 0 24 24" className="btn-arrow" aria-hidden>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </button>
  );
}

export function PageHero({
  eyebrow,
  headline,
  subheadline,
  theme = 'paper',
  children,
}: {
  eyebrow: string;
  headline: string;
  subheadline?: string;
  theme?: Theme;
  children?: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.fromTo(
        q('.pg-hero-title .wi'),
        { yPercent: 85, opacity: 0 },
        { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.9, ease: 'power3.out' },
      );
      gsap.fromTo(
        q('.pg-hero-sub, .pg-hero-actions'),
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, stagger: 0.12, duration: 0.8, delay: 0.2, ease: 'power2.out' },
      );
    },
    { scope: root },
  );

  return (
    <section className="pg-hero" ref={root} data-theme={theme}>
      <Crops />
      <div className="pg-hero-inner">
        <div className="pg-hero-kicker lbl">
          <span>{eyebrow}</span>
          <span className="rule" />
          <span>VRYKS Copy</span>
        </div>
        <h1 className="pg-hero-title f-display">
          <Rich text={headline} />
        </h1>
        {subheadline && <p className="pg-hero-sub f-serif">{subheadline}</p>}
        {children && <div className="pg-hero-actions">{children}</div>}
      </div>
    </section>
  );
}

export function ClosingCta({
  id,
  theme = 'ink',
  kicker = 'Working Session',
  headline,
  body,
  button1,
  secondaryLine,
  button2,
}: {
  id?: string;
  theme?: Theme;
  kicker?: string;
  headline: string;
  body?: string;
  button1: { label: string; to: string };
  secondaryLine?: string;
  button2?: { label: string; to: string };
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.to(q('.colo-art [data-draw]'), {
        attr: { 'stroke-dashoffset': 0 },
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top 80%', end: 'center 45%', scrub: 1 },
      });
      const seal = q('.colo-art .seal')[0];
      if (seal) {
        gsap.fromTo(
          seal,
          { scale: 2.2, opacity: 0, rotate: -18 },
          {
            scale: 1,
            opacity: 1,
            rotate: -6,
            duration: 0.6,
            ease: 'back.out(2)',
            scrollTrigger: { trigger: q('.colo-art')[0], start: 'center 65%', toggleActions: 'play none none reverse' },
          },
        );
      }
    },
    { scope: root },
  );

  return (
    <section className="colo" ref={root} id={id} data-theme={theme}>
      <div className="colo-art">
        <svg viewBox="0 0 800 800" aria-hidden>
          <g filter="url(#ink-rough)">
            <BrushStroke pts={ensoPts(400, 400, 300, -60, 332, 99, 0.05)} w={62} seed={99} entry={0.05} exit={0.34} hairs={14} />
          </g>
        </svg>
        <Seal glyph="書" size="lg" />
      </div>
      <div className="colo-text">
        <div className="colo-kicker lbl">
          <span>VRYKS Copy</span>
          <span className="rule" />
          <span>{kicker}</span>
        </div>
        <h2 className="colo-title f-display">
          <Rich text={headline} />
        </h2>
        {body && (
          <p className="colo-lead f-serif">
            <Rich text={body} />
          </p>
        )}
        <div className="colo-cta-row">
          <ActionButton to={button1.to} label={button1.label} variant="solid" cursor="Book" />
          {button2 && <ActionButton to={button2.to} label={button2.label} variant="outline" cursor="Audit" />}
        </div>
        {secondaryLine && <p className="colo-secondary f-serif">{secondaryLine}</p>}
      </div>
    </section>
  );
}
