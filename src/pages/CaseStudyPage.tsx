import { useEffect } from 'react';
import { setPageMeta } from '../lib/router';
import { caseStudies } from '../content';
import { InkEdge } from '../components/Opener';
import { ActionButton, ClosingCta, PageHero } from '../components/PagePrimitives';
import { Rich } from '../components/Rich';

export function CaseStudyPage({ slug }: { slug: string }) {
  const index = caseStudies.findIndex((c) => c.slug === slug);
  const cs = index >= 0 ? caseStudies[index] : caseStudies[0];
  const next = caseStudies[(Math.max(0, index) + 1) % caseStudies.length];

  useEffect(() => {
    setPageMeta(`${cs.title} | VRYKS Copy`, cs.metaDescription);
  }, [cs]);

  return (
    <>
      <PageHero
        eyebrow={`${cs.brandType} · ${cs.market} · ${cs.whatWeWrote}`}
        headline={cs.title}
        subheadline={cs.oneLineResult}
        theme="paper"
      />

      {/* Section 2 · Before */}
      <section className="sec sec-case-before" data-theme="ink">
        <div className="sec-inner sec-narrow">
          <span className="lbl muted-lbl">Section 02 · Before</span>
          <h2 className="sec-h2 f-display">
            <Rich text="What the old copy said." />
          </h2>
          <blockquote className="case-before-quote f-serif">{cs.beforeLine}</blockquote>
        </div>
      </section>

      <InkEdge from="ink" to="paper" seed={503} />

      {/* Sections 3 & 4 · Diagnosis & Decision */}
      <section className="sec sec-case-analysis" data-theme="paper">
        <div className="sec-inner">
          <div className="case-split">
            <article className="case-box">
              <span className="lbl muted-lbl">Section 03 · What Was Wrong</span>
              <p className="case-box-text f-display">{cs.whatWasWrong}</p>
            </article>
            <article className="case-box">
              <span className="lbl muted-lbl">Section 04 · What We Decided</span>
              <p className="case-box-text f-display">{cs.whatWeDecided}</p>
            </article>
          </div>
        </div>
      </section>

      {/* Section 5 · What We Wrote */}
      <section className="sec sec-case-wrote" data-theme="paper">
        <div className="sec-inner">
          <div className="sec-head-row">
            <span className="lbl muted-lbl">Section 05 · What We Wrote</span>
            <h2 className="sec-h2 f-display">
              <Rich text="Before and after, line by line." />
            </h2>
          </div>

          <div className="case-pieces">
            {cs.pieces.map((p) => (
              <div key={p.label} className="case-piece">
                <div className="case-piece-head lbl">{p.label}</div>
                <div className="case-piece-cols">
                  <div className="case-piece-col">
                    <span className="lbl muted-lbl">Before</span>
                    <p className="f-serif case-line-old">{p.before}</p>
                  </div>
                  <div className="case-piece-col">
                    <span className="lbl muted-lbl">After</span>
                    <p className="f-display case-line-new">{p.after}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6 · What Happened */}
      <section className="sec sec-case-metrics" data-theme="paper">
        <div className="sec-inner">
          <div className="sec-head-row">
            <span className="lbl muted-lbl">Section 06 · What Happened</span>
            <h2 className="sec-h2 f-display">
              <Rich text="Measured after launch." />
            </h2>
          </div>

          <div className="why-table-wrap">
            <table className="why-table case-table">
              <thead>
                <tr>
                  <th className="lbl">Metric</th>
                  <th className="lbl">Before</th>
                  <th className="lbl is-vryks-col">After</th>
                  <th className="lbl">Period</th>
                </tr>
              </thead>
              <tbody>
                {cs.metrics.map((m) => (
                  <tr key={m.metric}>
                    <th scope="row" className="f-display why-row-label">
                      {m.metric}
                    </th>
                    <td className="f-serif">{m.before}</td>
                    <td className="f-display is-vryks-col case-after-num">{m.after}</td>
                    <td className="f-serif">{m.period}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Section 7 · Client Testimonial */}
          <figure className="case-testimonial">
            <span className="lbl muted-lbl">Section 07 · Client Testimonial</span>
            <blockquote className="case-test-quote f-display">
              <Rich text={cs.testimonial.quote} />
            </blockquote>
            <figcaption className="lbl">
              {cs.testimonial.name} · {cs.testimonial.role}, {cs.testimonial.brand}
            </figcaption>
          </figure>

          <div className="case-next-row">
            <ActionButton to={`/work/${next.slug}`} label={`Next case: ${next.brandType}`} variant="outline" cursor="Next" />
          </div>
        </div>
      </section>

      <InkEdge from="paper" to="ink" seed={521} />

      <ClosingCta
        theme="ink"
        kicker="Section 08 · Start"
        headline="Want words that work *this* hard?"
        body="Bring the page you want rewritten to a 45-minute Working Session."
        button1={{ label: 'Book a Working Session', to: '/start' }}
        button2={{ label: 'Next case', to: `/work/${next.slug}` }}
      />
    </>
  );
}
