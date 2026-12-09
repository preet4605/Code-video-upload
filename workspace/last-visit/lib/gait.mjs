/**
 * gait.mjs - view-aware walk and run cycles for the rig (feet planted by construction; the pelvis rides on the lowest foot).
 * Because the rig is a 3D skeleton projected from `yaw`, the SAME cycle reads correctly in profile, 3/4, toward and away from the camera.
 *   gaitPhase(spec, kind, speed, t)  -> phase in cycles for a body moving at `speed` m/s (stride locked to ground speed: no foot sliding)
 *   walkPose(spec, phase, speed, kind) -> pose fields {legL, legR, armL, armR, lean, twist, px, air, bob}  (kind 'walk' | 'run' | 'trot' (kid skip))
 *   analyseGait(spec, stateFn, t0, t1, speed) -> foot-slide / flight / knee metrics for the motion_check locomotion gate
 */
import { solveSkeleton } from './rig.mjs';
const lerp = (a, b, t) => a + (b - a) * t, cosE = (u) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
const isKid = (spec) => spec.h < 1.4; // children: upright stance leg + higher cadence (Builder B's kidRun, upstreamed)
const KC = 0.35, KRD = 0.36, kcos = (u) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
export function kidRunLeg(p) { if (p < KRD) { const u = p / KRD; return { a: lerp(KC, -KC, u), k: 0.02 + 0.05 * Math.sin(Math.PI * u), f: lerp(0, 0.5, Math.max(0, (u - 0.6) / 0.4)), lift: 0 }; } const u = (p - KRD) / (1 - KRD), e = kcos(u); return { a: lerp(-KC, KC, e) + 0.3 * Math.sin(Math.PI * u), k: 1.9 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.1)), 0.9), f: lerp(0.5, -0.1, u), lift: 0 }; }
export function cycleLength(spec, kind, speed) { const H = spec.h; if (kind === 'run' && isKid(spec)) return 0.245 * speed + 0.1; return kind === 'run' ? H * (0.95 + 0.22 * Math.min(speed, 4.2)) : H * (0.62 + 0.1 * Math.min(speed, 1.6)); }
export const gaitPhase = (spec, kind, speed, t) => (speed * t) / cycleLength(spec, kind, speed);
function leg(kind, p, q) {
  const run = kind === 'run', d = run ? 0.36 : 0.6;
  const tc = run ? 0.72 : 0.36, tp = run ? -0.58 : -0.34, K = run ? 2.05 : 0.95;
  if (p < d) { const u = p / d; return { a: lerp(tc, tp, u), k: (run ? 0.25 + 0.6 * Math.sin(Math.PI * u) : 0.08 + 0.2 * Math.sin(Math.PI * u)), f: lerp(0.0, run ? 0.5 : 0.3, Math.max(0, (u - 0.6) / 0.4)), lift: 0 }; }
  const u = (p - d) / (1 - d), e = cosE(u);
  return { a: lerp(tp, tc, e) + (run ? 0.38 : 0.2) * Math.sin(Math.PI * u), k: K * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.1)), 0.9), f: lerp(run ? 0.5 : 0.3, -0.1, u), lift: 0 };
}
export function walkPose(spec, phase, speed = 1.2, kind = 'walk') {
  const run = kind === 'run', ph = ((phase % 1) + 1) % 1, pL = ph, pR = (ph + 0.5) % 1;
  const kidRun = run && isKid(spec), L = kidRun ? kidRunLeg(pL) : leg(kind, pL), R = kidRun ? kidRunLeg(pR) : leg(kind, pR);
  const d = run ? 0.36 : 0.6, spL = Math.sin(2 * Math.PI * ph), spR = -spL;
  let air = 0;
  if (run) { const f = (p) => (p >= d && p < 0.5 ? (p - d) / (0.5 - d) : p >= d + 0.5 - 0.0 && p < 1 ? (p - (d + 0.5)) / (0.5 - d) : -1); const a1 = f(pL); if (a1 >= 0 && a1 <= 1) air = Math.sin(Math.PI * a1); const pp = (pL + 0.5) % 1; const a2 = f(pp); if (a2 >= 0 && a2 <= 1) air = Math.max(air, Math.sin(Math.PI * a2)); air *= 0.045 * spec.h; }
  const aSw = run ? 0.95 : 0.42, el = run ? 1.55 : 0.3;
  return {
    legL: L, legR: R,
    armL: { a: -aSw * Math.sin(2 * Math.PI * (ph)) * (spec.armK ?? 1) + (run ? 0.25 : 0), b: run ? 0.08 : 0.1, e: el + (run ? 0.3 * Math.sin(2 * Math.PI * ph) : 0.15 * (1 - Math.sin(2 * Math.PI * ph))) },
    armR: { a: aSw * Math.sin(2 * Math.PI * (ph)) * (spec.armK ?? 1) + (run ? 0.25 : 0), b: run ? 0.08 : 0.1, e: el + (run ? -0.3 * Math.sin(2 * Math.PI * ph) : 0.15 * (1 + Math.sin(2 * Math.PI * ph))) },
    lean: run ? 0.1 + 0.07 * Math.min(1, speed / 3) : 0.03, twist: (run ? 0.3 : 0.16) * Math.sin(2 * Math.PI * ph + 0.3), px: 0.012 * Math.sin(2 * Math.PI * ph) * spec.h, air,
    headRoll: 0.03 * Math.sin(2 * Math.PI * ph), hand: run ? { L: 'fist', R: 'fist' } : undefined, headPitch: 0,
  };
}
/** locomotion gate data: foot-slide (planted foot ground speed / body speed), flight %, min knee flex, view-aware lateral spread */
export function analyseGait(spec, fn, t0, t1, speed, fps = 30) {
  let n = 0, slide = 0, flight = 0, kmin = 9; let prev = null; let spread = 0, spreadMax = 0;
  for (let t = t0; t <= t1; t += 1 / fps) {
    const st = fn(t), sk = solveSkeleton(spec, st); const yaw = (st.yaw || 0) * Math.PI / 180;
    const fwd = (p) => p[2] * Math.cos(yaw) * 0 + p[2]; // forward axis (character frame)
    const body = (st.at ? st.at[0] * Math.sin(yaw) + st.at[2] * Math.cos(yaw) : 0);
    const A = [sk.legs[1].ank, sk.legs[-1].ank];
    const low = A[0][1] < A[1][1] ? 0 : 1; const gap = Math.abs(A[0][1] - A[1][1]);
    const world = A.map((a) => a[2] + body);
    if (prev) { const lowY = Math.min(A[0][1], A[1][1]); const onGround = lowY < spec.prop.ankle * 1.6 + 0.02 - (st.air || 0) * 0; if (st.air > 0.003) flight++; if (prev.low === low && speed > 0.1) { slide += Math.abs(world[low] - prev.world[low]) * fps / speed; n++; } }
    prev = { low, world }; kmin = Math.min(kmin, Math.max(sk.legs[1].L.k, sk.legs[-1].L.k));
    const hipW = spec.prop.hipHalf * 2; const lat = Math.abs((sk.legs[1].ank[0] - sk.legs[-1].ank[0]) * Math.cos(yaw) + (sk.legs[1].ank[2] - sk.legs[-1].ank[2]) * Math.sin(yaw)) / hipW; spreadMax = Math.max(spreadMax, lat);
  }
  return { slide: n ? slide / n : 0, flightFrames: flight, maxKnee: kmin, lateralSpreadMax: spreadMax };
}
