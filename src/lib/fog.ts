/**
 * Builds a tileable fractal-noise mist once and exposes it as the CSS
 * variable --fog, used as a mask so fog always takes the colour of the
 * sheet it drifts over (paper on paper, obsidian on obsidian).
 */
export function installFog() {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  const img = ctx.createImageData(S, S);

  const hash = (x: number, y: number, p: number) => {
    x = ((x % p) + p) % p;
    y = ((y % p) + p) % p;
    const s = Math.sin(x * 127.1 + y * 311.7 + p * 17.3) * 43758.5453;
    return s - Math.floor(s);
  };
  const noise = (x: number, y: number, p: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi, p);
    const b = hash(xi + 1, yi, p);
    const cc = hash(xi, yi + 1, p);
    const d = hash(xi + 1, yi + 1, p);
    return a + (b - a) * u + (cc - a) * v + (a - b - cc + d) * u * v;
  };

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      let v = 0;
      let amp = 0.55;
      let total = 0;
      for (let o = 0, p = 4; o < 5; o++, p *= 2) {
        v += noise((x / S) * p, (y / S) * p, p) * amp;
        total += amp;
        amp *= 0.5;
      }
      v /= total;
      const t = Math.min(1, Math.max(0, (v - 0.28) / 0.44));
      const a = 0.32 + 0.68 * t * t * (3 - 2 * t);
      const i = (y * S + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  document.documentElement.style.setProperty('--fog', `url(${c.toDataURL('image/png')})`);
}
