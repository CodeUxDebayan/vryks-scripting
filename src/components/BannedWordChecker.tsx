import { Fragment, useMemo, useState } from 'react';
import { bannedWordsSection } from '../content';
import { ink } from '../lib/fluid';
import { ActionButton } from './PagePrimitives';
import { Rich } from './Rich';

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findBannedMatches(input: string, words: string[]) {
  const found: string[] = [];
  for (const w of words) {
    const pattern = new RegExp(`\\b${escapeRegex(w)}\\b`, 'i');
    if (pattern.test(input)) found.push(w);
  }
  return found;
}

function highlightText(input: string, words: string[]) {
  if (!input.trim() || words.length === 0) return input;
  const sorted = [...words].sort((a, b) => b.length - a.length).map(escapeRegex);
  const rx = new RegExp(`(\\b(?:${sorted.join('|')})\\b)`, 'gi');
  const parts = input.split(rx);
  return parts.map((part, idx) => {
    const isHit = words.some((w) => w.toLowerCase() === part.toLowerCase());
    return isHit ? (
      <mark key={idx} className="checker-hit">
        {part}
      </mark>
    ) : (
      <Fragment key={idx}>{part}</Fragment>
    );
  });
}

export function BannedWordChecker() {
  const [text, setText] = useState('');
  const [checkedText, setCheckedText] = useState<string | null>(null);

  const matches = useMemo(() => {
    if (checkedText === null) return [];
    return findBannedMatches(checkedText, bannedWordsSection.words);
  }, [checkedText]);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setCheckedText('');
      return;
    }
    setCheckedText(trimmed);
    ink.burst(window.innerWidth * 0.5, window.innerHeight * 0.55, 0.7);
  };

  const matchSet = useMemo(() => new Set(matches.map((m) => m.toLowerCase())), [matches]);

  return (
    <div className="banned-block">
      <div className="banned-head">
        <div>
          <span className="lbl muted-lbl">Banned list · QA gate</span>
          <h3 className="banned-title f-display">
            <Rich text={bannedWordsSection.subheadline} />
          </h3>
        </div>
        <p className="banned-body f-serif">{bannedWordsSection.body}</p>
      </div>

      <ul className="banned-words" aria-label="34 banned words">
        {bannedWordsSection.words.map((word) => {
          const isMatched = matchSet.has(word.toLowerCase());
          return (
            <li key={word} className={`banned-word f-serif${isMatched ? ' is-caught' : ''}`}>
              <span>{word}</span>
            </li>
          );
        })}
      </ul>

      <form className="checker" onSubmit={handleCheck}>
        <label htmlFor="banned-checker-input" className="checker-label lbl">
          {bannedWordsSection.checker.fieldLabel}
        </label>
        <textarea
          id="banned-checker-input"
          className="checker-textarea f-serif"
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={bannedWordsSection.checker.placeholder}
        />
        <div className="checker-actions">
          <button type="submit" className="btn-pill btn-pill-solid lbl" data-cursor="Check">
            <span>{bannedWordsSection.checker.button}</span>
          </button>
          {checkedText !== null && checkedText.length > 0 && (
            <button
              type="button"
              className="checker-clear lbl"
              onClick={() => {
                setText('');
                setCheckedText(null);
              }}
            >
              Clear
            </button>
          )}
        </div>

        {checkedText !== null && (
          <div className="checker-result" aria-live="polite">
            {checkedText.length === 0 ? (
              <p className="f-serif checker-msg">Paste a few lines of copy above first.</p>
            ) : matches.length > 0 ? (
              <>
                <p className="f-display checker-msg checker-msg-hit">
                  {matches.length} {bannedWordsSection.checker.foundSuffix}
                </p>
                <div className="checker-preview f-serif">{highlightText(checkedText, matches)}</div>
                <div className="checker-followup">
                  <ActionButton
                    to={bannedWordsSection.checker.followUpButton.to}
                    label={bannedWordsSection.checker.followUpButton.label}
                    variant="outline"
                    cursor="Audit"
                  />
                </div>
              </>
            ) : (
              <>
                <p className="f-display checker-msg">{bannedWordsSection.checker.noneFound}</p>
                <div className="checker-followup">
                  <ActionButton
                    to={bannedWordsSection.checker.followUpButton.to}
                    label={bannedWordsSection.checker.followUpButton.label}
                    variant="outline"
                    cursor="Audit"
                  />
                </div>
              </>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
