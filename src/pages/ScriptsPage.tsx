import { useEffect, useState } from 'react';
import { setPageMeta } from '../lib/router';
import { scriptsCopy, scriptsMeta } from '../content';
import { InkEdge } from '../components/Opener';
import { ActionButton, ClosingCta, PageHero } from '../components/PagePrimitives';
import { Rich } from '../components/Rich';
import { Seal } from '../components/Seal';

export function ScriptsPage() {
  const [activeBeat, setActiveBeat] = useState(0);

  useEffect(() => {
    setPageMeta(scriptsMeta.title, scriptsMeta.description);
  }, []);

  const current = scriptsCopy.sample.rows[activeBeat] ?? scriptsCopy.sample.rows[0];

  return (
    <>
      <PageHero
        eyebrow={scriptsCopy.hero.eyebrow}
        headline={scriptsCopy.hero.headline}
        subheadline={scriptsCopy.hero.subheadline}
        theme="ink"
      >
        <ActionButton to={scriptsCopy.hero.button.to} label={scriptsCopy.hero.button.label} variant="solid" cursor="Brief" />
      </PageHero>

      <InkEdge from="ink" to="paper" seed={203} />

      {/* Section 2 · Script Sample */}
      <section className="sec sec-script-sample" data-theme="paper">
        <div className="sec-inner">
          <div className="sec-head-row">
            <span className="lbl muted-lbl">Section 02 · Script Sample</span>
            <h2 className="sec-h2 f-display">
              <Rich text={scriptsCopy.sample.headline} />
            </h2>
            <p className="sec-lead f-serif">{scriptsCopy.sample.body}</p>
          </div>

          <div className="script-specimen">
            <div className="script-specimen-top lbl">
              <span>Reel Script Excerpt · Click a beat to preview on-screen frame</span>
              <span>Time · VO · On screen · Visual</span>
            </div>

            <div className="script-preview-stage" data-theme="ink">
              <div className="script-preview-meta lbl">
                <span>Beat {current.time}</span>
                <span>On-screen frame</span>
              </div>
              <div className="script-preview-title f-display">{current.onScreen}</div>
              <p className="script-preview-visual f-serif">{current.visual}</p>
            </div>

            <div className="script-table-wrap">
              <table className="script-table">
                <thead>
                  <tr>
                    {scriptsCopy.sample.columns.map((c) => (
                      <th key={c} className="lbl">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {scriptsCopy.sample.rows.map((row, idx) => (
                    <tr
                      key={row.time}
                      className={activeBeat === idx ? 'is-active-beat' : undefined}
                      onClick={() => setActiveBeat(idx)}
                      data-cursor="Beat"
                    >
                      <td className="lbl script-time">{row.time}</td>
                      <td className="f-serif script-vo">{row.vo}</td>
                      <td className="f-display script-onscreen">{row.onScreen}</td>
                      <td className="f-serif script-visual">{row.visual}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3 · What We Script */}
      <section className="sec sec-what-script" data-theme="paper">
        <div className="sec-inner">
          <div className="sec-head-row">
            <span className="lbl muted-lbl">Section 03 · Formats</span>
            <h2 className="sec-h2 f-display">
              <Rich text={scriptsCopy.whatWeScript.headline} />
            </h2>
          </div>

          <div className="formats-grid">
            {scriptsCopy.whatWeScript.formats.map((f, i) => (
              <article key={f.title} className="format-cell">
                <span className="lbl muted-lbl">0{i + 1}</span>
                <h3 className="format-title f-display">{f.title}</h3>
                <p className="format-body f-serif">{f.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <InkEdge from="paper" to="ink" seed={211} />

      {/* Section 4 · How We Write For Video */}
      <section className="sec sec-video-rules" data-theme="ink">
        <div className="sec-inner">
          <div className="sec-head-row">
            <span className="lbl muted-lbl">Section 04 · Video Craft</span>
            <h2 className="sec-h2 f-display">
              <Rich text={scriptsCopy.howWeWrite.headline} />
            </h2>
          </div>

          <div className="rules-list">
            {scriptsCopy.howWeWrite.rules.map((r, i) => (
              <article key={r.title} className="rule-row">
                <span className="rule-num f-display">0{i + 1}</span>
                <h3 className="rule-title f-display">{r.title}</h3>
                <p className="rule-body f-serif">{r.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <InkEdge from="ink" to="paper" seed={223} />

      {/* Section 5 · From Script to Screen */}
      <ClosingCta
        theme="paper"
        kicker="From Script to Screen"
        headline={scriptsCopy.cta.headline}
        body={scriptsCopy.cta.body}
        button1={scriptsCopy.cta.button}
      />
      <div style={{ display: 'none' }}>
        <Seal glyph="幕" size="sm" />
      </div>
    </>
  );
}
