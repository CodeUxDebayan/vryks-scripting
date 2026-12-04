/**
 * All copy for the codex. Placeholder storytelling, meant to be rewritten.
 * Inline marks (never rendered as symbols):
 *   *word*        script emphasis in copperplate
 *   __words__     hand-drawn underline
 *   ((words))     hand-drawn circle
 *   ~~words~~     scrawled strike
 *   ==words==     inverted marker highlight
 *   ^^words^^     flourish beneath
 *   a line break  starts a new turned line
 */
export type Theme = 'paper' | 'ink';
export type ScriptKind = 'cjk' | 'wild' | 'jp' | 'deva' | 'latin';

export type Frame = { glyph: string; kind: ScriptKind; reading: string; caption: string; invert?: boolean };
export type Beat = { text: string; note?: string; margin?: string; marginKind?: ScriptKind };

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

export type Panel =
  | { type: 'title'; kicker: string; title: string; lead: string }
  | { type: 'glyph'; glyph: string; kind: ScriptKind; reading: string; gloss: string; text: string }
  | { type: 'specimen'; word: string; hand: 'copper' | 'pen' | 'brush'; no: string; meta: [string, string][]; caption: string }
  | { type: 'quote'; text: string; by: string }
  | { type: 'verse'; columns: string[]; translation: string; by: string };

export type CorridorSub = {
  kind: 'corridor';
  id: string;
  folio: number;
  numeral: string;
  title: string;
  theme: Theme;
  backdrop?: 'mountains';
  panels: Panel[];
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

export type Sub = PlateSub | CorridorSub | MonumentSub | ColophonSub;

export type Chapter = {
  id: string;
  n: number;
  numeral: string;
  title: string;
  glyph: string;
  preview: string;
  sanskrit: string;
  gloss: string;
  summary: string;
  theme: Theme;
  subs: [Sub, Sub];
};

export const hero = {
  eyebrow: 'Vryks · Monograph No. 07',
  pre: 'The living codex of',
  title: 'Scripting',
  lead: 'A monograph in five chapters on the oldest technology we still use with bare hands: the stroke. Grind the ink, wet the brush, and turn the folios slowly. Every line here is still drying.',
  vertical: '書は心の画なり',
  verticalGloss: 'Writing is a picture of the heart',
  hint: 'Sweep the sheet to brush it. Press and drag to bear down.',
};

export const loaderCopy = {
  epigraph: 'Before the word, the hand. Before the hand, the breath. Before the breath, the long dark of the inkstone.',
  attribution: 'Vryks Codex · folio one · placeholder epigraph',
  stages: ['Grinding the ink', 'Wetting the brush', 'Unbinding the volume'],
};

export const chapters: Chapter[] = [
  {
    id: 'ch-1',
    n: 1,
    numeral: 'I',
    title: 'The Inkstone',
    glyph: '墨',
    preview: 'sumi',
    sanskrit: 'मसि',
    gloss: 'masi · ink, lampblack',
    summary:
      'Before a single word there is grinding: stone, water, and the patience to turn darkness by hand until it is ready to be spoken.',
    theme: 'ink',
    subs: [
      {
        kind: 'plate',
        id: 'folio-01',
        folio: 1,
        numeral: 'I.i',
        title: 'Grinding the dark',
        kicker: 'On the hundred slow circles that come before the first mark.',
        theme: 'paper',
        art: 'inkstone',
        glyphMode: 'center',
        plateNo: '01',
        frames: [
          {
            glyph: '墨',
            kind: 'cjk',
            reading: 'sumi · ink',
            caption: 'First state. A stick of pine-soot ink pressed in a mould of carp and cloud. Unground, it is only a stone pretending.',
          },
          {
            glyph: '水',
            kind: 'cjk',
            reading: 'mizu · water',
            caption: 'Second state. Seven drops from a bronze dropper shaped like a sleeping toad, set on the well of the stone.',
          },
          {
            glyph: '磨',
            kind: 'wild',
            reading: 'to grind',
            caption: 'Third state. The circle of grinding: one hundred turns, counted by the wrist and never aloud.',
          },
          {
            glyph: '黒',
            kind: 'jp',
            reading: 'kuro · black',
            caption: 'Final state, inverted. The ink is ready when it resists the stone and the room goes quiet.',
            invert: true,
          },
        ],
        beats: [
          {
            text: 'Every volume of this codex began the same way: a black stick, a slab of stone, and *seven drops of water* that refused to hurry.',
            margin: 'मसि',
            marginKind: 'deva',
          },
          {
            text: 'The grinding takes a hundred slow circles. Not because the ink needs them, but because the ((hand)) does. It has to forget the day it came from.',
            margin: '磨',
            marginKind: 'wild',
          },
          {
            text: 'Somewhere near the sixtieth turn the water forgets it was ever clear. ==It becomes a darkness you can hold.==',
            note: 'Ink is judged by the sound of the stone, not by its colour. A thin hiss means more turns are owed.',
          },
          {
            text: 'Only then does the sheet begin to __listen__. Only then is the brush allowed to drink.',
            margin: '聴',
            marginKind: 'jp',
          },
        ],
      },
      {
        kind: 'corridor',
        id: 'folio-02',
        folio: 2,
        numeral: 'I.ii',
        title: 'Water meets stone',
        theme: 'paper',
        panels: [
          {
            type: 'title',
            kicker: 'I.ii · A corridor of studies',
            title: 'Water meets *stone*',
            lead: 'Five small studies on the moment liquid becomes language. Walk them slowly; the ink is still wet on every wall.',
          },
          {
            type: 'glyph',
            glyph: '水',
            kind: 'cjk',
            reading: 'mizu · shuǐ · jala',
            gloss: 'water',
            text: 'The first character a child learns to fear: four strokes that never sit still, gathered around a hook that pulls everything toward its centre.',
          },
          {
            type: 'specimen',
            word: 'Seven drops',
            hand: 'copper',
            no: 'Folio 014',
            meta: [
              ['Hand', 'Copperplate'],
              ['Medium', 'Pine-soot ink'],
              ['Pressure', 'Heavy on the descent'],
              ['Written', 'In one breath'],
            ],
            caption: 'Dark, inky and a little old-fashioned. Written slowly enough to be overheard.',
          },
          {
            type: 'quote',
            text: 'Ink is only water that has *decided* to remember.',
            by: 'Marginal note, folio 019',
          },
          {
            type: 'glyph',
            glyph: 'मसि',
            kind: 'deva',
            reading: 'masi · Sanskrit',
            gloss: 'lampblack',
            text: 'The soot a scribe once scraped from the underside of a lamp, so that the light of one night could be kept for a thousand.',
          },
          {
            type: 'verse',
            columns: ['墨は水を待つ', '水は手を待つ'],
            translation: 'Ink waits for water. Water waits for the hand.',
            by: 'Studio proverb, placeholder',
          },
        ],
      },
    ],
  },
  {
    id: 'ch-2',
    n: 2,
    numeral: 'II',
    title: 'The First Stroke',
    glyph: '一',
    preview: 'ichi',
    sanskrit: 'अ',
    gloss: 'a · the first sound',
    summary:
      'One horizontal line, held for a single breath. From it come eight laws, and from those, every character that has ever been written.',
    theme: 'paper',
    subs: [
      {
        kind: 'monument',
        id: 'folio-03',
        folio: 3,
        numeral: 'II.i',
        title: 'The line before the letter',
        theme: 'ink',
        art: 'ichi',
        text: 'A single horizontal stroke is the *first* thing every student paints, and the *last* thing every master stops correcting. It holds no meaning yet. Only a horizon, a breath, and the whole weight of the arm arriving at once.',
        foot: '一 · ichi · one · the horizon line',
      },
      {
        kind: 'plate',
        id: 'folio-04',
        folio: 4,
        numeral: 'II.ii',
        title: 'Eight laws of eternity',
        kicker: 'The character 永 holds every gesture the brush will ever need.',
        theme: 'paper',
        art: 'yong',
        glyphMode: 'none',
        plateNo: '04',
        frames: [
          {
            glyph: '',
            kind: 'cjk',
            reading: 'The dot and the bar',
            caption: 'Strokes one and two. The dot lands like a pebble thrown at water; the bar is pulled, never pushed.',
          },
          {
            glyph: '',
            kind: 'cjk',
            reading: 'The column and the hook',
            caption: 'Strokes three and four. The column leans a fraction toward the heart; the hook kicks up like a heel.',
          },
          {
            glyph: '',
            kind: 'cjk',
            reading: 'The whip and the sweep',
            caption: 'Strokes five and six. A rising flick, then the long sweep left, thinning like a voice at the end of a sentence.',
          },
          {
            glyph: '',
            kind: 'cjk',
            reading: 'The peck and the wave',
            caption: 'Strokes seven and eight. The short peck, the great right-falling wave. Eight laws, one character, a lifetime.',
            invert: true,
          },
        ],
        beats: [
          {
            text: 'Students of the brush are handed one character before any other: 永, *eternity.* It is chosen not for what it means, but for how it is built.',
            margin: '永',
            marginKind: 'wild',
          },
          {
            text: 'Inside it live the ((eight laws)): a dot, a bar, a column, a hook, a whip, a sweep, a peck, a wave. Every other character is assembled from these gestures.',
          },
          {
            text: 'Masters are said to have written it ==ten thousand times== before they were allowed to write anything else.',
            note: 'The number is not a measurement. It is a way of saying: until the hand stops asking permission.',
          },
          {
            text: 'Learn the eight and you have learned the __grammar of the arm.__ What remains is only a lifetime of sentences.',
            margin: 'अक्षर',
            marginKind: 'deva',
          },
        ],
      },
    ],
  },
  {
    id: 'ch-3',
    n: 3,
    numeral: 'III',
    title: 'Mountains & Water',
    glyph: '山',
    preview: 'shan shui',
    sanskrit: 'गिरि',
    gloss: 'giri · mountain',
    summary:
      'In the landscape scroll the brush learns restraint: paint the ridge, leave the mist, and let the silk breathe where the eye wants to rest.',
    theme: 'ink',
    subs: [
      {
        kind: 'corridor',
        id: 'folio-05',
        folio: 5,
        numeral: 'III.i',
        title: 'The long scroll',
        theme: 'paper',
        backdrop: 'mountains',
        panels: [
          {
            type: 'title',
            kicker: 'III.i · A handscroll, unrolled',
            title: 'The long *scroll*',
            lead: 'A handscroll is not looked at; it is travelled. Unroll it an arm’s length at a time and the mountains walk past you, like weather.',
          },
          {
            type: 'verse',
            columns: ['行到水穷处', '坐看云起时'],
            translation: 'Walk to where the water ends; sit, and watch the clouds rise.',
            by: 'After Wang Wei, eighth century',
          },
          {
            type: 'quote',
            text: 'Leave the silk empty where the mist should be. The eye will paint it *whiter* than any pigment.',
            by: 'Studio maxim, placeholder',
          },
          {
            type: 'glyph',
            glyph: '山',
            kind: 'cjk',
            reading: 'shān · yama · giri',
            gloss: 'mountain',
            text: 'Three peaks rising from one horizon. The oldest drawings of a mountain are still the shortest ones.',
          },
          {
            type: 'quote',
            text: 'Every ridge is drawn once. A second pass is not a correction; it is a *different* mountain.',
            by: 'Marginal note, folio 052',
          },
          {
            type: 'glyph',
            glyph: '空',
            kind: 'wild',
            reading: 'kōng · kū · śūnya',
            gloss: 'the open sky',
            text: 'Emptiness, sky, the space between. In Sanskrit, śūnya: the same word that gave the world its zero.',
          },
        ],
      },
      {
        kind: 'plate',
        id: 'folio-06',
        folio: 6,
        numeral: 'III.ii',
        title: 'Mist between ridges',
        kicker: 'On the white that is left, and the care it is left with.',
        theme: 'ink',
        art: 'mountains',
        glyphMode: 'corner',
        plateNo: '06',
        frames: [
          { glyph: '山', kind: 'cjk', reading: 'shān · mountain', caption: 'First state. The main ridge, laid in a single wet pass from the foothill to the peak.' },
          { glyph: '云', kind: 'cjk', reading: 'yún · cloud', caption: 'Second state. Texture strokes, the wrinkles of rock, added only where the light would break.' },
          { glyph: '雾', kind: 'wild', reading: 'wù · mist', caption: 'Third state. Nothing is added. The mist is the paper, protected from every stroke.' },
          { glyph: '空', kind: 'cjk', reading: 'kōng · the empty sky', caption: 'Final state, inverted. White becomes black, and the emptiness is suddenly the subject.', invert: true },
        ],
        beats: [
          {
            text: 'In a shan shui painting the mountains are never the subject. They are the *punctuation*, the places where the eye is allowed to rest.',
            margin: '山水',
            marginKind: 'cjk',
          },
          {
            text: 'Between them the painter leaves the silk untouched. That ((emptiness)) is not absence; it is mist, river, distance, breath.',
          },
          {
            text: 'Painters called it ==leaving white,== and guarded it more carefully than any stroke of black.',
            note: '留白, liú bái. A scroll can be ruined by one stroke too many, never by one too few.',
          },
          {
            text: 'Read the empty passages slowly. That is where the __wind__ in this codex lives.',
            margin: 'शून्य',
            marginKind: 'deva',
          },
        ],
      },
    ],
  },
  {
    id: 'ch-4',
    n: 4,
    numeral: 'IV',
    title: 'The Turned Line',
    glyph: '笔',
    preview: 'littera',
    sanskrit: 'लिपि',
    gloss: 'lipi · script',
    summary:
      'West of the silk road the brush became a quill, and the line began to turn, to swell, and to join its letters hand in hand.',
    theme: 'paper',
    subs: [
      {
        kind: 'plate',
        id: 'folio-07',
        folio: 7,
        numeral: 'IV.i',
        title: 'Line by line, turned',
        kicker: 'On the nib, the slant, and the page that turns beneath the hand.',
        theme: 'paper',
        art: 'latin',
        glyphMode: 'center',
        turned: true,
        plateNo: '07',
        frames: [
          { glyph: 'Ductus', kind: 'latin', reading: 'the path the pen remembers', caption: 'First state. Ductus: the order, direction and speed of every stroke inside a letter.' },
          { glyph: 'Pressure', kind: 'latin', reading: 'swell down, whisper up', caption: 'Second state. The pointed nib opens on the downstroke and closes to a hair on the return.' },
          { glyph: 'Ligature', kind: 'latin', reading: 'two letters, holding hands', caption: 'Third state. Where one letter does not end before the next begins.' },
          { glyph: 'Scripting', kind: 'latin', reading: 'the line, turned', caption: 'Final state, inverted. One long gesture, folded into a single word.', invert: true },
        ],
        beats: [
          {
            text: 'In the West the brush became a quill,\nthe quill became a nib,\nand the nib learned to *turn.*',
          },
          {
            text: 'Each line is written at an angle,\nthen the page is turned\nand the next line ((leans)) to meet it.',
            margin: 'लिपि',
            marginKind: 'deva',
          },
          {
            text: 'A copperplate hand ==swells on the downstroke==\nand thins to a hair on the way back up,\nlike a breath taken between words.',
            note: 'Scribes called the thin strokes hairlines. They were the hardest to keep steady, and the easiest to forget.',
          },
          {
            text: 'Read slowly and the alphabet starts to __dance:__\nnot letters set in rows,\nbut one long gesture, ^^folded into words.^^',
          },
        ],
      },
      {
        kind: 'corridor',
        id: 'folio-08',
        folio: 8,
        numeral: 'IV.ii',
        title: 'Specimens of the hand',
        theme: 'ink',
        panels: [
          {
            type: 'title',
            kicker: 'IV.ii · Catalogued specimens',
            title: 'Specimens of the *hand*',
            lead: 'Four hands, one alphabet. Each specimen was written in a single breath and catalogued without correction.',
          },
          {
            type: 'specimen',
            word: 'Remembrance',
            hand: 'copper',
            no: 'Specimen 01',
            meta: [
              ['Hand', 'Copperplate'],
              ['Tool', 'Pointed nib'],
              ['Slant', 'Fifty-five degrees'],
              ['Character', 'Inky and quaint'],
            ],
            caption: 'An old-fashioned hand that swells and thins like a slow tide.',
          },
          {
            type: 'specimen',
            word: 'Swift.',
            hand: 'brush',
            no: 'Specimen 02',
            meta: [
              ['Hand', 'Signature brush'],
              ['Tool', 'Felt marker'],
              ['Angle', 'Wherever the wrist falls'],
              ['Duration', 'One second'],
            ],
            caption: 'A signature hand: loud, looped, and finished before the thought is.',
          },
          {
            type: 'specimen',
            word: 'Take your breath',
            hand: 'pen',
            no: 'Specimen 03',
            meta: [
              ['Hand', 'Dry casual'],
              ['Tool', 'Worn fineliner'],
              ['Pressure', 'Uneven, honest'],
              ['Character', 'A note left on a table'],
            ],
            caption: 'The hand everyone already owns, caught on a good day.',
          },
          {
            type: 'quote',
            text: 'A specimen is a letter caught mid-sentence: proof that the alphabet was, for a moment, *alive.*',
            by: 'Catalogue preface, placeholder',
          },
        ],
      },
    ],
  },
  {
    id: 'ch-5',
    n: 5,
    numeral: 'V',
    title: 'The Living Codex',
    glyph: '书',
    preview: 'codex',
    sanskrit: 'अक्षर',
    gloss: 'akṣara · the letter that does not perish',
    summary:
      'A manuscript is never closed. It is sealed, signed, and handed on to whoever turns the next folio with clean hands.',
    theme: 'paper',
    subs: [
      {
        kind: 'monument',
        id: 'folio-09',
        folio: 9,
        numeral: 'V.i',
        title: 'The living manuscript',
        theme: 'ink',
        art: 'ghost',
        ghost: 'handed on',
        text: 'A manuscript is never finished. It is only *handed on:* from stone to brush, from brush to page, from page to the next pair of hands that refuses to let it fall quiet.',
        foot: 'अक्षर · akṣara · imperishable',
      },
      {
        kind: 'colophon',
        id: 'folio-10',
        folio: 10,
        numeral: 'V.ii',
        title: 'Seal & colophon',
        theme: 'paper',
        lead: 'This volume of Scripting was set by Vryks in editorial serifs, plain sans labels and four living hands: copperplate, pen, brush and bristle. Its glyphs are borrowed with gratitude from Japanese shodō, Chinese shan shui, the scribes of the Latin West and the Sanskrit akṣara, the letter that does not perish.',
        meta: [
          ['Volume', 'One, in five chapters and ten folios'],
          ['Inks', 'Pine soot, lampblack, light'],
          ['Sheets', 'Gallery white and obsidian'],
          ['Seal', '書 · writing'],
          ['Text', 'Placeholder, awaiting the next hand'],
        ],
        signature: 'Vryks',
      },
    ],
  },
];

export const fontClass = (k?: ScriptKind) =>
  k === 'wild' ? 'f-wild' : k === 'jp' ? 'f-jp' : k === 'deva' ? 'f-deva' : k === 'latin' ? 'f-copper' : 'f-brush';
