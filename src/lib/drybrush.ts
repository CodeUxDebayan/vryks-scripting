/**
 * Live dry-brush painting on a 2D canvas.
 * A brush is a bundle of bristles, each carrying its own ink load. Sweeping
 * the pointer paints a light, quickly-starved stroke; pressing and dragging
 * bears down for a wide, wet one. As bristles run dry they skip, leaving the
 * streaked "flying white" of a real brush. Resting the pointer re-dips it.
 */
type Bristle = { o: number; w: number; ink: number; thirst: number; px: number; py: number };

export class DryBrush {
  private ctx: CanvasRenderingContext2D;
  private dpr = Math.min(2, window.devicePixelRatio || 1);
  private w = 0;
  private h = 0;
  private bristles: Bristle[] = [];
  private last: { x: number; y: number } | null = null;
  private dir = 0;
  private pressing = false;
  private lastMove = 0;
  private lastPaint = 0;
  private frame = 0;
  private raf = 0;
  private visible = true;
  private dirty = false;
  private io: IntersectionObserver;

  constructor(
    private canvas: HTMLCanvasElement,
    private host: HTMLElement,
    private color = '#0b0b0b',
  ) {
    this.ctx = canvas.getContext('2d')!;
    for (let i = 0; i < 44; i++) {
      // dense, heavy core; sparse, thirsty edges
      const o = (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
      const edge = Math.abs(o);
      this.bristles.push({
        o,
        w: (1.4 + Math.random() * 2.6) * (1 - edge * 0.55),
        ink: 1,
        thirst: 0.45 + edge * 1.6 + Math.random() * 0.5,
        px: 0,
        py: 0,
      });
    }
    this.resize(true);
    host.addEventListener('pointermove', this.onMove);
    host.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointerup', this.onUp);
    host.addEventListener('pointerleave', this.onLeave);
    window.addEventListener('resize', this.onResize);
    this.io = new IntersectionObserver(([e]) => (this.visible = e.isIntersecting));
    this.io.observe(host);
    this.tick();
  }

  private onResize = () => this.resize(false);

  private resize(force: boolean) {
    const r = this.host.getBoundingClientRect();
    if (!force && Math.abs(r.width - this.w) < 2 && Math.abs(r.height - this.h) < 160) return;
    this.w = r.width;
    this.h = r.height;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.canvas.style.width = this.w + 'px';
    this.canvas.style.height = this.h + 'px';
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.lineCap = 'round';
    this.ctx.strokeStyle = this.color;
    this.ctx.fillStyle = this.color;
  }

  private reload() {
    for (const b of this.bristles) b.ink = 0.65 + Math.random() * 0.35;
  }

  private onDown = (e: PointerEvent) => {
    this.pressing = true;
    this.reload();
    const r = this.host.getBoundingClientRect();
    this.last = null;
    this.paint(e.clientX - r.left, e.clientY - r.top);
    // a dab where the brush lands
    this.ctx.globalAlpha = 0.85;
    this.ctx.beginPath();
    this.ctx.arc(e.clientX - r.left, e.clientY - r.top, 7 + Math.random() * 5, 0, Math.PI * 2);
    this.ctx.fill();
    this.dirty = true;
  };

  private onUp = () => {
    this.pressing = false;
  };

  private onLeave = () => {
    this.last = null;
  };

  private onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' && !this.pressing) return;
    const r = this.host.getBoundingClientRect();
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    const evs = list.length ? list : [e];
    for (const ev of evs) this.paint(ev.clientX - r.left, ev.clientY - r.top);
    this.lastMove = performance.now();
  };

  private paint(x: number, y: number) {
    const now = performance.now();
    if (!this.last || now - this.lastMove > 420) {
      this.last = { x, y };
      this.dir = NaN;
      for (const b of this.bristles) {
        b.px = x;
        b.py = y;
      }
      return;
    }
    const dx = x - this.last.x;
    const dy = y - this.last.y;
    const d = Math.hypot(dx, dy);
    if (d < 1.2) return;
    const speed = Math.min(1, d / 42);
    const size = this.pressing ? 26 - 12 * speed : 11 - 5 * speed;
    // smooth the travel direction so the bristle bundle turns like a real brush, not a ribbon
    const a = Math.atan2(dy, dx);
    if (Number.isNaN(this.dir)) this.dir = a;
    let da = a - this.dir;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    this.dir += da * 0.22;
    const nx = -Math.sin(this.dir);
    const ny = Math.cos(this.dir);
    const ctx = this.ctx;
    for (const b of this.bristles) {
      const tx = x + nx * b.o * size;
      const ty = y + ny * b.o * size;
      b.ink -= d * 0.0013 * b.thirst * (this.pressing ? 0.4 : 1);
      const k = b.ink;
      if (k > 0 && Math.random() < 0.55 + k) {
        ctx.globalAlpha = Math.min(1, 0.35 + k) * (this.pressing ? 1 : 0.8);
        ctx.lineWidth = b.w * (this.pressing ? 1.9 : 0.9) * (0.6 + 0.4 * (1 - speed));
        ctx.beginPath();
        ctx.moveTo(b.px, b.py);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
      b.px = tx;
      b.py = ty;
    }
    // fast flicks throw spatter
    if (d > 26 && Math.random() < (this.pressing ? 0.45 : 0.18)) {
      const n = 2 + Math.floor(Math.random() * 5);
      for (let i = 0; i < n; i++) {
        const t = 0.6 + Math.random() * 1.6;
        ctx.globalAlpha = 0.4 + Math.random() * 0.5;
        ctx.beginPath();
        ctx.arc(
          x + dx * t + (Math.random() - 0.5) * 30,
          y + dy * t + (Math.random() - 0.5) * 30,
          Math.random() * (this.pressing ? 3.2 : 1.8),
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }
    this.last = { x, y };
    this.dirty = true;
    this.lastPaint = now;
  }

  private tick = () => {
    this.raf = requestAnimationFrame(this.tick);
    if (!this.visible) return;
    const now = performance.now();
    if (now - this.lastMove > 450 && !this.pressing) this.reload();
    if (!this.dirty) return;
    this.frame++;
    if (this.frame % 2) return;
    const idle = now - this.lastPaint;
    // fresh ink stays wet while the brush is moving; the sheet only begins to dry once it lifts
    if (idle < 700) return;
    const a = idle > 5000 ? 0.22 : idle > 2200 ? 0.07 : 0.02;
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = a;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.restore();
    if (idle > 9000) {
      ctx.clearRect(0, 0, this.w, this.h);
      this.dirty = false;
    }
  };

  destroy() {
    cancelAnimationFrame(this.raf);
    this.io.disconnect();
    this.host.removeEventListener('pointermove', this.onMove);
    this.host.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointerup', this.onUp);
    this.host.removeEventListener('pointerleave', this.onLeave);
    window.removeEventListener('resize', this.onResize);
  }
}
