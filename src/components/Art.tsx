import { useMemo } from 'react';
import { BrushStroke, Hair } from './BrushStroke';
import { circlePath, ensoPts, rng, spiralPath, type Pt } from '../lib/brush';

/* All plate artworks share a 600 × 720 sheet. Strokes are listed in painting order. */

export function InkstoneArt() {
  return (
    <g>
      <Hair d={circlePath(300, 330, 70)} className="faint" />
      <Hair d={circlePath(300, 330, 128)} className="faint" />
      <Hair d={circlePath(300, 330, 186)} className="faint" />
      <BrushStroke pts={ensoPts(300, 330, 236, -96, 318, 11, 0.05)} w={46} seed={11} entry={0.06} exit={0.32} hairs={10} />
      <Hair d="M120 604Q120 576 150 576L450 576Q480 576 480 604L480 678Q480 702 456 702L144 702Q120 702 120 678Z" />
      <Hair d="M178 606Q300 590 422 606Q432 646 300 654Q168 646 178 606Z" />
      <Hair d={spiralPath(300, 624, 3.2, 92, 0.24)} className="faint" />
      <BrushStroke pts={[[160, 664], [240, 676], [330, 672], [440, 662]]} w={12} seed={4} hairs={5} exit={0.5} />
    </g>
  );
}

const YONG: { pts: Pt[]; w: number; entry?: number; exit?: number; swell?: number; n: Pt }[] = [
  { pts: [[280, 92], [298, 114], [312, 142]], w: 36, entry: 0.3, exit: 0.55, swell: 0.4, n: [254, 92] },
  { pts: [[168, 216], [240, 207], [318, 196]], w: 26, exit: 0.22, n: [146, 210] },
  { pts: [[314, 196], [318, 340], [318, 520]], w: 32, exit: 0.08, n: [346, 260] },
  { pts: [[318, 520], [306, 548], [266, 532]], w: 28, entry: 0.04, exit: 0.7, n: [256, 566] },
  { pts: [[150, 332], [196, 314], [246, 288]], w: 24, exit: 0.6, n: [128, 340] },
  { pts: [[246, 290], [218, 372], [156, 466], [104, 502]], w: 26, entry: 0.05, exit: 0.55, n: [84, 520] },
  { pts: [[458, 236], [422, 266], [382, 290]], w: 24, exit: 0.6, n: [478, 232] },
  { pts: [[350, 300], [398, 380], [460, 458], [524, 500]], w: 18, swell: 1.7, exit: 0.2, n: [540, 520] },
];

export function YongArt() {
  return (
    <g>
      <Hair d="M60 72H540V552H60Z" />
      <Hair d="M60 72L540 552" className="faint" />
      <Hair d="M540 72L60 552" className="faint" />
      <Hair d="M300 72V552" className="faint" />
      <Hair d="M60 312H540" className="faint" />
      {YONG.map((s, i) => (
        <BrushStroke key={i} pts={s.pts} w={s.w} entry={s.entry} exit={s.exit} swell={s.swell} seed={80 + i} hairs={6} />
      ))}
      {YONG.map((s, i) => (
        <text key={i} x={s.n[0]} y={s.n[1]} className="art-num">
          {i + 1}
        </text>
      ))}
      <text x="60" y="610" className="art-note">
        永 · ei · yǒng · eternity
      </text>
      <text x="60" y="640" className="art-note faint-text">
        Eight principles, painted in the order the brush learns them
      </text>
    </g>
  );
}

export function MountainsArt() {
  const cun: Pt[][] = [
    [[212, 282], [194, 316], [178, 348]],
    [[240, 300], [228, 344], [216, 388]],
    [[268, 318], [258, 366], [248, 414]],
    [[300, 352], [292, 398], [286, 440]],
    [[196, 368], [176, 404], [158, 438]],
  ];
  return (
    <g>
      <BrushStroke
        pts={[[10, 300], [80, 250], [130, 268], [190, 204], [250, 262], [320, 236], [400, 290], [470, 262], [590, 310]]}
        w={7}
        seed={21}
        hairs={3}
        exit={0.3}
      />
      <BrushStroke
        pts={[[40, 540], [120, 440], [180, 350], [226, 214], [262, 190], [292, 262], [350, 340], [420, 430], [500, 500]]}
        w={30}
        seed={22}
        hairs={10}
        entry={0.05}
        exit={0.3}
      />
      {cun.map((p, i) => (
        <BrushStroke key={i} pts={p} w={9} seed={30 + i} hairs={3} exit={0.6} />
      ))}
      <BrushStroke pts={[[300, 600], [370, 500], [420, 440], [452, 428], [490, 470], [550, 540], [598, 580]]} w={22} seed={23} hairs={8} exit={0.35} />
      <BrushStroke pts={[[130, 476], [132, 436], [128, 398]]} w={6} seed={40} hairs={2} />
      <BrushStroke pts={[[108, 412], [130, 402], [154, 410]]} w={9} seed={41} hairs={3} />
      <BrushStroke pts={[[114, 432], [132, 424], [150, 430]]} w={8} seed={42} hairs={3} />
      <Hair d="M20 640C120 632 220 648 320 638S520 632 580 642" />
      <Hair d="M60 664C160 656 260 672 360 662S500 658 560 666" className="faint" />
      <BrushStroke pts={[[196, 624], [224, 630], [256, 621]]} w={9} seed={50} hairs={2} exit={0.4} />
      <BrushStroke pts={[[232, 627], [234, 602]]} w={4} seed={51} hairs={0} />
    </g>
  );
}

export function LatinArt() {
  return (
    <g>
      {[236, 306, 404, 474].map((y) => (
        <Hair key={y} d={`M30 ${y}H570`} className="faint" />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <Hair key={i} d={`M${20 + i * 72} 500L${20 + i * 72 + 190} 200`} className="faint" />
      ))}
      <BrushStroke
        pts={[[70, 150], [150, 100], [260, 122], [232, 176], [180, 150], [270, 92], [420, 112], [540, 72]]}
        w={7}
        seed={61}
        hairs={2}
        exit={0.4}
      />
      <BrushStroke pts={[[80, 524], [300, 512], [520, 526]]} w={5} seed={63} hairs={2} />
      <BrushStroke
        pts={[[110, 612], [170, 572], [230, 612], [290, 652], [350, 612], [410, 572], [470, 612]]}
        w={26}
        seed={62}
        hairs={6}
        jitter={0.35}
      />
      <Hair d="M124 694l22-22l10 10l-22 22z" />
      <text x="174" y="696" className="art-note">
        Broad nib held at forty-five degrees
      </text>
    </g>
  );
}

/** A wide shan shui ridge-line for the handscroll corridor (4800 × 900). */
export function Landscape({ seed = 9 }: { seed?: number }) {
  const ridges = useMemo(() => {
    const r = rng(seed);
    const out: { pts: Pt[]; w: number; seed: number; hairs: number }[] = [];
    let x = 420;
    while (x < 4700) {
      const h = 220 + r() * 340;
      const half = 220 + r() * 240;
      const base = 770 - r() * 50;
      if (r() < 0.75) {
        const fx = x + half * 0.7;
        out.push({
          pts: [
            [fx - half * 1.1, 540],
            [fx - half * 0.5, 470 - r() * 40],
            [fx, 400 - r() * 80],
            [fx + half * 0.5, 470 - r() * 30],
            [fx + half * 1.1, 540],
          ],
          w: 5,
          seed: Math.floor(r() * 999),
          hairs: 2,
        });
      }
      // an organic ridge: rising shoulder, a crooked summit, a long falling slope
      const ridge: Pt[] = [];
      const steps = 11;
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const px = x - half + t * half * 2;
        const env = Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.08)), 1.6);
        const wob = (r() - 0.5) * h * 0.16 * (1 - Math.abs(t - 0.5));
        ridge.push([px + (r() - 0.5) * 18, base - h * env + wob]);
      }
      out.push({
        pts: ridge,
        w: 7 + r() * 11,
        seed: Math.floor(r() * 999),
        hairs: 8,
      });
      for (let k = 0; k < 3; k++) {
        const cx = x - half * 0.3 + k * half * 0.22;
        const cy = base - h * (0.62 - k * 0.12);
        out.push({
          pts: [
            [cx, cy],
            [cx - 14, cy + 40],
            [cx - 26, cy + 86],
          ],
          w: 7,
          seed: Math.floor(r() * 999),
          hairs: 3,
        });
      }
      x += half * 1.35 + r() * 220;
    }
    return out;
  }, [seed]);

  return (
    <svg className="cor-backdrop" viewBox="0 0 4800 900" preserveAspectRatio="xMinYMax meet" aria-hidden>
      <g className="land">
        {ridges.map((s, i) => (
          <BrushStroke key={i} pts={s.pts} w={s.w} seed={s.seed} hairs={s.hairs} exit={0.32} />
        ))}
        <Hair d="M0 812C600 800 1200 826 1800 810S3000 798 3600 816S4500 806 4800 812" />
      </g>
    </svg>
  );
}
