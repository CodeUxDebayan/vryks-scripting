export type Theme = 'paper' | 'ink';
export type ScriptKind = 'cjk' | 'wild' | 'jp' | 'deva' | 'latin';

export type Frame = {
  glyph: string;
  kind: ScriptKind;
  reading: string;
  caption: string;
  invert?: boolean;
};

export type Beat = {
  text: string;
  note?: string;
  margin?: string;
  marginKind?: ScriptKind;
};

export type PlateSub = {
  kind: 'plate';
  id: string;
  folio: number;
  numeral: string;
  title: string;
  kicker: string;
  theme: Theme;
  art: 'inkstone' | 'yong' | 'mountains' | 'latin';
  glyphMode: 'center' | 'corner' | 'none';
  turned?: boolean;
  plateNo: string;
  frames: Frame[];
  beats: Beat[];
};

export type MonumentSub = {
  kind: 'monument';
  id: string;
  folio: number;
  numeral: string;
  title: string;
  theme: Theme;
  art: 'ichi' | 'ghost';
  ghost?: string;
  text: string;
  foot: string;
};

export type ColophonSub = {
  kind: 'colophon';
  id: string;
  folio: number;
  numeral: string;
  title: string;
  theme: Theme;
  lead: string;
  meta: [string, string][];
  signature: string;
};

export const fontClass = (k?: ScriptKind) =>
  k === 'wild' ? 'f-wild' : k === 'jp' ? 'f-jp' : k === 'deva' ? 'f-deva' : k === 'latin' ? 'f-copper' : 'f-brush';
