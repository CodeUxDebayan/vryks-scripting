/**
 * Calligraphic brush geometry.
 * A stroke is described by a centreline; we sample it with a Catmull-Rom
 * spline and build a filled outline whose width follows a pressure profile:
 * a pressed landing, a sustained body and a tapering lift. Loose bristle
 * strands fan out at the tail to imitate "flying white" dry-brush.
 */
export type Pt = [number, number];

export function rng(seed: number) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function spline(pts: Pt[], steps = 16): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const c = (k: 0 | 1) =>
        0.5 *
        (2 * p1[k] +
          (-p0[k] + p2[k]) * t +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
          (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      out.push([c(0), c(1)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

const f = (n: number) => (Math.round(n * 10) / 10).toString();
export const toPath = (pts: Pt[]) => 'M' + pts.map((p) => f(p[0]) + ' ' + f(p[1])).join('L');

export type BrushOpts = {
  w: number;
  seed?: number;
  /** fraction of length used by the landing press */
  entry?: number;
  /** fraction of length used by the lifting taper */
  exit?: number;
  /** number of dry bristle strands at the tail */
  hairs?: number;
  /** widen toward the end, for wave-like right-falling strokes */
  swell?: number;
  /** organic width wobble */
  jitter?: number;
};

export type BrushGeo = { body: string; center: string; hairs: { d: string; w: number; dash: string }[] };

function dashPattern(r: () => number) {
  const parts: string[] = [];
  let acc = 0;
  while (acc < 1.05) {
    const d = 0.04 + r() * 0.3;
    const g = 0.01 + r() * 0.07;
    parts.push(d.toFixed(3), g.toFixed(3));
    acc += d + g;
  }
  return parts.join(' ');
}

export function brush(pts: Pt[], o: BrushOpts): BrushGeo {
  const r = rng(o.seed ?? 7);
  const c = spline(pts, 16);
  const n = c.length;
  const L = [0];
  for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const total = L[n - 1] || 1;
  const entry = o.entry ?? 0.1;
  const exit = o.exit ?? 0.38;
  const jit = o.jitter ?? 0.1;
  const swell = o.swell ?? 0;
  const k1 = r() * 6;
  const k2 = r() * 6;

  const widthAt = (t: number) => {
    let p = t < entry ? 0.62 + 0.38 * Math.sin(((t / entry) * Math.PI) / 2) : 1;
    p *= 1 + swell * t;
    if (t > 1 - exit) {
      const k = Math.min(1, (t - (1 - exit)) / exit);
      p *= Math.pow(Math.max(0, 1 - k), 0.9);
    }
    p *= 1 + jit * (Math.sin(t * 9 + k1) * 0.6 + Math.sin(t * 23 + k2) * 0.4);
    return Math.max(0.25, (o.w * p) / 2);
  };

  const left: Pt[] = [];
  const right: Pt[] = [];
  const norms: Pt[] = [];
  const hw: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = c[Math.max(0, i - 1)];
    const b = c[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0];
    let ty = b[1] - a[1];
    const len = Math.hypot(tx, ty) || 1;
    tx /= len;
    ty /= len;
    const nx = -ty;
    const ny = tx;
    const h = widthAt(L[i] / total);
    norms.push([nx, ny]);
    hw.push(h);
    left.push([c[i][0] + nx * h, c[i][1] + ny * h]);
    right.push([c[i][0] - nx * h, c[i][1] - ny * h]);
  }

  // rounded landing cap, from the right edge around the back to the left edge
  const cap: Pt[] = [];
  {
    const [nx, ny] = norms[0];
    const tx = ny;
    const ty = -nx;
    for (let k = 1; k < 6; k++) {
      const th = ((270 - (180 * k) / 6) * Math.PI) / 180;
      cap.push([
        c[0][0] + hw[0] * (Math.cos(th) * tx + Math.sin(th) * nx),
        c[0][1] + hw[0] * (Math.cos(th) * ty + Math.sin(th) * ny),
      ]);
    }
  }
  const body = toPath([...left, ...right.slice().reverse(), ...cap]) + 'Z';

  const hairs: BrushGeo['hairs'] = [];
  const nh = o.hairs ?? 6;
  const tailStart = Math.max(0.15, 1 - exit * 1.6);
  for (let k = 0; k < nh; k++) {
    const off = (nh === 1 ? 0 : k / (nh - 1) - 0.5) * 1.8 + (r() - 0.5) * 0.25;
    const endT = 0.84 + r() * 0.18;
    const hp: Pt[] = [];
    for (let i = 0; i < n; i++) {
      const t = L[i] / total;
      if (t < tailStart) continue;
      if (t > endT) break;
      const fade = (t - tailStart) / (1 - tailStart);
      const spread = (o.w / 2) * (0.8 - 0.3 * fade);
      const d = off * spread + (r() - 0.5) * 0.6;
      hp.push([c[i][0] + norms[i][0] * d, c[i][1] + norms[i][1] * d]);
    }
    if (hp.length > 2) hairs.push({ d: toPath(hp), w: o.w * (0.025 + r() * 0.05), dash: dashPattern(r) });
  }

  return { body, center: toPath(c), hairs };
}

/** Points for an ensō: an open, slightly irregular circle. */
export function ensoPts(cx: number, cy: number, radius: number, start = -100, sweep = 330, seed = 3, wobble = 0.04): Pt[] {
  const r = rng(seed);
  const pts: Pt[] = [];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const a = ((start + (sweep * i) / n) * Math.PI) / 180;
    const rr = radius * (1 + (r() - 0.5) * wobble * 2);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return pts;
}

export const circlePath = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

export function spiralPath(cx: number, cy: number, turns: number, maxR: number, squash = 0.35) {
  const pts: Pt[] = [];
  const steps = Math.round(turns * 40);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = t * turns * Math.PI * 2;
    const rr = 4 + t * maxR;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * squash]);
  }
  return toPath(pts);
}
