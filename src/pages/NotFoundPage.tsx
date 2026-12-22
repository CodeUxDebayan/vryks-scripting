import { useEffect } from 'react';
import { setPageMeta } from '../lib/router';
import { notFoundCopy } from '../content';
import { ActionButton } from '../components/PagePrimitives';
import { Rich } from '../components/Rich';
import { Crops, Seal } from '../components/Seal';

export function NotFoundPage() {
  useEffect(() => {
    setPageMeta(notFoundCopy.metaTitle, notFoundCopy.metaDescription, { noindex: true });
  }, []);

  return (
    <section className="not-found" data-theme="paper">
      <Crops />
      <div className="not-found-inner">
        <Seal glyph="無" size="md" />
        <span className="lbl muted-lbl">404</span>
        <h1 className="not-found-title f-display">
          <Rich text={notFoundCopy.headline} />
        </h1>
        <p className="not-found-body f-serif">{notFoundCopy.body}</p>
        <ActionButton to={notFoundCopy.button.to} label={notFoundCopy.button.label} variant="solid" cursor="Home" />
      </div>
    </section>
  );
}
