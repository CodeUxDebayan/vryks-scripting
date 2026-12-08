import { useEffect, useMemo, useState } from 'react';
import { Link, setPageMeta } from '../lib/router';
import { caseStudies, openingLines, workCopy, workFilters, workMeta, type OpeningLine, type WorkFilter } from '../content';
import { InkEdge } from '../components/Opener';
import { ClosingCta, PageHero } from '../components/PagePrimitives';
import { Rich } from '../components/Rich';

export function WorkPage() {
  const [filter, setFilter] = useState<WorkFilter>('All writing');
  const [reading, setReading] = useState<OpeningLine | null>(null);

  useEffect(() => {
    setPageMeta(workMeta.title, workMeta.description);
  }, []);

  useEffect(() => {
    if (!reading) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReading(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reading]);

  const visibleLines = useMemo(() => {
    if (filter === 'All writing') return openingLines;
    return openingLines.filter((item) => item.format === filter || item.secondaryTag === filter);
  }, [filter]);

  return (
    <>
      <PageHero
        eyebrow={workCopy.hero.eyebrow}
        headline={workCopy.hero.headline}
        subheadline={workCopy.hero.subheadline}
        theme="paper"
      />

      {/* Section 2 · Opening Lines */}
      <section className="sec sec-openers" data-theme="paper">
        <div className="sec-inner">
          <div className="work-filter-bar">
            <span className="lbl muted-lbl">{workCopy.openingLinesLabel}</span>
            <div className="work-filter-controls" role="group" aria-label="Show me">
              <span className="lbl work-filter-prefix">Show me:</span>
              {workFilters.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className={`chip lbl${filter === opt ? ' is-active' : ''}`}
                  onClick={() => setFilter(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {visibleLines.length === 0 ? (
            <div className="work-empty">
              <p className="f-display work-empty-title">No public {filter.toLowerCase()} excerpts posted here yet.</p>
              <p className="f-serif work-empty-body">
                Much of this category is under client confidentiality—book a Working Session and we will walk you through live samples on the call.
              </p>
              <button type="button" className="btn-pill btn-pill-outline lbl" onClick={() => setFilter('All writing')}>
                Show all writing
              </button>
            </div>
          ) : (
            <div className="opener-grid">
              {visibleLines.map((item) => (
                <article key={item.id} className="opener-card">
                  <div className="opener-meta lbl">
                    <span>{item.format}</span>
                    {item.secondaryTag && <span>{item.secondaryTag}</span>}
                  </div>
                  <h2 className="opener-line f-display">“{item.line}”</h2>
                  <button
                    type="button"
                    className="opener-read lbl"
                    data-cursor="Read"
                    onClick={() => setReading(item)}
                  >
                    Read it in full →
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <InkEdge from="paper" to="ink" seed={401} />

      {/* Section 3 · Case Studies */}
      <section className="sec sec-cases" data-theme="ink">
        <div className="sec-inner">
          <div className="sec-head-row">
            <span className="lbl muted-lbl">Section 03 · {workCopy.caseStudiesLabel}</span>
            <h2 className="sec-h2 f-display">
              <Rich text="What happened after the words went live." />
            </h2>
          </div>

          <div className="cases-grid">
            {caseStudies.map((cs) => (
              <Link key={cs.slug} to={`/work/${cs.slug}`} className="case-card" data-cursor="Case">
                <div className="case-card-top lbl">
                  <span>{cs.brandType}</span>
                  <span>{cs.market}</span>
                </div>
                <div className="case-card-metric f-display">{cs.keyNumber}</div>
                <h3 className="case-card-title f-display">{cs.title}</h3>
                <p className="case-card-result f-serif">{cs.oneLineResult}</p>
                <div className="case-card-foot lbl">
                  <span>{cs.whatWeWrote}</span>
                  <span>Read case →</span>
                </div>
              </Link>
            ))}
          </div>

          <p className="cases-note f-serif">{workCopy.confidentialityNote}</p>
        </div>
      </section>

      <InkEdge from="ink" to="paper" seed={409} />

      <ClosingCta
        theme="paper"
        kicker="Next"
        headline={workCopy.cta.headline}
        body={workCopy.cta.body}
        button1={workCopy.cta.button}
      />

      {reading && (
        <div className="reading-backdrop" onClick={() => setReading(null)} role="dialog" aria-modal="true" aria-label={reading.fullTitle}>
          <div className="reading-sheet" data-theme="paper" onClick={(e) => e.stopPropagation()}>
            <div className="reading-top lbl">
              <span>{reading.format}</span>
              <button type="button" className="reading-close lbl" onClick={() => setReading(null)}>
                Close [Esc]
              </button>
            </div>
            <h2 className="reading-title f-display">{reading.fullTitle}</h2>
            <div className="reading-body">
              {reading.body.map((p, idx) => (
                <p key={idx} className="f-serif">
                  {p}
                </p>
              ))}
            </div>
            <p className="reading-note lbl">{reading.note}</p>
          </div>
        </div>
      )}
    </>
  );
}
