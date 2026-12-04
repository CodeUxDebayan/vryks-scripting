import { Fragment } from 'react';

type Kind = 'txt' | 'em' | 'u' | 'o' | 's' | 'hl' | 'fl';
type Tok = { k: Kind; t: string };

const RE = /(\*[^*]+\*|__[^_]+__|\(\([^)]+\)\)|~~[^~]+~~|==[^=]+==|\^\^[^^]+\^\^)/g;

function parse(s: string): Tok[] {
  return s
    .split(RE)
    .filter(Boolean)
    .map((p): Tok => {
      if (p.length > 2 && p.startsWith('*') && p.endsWith('*')) return { k: 'em', t: p.slice(1, -1) };
      if (p.startsWith('__') && p.endsWith('__')) return { k: 'u', t: p.slice(2, -2) };
      if (p.startsWith('((') && p.endsWith('))')) return { k: 'o', t: p.slice(2, -2) };
      if (p.startsWith('~~') && p.endsWith('~~')) return { k: 's', t: p.slice(2, -2) };
      if (p.startsWith('==') && p.endsWith('==')) return { k: 'hl', t: p.slice(2, -2) };
      if (p.startsWith('^^') && p.endsWith('^^')) return { k: 'fl', t: p.slice(2, -2) };
      return { k: 'txt', t: p };
    });
}

/** Splits text into word spans so each can be revealed independently. */
export function Words({ t }: { t: string }) {
  const parts = t.split(/(\s+)/);
  return (
    <>
      {parts.map((p, i) =>
        p === '' ? null : /^\s+$/.test(p) ? (
          <Fragment key={i}> </Fragment>
        ) : (
          <span className="w" key={i}>
            <span className="wi">{p}</span>
          </span>
        ),
      )}
    </>
  );
}

const SCRAWL: Record<'u' | 'o' | 's' | 'fl', { vb: string; d: string }> = {
  u: { vb: '0 0 200 24', d: 'M3 9C40 4 90 13 140 8S190 7 197 10M14 18C60 13 120 20 186 15' },
  o: {
    vb: '0 0 200 80',
    d: 'M124 6C60 1 6 16 6 40C6 66 70 77 122 74C172 71 197 56 194 35C191 13 150 3 92 8C70 10 52 15 40 21',
  },
  s: { vb: '0 0 200 24', d: 'M2 15C50 10 120 17 198 8' },
  fl: { vb: '0 0 200 40', d: 'M4 10C40 30 70 34 100 20C120 10 118 2 108 6C96 12 110 34 150 30C172 28 188 20 198 12' },
};

export function Scrawl({ kind }: { kind: 'u' | 'o' | 's' | 'fl' }) {
  const s = SCRAWL[kind];
  return (
    <svg className={`mk-svg mk-svg-${kind}`} viewBox={s.vb} preserveAspectRatio="none" aria-hidden>
      <path d={s.d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} data-mark-path="" />
    </svg>
  );
}

function TokView({ tk }: { tk: Tok }) {
  switch (tk.k) {
    case 'em':
      return (
        <em className="w-em">
          <Words t={tk.t} />
        </em>
      );
    case 'hl':
      return (
        <span className="mk mk-hl">
          <Words t={tk.t} />
        </span>
      );
    case 'u':
    case 'o':
    case 's':
    case 'fl':
      return (
        <span className={`mk mk-${tk.k}`}>
          <Words t={tk.t} />
          <Scrawl kind={tk.k} />
        </span>
      );
    default:
      return <Words t={tk.t} />;
  }
}

/** Renders codex copy: inline marks become live scribbles, line breaks become turned lines. */
export function Rich({ text }: { text: string }) {
  const lines = text.split('\n');
  if (lines.length === 1)
    return (
      <>
        {parse(text).map((tk, i) => (
          <TokView tk={tk} key={i} />
        ))}
      </>
    );
  return (
    <>
      {lines.map((ln, li) => (
        <span className="ln" key={li}>
          {parse(ln).map((tk, i) => (
            <TokView tk={tk} key={i} />
          ))}
        </span>
      ))}
    </>
  );
}
