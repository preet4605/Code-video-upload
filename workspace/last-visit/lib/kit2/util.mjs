/** util.mjs — shared pure helpers for kit2 (deterministic hash/PRNG, colour maths, canvas pool). */
import { createCanvas as _cc } from '../canvas.mjs';
export const createCanvas = _cc;

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeInOut = (t) => { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeIn = (t) => Math.pow(clamp01(t), 3);

/** Integer hash -> [0,1). Stateless: hash(seed, i) is the same everywhere, every time. */
export function hash(a, b = 0, c = 0) {
  let x = (Math.imul(a | 0, 0x9e3779b1) ^ Math.imul(b | 0, 0x85ebca6b) ^ Math.imul(c | 0, 0xc2b2ae35)) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Smooth 1-D value noise in [-1,1], stateless. */
export function noise1(x, seed = 1) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return (hash(seed, i) * (1 - u) + hash(seed, i + 1) * u) * 2 - 1;
}

export const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};

/** '#rrggbb' | '#rgb' | [r,g,b] -> [r,g,b] 0..255 */
export function rgb(c) {
  if (Array.isArray(c)) return c;
  let s = String(c).replace('#', '');
  if (s.length === 3) s = s.split('').map((x) => x + x).join('');
  const n = parseInt(s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const rgba = (c, a = 1) => { const [r, g, b] = rgb(c); return `rgba(${r | 0},${g | 0},${b | 0},${+a.toFixed(3)})`; };
export const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]; };
export const mixCss = (a, b, t) => { const m = mix(a, b, t); return `rgb(${m[0] | 0},${m[1] | 0},${m[2] | 0})`; };
export const scaleRgb = (c, k) => { const A = rgb(c); return [A[0] * k, A[1] * k, A[2] * k]; };
export const css = (c, a = 1) => rgba(c, a);

/** Canvas pool: reuse offscreen canvases by key+size so per-frame code never allocates. */
const pool = new Map();
export function getCanvas(key, W, H, { clear = true } = {}) {
  let e = pool.get(key);
  if (!e || e.canvas.width !== W || e.canvas.height !== H) {
    const canvas = createCanvas(W, H);
    e = { canvas, ctx: canvas.getContext('2d') };
    pool.set(key, e);
  }
  const { ctx } = e;
  // napi-canvas can leave restore()d state desynced; assigning width is the spec's full state reset
  if (clear && e.dirty) e.canvas.width = W;
  e.dirty = true;
  if (clear) ctx.clearRect(0, 0, W, H);
  return e;
}
