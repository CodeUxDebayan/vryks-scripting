import { useEffect } from 'react';
import { setPageMeta } from '../lib/router';
import { workWithUsCopy, workWithUsMeta } from '../content';
import { InkEdge } from '../components/Opener';
import { ClosingCta, PageHero } from '../components/PagePrimitives';
import { Rich } from '../components/Rich';
import { Seal } from '../components/Seal';

export function WorkWithUsPage() {
  useEffect(() => {
    setPageMeta(workWithUsMeta.title, workWithUsMeta.description);
  }, []);

  return (
    <>
      <PageHero
        eyebrow={workWithUsCopy.hero.eyebrow}
        headline={workWithUsCopy.hero.headline}
        subheadline={workWithUsCopy.hero.subheadline}
        theme="paper"
      />

      {/* Section 2 · Engagement Models */}
      <section className="sec sec-models" data-theme="paper">
        <div className="sec-inner">
          <div className="models-grid">
            {workWithUsCopy.models.map((m) => (
              <article key={m.name} className="model-card">
                <div className="model-top lbl">
                  <span>{m.num}</span>
                  <Seal glyph="手" size="sm" />
                </div>
                <h2 className="model-name f-display">{m.name}</h2>
                <p className="model-line f-copper">{m.line}</p>
                <p className="model-body f-serif">{m.body}</p>
                <ul className="model-bullets f-serif">
                  {m.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <InkEdge from="paper" to="ink" seed={607} />

      {/* Section 3 · Pricing */}
      <section className="sec sec-pricing" data-theme="ink">
        <div className="sec-inner sec-narrow">
          <span className="lbl muted-lbl">Section 03 · Pricing</span>
          <h2 className="sec-h2 f-display">
            <Rich text={workWithUsCopy.pricing.headline} />
          </h2>
          <p className="pricing-body f-serif">{workWithUsCopy.pricing.body}</p>
        </div>
      </section>

      <InkEdge from="ink" to="paper" seed={619} />

      <ClosingCta
        theme="paper"
        kicker="Working Session"
        headline={workWithUsCopy.cta.headline}
        body={workWithUsCopy.cta.body}
        button1={workWithUsCopy.cta.button}
      />
    </>
  );
}
