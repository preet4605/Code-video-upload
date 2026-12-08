/**
 * director.mjs — the episode-wide "director's layer". Call ONCE per frame after the shot has drawn (and after any shot-level
 * satsuei if you keep it). One unified grade + lens kit so every shot of an episode shares black level, tone curve and finish.
 *
 *   const dir = createDirector({ preset: 'standard' });
 *   dir.apply(ctx, W, H, { frame, seed, phase: shot.meta.phase, lights: set.lightPoints(cam), letterbox: 0.08 });
 *
 * phase: 'cyan' | 'red' | 'gold' | 'neutral' | { a, b, mix }  (crossfade between two phases) — picked from meta.phase.
 * Cost: one LUT pass over the pixels (+ optional fringe), bloom at 1/4 res, a few gradient draws. ~15-25 ms at 540x960.
 */
import { createCanvas, getCanvas, clamp, clamp01, lerp, smoothstep, hash, rgba } from './util.mjs';
import { drawLetterbox } from './camera3d.mjs';

/** Per-phase tint table. shadow/high are additive offsets (0..1 units) applied only above black, so black level stays shared. */
export const PHASE_TINTS = {
  neutral: { shadow: [0, 0, 0], high: [0, 0, 0], sat: 1.0, gain: [1, 1, 1], bloomColor: [255, 255, 255] },
  cyan: { shadow: [-0.006, 0.003, 0.016], high: [-0.006, 0.006, 0.01], sat: 1.06, gain: [0.99, 1.0, 1.02], bloomColor: [150, 225, 255] },
  red: { shadow: [0.045, -0.012, -0.008], high: [0.040, 0.0, -0.028], sat: 1.12, gain: [1.04, 0.98, 0.96], bloomColor: [255, 140, 110] },
  gold: { shadow: [0.014, 0.008, -0.012], high: [0.045, 0.032, -0.022], sat: 1.02, gain: [1.04, 1.02, 0.97], bloomColor: [255, 225, 160] },
};

export const PRESETS = {
  off: { grade: false, bloom: 0, halation: 0, streak: 0, bokeh: 0, grain: 0, vignette: 0, fringe: 0 },
  light: { bloom: 0.35, halation: 0.12, streak: 0.25, bokeh: 0.3, grain: 0.03, vignette: 0.28, fringe: 0.8 },
  standard: { bloom: 0.42, halation: 0.2, streak: 0.55, bokeh: 0.5, grain: 0.04, vignette: 0.62, fringe: 1.4 },
  heavy: { bloom: 0.95, halation: 0.45, streak: 0.9, bokeh: 0.75, grain: 0.085, vignette: 0.7, fringe: 2.4 },
};

const DEFAULTS = {
  grade: { lift: 0.0, gain: 1.0, gamma: 0.94, contrast: 0.26, black: 0.008, white: 0.99, sat: 1.12, phaseStrength: 1 },
  bloomCfg: { threshold: 0.7, radius: 3.0 },
  halationCfg: { radius: 8, color: [255, 95, 50] },
  streakCfg: { max: 8, length: 0.30, threshold: 0.68, color: [140, 200, 255], thickness: 2.4 },
  bokehCfg: { minCoc: 3.5, maxCoc: 60 },
  grainCfg: { size: 1.0, mono: 0.85 },
  vignetteCfg: { radius: 0.52, power: 1.0 },
  fringeCfg: { start: 0.35 },
};

const lerpArr = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const sCurve = (y) => y * y * (3 - 2 * y);

function resolvePhase(phase) {
  if (!phase) return PHASE_TINTS.neutral;
  if (typeof phase === 'string') return PHASE_TINTS[phase] || PHASE_TINTS.neutral;
  const A = PHASE_TINTS[phase.a] || PHASE_TINTS.neutral, B = PHASE_TINTS[phase.b] || PHASE_TINTS.neutral, m = clamp01(phase.mix ?? 0);
  return { shadow: lerpArr(A.shadow, B.shadow, m), high: lerpArr(A.high, B.high, m), sat: lerp(A.sat, B.sat, m), gain: lerpArr(A.gain, B.gain, m), bloomColor: lerpArr(A.bloomColor, B.bloomColor, m) };
}

/**
 * Build the 3x256 LUT for a grade + phase. Pure & testable. Guarantees: monotone non-decreasing per channel, and
 * lut[c][0] === round(255*black) for EVERY phase (tints are zero at black) => consistent black level across shots.
 */
export function buildLut(grade, tint) {
  const g = { ...DEFAULTS.grade, ...grade };
  const P = tint;
  const lut = [new Uint8ClampedArray(256), new Uint8ClampedArray(256), new Uint8ClampedArray(256)];
  const ps = g.phaseStrength;
  for (let c = 0; c < 3; c++) {
    let prev = -1;
    for (let i = 0; i < 256; i++) {
      let y = i / 255;
      y = y * g.gain * (1 + (P.gain[c] - 1) * ps) + g.lift * (1 - y) * smoothstep(0, 0.08, y) ; // lift only above black
      y = clamp01(y);
      y = Math.pow(y, 1 / g.gamma);
      y = lerp(y, sCurve(y), g.contrast);
      const wS = smoothstep(0.0, 0.14, y) * (1 - smoothstep(0.35, 0.75, y));
      const wH = smoothstep(0.4, 1, y);
      y += (P.shadow[c] * wS + P.high[c] * wH) * ps;
      y = g.black + clamp01(y) * (g.white - g.black);
      const v = Math.round(clamp01(y) * 255);
      prev = Math.max(prev, v); lut[c][i] = prev; // enforce monotone
    }
  }
  return lut;
}

const luma = (r, g, b) => r * 0.299 + g * 0.587 + b * 0.114;

/**
 * createDirector(opts): { apply, params, lut(phase) }.
 * opts: preset ('off'|'light'|'standard'|'heavy') + any override: grade:{...}, bloom, halation, streak, bokeh, grain, vignette, fringe (strength numbers), plus *Cfg objects.
 */
export function createDirector(opts = {}) {
  const preset = PRESETS[opts.preset || 'standard'];
  const P = {
    ...preset, ...Object.fromEntries(['bloom', 'halation', 'streak', 'bokeh', 'grain', 'vignette', 'fringe'].filter((k) => opts[k] != null).map((k) => [k, opts[k]])),
    grade: opts.grade === false || preset.grade === false ? false : { ...DEFAULTS.grade, ...(opts.grade || {}) },
    bloomCfg: { ...DEFAULTS.bloomCfg, ...(opts.bloomCfg || {}) },
    halationCfg: { ...DEFAULTS.halationCfg, ...(opts.halationCfg || {}) },
    streakCfg: { ...DEFAULTS.streakCfg, ...(opts.streakCfg || {}) },
    bokehCfg: { ...DEFAULTS.bokehCfg, ...(opts.bokehCfg || {}) },
    grainCfg: { ...DEFAULTS.grainCfg, ...(opts.grainCfg || {}) },
    vignetteCfg: { ...DEFAULTS.vignetteCfg, ...(opts.vignetteCfg || {}) },
    fringeCfg: { ...DEFAULTS.fringeCfg, ...(opts.fringeCfg || {}) },
  };
  const lutCache = new Map();
  const lutFor = (phase) => {
    const t = resolvePhase(phase);
    const key = JSON.stringify([phase, P.grade]);
    let l = lutCache.get(key);
    if (!l) { l = buildLut(P.grade || {}, t); if (lutCache.size > 64) lutCache.clear(); lutCache.set(key, l); }
    return { lut: l, tint: t };
  };

  // grain: 4 pre-generated tiles (seeded), cycled with a per-frame offset
  const grainTiles = [];
  function grainTile(i, seed) {
    const key = i + ':' + seed;
    let e = grainTiles.find((g) => g.key === key);
    if (e) return e.canvas;
    const S = 256, c = createCanvas(S, S), g = c.getContext('2d'), id = g.createImageData(S, S);
    for (let p = 0; p < S * S; p++) {
      const n = (hash(seed, i, p) + hash(seed, i + 77, p) + hash(seed, i + 191, p)) / 3; // ~gaussian
      const v = Math.round(clamp(128 + (n - 0.5) * 2 * 120, 0, 255));
      const cn = P.grainCfg.mono;
      id.data[p * 4] = lerp(Math.round(clamp(128 + (hash(seed + 1, i, p) - 0.5) * 200, 0, 255)), v, cn);
      id.data[p * 4 + 1] = v;
      id.data[p * 4 + 2] = lerp(Math.round(clamp(128 + (hash(seed + 2, i, p) - 0.5) * 200, 0, 255)), v, cn);
      id.data[p * 4 + 3] = 255;
    }
    g.putImageData(id, 0, 0);
    if (grainTiles.length > 8) grainTiles.shift();
    grainTiles.push({ key, canvas: c });
    return c;
  }

  function apply(ctx, W, H, state = {}) {
    const frame = state.frame ?? 0, seed = state.seed ?? 1;
    const s = (state.strength ?? 1);
    const { lut, tint } = lutFor(state.phase);
    // ── snapshot for bloom/streaks BEFORE grading (cheap: 1/4 res)
    const needBright = P.bloom > 0 || P.halation > 0 || P.streak > 0;
    let bright = null, sw = 0, sh = 0, peaks = [];
    if (needBright) {
      sw = Math.max(8, W >> 2); sh = Math.max(8, H >> 2);
      const sm = getCanvas('dir_small', sw, sh);
      sm.ctx.drawImage(ctx.canvas, 0, 0, sw, sh);
      const id = sm.ctx.getImageData(0, 0, sw, sh), d = id.data;
      const thr = P.bloomCfg.threshold * 255;
      const cell = 6, cw = Math.ceil(sw / cell);
      const best = new Float32Array(cw * Math.ceil(sh / cell)), bx = new Int16Array(best.length), by = new Int16Array(best.length);
      for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
        const i = (y * sw + x) * 4;
        const l = Math.max(d[i], d[i + 1], d[i + 2]);
        const b = l > thr ? (l - thr) / (255 - thr) : 0;
        if (b > 0) { const ci = ((y / cell) | 0) * cw + ((x / cell) | 0); if (b > best[ci]) { best[ci] = b; bx[ci] = x; by[ci] = y; } }
        const k = b * b * (3 - 2 * b); // soft knee
        d[i] = d[i] * k; d[i + 1] = d[i + 1] * k; d[i + 2] = d[i + 2] * k; d[i + 3] = 255;
      }
      for (let i = 0; i < best.length; i++) if (best[i] > P.streakCfg.threshold) peaks.push({ x: bx[i] * 4, y: by[i] * 4, b: best[i], r: d[(by[i] * sw + bx[i]) * 4], g: d[(by[i] * sw + bx[i]) * 4 + 1], bl: d[(by[i] * sw + bx[i]) * 4 + 2] });
      sm.ctx.putImageData(id, 0, 0);
      bright = sm;
      peaks.sort((a, b) => b.b - a.b);
    }
    // ── grade + fringe (one pass)
    if (P.grade) {
      const img = ctx.getImageData(0, 0, W, H), d = img.data;
      const lr = lut[0], lg = lut[1], lb = lut[2];
      const sat = (P.grade.sat) * lerp(1, tint.sat, P.grade.phaseStrength);
      const fr = P.fringe * s * (W / 540), doFringe = fr > 0.05;
      const src = doFringe ? new Uint8ClampedArray(d) : null;
      const cx = W / 2, cy = H / 2, st = P.fringeCfg.start;
      for (let y = 0; y < H; y++) {
        const dy = (y - cy) / cy;
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          let r = d[i], g = d[i + 1], b = d[i + 2];
          if (doFringe) {
            const dx = (x - cx) / cx, r2 = dx * dx * 0.5 + dy * dy * 0.5;
            if (r2 > st) {
              const sh = fr * (r2 - st) * 2.2;
              const xr = clamp(Math.round(x + dx * sh), 0, W - 1), xb = clamp(Math.round(x - dx * sh), 0, W - 1);
              const yr = clamp(Math.round(y + dy * sh * 0.6), 0, H - 1), yb = clamp(Math.round(y - dy * sh * 0.6), 0, H - 1);
              r = src[(yr * W + xr) * 4]; b = src[(yb * W + xb) * 4 + 2];
            }
          }
          const l = luma(r, g, b);
          r = l + (r - l) * sat; g = l + (g - l) * sat; b = l + (b - l) * sat;
          d[i] = lr[r < 0 ? 0 : r > 255 ? 255 : r | 0]; d[i + 1] = lg[g < 0 ? 0 : g > 255 ? 255 : g | 0]; d[i + 2] = lb[b < 0 ? 0 : b > 255 ? 255 : b | 0];
        }
      }
      ctx.putImageData(img, 0, 0);
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // ── bloom + halation
    if (bright && (P.bloom > 0 || P.halation > 0)) {
      const bc = tint.bloomColor;
      if (P.bloom > 0) {
        const b1 = getCanvas('dir_bloom', sw, sh);
        b1.ctx.filter = `blur(${P.bloomCfg.radius}px)`; b1.ctx.drawImage(bright.canvas, 0, 0); b1.ctx.filter = 'none';
        ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = clamp01(P.bloom * s * 0.9);
        ctx.drawImage(b1.canvas, 0, 0, W, H);
        // tint pass so the bloom takes the phase colour
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp01(P.bloom * s * 0.18);
        const tb = getCanvas('dir_bloomT', sw, sh);
        tb.ctx.drawImage(b1.canvas, 0, 0); tb.ctx.globalCompositeOperation = 'source-atop'; tb.ctx.fillStyle = rgba(bc, 1); tb.ctx.fillRect(0, 0, sw, sh);
        ctx.drawImage(tb.canvas, 0, 0, W, H);
      }
      if (P.halation > 0) {
        const b2 = getCanvas('dir_hal', sw, sh);
        b2.ctx.filter = `blur(${P.halationCfg.radius}px)`; b2.ctx.drawImage(bright.canvas, 0, 0); b2.ctx.filter = 'none';
        b2.ctx.globalCompositeOperation = 'multiply'; b2.ctx.fillStyle = rgba(P.halationCfg.color, 1); b2.ctx.fillRect(0, 0, sw, sh);
        ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = clamp01(P.halation * s * 1.6);
        ctx.drawImage(b2.canvas, 0, 0, W, H);
      }
    }
    // ── anamorphic streaks from the brightest points
    if (P.streak > 0 && peaks.length) {
      ctx.globalCompositeOperation = 'lighter';
      const n = Math.min(P.streakCfg.max, peaks.length);
      for (let i = 0; i < n; i++) {
        const p = peaks[i];
        const len = W * P.streakCfg.length * (0.5 + p.b * 0.7);
        const th = P.streakCfg.thickness * (W / 540) * (0.7 + p.b);
        const cc = [lerp(p.r, P.streakCfg.color[0], 0.55), lerp(p.g, P.streakCfg.color[1], 0.55), lerp(p.bl, P.streakCfg.color[2], 0.55)];
        const mx = Math.max(cc[0], cc[1], cc[2]) || 1, k = 255 / mx;
        const col = [cc[0] * k, cc[1] * k, cc[2] * k];
        const g = ctx.createLinearGradient(p.x - len, 0, p.x + len, 0);
        const a = clamp01(P.streak * s * p.b * 0.55);
        g.addColorStop(0, rgba(col, 0)); g.addColorStop(0.5, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g; ctx.fillRect(p.x - len, p.y - th / 2, len * 2, th);
        const g2 = ctx.createLinearGradient(p.x - len * 0.35, 0, p.x + len * 0.35, 0);
        g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(0.5, `rgba(255,255,255,${a * 0.6})`); g2.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g2; ctx.fillRect(p.x - len * 0.35, p.y - th * 0.25, len * 0.7, th * 0.5);
      }
    }
    // ── bokeh discs for out-of-focus lights
    if (P.bokeh > 0 && state.lights && state.lights.length) {
      ctx.globalCompositeOperation = 'screen';
      for (const L of state.lights) {
        const coc = L.coc ?? 0;
        if (coc < P.bokehCfg.minCoc) continue;
        const R = Math.min(coc, P.bokehCfg.maxCoc);
        const area = Math.min(1, (L.r * L.r) / (R * R) + 0.06);
        const a = clamp01(P.bokeh * s * (L.intensity ?? 1) * (0.2 + 0.8 * area) * 0.5);
        const g = ctx.createRadialGradient(L.x, L.y, R * 0.1, L.x, L.y, R);
        g.addColorStop(0, rgba(L.color, a * 0.55)); g.addColorStop(0.82, rgba(L.color, a * 0.7)); g.addColorStop(0.93, rgba(L.color, a * 1.0)); g.addColorStop(1, rgba(L.color, 0));
        ctx.save(); ctx.translate(L.x, L.y); ctx.scale(0.86, 1); ctx.translate(-L.x, -L.y);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(L.x, L.y, R, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
    // ── vignette
    ctx.globalAlpha = 1;
    if (P.vignette > 0) {
      ctx.globalCompositeOperation = 'multiply';
      const R = Math.hypot(W, H) / 2;
      const g = ctx.createRadialGradient(W / 2, H * 0.47, R * P.vignetteCfg.radius, W / 2, H * 0.47, R * 1.02);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      const v = Math.round(255 * (1 - P.vignette * s * 0.62));
      g.addColorStop(1, `rgb(${v},${v},${Math.min(255, v + 6)})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    // ── animated seeded grain (soft-light so blacks do not float)
    if (P.grain > 0) {
      const tile = grainTile(frame % 4, seed & 0xffff);
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = clamp01(P.grain * s * 8);
      const ox = Math.floor(hash(seed, frame, 1) * 256), oy = Math.floor(hash(seed, frame, 2) * 256);
      const sz = 256 * P.grainCfg.size;
      for (let y = -oy * P.grainCfg.size; y < H; y += sz) for (let x = -ox * P.grainCfg.size; x < W; x += sz) ctx.drawImage(tile, x, y, sz, sz);
    }
    ctx.restore();
    // ── letterbox last, hard black
    if (state.letterbox) drawLetterbox(ctx, W, H, state.letterbox);
  }
  return { apply, params: P, lut: (phase) => lutFor(phase).lut, buildLut };
}
