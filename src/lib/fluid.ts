/**
 * Monochrome liquid-ink field.
 * A compact stable-fluids solver (WebGL2, half-float targets) with
 * curl-noise forcing so washes keep drifting, and a gravity term proportional
 * to ink density so heavy deposits run downward as drips. The dye is drawn
 * as premultiplied white; the canvas uses mix-blend-mode: difference, so ink
 * inverts whatever sits beneath it: black on white paper, white on obsidian.
 */
export type Splat = { x: number; y: number; dx: number; dy: number; amount: number; radius: number };

const VS = `#version 300 es
precision highp float;
in vec2 aPos;
uniform vec2 texel;
out vec2 vUv; out vec2 vL; out vec2 vR; out vec2 vT; out vec2 vB;
void main(){
  vUv = aPos * 0.5 + 0.5;
  vL = vUv - vec2(texel.x, 0.0);
  vR = vUv + vec2(texel.x, 0.0);
  vT = vUv + vec2(0.0, texel.y);
  vB = vUv - vec2(0.0, texel.y);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const H = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv; in vec2 vL; in vec2 vR; in vec2 vT; in vec2 vB;
out vec4 o;
`;

const NOISE = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
vec2 curlN(vec2 p){
  float e = 0.02;
  float a = vnoise(p + vec2(0.0, e)) - vnoise(p - vec2(0.0, e));
  float b = vnoise(p + vec2(e, 0.0)) - vnoise(p - vec2(e, 0.0));
  return vec2(a, -b) / (2.0 * e);
}`;

const FS = {
  splat: `${H}
uniform sampler2D uTarget; uniform float aspect; uniform vec3 color; uniform vec2 point; uniform float radius;
void main(){
  vec2 p = vUv - point; p.x *= aspect;
  vec3 s = exp(-dot(p, p) / radius) * color;
  o = vec4(texture(uTarget, vUv).xyz + s, 1.0);
}`,
  advect: `${H}
uniform sampler2D uVelocity; uniform sampler2D uSource; uniform vec2 velTexel; uniform float dt; uniform float dissipation;
void main(){
  vec2 c = vUv - dt * texture(uVelocity, vUv).xy * velTexel;
  o = texture(uSource, c) / (1.0 + dissipation * dt);
}`,
  divergence: `${H}
uniform sampler2D uVelocity;
void main(){
  float L = texture(uVelocity, vL).x; float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y; float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) L = -C.x; if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y; if (vB.y < 0.0) B = -C.y;
  o = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`,
  curl: `${H}
uniform sampler2D uVelocity;
void main(){
  float L = texture(uVelocity, vL).y; float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x; float B = texture(uVelocity, vB).x;
  o = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`,
  vorticity: `${H}
uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curl; uniform float dt;
void main(){
  float L = texture(uCurl, vL).x; float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x; float B = texture(uCurl, vB).x; float C = texture(uCurl, vUv).x;
  vec2 f = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  f /= length(f) + 0.0001; f *= curl * C; f.y *= -1.0;
  vec2 v = texture(uVelocity, vUv).xy + f * dt;
  o = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
}`,
  forces: `${H}
uniform sampler2D uVelocity; uniform sampler2D uDye; uniform float time; uniform float dt; uniform float noiseAmt; uniform float gravity; uniform float aspect;
${NOISE}
void main(){
  vec2 v = texture(uVelocity, vUv).xy;
  float d = texture(uDye, vUv).r;
  vec2 p = vec2(vUv.x * aspect, vUv.y) * 2.6;
  v += curlN(p + vec2(time * 0.035, -time * 0.025)) * noiseAmt * dt * (0.25 + d);
  v.y -= gravity * clamp(d - 0.15, 0.0, 1.4) * dt;
  o = vec4(v, 0.0, 1.0);
}`,
  pressure: `${H}
uniform sampler2D uPressure; uniform sampler2D uDivergence;
void main(){
  float L = texture(uPressure, vL).x; float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x; float B = texture(uPressure, vB).x;
  float div = texture(uDivergence, vUv).x;
  o = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
}`,
  gradient: `${H}
uniform sampler2D uPressure; uniform sampler2D uVelocity;
void main(){
  float L = texture(uPressure, vL).x; float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x; float B = texture(uPressure, vB).x;
  vec2 v = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
  o = vec4(v, 0.0, 1.0);
}`,
  clear: `${H}
uniform sampler2D uTexture; uniform float value;
void main(){ o = value * texture(uTexture, vUv); }`,
  display: `${H}
uniform sampler2D uDye;
${NOISE}
void main(){
  float d = texture(uDye, vUv).r;
  float g = hash(floor(gl_FragCoord.xy));
  float edge = d + (g - 0.5) * 0.07;
  float a = smoothstep(0.15, 0.33, edge);
  float halo = smoothstep(0.04, 0.14, d) * 0.07;
  a = max(a, halo);
  o = vec4(a, a, a, a);
}`,
};

type FBO = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number; tx: number; ty: number };
type DFBO = { read: FBO; write: FBO; swap: () => void };

class Prog {
  p: WebGLProgram;
  u: Record<string, WebGLUniformLocation | null> = {};
  constructor(
    private gl: WebGL2RenderingContext,
    vs: WebGLShader,
    src: string,
  ) {
    const fs = compile(gl, gl.FRAGMENT_SHADER, src);
    const p = gl.createProgram()!;
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.bindAttribLocation(p, 0, 'aPos');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link');
    this.p = p;
    const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(p, i);
      if (info) this.u[info.name] = gl.getUniformLocation(p, info.name);
    }
  }
  use() {
    this.gl.useProgram(this.p);
    return this;
  }
}

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
  return s;
}

export class FluidSim {
  private gl: WebGL2RenderingContext;
  private progs: Record<keyof typeof FS, Prog>;
  private vel!: DFBO;
  private dye!: DFBO;
  private pres!: DFBO;
  private div!: FBO;
  private curlF!: FBO;
  private raf = 0;
  private last = performance.now();
  private time = 0;
  private idle = 0;
  queue: Splat[] = [];

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
    });
    if (!gl) throw new Error('webgl2 unavailable');
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))
      throw new Error('float targets unavailable');
    this.gl = gl;
    const vs = compile(gl, gl.VERTEX_SHADER, VS);
    this.progs = Object.fromEntries(Object.entries(FS).map(([k, src]) => [k, new Prog(gl, vs, src)])) as Record<
      keyof typeof FS,
      Prog
    >;
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);
    this.resize();
    this.loop();
  }

  private res(base: number) {
    const W = this.gl.drawingBufferWidth;
    const Hh = this.gl.drawingBufferHeight;
    let ar = W / Hh;
    if (ar < 1) ar = 1 / ar;
    const min = Math.round(base);
    const max = Math.round(base * ar);
    return W > Hh ? { w: max, h: min } : { w: min, h: max };
  }

  private fbo(w: number, h: number): FBO {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fbo incomplete');
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h, tx: 1 / w, ty: 1 / h };
  }

  private dfbo(w: number, h: number): DFBO {
    const d: DFBO = {
      read: this.fbo(w, h),
      write: this.fbo(w, h),
      swap() {
        const t = d.read;
        d.read = d.write;
        d.write = t;
      },
    };
    return d;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    this.canvas.width = Math.round(window.innerWidth * dpr);
    this.canvas.height = Math.round(window.innerHeight * dpr);
    const small = window.innerWidth < 760;
    const s = this.res(small ? 96 : 128);
    const d = this.res(small ? 320 : 560);
    this.vel = this.dfbo(s.w, s.h);
    this.pres = this.dfbo(s.w, s.h);
    this.div = this.fbo(s.w, s.h);
    this.curlF = this.fbo(s.w, s.h);
    this.dye = this.dfbo(d.w, d.h);
  }

  private bind(unit: number, f: FBO) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, f.tex);
    return unit;
  }

  private blit(target: FBO | null) {
    const gl = this.gl;
    if (target) {
      gl.viewport(0, 0, target.w, target.h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    } else {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  private applySplat(s: Splat) {
    const gl = this.gl;
    const aspect = this.canvas.width / this.canvas.height;
    const p = this.progs.splat.use();
    const x = s.x / window.innerWidth;
    const y = 1 - s.y / window.innerHeight;
    const radius = s.radius * (aspect > 1 ? aspect : 1);
    gl.uniform2f(p.u.texel, this.vel.read.tx, this.vel.read.ty);
    gl.uniform1i(p.u.uTarget, this.bind(0, this.vel.read));
    gl.uniform1f(p.u.aspect, aspect);
    gl.uniform2f(p.u.point, x, y);
    gl.uniform3f(p.u.color, s.dx, -s.dy, 0);
    gl.uniform1f(p.u.radius, radius);
    this.blit(this.vel.write);
    this.vel.swap();
    if (s.amount > 0) {
      gl.uniform1i(p.u.uTarget, this.bind(0, this.dye.read));
      gl.uniform3f(p.u.color, s.amount, s.amount, s.amount);
      this.blit(this.dye.write);
      this.dye.swap();
    }
  }

  private step(dt: number) {
    const gl = this.gl;
    gl.disable(gl.BLEND);
    const v = this.vel;
    const tx = v.read.tx;
    const ty = v.read.ty;

    let p = this.progs.curl.use();
    gl.uniform2f(p.u.texel, tx, ty);
    gl.uniform1i(p.u.uVelocity, this.bind(0, v.read));
    this.blit(this.curlF);

    p = this.progs.vorticity.use();
    gl.uniform2f(p.u.texel, tx, ty);
    gl.uniform1i(p.u.uVelocity, this.bind(0, v.read));
    gl.uniform1i(p.u.uCurl, this.bind(1, this.curlF));
    gl.uniform1f(p.u.curl, 15);
    gl.uniform1f(p.u.dt, dt);
    this.blit(v.write);
    v.swap();

    p = this.progs.forces.use();
    gl.uniform2f(p.u.texel, tx, ty);
    gl.uniform1i(p.u.uVelocity, this.bind(0, v.read));
    gl.uniform1i(p.u.uDye, this.bind(1, this.dye.read));
    gl.uniform1f(p.u.time, this.time);
    gl.uniform1f(p.u.dt, dt);
    gl.uniform1f(p.u.noiseAmt, 34);
    gl.uniform1f(p.u.gravity, 260);
    gl.uniform1f(p.u.aspect, this.canvas.width / this.canvas.height);
    this.blit(v.write);
    v.swap();

    p = this.progs.divergence.use();
    gl.uniform2f(p.u.texel, tx, ty);
    gl.uniform1i(p.u.uVelocity, this.bind(0, v.read));
    this.blit(this.div);

    p = this.progs.clear.use();
    gl.uniform2f(p.u.texel, tx, ty);
    gl.uniform1i(p.u.uTexture, this.bind(0, this.pres.read));
    gl.uniform1f(p.u.value, 0.8);
    this.blit(this.pres.write);
    this.pres.swap();

    p = this.progs.pressure.use();
    gl.uniform2f(p.u.texel, tx, ty);
    gl.uniform1i(p.u.uDivergence, this.bind(1, this.div));
    for (let i = 0; i < 18; i++) {
      gl.uniform1i(p.u.uPressure, this.bind(0, this.pres.read));
      this.blit(this.pres.write);
      this.pres.swap();
    }

    p = this.progs.gradient.use();
    gl.uniform2f(p.u.texel, tx, ty);
    gl.uniform1i(p.u.uPressure, this.bind(0, this.pres.read));
    gl.uniform1i(p.u.uVelocity, this.bind(1, v.read));
    this.blit(v.write);
    v.swap();

    p = this.progs.advect.use();
    gl.uniform2f(p.u.texel, tx, ty);
    gl.uniform2f(p.u.velTexel, tx, ty);
    gl.uniform1i(p.u.uVelocity, this.bind(0, v.read));
    gl.uniform1i(p.u.uSource, this.bind(0, v.read));
    gl.uniform1f(p.u.dt, dt);
    gl.uniform1f(p.u.dissipation, 0.35);
    this.blit(v.write);
    v.swap();

    gl.uniform2f(p.u.texel, this.dye.read.tx, this.dye.read.ty);
    gl.uniform1i(p.u.uVelocity, this.bind(0, v.read));
    gl.uniform1i(p.u.uSource, this.bind(1, this.dye.read));
    gl.uniform1f(p.u.dissipation, 1.55);
    this.blit(this.dye.write);
    this.dye.swap();
  }

  private render() {
    const gl = this.gl;
    const p = this.progs.display.use();
    gl.uniform2f(p.u.texel, this.dye.read.tx, this.dye.read.ty);
    gl.uniform1i(p.u.uDye, this.bind(0, this.dye.read));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min((now - this.last) / 1000, 1 / 30);
    this.last = now;
    if (document.hidden) return;
    this.time += dt;
    if (this.queue.length) {
      this.idle = 0;
      const q = this.queue.splice(0, 24);
      q.forEach((s) => this.applySplat(s));
    } else this.idle += dt;
    // after ~9s without input the field has fully dissipated: rest the GPU
    if (this.idle > 9) return;
    this.step(dt);
    this.render();
  };

  destroy() {
    cancelAnimationFrame(this.raf);
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

/** Global bus so any component can drop ink, even before the sim boots. */
class InkBus {
  sim: FluidSim | null = null;
  enabled = true;
  private pending: Splat[] = [];

  attach(sim: FluidSim | null) {
    this.sim = sim;
    if (sim) {
      sim.queue.push(...this.pending);
      this.pending = [];
    }
  }

  splat(x: number, y: number, dx = 0, dy = 0, amount = 0.5, radius = 0.0025) {
    if (!this.enabled) return;
    const s = { x, y, dx, dy, amount, radius };
    if (this.sim) this.sim.queue.push(s);
    else if (this.pending.length < 40) this.pending.push(s);
  }

  /** A radial bloom of ink: clicks, seals and chapter thresholds. */
  burst(x: number, y: number, power = 1) {
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.6;
      const v = (320 + Math.random() * 520) * power;
      this.splat(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.26 * power, 0.0006 * power);
    }
    this.splat(x, y, 0, 0, 0.75 * power, 0.0016 * power);
  }

  /** A row of heavy deposits that run downward: section-edge drips. */
  rain(y: number, count = 6, power = 1) {
    const n = Math.max(2, count - 1 + Math.floor(Math.random() * 3));
    for (let i = 0; i < n; i++) {
      const x = (i + Math.random()) * (window.innerWidth / n);
      const yy = y + (Math.random() - 0.3) * 60;
      const heavy = Math.random() < 0.35;
      this.splat(x, yy, (Math.random() - 0.5) * 40, (40 + Math.random() * 90) * power, (heavy ? 0.7 : 0.4) * power, heavy ? 0.0005 : 0.00018 + Math.random() * 0.0002);
    }
  }
}

export const ink = new InkBus();
