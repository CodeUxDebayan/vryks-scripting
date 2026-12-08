import { useEffect, useState } from 'react';
import { setPageMeta } from '../lib/router';
import { ink } from '../lib/fluid';
import { startCopy, startMeta } from '../content';
import { InkEdge } from '../components/Opener';
import { PageHero } from '../components/PagePrimitives';
import { Rich } from '../components/Rich';

function looksLikeValidUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const u = new URL(candidate);
    return u.hostname.includes('.') && !u.hostname.startsWith('.') && !u.hostname.endsWith('.');
  } catch {
    return false;
  }
}

function looksLikeValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function StartPage({ initialMode = 'session' }: { initialMode?: 'session' | 'audit' }) {
  const [mode, setMode] = useState<'session' | 'audit'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [brand, setBrand] = useState('');
  const [needs, setNeeds] = useState<string[]>([]);
  const [pieceLink, setPieceLink] = useState('');
  const [pasteMode, setPasteMode] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [budget, setBudget] = useState('');
  const [notes, setNotes] = useState('');
  const [emailError, setEmailError] = useState('');
  const [linkError, setLinkError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setPageMeta(startMeta.title, startMeta.description);
  }, []);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const toggleNeed = (option: string) => {
    setNeeds((prev) => (prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let valid = true;

    if (!looksLikeValidEmail(email)) {
      setEmailError(startCopy.form.errorMissingEmail);
      valid = false;
    } else {
      setEmailError('');
    }

    if (!pasteMode && pieceLink.trim() && !looksLikeValidUrl(pieceLink)) {
      setLinkError(startCopy.form.errorBrokenLink);
      valid = false;
    } else {
      setLinkError('');
    }

    if (!valid) return;

    ink.burst(window.innerWidth / 2, window.innerHeight / 2, 1.0);
    setSubmitted(true);
  };

  const switchToAudit = () => {
    setMode('audit');
    setSubmitted(false);
    const formEl = document.getElementById('start-form');
    formEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <PageHero
        eyebrow={startCopy.hero.eyebrow}
        headline={startCopy.hero.headline}
        subheadline={startCopy.hero.subheadline}
        theme="paper"
      />

      {/* Section 2 · What Happens */}
      <section className="sec sec-what-happens" data-theme="paper">
        <div className="sec-inner">
          <div className="happens-grid">
            {startCopy.whatHappens.map((w, i) => (
              <div key={w.step} className="happens-cell">
                <span className="lbl muted-lbl">0{i + 1} · {w.step}</span>
                <p className="f-serif happens-text">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3 · Form */}
      <section className="sec sec-start-form" id="start-form" data-theme="paper">
        <div className="sec-inner sec-narrow">
          <div className="start-mode-tabs">
            <button
              type="button"
              className={`chip lbl${mode === 'session' ? ' is-active' : ''}`}
              onClick={() => {
                setMode('session');
                setSubmitted(false);
              }}
            >
              Book a Working Session
            </button>
            <button
              type="button"
              className={`chip lbl${mode === 'audit' ? ' is-active' : ''}`}
              onClick={() => {
                setMode('audit');
                setSubmitted(false);
              }}
            >
              Free Brand Audit
            </button>
          </div>

          <h2 className="sec-h2 f-display">
            <Rich text={mode === 'audit' ? startCopy.form.auditHeadline : startCopy.form.headline} />
          </h2>
          {mode === 'audit' && <p className="f-serif start-audit-lead">{startCopy.form.auditNote}</p>}

          {submitted ? (
            <div className="form-confirm" role="status">
              <span className="lbl muted-lbl">Received</span>
              <p className="f-display form-confirm-msg">
                {mode === 'audit' ? startCopy.form.auditConfirmation : startCopy.form.confirmation}
              </p>
              <button
                type="button"
                className="btn-pill btn-pill-outline lbl"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setBrand('');
                  setNeeds([]);
                  setPieceLink('');
                  setPastedText('');
                  setBudget('');
                  setNotes('');
                }}
              >
                Send another brief
              </button>
            </div>
          ) : (
            <form className="start-form" onSubmit={handleSubmit} noValidate>
              <div className="form-row-2">
                <div className="field">
                  <label htmlFor="f-name" className="lbl">
                    Your name
                  </label>
                  <input
                    id="f-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Priya Sen"
                  />
                </div>

                <div className="field">
                  <label htmlFor="f-email" className="lbl">
                    Work email
                  </label>
                  <input
                    id="f-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    placeholder="you@company.com"
                    aria-invalid={!!emailError}
                  />
                  <span className="field-helper f-serif">We'll send the invite here.</span>
                  {emailError && (
                    <span className="field-error lbl" role="alert">
                      {emailError}
                    </span>
                  )}
                </div>
              </div>

              <div className="field">
                <label htmlFor="f-brand" className="lbl">
                  Brand name and website
                </label>
                <input
                  id="f-brand"
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Acme Studio · https://acme.com"
                />
              </div>

              <div className="field">
                <span className="lbl">What needs writing?</span>
                <div className="chip-group" role="group" aria-label="What needs writing">
                  {startCopy.form.needsOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`chip lbl${needs.includes(opt) ? ' is-active' : ''}`}
                      onClick={() => toggleNeed(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <div className="field-label-split">
                  <label htmlFor="f-piece" className="lbl">
                    {pasteMode ? 'Paste the piece you’re least happy with' : "Link to the piece you're least happy with"}
                  </label>
                  <button
                    type="button"
                    className="field-toggle lbl"
                    onClick={() => {
                      setPasteMode((v) => !v);
                      setLinkError('');
                    }}
                  >
                    {pasteMode ? 'Use a link instead' : 'Paste text instead'}
                  </button>
                </div>

                {pasteMode ? (
                  <textarea
                    id="f-piece"
                    rows={4}
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    placeholder="Paste your homepage headline, script, or bio…"
                  />
                ) : (
                  <input
                    id="f-piece"
                    type="url"
                    value={pieceLink}
                    onChange={(e) => {
                      setPieceLink(e.target.value);
                      if (linkError) setLinkError('');
                    }}
                    placeholder="https://yourbrand.com/worst-page"
                    aria-invalid={!!linkError}
                  />
                )}
                <span className="field-helper f-serif">Optional, but it helps us prepare</span>
                {linkError && (
                  <span className="field-error lbl" role="alert">
                    {linkError}
                  </span>
                )}
              </div>

              {mode === 'session' && (
                <div className="field">
                  <label htmlFor="f-budget" className="lbl">
                    Project or monthly budget
                  </label>
                  <select id="f-budget" value={budget} onChange={(e) => setBudget(e.target.value)}>
                    <option value="">Select a range</option>
                    {startCopy.form.budgetOptions.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="field">
                <label htmlFor="f-notes" className="lbl">
                  Anything else we should know?
                </label>
                <textarea
                  id="f-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Deadlines, launches, markets, or the one thing you refuse to sound like."
                />
              </div>

              <div className="form-submit-row">
                <button type="submit" className="btn-pill btn-pill-solid lbl" data-cursor="Send">
                  <span>{mode === 'audit' ? startCopy.form.auditSubmitButton : startCopy.form.submitButton}</span>
                  <svg viewBox="0 0 24 24" className="btn-arrow" aria-hidden>
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      <InkEdge from="paper" to="ink" seed={809} />

      {/* Section 4 · Alternative */}
      <section className="sec sec-start-alt" data-theme="ink">
        <div className="sec-inner sec-narrow">
          <span className="lbl muted-lbl">Alternative</span>
          <h2 className="sec-h2 f-display">
            <Rich text={startCopy.alternative.headline} />
          </h2>
          <p className="f-serif start-alt-body">{startCopy.alternative.body}</p>
          <button type="button" className="btn-pill btn-pill-outline lbl" onClick={switchToAudit} data-cursor="Audit">
            <span>{startCopy.alternative.button}</span>
          </button>
        </div>
      </section>
    </>
  );
}
