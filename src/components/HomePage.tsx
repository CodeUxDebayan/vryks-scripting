import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { setPageMeta, Link } from '../lib/router';
import {
  homeAgitation,
  homeCta,
  homeFaqSection,
  homeFeatures,
  homeMeta,
  homeProblem,
  homeSocialProof,
  homeSolution,
  homeWhatWeWrite,
  homeWhyUs,
} from '../content';
import { BannedWordChecker } from './BannedWordChecker';
import { Hero } from './Hero';
import { Monument } from './Monument';
import { InkEdge } from './Opener';
import { ActionButton, ClosingCta } from './PagePrimitives';
import { PlateStage, type StagePlateSub } from './PlateStage';
import { Rich } from './Rich';
import { Seal } from './Seal';

const processPlate: StagePlateSub = {
  kind: 'plate',
  id: 'sec-solution',
  folio: 5,
  numeral: homeSolution.processSubheadline,
  title: homeSolution.headline,
  kicker: homeSolution.body,
  theme: 'paper',
  art: 'inkstone',
  glyphMode: 'center',
  plateNo: '01',
  frames: homeSolution.steps.map((s) => ({
    glyph: s.num,
    kind: 'latin',
    reading: `${s.num} · ${s.title}`,
    caption: s.text,
    invert: s.invert,
  })),
  beats: homeSolution.steps.map((s) => ({
    title: s.title,
    text: s.text,
    note: s.note,
  })),
  cta: homeSolution.button,
};

export function HomePage({ ready }: { ready: boolean }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const problemRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setPageMeta(homeMeta.title, homeMeta.description);
  }, []);

  useGSAP(
    () => {
      if (!problemRef.current) return;
      gsap.fromTo(
        problemRef.current.querySelectorAll('.problem-body .wi'),
        { opacity: 0.16, yPercent: 24 },
        {
          opacity: 1,
          yPercent: 0,
          stagger: 0.02,
          scrollTrigger: {
            trigger: problemRef.current,
            start: 'top 78%',
            end: 'top 35%',
            scrub: 0.7,
            onEnter: () => problemRef.current?.classList.add('is-marked'),
          },
        },
      );
    },
    { scope: problemRef },
  );

  const wEnter = (e: RPointerEvent<HTMLLIElement>) => {
    const inv = e.currentTarget.querySelector('.idx-inv');
    if (!inv) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 24;
    gsap.killTweensOf(inv);
    gsap.fromTo(inv, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)`, duration: 0.7, ease: 'power3.out' });
  };

  const wLeave = (e: RPointerEvent<HTMLLIElement>) => {
    const inv = e.currentTarget.querySelector('.idx-inv');
    if (!inv) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    gsap.killTweensOf(inv);
    gsap.to(inv, { clipPath: `circle(0px at ${x}px ${y}px)`, duration: 0.5, ease: 'power3.inOut' });
  };

  return (
    <>
      <Hero ready={ready} />

      {/* Section 2 · Social Proof */}
      <section className="sec sec-proof" id="sec-proof" data-theme="paper">
        <div className="sec-inner">
          <div className="sec-head-row">
            <span className="lbl muted-lbl">Section 02 · Social Proof</span>
            <h2 className="sec-h2 f-display">
              <Rich text={homeSocialProof.headline} />
            </h2>
          </div>

          <div className="logo-strip" aria-label="Client brands">
            {homeSocialProof.logos.map((logo) => (
              <span key={logo} className="logo-chip lbl">
                {logo}
              </span>
            ))}
          </div>

          <div className="testimonial-grid">
            {homeSocialProof.testimonials.map((t, idx) => (
              <figure key={idx} className="spec-card">
                <div className="spec-card-top lbl">
                  <span>Client note</span>
                  <span>0{idx + 1}</span>
                </div>
                <blockquote className="spec-card-quote f-serif">{t.quote}</blockquote>
                <figcaption className="spec-card-meta lbl">
                  {t.name} · {t.role}, {t.brand}
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="results-strip">
            {homeSocialProof.results.map((r, idx) => (
              <div key={idx} className="result-cell">
                <div className="result-num f-display">{r.number}</div>
                <div className="result-label lbl">{r.label}</div>
              </div>
            ))}
          </div>

          <div className="studio-strip">
            {homeSocialProof.studioStrip.map((s) => (
              <div key={s.number} className="studio-stat">
                <span className="studio-stat-num f-display">{s.number}</span>
                <span className="studio-stat-text f-serif">{s.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <InkEdge from="paper" to="ink" seed={17} />

      {/* Section 3 · Problem */}
      <section className="sec sec-problem" id="sec-problem" data-theme="ink" ref={problemRef}>
        <div className="sec-inner sec-narrow">
          <div className="sec-kicker lbl">
            <span>{homeProblem.kicker}</span>
            <span className="rule" />
          </div>
          <h2 className="problem-headline f-display">
            <Rich text={homeProblem.headline} />
          </h2>
          <p className="problem-body f-serif">
            <Rich text={homeProblem.body} />
          </p>
        </div>
      </section>

      {/* Section 4 · Agitation (Monument pinned sheet) */}
      <Monument
        sub={{
          id: 'sec-agitation',
          numeral: 'Section 04',
          title: 'The Cost',
          theme: 'ink',
          art: 'ichi',
          text: homeAgitation.headline,
          body: homeAgitation.body,
          foot: homeAgitation.foot,
        }}
      />

      <InkEdge from="ink" to="paper" seed={31} />

      {/* Section 5 · Solution & 6-Step Process (PlateStage) */}
      <PlateStage sub={processPlate} chapterTitle="VRYKS Process" />

      {/* Section 6 · Key Features, What We Write & 34 Banned Words */}
      <section className="sec sec-features" id="sec-features" data-theme="paper">
        <div className="sec-inner">
          <div className="sec-head-row">
            <span className="lbl muted-lbl">Section 06 · Craft & Discipline</span>
            <h2 className="sec-h2 f-display">
              <Rich text={homeFeatures.headline} />
            </h2>
          </div>

          <div className="features-grid">
            {homeFeatures.items.map((item, i) => (
              <article key={item.title} className="feature-cell">
                <span className="lbl muted-lbl">0{i + 1}</span>
                <h3 className="feature-title f-display">{item.title}</h3>
                <p className="feature-body f-serif">{item.body}</p>
              </article>
            ))}
          </div>

          <div className="home-www">
            <div className="home-www-head">
              <h3 className="sec-h3 f-display">
                <Rich text={homeWhatWeWrite.subheadline} />
              </h3>
              <ActionButton to={homeWhatWeWrite.button.to} label={homeWhatWeWrite.button.label} variant="outline" cursor="Services" />
            </div>

            <ul className="idx idx-wide">
              {homeWhatWeWrite.items.map((item) => (
                <li
                  key={item.code}
                  className="idx-row is-visible"
                  data-cursor="Explore"
                  onPointerEnter={wEnter}
                  onPointerLeave={wLeave}
                >
                  <Link to="/what-we-write" className="idx-btn">
                    <div className="idx-layer idx-layer-www">
                      <span className="idx-num f-display">{item.code}</span>
                      <span className="idx-title f-display">{item.title}</span>
                      <span className="idx-desc f-serif">{item.desc}</span>
                      <span className="idx-folio lbl">Read →</span>
                    </div>
                  </Link>
                  <div className="idx-layer idx-layer-www idx-inv" aria-hidden>
                    <span className="idx-num f-display">{item.code}</span>
                    <span className="idx-title f-display">{item.title}</span>
                    <span className="idx-desc f-serif">{item.desc}</span>
                    <span className="idx-folio lbl">Read →</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <InkEdge from="paper" to="ink" seed={47} />

      <section className="sec sec-banned" id="sec-banned" data-theme="ink">
        <div className="sec-inner">
          <BannedWordChecker />
        </div>
      </section>

      <InkEdge from="ink" to="paper" seed={63} />

      {/* Section 7 · Why Us */}
      <section className="sec sec-why" id="sec-why" data-theme="paper">
        <div className="sec-inner">
          <div className="sec-head-row">
            <span className="lbl muted-lbl">Section 07 · Why Us</span>
            <h2 className="sec-h2 f-display">
              <Rich text={homeWhyUs.headline} />
            </h2>
          </div>

          <div className="why-table-wrap">
            <table className="why-table">
              <thead>
                <tr>
                  <th className="lbl">Criterion</th>
                  {homeWhyUs.columns.map((col, idx) => (
                    <th key={col} className={`lbl${idx === 3 ? ' is-vryks-col' : ''}`}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {homeWhyUs.rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="f-display why-row-label">
                      {row.label}
                    </th>
                    {row.values.map((val, idx) => (
                      <td key={idx} className={`f-serif${idx === 3 ? ' is-vryks-col' : ''}`}>
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="why-callouts">
            <div className="why-card">
              <Seal glyph="人" size="sm" />
              <h3 className="why-card-title f-display">{homeWhyUs.callouts.directorTitle}</h3>
              <p className="f-serif why-card-body">{homeWhyUs.callouts.directorBody}</p>
            </div>
            <div className="why-card">
              <span className="lbl muted-lbl">Red lines</span>
              <h3 className="why-card-title f-display">{homeWhyUs.callouts.wontTitle}</h3>
              <ul className="why-wont-list f-serif">
                {homeWhyUs.callouts.wontList.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
            <div className="why-card">
              <span className="lbl muted-lbl">Who we work with</span>
              <h3 className="why-card-title f-display">{homeWhyUs.callouts.forTitle}</h3>
              <p className="f-serif why-card-body">{homeWhyUs.callouts.forBody}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8 · FAQs Preview */}
      <section className="sec sec-faq" id="sec-faq" data-theme="paper">
        <div className="sec-inner sec-narrow">
          <div className="home-www-head">
            <div>
              <span className="lbl muted-lbl">Section 08 · Questions</span>
              <h2 className="sec-h2 f-display">
                <Rich text={homeFaqSection.headline} />
              </h2>
            </div>
            <ActionButton to={homeFaqSection.button.to} label={homeFaqSection.button.label} variant="outline" cursor="FAQ" />
          </div>

          <div className="faq-list">
            {homeFaqSection.items.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`faq-item${isOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-q"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    <span className="f-display">{item.q}</span>
                    <span className="faq-plus lbl">{isOpen ? '—' : '+'}</span>
                  </button>
                  {isOpen && <p className="faq-a f-serif">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <InkEdge from="paper" to="ink" seed={89} />

      {/* Section 9 · CTA */}
      <ClosingCta
        id="sec-cta"
        theme="ink"
        kicker="Section 09 · Start"
        headline={homeCta.headline}
        body={homeCta.body}
        button1={homeCta.button1}
        secondaryLine={homeCta.secondaryLine}
        button2={homeCta.button2}
      />
    </>
  );
}
