import { useEffect } from 'react';
import { setPageMeta } from '../lib/router';
import { whatWeWriteCopy, whatWeWriteMeta } from '../content';
import { InkEdge } from '../components/Opener';
import { ActionButton, ClosingCta, PageHero } from '../components/PagePrimitives';

export function WhatWeWritePage() {
  useEffect(() => {
    setPageMeta(whatWeWriteMeta.title, whatWeWriteMeta.description);
  }, []);

  return (
    <>
      <PageHero
        eyebrow={whatWeWriteCopy.hero.eyebrow}
        headline={whatWeWriteCopy.hero.headline}
        subheadline={whatWeWriteCopy.hero.subheadline}
        theme="paper"
      />

      <section className="sec sec-services" data-theme="paper">
        <div className="sec-inner">
          <div className="service-plates">
            {whatWeWriteCopy.services.map((s) => (
              <article key={s.num} className="service-plate">
                <div className="service-plate-top lbl">
                  <span>
                    {s.num} · {s.name}
                  </span>
                  <span>Discipline</span>
                </div>
                <div className="service-plate-grid">
                  <div className="service-plate-main">
                    <h2 className="service-plate-headline f-display">{s.headline}</h2>
                    {s.button && (
                      <div className="service-plate-btn">
                        <ActionButton to={s.button.to} label={s.button.label} variant="outline" cursor="Scripts" />
                      </div>
                    )}
                  </div>
                  <div className="service-plate-meta">
                    <div className="service-meta-block">
                      <span className="lbl muted-lbl">Includes</span>
                      <p className="f-serif service-includes">{s.includes.join(' · ')}</p>
                    </div>
                    <div className="service-meta-block">
                      <span className="lbl muted-lbl">The job</span>
                      <p className="f-serif service-job">{s.job}</p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <InkEdge from="paper" to="ink" seed={101} />

      <ClosingCta
        theme="ink"
        kicker="Next Step"
        headline={whatWeWriteCopy.cta.headline}
        body={whatWeWriteCopy.cta.body}
        button1={whatWeWriteCopy.cta.button}
      />
    </>
  );
}
