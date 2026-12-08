/**
 * gait.mjs - a real run / sprint cycle for the FK skeletons (kit/fight.mjs `fk`). Every later run (grunt charge, Val stagger-run, EP03) inherits it.
 *
 *   const g = runJoints({ skel: 'grunt', phase, speed, stride: 1, heavy: 1 })   // phase in CYCLES (2 steps), speed in m/s
 *   -> { tF,kF,tB,kB, freeF,freeB, pelvisH, lean, head, aL,eL, aRpump, ... } to merge over the key-sheet joints (legs overridden completely)
 *
 * Per leg (own phase p, rear leg is half a cycle behind), standard run reference:
 *   CONTACT  front leg reaching, knee ~10-15 deg, heel lands under/just ahead of the hips, back leg trails
 *   DOWN     support knee bends ~35-45 deg, pelvis at its LOWEST (a few % of height)
 *   PASSING  support leg straightens; the swing knee folds tightly (100-130 deg), heel kicked toward the butt; pelvis rises
 *   UP/PUSH  back leg fully extended behind (knee ~0), front thigh drives up (60-80 deg on a sprint)
 *   FLIGHT   both feet off the ground (stance duty < 0.5; grows with speed, always real above ~4 m/s)
 * Stance legs are planted by fk (pelvis height falls out of the leg geometry); swing legs are knee-driven (`free` flag); flight uses `pelvisH` (ballistic arc).
 * Stride length and cadence scale with speed and body (`stride` multiplier: heavy < 1, tall > 1; `heavy` deepens the down pose).
 */
import { SKELS, fk, NEUTRAL } from '../kit/fight.mjs';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const cosI = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1));
/** smooth (cosine) interpolation through [[x, y], ...] keys */
function curve(keys, x) {
  if (x <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (x <= keys[i][0]) { const [x0, y0] = keys[i - 1], [x1, y1] = keys[i]; return lerp(y0, y1, cosI((x - x0) / (x1 - x0))); }
  return keys[keys.length - 1][1];
}
export const legHeight = (S, t, k) => S.hipOff[1][1] + S.thigh * Math.cos(t) + S.shin * Math.cos(t - k); // hip -> foot, px
/** knee flex that puts the foot at height H when the thigh is at t (bisection, 0..2.4 rad) */
function kneeFor(S, t, H) { let a = 0, b = 2.4; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (legHeight(S, t, m) > H) a = m; else b = m; } return (a + b) / 2; }

export const CADENCE = (spd) => 1.2 + 0.15 * Math.max(0, spd); // cycles per second
export const cycleLength = (spd, stride = 1) => (Math.max(0.6, spd) / CADENCE(Math.max(0.6, spd))) * stride; // metres per cycle (2 steps)

/** gait parameters for a speed (m/s) */
export function runParams(skel, speed, { stride = 1, heavy = 1, legM = 0.92 } = {}) {
  const S = typeof skel === 'string' ? SKELS[skel] : skel;
  const q = clamp((speed - 0.9) / 3.4, 0, 1); // 0 jog .. 1 all-out run (staging limits the charge to ~3-4 m/s, so q reaches ~0.65 there: ~2 frames of flight per step)
  const duty = lerp(0.47, 0.3, q); // stance fraction of a leg's cycle (< 0.5 -> a flight phase every step)
  const stanceM = (Math.max(0.6, speed) * duty) / CADENCE(speed); // metres the stance foot travels under the body
  const th = Math.asin(clamp(stanceM / (2 * legM * stride), 0.12, 0.88));
  const tc = th * 1.08, tp = -th * 0.92; // contact (reaching) / push-off (trailing) thigh angles
  const kd = lerp(0.62, 0.74, q) * heavy; // support knee at DOWN (35-45 deg)
  const td = lerp(0.68, 1.2, q); // knee drive peak (thigh up to ~70 deg on a sprint)
  const kp = lerp(1.75, 2.15, q); // heel-kick knee fold (100-125 deg)
  const Hlo = legHeight(S, tp, 0.05);
  const kc = clamp(kneeFor(S, tc, Hlo), 0.12, 0.42); // contact knee 7-24 deg; chosen so the foot lands where the push-off leg left the ground
  const Hc = legHeight(S, tc, kc);
  return { S, q, duty, tc, tp, kd, td, kp, kc, Hlo, Hc, lean: lerp(0.2, 0.36, q), flightArc: lerp(5, 22, q) * (S.thigh / 106), hop: lerp(1, 1.5, q) };
}

/** one leg at its own phase p in [0,1): returns { t, k, free } */
function leg(P, p) {
  if (p < P.duty) { // stance: contact -> down -> passing -> push-off
    const v = p / P.duty;
    const t = lerp(P.tc, P.tp, v);
    const k = curve([[0, P.kc], [0.3, P.kd], [0.62, 0.08], [1, 0.04]], v);
    return { t, k, free: 0 };
  }
  const u = (p - P.duty) / (1 - P.duty); // swing: liftoff -> heel kick/passing -> knee drive -> reach for contact
  const t = curve([[0, P.tp], [0.3, 0.02], [0.66, P.td], [1, P.tc]], u);
  const k = curve([[0, 0.12], [0.08, 0.8], [0.3, P.kp], [0.66, lerp(1.0, 1.25, P.q)], [0.88, 0.5], [1, P.kc]], u);
  return { t, k, free: 1 };
}

/** pelvis height (px above ground) in flight: ballistic arc between push-off height and the contact height */
function flightH(P, w) { return lerp(P.Hlo, P.Hc, w) + P.flightArc * Math.sin(Math.PI * w); }

/**
 * Joints for the running body. phase: cycles (leg F starts a stance at integer phase). Returns joints to merge into the key-sheet pose
 * (the caller blends in/out with its own 0..1 `move`).
 */
export function runJoints({ skel = 'grunt', phase = 0, speed = 3, stride = 1, heavy = 1, legM = 0.92 } = {}) {
  const P = runParams(skel, speed, { stride, heavy, legM });
  const pF = ((phase % 1) + 1) % 1, pB = (pF + 0.5) % 1;
  const F = leg(P, pF), B = leg(P, pB);
  let pelvisH = null;
  if (F.free && B.free) { // flight: which leg left the ground last? the one with the larger swing phase progress is the earlier lifted; use time since the last liftoff
    const sF = pF - P.duty, sB = pB - P.duty; // time since liftoff (cycles); the more recent liftoff = the smaller non-negative
    const since = Math.min(sF >= 0 ? sF : 9, sB >= 0 ? sB : 9);
    const flightLen = 0.5 - P.duty;
    pelvisH = flightH(P, clamp(since / Math.max(1e-3, flightLen), 0, 1));
  }
  const sw = Math.sin(2 * Math.PI * pF), cw = Math.cos(2 * Math.PI * pF);
  const lean = P.lean + 0.018 * Math.sin(4 * Math.PI * pF + 0.6); // forward lean from the ankles, a touch of rhythm
  // free (rear) arm pumps opposite to the legs, elbow near 90 deg; the baton arm only gets a small step bounce
  const armSwing = 0.55 + 0.35 * P.q;
  const legDiff = clamp(F.t - B.t, -1.4, 1.4); // F thigh forward -> the arm on the same side as the B hip goes forward
  return {
    tF: F.t, kF: F.k, tB: B.t, kB: B.k, freeF: F.free, freeB: B.free, liftF: 0, liftB: 0, pelvisH, air: 0,
    lean, head: -0.62 * lean, // head stays fairly level while the torso leans
    aLpump: armSwing * (legDiff / Math.max(0.5, P.tc - P.tp)), eL: lerp(1.45, 1.6, P.q),
    aRbounce: 0.06 * Math.sin(4 * Math.PI * pF), hx: 0, hy: 0, bob: 0, P, pF, sw, cw,
  };
}

/**
 * Locomotion analysis (motion_check gate). samples: [{ J, spd }] (frame joints incl. run overrides + travel speed m/s).
 * Returns the measured numbers and the FAIL reasons.
 */
export function analyseRun(skel, samples, { minHip = 0.92, bendMax = 25, straightFrac = 0.35, flightSpd = 4, flightFrac = 0.1 } = {}) {
  if (samples.length < 20) return { n: samples.length, skipped: true, fails: [] }; // less than one stride of running in this shot: nothing to judge
  const S = typeof skel === 'string' ? SKELS[skel] : skel;
  const stand = -fk(S, NEUTRAL).rig.pelvis[1];
  const flex = (rig, i) => { const a = Math.atan2(rig.kn[i][0] - rig.hip[i][0], rig.kn[i][1] - rig.hip[i][1]), b = Math.atan2(rig.ft[i][0] - rig.kn[i][0], rig.ft[i][1] - rig.kn[i][1]); return Math.abs(b - a) * 180 / Math.PI; };
  let hipSum = 0, n = 0, straight = 0, fastN = 0, fastFlight = 0, anyFlight = 0;
  const minFlex = [999, 999];
  let spreadN = 0, spreadBad = 0, maxSpread = 0;
  for (const { J, spd, view } of samples) {
    const rig0 = fk(S, J).rig, rig = rig0;
    if (view && view.cosY >= 0.5) { // front / 3-4 view (heading within 60 deg of the camera axis): lateral foot spread vs hip width
      const pr = viewLegs(rig0, view), hw = Math.abs(rig0.hip[1][0] - rig0.hip[0][0]) || 1, sp = Math.abs(pr.ft[1][0] - pr.ft[0][0]) / hw; spreadN++; maxSpread = Math.max(maxSpread, sp); if (sp > 1.4) spreadBad++;
    } const h = -rig.pelvis[1]; hipSum += h; n++;
    const f0 = flex(rig, 0), f1 = flex(rig, 1); minFlex[0] = Math.min(minFlex[0], f0); minFlex[1] = Math.min(minFlex[1], f1);
    if (Math.min(f0, f1) < 15) straight++;
    const up = (i) => -rig.ft[i][1] > 1.5; const fl = up(0) && up(1); if (fl) anyFlight++;
    if (spd > flightSpd) { fastN++; if (fl) fastFlight++; }
  }
  const hipRatio = n ? hipSum / n / stand : 1, straightPct = n ? straight / n : 0, flightPct = n ? anyFlight / n : 0;
  const fails = [];
  if (hipRatio < minHip) fails.push(`hip ${hipRatio.toFixed(2)} < ${minHip}`);
  if (Math.min(...minFlex) > bendMax || Math.max(...minFlex) > bendMax) fails.push(`a knee never extends (min flex ${minFlex.map((v) => v.toFixed(0)).join('/')} deg > ${bendMax})`);
  if (straightPct < straightFrac) fails.push(`straight leg in only ${(straightPct * 100).toFixed(0)} % of frames (< ${straightFrac * 100})`);
  if (spreadN && spreadBad / spreadN > 0.15) fails.push(`feet straddle: lateral spread > 1.4x hip width in ${((spreadBad / spreadN) * 100).toFixed(0)} % of front/3-4 frames (max ${maxSpread.toFixed(2)}x)`);
  if (fastN >= 4 && fastFlight / fastN < flightFrac) fails.push(`no flight phase above ${flightSpd} m/s (${((fastFlight / fastN) * 100).toFixed(0)} %)`);
  return { n, spreadN, spreadBadPct: spreadN ? spreadBad / spreadN : null, maxSpread, hipRatio, minFlex, straightPct, flightPct, fastN, fastFlightPct: fastN ? fastFlight / fastN : null, fails };
}

/**
 * VIEW AWARENESS. The FK skeleton is a side-plane rig: thigh/knee angles swing in the screen plane. When the runner is not seen in profile the fore-aft stride
 * must not draw as a sideways split. `view` = { sinY, cosY, sgn } from the heading relative to the camera: sinY = |sin| of the angle between the heading and the
 * line of sight (1 = profile, 0 = head-on), cosY = |cos| (depth), sgn = +1 running TOWARD the lens, -1 away.
 *   fore-aft joint motion -> screen x * sinY (feet stay about hip-width apart head-on); and foreshortening: the leg that reaches toward the lens sits lower on
 *   screen, the trailing one higher (tucked behind), so the stride reads as depth. Vertical extents are untouched, so a raised thigh/heel kick still shortens the leg.
 */
export function viewFromHeading(camPos, pos, heading) {
  let vx = pos[0] - camPos[0], vz = pos[2] - camPos[2]; const vl = Math.hypot(vx, vz) || 1; vx /= vl; vz /= vl;
  let hx = heading[0], hz = heading[1]; const hl = Math.hypot(hx, hz) || 1; hx /= hl; hz /= hl;
  const dot = hx * vx + hz * vz, cross = hx * vz - hz * vx;
  return { sinY: Math.min(1, Math.abs(cross)), cosY: Math.min(1, Math.abs(dot)), sgn: dot < 0 ? 1 : -1 };
}
export const blendView = (V, w) => ({ sinY: lerp(1, V.sinY, w), cosY: V.cosY * w, sgn: V.sgn });
/** returns a copy of an fk() rig with the legs projected for the view (see above) */
export function viewLegs(rig, V, k = 0.2) {
  if (!V || (V.sinY > 0.999 && V.cosY < 0.001)) return rig;
  const kn = rig.kn.map((p) => [...p]), ft = rig.ft.map((p) => [...p]), sK = [0, 0], sF = [0, 0];
  // lateral allowance: head-on to 3/4 (heading within ~55 deg of the lens axis) the feet track UNDER the body, ~hip width apart; it opens up toward profile
  const hw = Math.abs(rig.hip[1][0] - rig.hip[0][0]) || 40, u = clamp((V.cosY - 0.35) / 0.2, 0, 1), A = hw * (0.17 + 4 * (1 - u * u * (3 - 2 * u)));
  const soft = (d) => A * Math.tanh(d / A);
  for (let i = 0; i < 2; i++) {
    const h = rig.hip[i], knd = rig.kn[i][0] - h[0], ftd = rig.ft[i][0] - rig.kn[i][0];
    kn[i][0] = h[0] + soft(knd * V.sinY); ft[i][0] = h[0] + soft((knd + ftd) * V.sinY);
    sK[i] = V.sgn * V.cosY * k * knd; sF[i] = V.sgn * V.cosY * k * (knd + ftd);
  }
  const low = Math.max(sF[0], sF[1]); // the foot reaching furthest toward the lens stays on the ground line; the other rises
  for (let i = 0; i < 2; i++) { kn[i][1] += sK[i] - low * 0.5; ft[i][1] += sF[i] - low; }
  return { ...rig, kn, ft };
}

/**
 * emitGaitFootsteps(env, { actor, T, phaseAt, stateAt, weight }) - one 'footstep' sound event per foot CONTACT of a runner (call every frame; any actor using
 * runJoints calls this from its item builder, so footsteps come for free). The cycle phase (cycles; leg F lands at integer phase, leg B at +0.5) is
 * monotonic, so a contact is each crossing of n/2 between frame T-1 and T; the event frame is interpolated (sub-frame exact).
 *   T: the world frame that goes with env.f (offset = T - env.f); phaseAt(T) cycles; stateAt(T) -> { pos:[x,0,z], spd (m/s), move (0..1) }.
 * Emits { actor, foot:'L'|'R', surface, speed, weight, pos } through env.emitAt (draft-safe: each call owns (f-step, f]).
 */
export function emitGaitFootsteps(env, { actor, T, phaseAt, stateAt, weight = 'med', minSpeed = 1.2, surfaceAt = null }) {
  if (!env || !env.emitAt) return;
  const off = T - env.f;
  for (let lf = env.f - env.renderStep + 1; lf <= env.f; lf++) {
    if (lf < 0 && env.renderStep > 1) continue;
    const Tn = lf + off, p0 = phaseAt(Tn - 1), p1 = phaseAt(Tn);
    const c0 = Math.floor(2 * p0 + 1e-9), c1 = Math.floor(2 * p1 + 1e-9);
    for (let c = c0 + 1; c <= c1; c++) {
      const u = (c / 2 - p0) / Math.max(1e-9, p1 - p0), Tc = Tn - 1 + u, st = stateAt(Tc);
      if (!(st.move > 0.5 && st.spd >= minSpeed)) continue;
      env.emitAt(lf - 1 + u, 'footstep', { actor, foot: c % 2 === 0 ? 'R' : 'L', surface: surfaceAt ? surfaceAt(st.pos[0], st.pos[2]) : 'wet', speed: st.spd, weight, pos: [st.pos[0], 0, st.pos[2]] });
    }
  }
}
