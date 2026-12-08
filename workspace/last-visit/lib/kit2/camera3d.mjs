/**
 * camera3d.mjs — virtual perspective camera + weighted camera paths + lens tools. Pure functions, no I/O.
 * World: metres, +y up, camera looks toward `target`. Sensor is 9:16 portrait (20.25 x 36 mm) so the lens
 * mm number means what it does on a camera held vertically: 35mm ~ 54 deg vertical, 24mm ~ 73 deg, 85mm ~ 24 deg.
 */
import { v3, clamp, clamp01, lerp, easeInOut, noise1, getCanvas } from './util.mjs';

export const SENSOR_H = 36;
export const SENSOR_W = 20.25;
export const vfovFromLens = (mm) => 2 * Math.atan(SENSOR_H / 2 / mm);
export const lensFromVfov = (rad) => (SENSOR_H / 2) / Math.tan(rad / 2);

/**
 * makeCamera({pos,target,lens=35,roll=0 (deg),W,H,near=0.1,focus=dist to target,aperture})
 * -> camera object. All screen output is in pixels of W x H.
 */
export function makeCamera({ pos, target, lens = 35, roll = 0, W = 540, H = 960, near = 0.1, focus = null, up = [0, 1, 0], shift = [0, 0] }) {
  const fwd = v3.norm(v3.sub(target, pos));
  let right = v3.cross(fwd, up);
  if (v3.len(right) < 1e-6) right = [1, 0, 0];
  right = v3.norm(right);
  let upv = v3.cross(right, fwd);
  const r = (roll * Math.PI) / 180, cr = Math.cos(r), sr = Math.sin(r);
  const R2 = [right[0] * cr + upv[0] * sr, right[1] * cr + upv[1] * sr, right[2] * cr + upv[2] * sr];
  const U2 = [upv[0] * cr - right[0] * sr, upv[1] * cr - right[1] * sr, upv[2] * cr - right[2] * sr];
  const fpx = (H / 2) / Math.tan(vfovFromLens(lens) / 2); // focal length in pixels
  const cam = {
    pos, target, lens, roll, W, H, near, fwd, right: R2, up: U2, f: fpx, shift,
    focus: focus ?? v3.len(v3.sub(target, pos)),
    /** world -> camera space [x right, y up, z forward] */
    toCam(x, y, z) { const d = [x - pos[0], y - pos[1], z - pos[2]]; return [v3.dot(d, R2), v3.dot(d, U2), v3.dot(d, fwd)]; },
    /** project(x,y,z) -> {x,y,scale,depth,visible}; scale = pixels per world metre at that depth */
    project(x, y, z) {
      const d0 = x - pos[0], d1 = y - pos[1], d2 = z - pos[2];
      const zc = d0 * fwd[0] + d1 * fwd[1] + d2 * fwd[2];
      const xc = d0 * R2[0] + d1 * R2[1] + d2 * R2[2];
      const yc = d0 * U2[0] + d1 * U2[1] + d2 * U2[2];
      const s = fpx / Math.max(zc, 1e-4);
      return { x: W / 2 + shift[0] * W + xc * s, y: H / 2 + shift[1] * H - yc * s, scale: s, depth: zc, visible: zc > near };
    },
    projectV(p) { return this.project(p[0], p[1], p[2]); },
    /** ray through screen pixel -> world direction (unit) */
    ray(sx, sy) {
      const xc = (sx - W / 2 - shift[0] * W) / fpx, yc = -(sy - H / 2 - shift[1] * H) / fpx;
      return v3.norm([R2[0] * xc + U2[0] * yc + fwd[0], R2[1] * xc + U2[1] * yc + fwd[1], R2[2] * xc + U2[2] * yc + fwd[2]]);
    },
    /** intersect the pixel ray with plane y=h -> [x,h,z] or null */
    groundAt(sx, sy, h = 0) {
      const d = this.ray(sx, sy);
      if (Math.abs(d[1]) < 1e-6) return null;
      const t = (h - pos[1]) / d[1];
      return t > 0 ? [pos[0] + d[0] * t, h, pos[2] + d[2] * t] : null;
    },
    /** clip a 3D polygon to the near plane, return projected 2D points [{x,y,depth,scale}] (may be empty) */
    projectPoly(pts) {
      const c = pts.map((p) => this.toCam(p[0], p[1], p[2]));
      const out = [];
      const n = c.length;
      for (let i = 0; i < n; i++) {
        const a = c[i], b = c[(i + 1) % n];
        const ain = a[2] > near, bin = b[2] > near;
        if (ain) out.push(a);
        if (ain !== bin) { const t = (near - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), near]); }
      }
      return out.map((q) => { const s = fpx / q[2]; return { x: W / 2 + shift[0] * W + q[0] * s, y: H / 2 + shift[1] * H - q[1] * s, depth: q[2], scale: s }; });
    },
    /** vertical field of view (rad) */
    vfov: vfovFromLens(lens),
    /** blur hint filled by sampleCamera (whip pans etc.) */
    blur: { dx: 0, dy: 0, px: 0 },
  };
  return cam;
}

/**
 * Card (2D sprite, e.g. a character) placed at a 3D position, standing on the ground by its foot anchor.
 * pos = [x, groundY, z] (feet). heightM = real height; spriteHeightPx = height of the art at scale 1.
 * -> {x,y (foot, screen px), scale (draw scale for the asset), px (sprite height on screen), depth, visible}
 */
export function placeCard(cam, pos, { heightM = 1.78, spriteHeightPx = 455 } = {}) {
  const p = cam.project(pos[0], pos[1], pos[2]);
  const px = p.scale * heightM;
  return { x: p.x, y: p.y, scale: px / spriteHeightPx, px, depth: p.depth, visible: p.visible && p.x > -px && p.x < cam.W + px, pos, pxPerM: p.scale };
}

// ───────────────────────── textured quads (perspective-correct via subdivision) ─────────────────────────
function drawTri(ctx, img, s0, s1, s2, d0, d1, d2, pad = 0.6) {
  const det = (s1[0] - s0[0]) * (s2[1] - s0[1]) - (s2[0] - s0[0]) * (s1[1] - s0[1]);
  if (Math.abs(det) < 1e-9) return;
  const a = ((d1[0] - d0[0]) * (s2[1] - s0[1]) - (d2[0] - d0[0]) * (s1[1] - s0[1])) / det;
  const c = ((d2[0] - d0[0]) * (s1[0] - s0[0]) - (d1[0] - d0[0]) * (s2[0] - s0[0])) / det;
  const b = ((d1[1] - d0[1]) * (s2[1] - s0[1]) - (d2[1] - d0[1]) * (s1[1] - s0[1])) / det;
  const d = ((d2[1] - d0[1]) * (s1[0] - s0[0]) - (d1[1] - d0[1]) * (s2[0] - s0[0])) / det;
  const e = d0[0] - a * s0[0] - c * s0[1];
  const f = d0[1] - b * s0[0] - d * s0[1];
  // clip path expanded from centroid to hide seams
  const cx = (d0[0] + d1[0] + d2[0]) / 3, cy = (d0[1] + d1[1] + d2[1]) / 3;
  const ex = (p) => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + (dx / l) * pad, p[1] + (dy / l) * pad]; };
  const q0 = ex(d0), q1 = ex(d1), q2 = ex(d2);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.closePath(); ctx.clip();
  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

/**
 * Draw a texture on a 3D quad. corners3d = [TL, TR, BR, BL] in world space. Grid vertices are interpolated in 3D
 * and then projected, so the mapping is perspective-correct (affine only inside each small cell).
 * `img` is a canvas/Image; size read from img.width/height.
 */
export function drawCard3D(ctx, cam, img, corners3d, { nu = 8, nv = 4, alpha = 1 } = {}) {
  const [TL, TR, BR, BL] = corners3d;
  const iw = img.width, ih = img.height;
  // cull + adaptive subdivision: tiny or off-screen cards cost almost nothing
  const pc = corners3d.map((p) => cam.project(p[0], p[1], p[2]));
  if (pc.every((p) => !p.visible)) return;
  const xs = pc.map((p) => p.x), ys = pc.map((p) => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (pc.every((p) => p.visible) && (x1 < -10 || x0 > cam.W + 10 || y1 < -10 || y0 > cam.H + 10)) return;
  const ext = Math.max(x1 - x0, y1 - y0);
  if (ext < 2) return;
  if (ext < 90) { nu = Math.min(nu, 2); nv = 1; } else if (ext < 220) { nu = Math.min(nu, 4); nv = Math.min(nv, 2); }
  const grid = [];
  for (let j = 0; j <= nv; j++) {
    const row = [];
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv;
      const top = v3.lerp(TL, TR, u), bot = v3.lerp(BL, BR, u);
      const w = v3.lerp(top, bot, v);
      const p = cam.project(w[0], w[1], w[2]);
      row.push(p.visible ? [p.x, p.y] : null);
    }
    grid.push(row);
  }
  ctx.save();
  ctx.globalAlpha *= alpha;
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = grid[j][i], b = grid[j][i + 1], c = grid[j + 1][i + 1], d = grid[j + 1][i];
      if (!a || !b || !c || !d) continue;
      const sx0 = (i / nu) * iw, sx1 = ((i + 1) / nu) * iw, sy0 = (j / nv) * ih, sy1 = ((j + 1) / nv) * ih;
      drawTri(ctx, img, [sx0, sy0], [sx1, sy0], [sx1, sy1], a, b, c);
      drawTri(ctx, img, [sx0, sy0], [sx1, sy1], [sx0, sy1], a, c, d);
    }
  }
  ctx.restore();
}

// ───────────────────────── camera paths ─────────────────────────
// A "path" is a pure function t(seconds) -> { pos:[x,y,z], target:[x,y,z], lens, roll } (+ optional extras).
const E = {
  linear: (t) => t,
  inOut: easeInOut,
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
  smooth: (t) => t * t * (3 - 2 * t),
};
const eFn = (e) => (typeof e === 'function' ? e : E[e] || E.inOut);

/** Eased keyframes. keys: [{t,pos,target,lens,roll,ease?}] sorted by t. Holds first/last outside the range. */
export function keyPath(keys) {
  return (t) => {
    if (t <= keys[0].t) return clone(keys[0]);
    const last = keys[keys.length - 1];
    if (t >= last.t) return clone(last);
    let i = 0;
    while (keys[i + 1].t < t) i++;
    const a = keys[i], b = keys[i + 1];
    const u = eFn(b.ease || a.ease)(clamp01((t - a.t) / (b.t - a.t)));
    return {
      pos: v3.lerp(a.pos, b.pos, u), target: v3.lerp(a.target, b.target, u),
      lens: lerp(a.lens ?? 35, b.lens ?? 35, u), roll: lerp(a.roll ?? 0, b.roll ?? 0, u),
    };
  };
}
const clone = (k) => ({ pos: [...k.pos], target: [...k.target], lens: k.lens ?? 35, roll: k.roll ?? 0 });

/** Orbit around `center` (target = center + lookOffset). angles in deg (0 = camera on +z side looking -z). */
export function orbitPath({ center, radius, height, a0 = 0, a1 = 60, t0 = 0, t1 = 3, lens = 35, lookOffset = [0, 0, 0], ease = 'inOut', radius1 = null, height1 = null, lens1 = null, roll = 0 }) {
  const e = eFn(ease);
  return (t) => {
    const u = e(clamp01((t - t0) / (t1 - t0)));
    const a = ((a0 + (a1 - a0) * u) * Math.PI) / 180;
    const r = lerp(radius, radius1 ?? radius, u), h = lerp(height, height1 ?? height, u);
    return { pos: [center[0] + Math.sin(a) * r, h, center[2] + Math.cos(a) * r], target: v3.add(center, lookOffset), lens: lerp(lens, lens1 ?? lens, u), roll };
  };
}
/** Dolly/track: straight line from `from` to `to`, looking at `target` (fixed) or at from/to-relative look points. */
export function dollyPath({ from, to, target, target1 = null, t0 = 0, t1 = 3, lens = 35, lens1 = null, ease = 'inOut', roll = 0 }) {
  const e = eFn(ease);
  return (t) => {
    const u = e(clamp01((t - t0) / (t1 - t0)));
    return { pos: v3.lerp(from, to, u), target: v3.lerp(target, target1 || target, u), lens: lerp(lens, lens1 ?? lens, u), roll };
  };
}
/** Crane: like dolly but height uses a separate (slower-start) ease so the arc feels lifted. */
export function cranePath({ from, to, target, t0 = 0, t1 = 3, lens = 35, ease = 'inOut', liftEase = 'smooth', roll = 0 }) {
  const e = eFn(ease), le = eFn(liftEase);
  return (t) => {
    const k = clamp01((t - t0) / (t1 - t0));
    const u = e(k), w = le(k);
    return { pos: [lerp(from[0], to[0], u), lerp(from[1], to[1], w), lerp(from[2], to[2], u)], target, lens, roll };
  };
}

/**
 * Whip pan modifier: rotates the look direction about the camera's own position (yaw/pitch deg) over [t0,t1] with a fast,
 * peaked ease (slow-in, violent middle, hard stop). Returns a path wrapper. The result carries `whip` (0..1 speed) for blur.
 */
export function whipPan(path, { t0, t1, yaw = 70, pitch = 0, roll = 4, hold = true, to = null, posTo = null, lensTo = null }) {
  return (t) => {
    const s = path(t);
    if (to) { // land on a subject: swing the look direction (and optionally the camera) to `to`
      const k = clamp01((t - t0) / (t1 - t0)), u = k * k * k * (k * (k * 6 - 15) + 10);
      const speed = Math.min(1, 30 * k * k * (1 - k) * (1 - k) / 1.875);
      const pos = posTo ? v3.lerp(s.pos, posTo, u) : s.pos;
      const d0 = v3.norm(v3.sub(s.target, s.pos)), d1 = v3.norm(v3.sub(to, pos));
      const d = v3.norm(v3.lerp(d0, d1, u));
      return { ...s, pos, target: v3.add(pos, v3.mul(d, 5)), lens: lensTo ? lerp(s.lens, lensTo, u) : s.lens, roll: s.roll + roll * Math.sin(Math.PI * u), whip: speed };
    }
    const k = clamp01((t - t0) / (t1 - t0));
    const u = k * k * k * (k * (k * 6 - 15) + 10); // smootherstep
    const speed = 30 * k * k * (1 - k) * (1 - k) / 1.875; // d(smootherstep)/dk normalised ~0..1
    const post = hold ? u : (k > 0 && k < 1 ? u : 0);
    const off = v3.sub(s.target, s.pos);
    const ya = (yaw * post * Math.PI) / 180, pa = (pitch * post * Math.PI) / 180;
    const cy = Math.cos(ya), sy = Math.sin(ya);
    let o = [off[0] * cy + off[2] * sy, off[1], -off[0] * sy + off[2] * cy];
    o = [o[0], o[1] + Math.tan(pa) * Math.hypot(o[0], o[2]), o[2]];
    return { ...s, target: v3.add(s.pos, o), roll: s.roll + roll * Math.sin(Math.PI * post) * Math.sign(yaw || 1), whip: Math.max(s.whip || 0, clamp01(speed)) };
  };
}

/**
 * Weight: pass a path through a critically/under-damped spring follower so every move leads, overshoots and settles.
 * Deterministic: integrated at 240 Hz from t=0, cached per path object.
 * { duration, freq (Hz, ~1.5 heavy .. 4 light), zeta (0.35 bouncy .. 1 no overshoot) }
 */
export function withSpring(path, { duration = 10, freq = 2.2, zeta = 0.55, hz = 240 } = {}) {
  const dt = 1 / hz, n = Math.ceil(duration * hz) + 2;
  const w = 2 * Math.PI * freq;
  const pack = (s) => [...s.pos, ...s.target, s.lens ?? 35, s.roll ?? 0];
  const N = 8;
  const x = new Float64Array(N), v = new Float64Array(N);
  const s0 = pack(path(0));
  for (let k = 0; k < N; k++) x[k] = s0[k];
  const samples = new Float64Array(n * N);
  for (let i = 0; i < n; i++) {
    const tgt = pack(path(i * dt));
    for (let k = 0; k < N; k++) {
      const a = w * w * (tgt[k] - x[k]) - 2 * zeta * w * v[k];
      v[k] += a * dt; x[k] += v[k] * dt;
      samples[i * N + k] = x[k];
    }
  }
  return (t) => {
    const fi = clamp(t * hz, 0, n - 2), i = Math.floor(fi), u = fi - i;
    const g = (k) => lerp(samples[i * N + k], samples[(i + 1) * N + k], u);
    const base = path(t);
    return { ...base, pos: [g(0), g(1), g(2)], target: [g(3), g(4), g(5)], lens: g(6), roll: g(7) };
  };
}

/**
 * Handheld noise (position metres, rotation deg) with an intensity envelope. intensity(t) -> 0..1 or number.
 * Breathing + micro-jitter + the occasional bigger drift. amp ~0.01-0.04 m for subtle, 0.08 for run-and-gun.
 */
export function withHandheld(path, { amp = 0.02, rotDeg = 0.35, hz = 1.3, seed = 7, intensity = 1 } = {}) {
  const I = typeof intensity === 'function' ? intensity : () => intensity;
  return (t) => {
    const s = path(t), k = I(t);
    if (k <= 0) return s;
    const n = (o, f) => noise1(t * hz * f + o * 13.7, seed + o * 31) ;
    const px = (n(1, 1) * 0.7 + n(2, 2.7) * 0.3) * amp * k;
    const py = (n(3, 1.1) * 0.7 + n(4, 3.1) * 0.3) * amp * 0.8 * k;
    const pz = n(5, 0.7) * amp * 0.5 * k;
    const yaw = (n(6, 0.9) + 0.4 * n(7, 3.3)) * rotDeg * k, pit = (n(8, 1.0) + 0.4 * n(9, 3.7)) * rotDeg * 0.8 * k;
    const off = v3.sub(s.target, s.pos);
    const ya = (yaw * Math.PI) / 180, pa = (pit * Math.PI) / 180;
    const cy = Math.cos(ya), sy = Math.sin(ya);
    const o = [off[0] * cy + off[2] * sy, off[1] + Math.tan(pa) * Math.hypot(off[0], off[2]), -off[0] * sy + off[2] * cy];
    const pos = [s.pos[0] + px, s.pos[1] + py, s.pos[2] + pz];
    return { ...s, pos, target: v3.add(pos, o), roll: s.roll + n(10, 0.8) * rotDeg * 0.8 * k };
  };
}

/** Sample a path into a camera at time t (seconds). Adds `blur` (screen-space motion of the focus plane per frame). */
export function sampleCamera(path, t, { W = 540, H = 960, fps = 30, near = 0.1, focus = null, shutter = 0.5 } = {}) {
  const s = path(t);
  const cam = makeCamera({ pos: s.pos, target: s.target, lens: s.lens ?? 35, roll: s.roll ?? 0, W, H, near, focus });
  cam.t = t;
  cam.whip = s.whip || 0;
  const h = 0.5 / fps;
  const a = path(t - h), b = path(t + h);
  const ca = makeCamera({ pos: a.pos, target: a.target, lens: a.lens ?? 35, roll: a.roll ?? 0, W, H });
  const cb = makeCamera({ pos: b.pos, target: b.target, lens: b.lens ?? 35, roll: b.roll ?? 0, W, H });
  // a world point on the focus plane in the middle of the frame, followed through time, gives the apparent image velocity
  const P = v3.add(s.pos, v3.mul(cam.fwd, cam.focus));
  const pa = ca.projectV(P), pb = cb.projectV(P);
  const dx = (pb.x - pa.x) * shutter, dy = (pb.y - pa.y) * shutter;
  cam.blur = { dx, dy, px: Math.hypot(dx, dy) };
  return cam;
}

/** Sub-frame times for real motion blur: n samples spread across the shutter around frame time. */
export function subframeTimes(f, fps = 30, shutter = 0.5, n = 4) {
  const out = [];
  for (let i = 0; i < n; i++) out.push((f + ((i + 0.5) / n - 0.5) * shutter) / fps);
  return out;
}

/** Cheap directional blur hint applier: n shifted taps of `src` accumulated onto dst. hint = cam.blur. */
export function directionalBlur(dstCtx, src, hint, { taps = 7, gain = 1 } = {}) {
  const px = hint.px * gain;
  if (px < 1.2) { dstCtx.drawImage(src, 0, 0); return; }
  const W = src.width, H = src.height;
  const acc = getCanvas('cam3d_dirblur', W, H);
  for (let i = 0; i < taps; i++) {
    const u = taps === 1 ? 0 : i / (taps - 1) - 0.5;
    acc.ctx.globalAlpha = 1 / (i + 1); // running average
    acc.ctx.drawImage(src, hint.dx * gain * u * 2, hint.dy * gain * u * 2);
  }
  acc.ctx.globalAlpha = 1;
  dstCtx.drawImage(acc.canvas, 0, 0);
}

/**
 * Speed ramp: map output time -> source time. keys: [{t (output sec), speed}] speed is eased between keys.
 * e.g. slow-mo into real time: [{t:0,speed:0.25},{t:1.2,speed:0.25},{t:1.7,speed:1}].
 * -> { remap(tOut)->tSrc, speedAt(tOut) }  (integrated numerically at 480 Hz, monotonic)
 */
export function speedRamp(keys, { hz = 480, duration = 20 } = {}) {
  const speedAt = (t) => {
    if (t <= keys[0].t) return keys[0].speed;
    const last = keys[keys.length - 1];
    if (t >= last.t) return last.speed;
    let i = 0; while (keys[i + 1].t < t) i++;
    const u = easeInOut((t - keys[i].t) / (keys[i + 1].t - keys[i].t));
    return lerp(keys[i].speed, keys[i + 1].speed, u);
  };
  const n = Math.ceil(duration * hz) + 1, tab = new Float64Array(n);
  for (let i = 1; i < n; i++) tab[i] = tab[i - 1] + speedAt((i - 0.5) / hz) / hz;
  return {
    speedAt,
    remap(t) { const fi = clamp(t * hz, 0, n - 1.001), i = Math.floor(fi); return lerp(tab[i], tab[i + 1], fi - i); },
  };
}

/**
 * Lens punch on hits: hits [{t, amp=1, dur=0.28}] -> {barrel (0..~0.25), zoom (>=1), fovKick}
 * Fast attack (~2 f), springy decay. Feed to applyLensWarp (barrel+zoom) after the frame is drawn.
 */
export function lensPunch(t, hits, { maxBarrel = 0.32, maxZoom = 0.13 } = {}) {
  let e = 0;
  for (const h of hits) {
    const dt = t - h.t;
    if (dt < -0.001 || dt > (h.dur ?? 0.28) * 3) continue;
    const dur = h.dur ?? 0.28;
    const atk = clamp01((dt + 0.001) / 0.06);
    const decay = Math.exp(-dt / (dur * 0.5)) * (0.75 + 0.25 * Math.cos(dt / dur * Math.PI * 2.0));
    e += (h.amp ?? 1) * atk * decay;
  }
  e = clamp(e, 0, 1.4);
  return { barrel: e * maxBarrel, zoom: 1 + e * maxZoom, e };
}

/**
 * Apply barrel distortion + zoom to a rendered frame (pixel remap, bilinear). src and dst are canvases of equal size.
 * barrel>0 bulges the centre (fisheye-ish); cx,cy in 0..1.
 */
export function applyLensWarp(dstCtx, src, { barrel = 0, zoom = 1, cx = 0.5, cy = 0.5 } = {}) {
  if (barrel < 0.002 && Math.abs(zoom - 1) < 0.002) { dstCtx.drawImage(src, 0, 0); return; }
  const W = src.width, H = src.height;
  const sctx = src.getContext('2d');
  const sd = sctx.getImageData(0, 0, W, H).data;
  const out = dstCtx.createImageData(W, H);
  const od = out.data;
  const ccx = cx * W, ccy = cy * H, norm = Math.hypot(W, H) / 2;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let dx = (x - ccx) / norm, dy = (y - ccy) / norm;
      const r2 = dx * dx + dy * dy;
      const k = (1 - barrel * (1 - r2 * 1.2)) / zoom; // sample closer to the centre in the middle = bulge
      const sx = ccx + dx * k * norm, sy = ccy + dy * k * norm;
      const o = (y * W + x) * 4;
      if (sx < 0 || sy < 0 || sx >= W - 1 || sy >= H - 1) { od[o + 3] = 0; continue; }
      const x0 = sx | 0, y0 = sy | 0, fx = sx - x0, fy = sy - y0, i0 = (y0 * W + x0) * 4, i1 = i0 + 4, i2 = i0 + W * 4, i3 = i2 + 4;
      const w0 = (1 - fx) * (1 - fy), w1 = fx * (1 - fy), w2 = (1 - fx) * fy, w3 = fx * fy;
      od[o] = sd[i0] * w0 + sd[i1] * w1 + sd[i2] * w2 + sd[i3] * w3;
      od[o + 1] = sd[i0 + 1] * w0 + sd[i1 + 1] * w1 + sd[i2 + 1] * w2 + sd[i3 + 1] * w3;
      od[o + 2] = sd[i0 + 2] * w0 + sd[i1 + 2] * w1 + sd[i2 + 2] * w2 + sd[i3 + 2] * w3;
      od[o + 3] = sd[i0 + 3] * w0 + sd[i1 + 3] * w1 + sd[i2 + 3] * w2 + sd[i3 + 3] * w3;
    }
  }
  dstCtx.putImageData(out, 0, 0);
}

// ───────────────────────── letterbox ─────────────────────────
/** Animated letterbox: keys [{t, frac}] frac = height of EACH bar as a fraction of frame height; eased. */
export function letterboxAt(t, keys) {
  if (!keys || !keys.length) return 0;
  if (t <= keys[0].t) return keys[0].frac;
  const last = keys[keys.length - 1];
  if (t >= last.t) return last.frac;
  let i = 0; while (keys[i + 1].t < t) i++;
  return lerp(keys[i].frac, keys[i + 1].frac, easeInOut((t - keys[i].t) / (keys[i + 1].t - keys[i].t)));
}
/** Bar fraction that frames the picture at a target aspect (w/h) inside a W x H frame. 9:16 frame at 1.85:1 -> big bars. */
export const barsForAspect = (W, H, aspect) => Math.max(0, (1 - W / aspect / H) / 2);
export function drawLetterbox(ctx, W, H, frac, color = '#000') {
  if (frac <= 0.0005) return;
  const h = Math.round(H * frac);
  ctx.save(); ctx.fillStyle = color; ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h); ctx.restore();
}

// ───────────────────────── ground-plane helpers ─────────────────────────
/**
 * Affine approximation of a ground-plane ellipse at (x,y0,z): returns a canvas matrix [a,b,c,d,e,f] that maps the
 * unit circle to an ellipse with radii rx (along world x) and rz (along world z), in true perspective foreshortening.
 * Use: ctx.save(); ctx.transform(...m); draw unit circle / radial gradient radius 1; ctx.restore().
 */
export function groundBasis(cam, x, z, rx, rz = rx, y = 0) {
  const c = cam.project(x, y, z);
  const px = cam.project(x + rx, y, z), pz = cam.project(x, y, z + rz);
  return { m: [px.x - c.x, px.y - c.y, pz.x - c.x, pz.y - c.y, c.x, c.y], center: c, visible: c.visible };
}
