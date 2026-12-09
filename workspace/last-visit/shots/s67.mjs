// S67 - CU boy, ember hand. "अब मुझे सब समझ आ गया था." pupils contract, slow breath; hand lifts into the low sun, fingertips go amber-translucent, motes lift.
import { framed, emberMotes, jointPx, glowPx, pond, pondFg, step, bump, smooth, lerp, snowfall, glowAt } from './_helpers_c.mjs';
import * as P from '../lib/poses.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'boy' }], hour: () => 17.08 };
const AT = [0.1, 0, -1.6];
const path = framed({ at: AT, heightM: 0.62, from: 0.98, heightFrac: 0.98, lens: 85, azimuthDeg: 90 + 14, camHeight: 1.36, screenX: 0.46, screenY: 0.5 }, { at: AT, heightM: 0.62, from: 0.98, heightFrac: 1.07, lens: 85, azimuthDeg: 90 + 10, camHeight: 1.37, screenX: 0.5, screenY: 0.52 }, { dur: 1.6 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.78, -0.55], rimA: 1 });
  pond(R, {}); snowfall(R, { n: 60, depth: [0.5, 10], seed: 5 });
  const lift = step(R.t, 0.55, 1.15), look = step(R.t, 0.9, 1.4), grief = step(R.t, 1.1, 1.6);
  R.actor('boy', (t) => ({ at: AT, worldYaw: 0 - 16 * (1 - look), ...P.standArms(), armR: { a: 0.5 + 1.2 * lift, b: 0.25, e: 0.9 + 1.0 * lift }, hand: { R: 'open' }, headYaw: -8 * (1 - look) + 6 * look, headPitch: 0.1 * (1 - look) - 0.1 * look, visit: 0.35 + 0.65 * lift,
    face: { mouth: lift > 0.8 ? (grief > 0.4 ? 'tremble' : 'smallO') : 'closed', brow: 0.2 + 0.7 * grief, browUp: 0.6 * look * (1 - grief), blush: 0.3, look: [0.15 * look, -0.35 * look], tear: grief > 0.7 ? (grief - 0.7) * 2 : 0 }, noShadow: true }));
  R.flush();
  const a = R.lastActor; const h = jointPx(a, 'wr', -1);
  if (h && lift > 0.2) { glowPx(R, h.x, h.y - R.H * 0.03, R.W * 0.34 * lift, '#FFB347', 0.7 * lift); emberMotes(R, [{ x: h.x, y: h.y }], { k: lift, n: 26, rise: 0.22, seed: 9, size: 1.2, spread: 0.6 }); }
  pondFg(R, { reeds: 7, reedX: 0.9, reedSide: 1, reedZ: -0.7 });
}
