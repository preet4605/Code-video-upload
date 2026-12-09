/**
 * acting.mjs - small helpers for shot acting: pose blending, envelopes (bump/step/settle), path walker with a real gait, look-at head turns.
 * Everything is a pure function of time t (s). State functions returned here plug into R.actor(id, state, opts).
 */
import { walkPose, gaitPhase } from './gait.mjs';
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const easeOut = (u) => 1 - Math.pow(1 - clamp(u), 3);
/** 0..1..0 bump centred at c with half-width w */
export const bump = (t, c, w) => { const u = Math.abs(t - c) / w; return u >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * u); };
/** step 0->1 between t0 and t1 (smooth) */
export const step = (t, t0, t1) => smooth((t - t0) / Math.max(1e-6, t1 - t0));
/** overshoot-and-settle step: damped spring from 0 to 1 starting t0 */
export const settle = (t, t0, { freq = 3.2, zeta = 0.45 } = {}) => { const x = t - t0; if (x <= 0) return 0; const w = freq * 2 * Math.PI, d = zeta, wd = w * Math.sqrt(1 - d * d); return 1 - Math.exp(-d * w * x) * (Math.cos(wd * x) + (d * w / wd) * Math.sin(wd * x)); };
export function blendPose(a = {}, b = {}, u = 0) {
  if (u <= 0) return a; if (u >= 1) return b;
  const out = {}; const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  for (const k of keys) { const x = a?.[k], y = b?.[k];
    if (typeof x === 'number' && typeof y === 'number') out[k] = lerp(x, y, u);
    else if (typeof x === 'number' && y === undefined) out[k] = lerp(x, 0, u); else if (typeof y === 'number' && x === undefined) out[k] = lerp(0, y, u);
    else if (x && y && typeof x === 'object' && typeof y === 'object' && !Array.isArray(x)) out[k] = blendPose(x, y, u);
    else out[k] = u < 0.5 ? (x ?? y) : (y ?? x); }
  return out;
}
/** walk/run along a polyline of ground points [[x,z],...] at a speed; faces the direction of travel (worldYaw), arrives and settles into `idle(t)` */
export function pathWalker(spec, pts, { t0 = 0, speed = 1.2, kind = 'walk', y = 0, idle = () => ({}), faceEnd = null, ramp = 0.25, start = null } = {}) {
  const segs = []; let L = 0; for (let i = 0; i < pts.length - 1; i++) { const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dz); segs.push({ a: pts[i], dx, dz, l, s0: L, yaw: Math.atan2(dx, dz) * 180 / Math.PI }); L += l; }
  const T = L / speed;
  return (t) => {
    const tt = t - t0, d = clamp(tt * speed, 0, L);
    let sg = segs[segs.length - 1]; for (const s of segs) if (d <= s.s0 + s.l) { sg = s; break; }
    const u = sg.l ? (d - sg.s0) / sg.l : 0, x = sg.a[0] + sg.dx * u, z = sg.a[1] + sg.dz * u;
    const moving = tt > 0 && tt < T;
    const gp = walkPose(spec, gaitPhase(spec, kind, speed, Math.max(0, tt)) , speed, kind);
    const k = clamp(Math.min(tt / ramp, (T - tt) / ramp)); // blend in/out of the gait
    const id = idle(t);
    let yaw = tt <= 0 && start != null ? start : sg.yaw;
    if (tt >= T && faceEnd != null) yaw = lerp(sg.yaw, faceEnd, smooth((tt - T) / 0.4));
    const pose = moving ? blendPose(id, gp, smooth(k)) : id;
    return { ...pose, at: [x, y, z], worldYaw: yaw, moving };
  };
}
/** head turn toward world point from a character at `at` facing `worldYaw`: returns headYaw degrees (clamped) */
export function lookYaw(at, worldYaw, target, max = 70) { const d = Math.atan2(target[0] - at[0], target[1] - at[2]) * 180 / Math.PI; let r = d - worldYaw; r = ((r + 540) % 360) - 180; return clamp(r, -max, max); }

/** idle acting so nobody is a mannequin: weight shift, head turns/tilts, small arm gestures (period ~1.7 s so every 1 s window changes). seed de-syncs characters.
 *  fidget(t, seed, { arms: true, k: 1 }) -> pose fields; spread FIRST so shot-specific poses override. arms:false leaves the arms to the shot (IK, table). */
export function fidget(t, seed = 0, { arms = true, k = 1, head = 1 } = {}) {
  const w = (f, p) => Math.sin(t * f + seed * 2.3 + p);
  const o = { lean: 0.035 * k * w(2.4, 0), sideLean: 0.03 * k * w(1.9, 1), headYaw: 13 * head * k * w(2.0, 0.5), headRoll: 0.07 * head * k * w(2.7, 2), headPitch: 0.07 * head * k * w(1.7, 1.2) };
  if (arms) { o.armL = { a: 0.05 + 0.32 * k * (0.5 + 0.5 * w(2.2, 0)), b: 0.12 + 0.12 * k * w(1.8, 1), e: 0.2 + 0.4 * k * (0.5 + 0.5 * w(2.2, 0.8)) }; o.armR = { a: 0.05 + 0.32 * k * (0.5 + 0.5 * w(2.0, 2.4)), b: 0.12 + 0.12 * k * w(1.6, 0), e: 0.2 + 0.4 * k * (0.5 + 0.5 * w(2.0, 3)) }; }
  return o;
}
