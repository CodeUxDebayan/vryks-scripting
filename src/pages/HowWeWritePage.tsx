import { useEffect } from 'react';
import { setPageMeta } from '../lib/router';
import { howWeWriteCopy, howWeWriteMeta } from '../content';
import { InkEdge } from '../components/Opener';
import { ClosingCta, PageHero } from '../components/PagePrimitives';
import { PlateStage, type StagePlateSub } from '../components/PlateStage';
import { Rich } from '../components/Rich';

const processStage: StagePlateSub = {
  kind: 'plate',
  id: 'how-process',
  folio: 1,
  numeral: 'Process · 01–07',
  title: 'Seven steps from *brief* to clean delivery.',
  kicker: 'Every step exists so nothing unverified or off-voice survives.',
  theme: 'paper',
  art: 'yong',
  glyphMode: 'center',
  plateNo: '02',
  frames: howWeWriteCopy.steps.map((s) => ({
    glyph: s.num,
    kind: 'latin',
    reading: `${s.num} · ${s.title}`,
    caption: s.text,
    invert: s.invert,
  })),
  beats: howWeWriteCopy.steps.map((s) => ({
    title: s.title,
    text: s.text,
    checks: s.checks,
  })),
};

export function HowWeWritePage() {
  useEffect(() => {
    setPageMeta(howWeWriteMeta.title, howWeWriteMeta.description);
  }, []);

  return (
    <>
      <PageHero
        eyebrow={howWeWriteCopy.hero.eyebrow}
        headline={howWeWriteCopy.hero.headline}
        subheadline={howWeWriteCopy.hero.subheadline}
        theme="paper"
      />

      <PlateStage sub={processStage} chapterTitle="How We Write" />

      <InkEdge from="paper" to="ink" seed={307} />

      <section className="sec sec-wont" data-theme="ink">
        <div className="sec-inner sec-narrow">
          <span className="lbl muted-lbl">Section 03 · Standards</span>
          <h2 className="sec-h2 f-display">
            <Rich text={howWeWriteCopy.wontDo.headline} />
          </h2>
          <ul className="wont-manifesto">
            {howWeWriteCopy.wontDo.items.map((item, idx) => (
              <li key={item} className="wont-row">
                <span className="lbl muted-lbl">0{idx + 1}</span>
                <span className="f-display wont-text">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <InkEdge from="ink" to="paper" seed={313} />

      <ClosingCta
        theme="paper"
        kicker="Working Session"
        headline={howWeWriteCopy.cta.headline}
        body={howWeWriteCopy.cta.body}
        button1={howWeWriteCopy.cta.button}
      />
    </>
  );
}
