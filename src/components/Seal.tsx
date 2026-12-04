// Seals are cut in a Japanese face, so simplified brush forms map back to their traditional shapes.
const TRAD: Record<string, string> = { 书: '書', 笔: '筆', 云: '雲', 雾: '霧' };

/** A carved seal impression: obsidian block, glyph cut out in paper. */
export function Seal({ glyph, size = 'md', className = '' }: { glyph: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return (
    <span className={`seal seal-${size} ${className}`} aria-hidden>
      <span className="seal-in f-jp">{TRAD[glyph] ?? glyph}</span>
    </span>
  );
}

/** Printer's crop marks in the four corners of a sheet. */
export function Crops() {
  return (
    <div className="crops" aria-hidden>
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}
