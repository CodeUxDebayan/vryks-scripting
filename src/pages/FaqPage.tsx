import { useEffect, useState } from 'react';
import { setPageMeta } from '../lib/router';
import { faqItems, faqMeta, faqPageCopy } from '../content';
import { InkEdge } from '../components/Opener';
import { ClosingCta, PageHero } from '../components/PagePrimitives';

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    setPageMeta(faqMeta.title, faqMeta.description);
  }, []);

  return (
    <>
      <PageHero
        eyebrow={faqPageCopy.hero.eyebrow}
        headline={faqPageCopy.hero.headline}
        theme="paper"
      />

      <section className="sec sec-faq-all" data-theme="paper">
        <div className="sec-inner sec-narrow">
          <div className="faq-list">
            {faqItems.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className={`faq-item${isOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-q"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                  >
                    <span className="f-display">
                      <span className="faq-num lbl">{String(idx + 1).padStart(2, '0')}</span>
                      {item.q}
                    </span>
                    <span className="faq-plus lbl">{isOpen ? '—' : '+'}</span>
                  </button>
                  {isOpen && <p className="faq-a f-serif">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <InkEdge from="paper" to="ink" seed={701} />

      <ClosingCta
        theme="ink"
        kicker="Still wondering?"
        headline={faqPageCopy.cta.headline}
        body={faqPageCopy.cta.body}
        button1={faqPageCopy.cta.button}
      />
    </>
  );
}
