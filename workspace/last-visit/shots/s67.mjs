// S67 - CU boy, ember hand. pupils contract, slow breath; hand lifts into the low sun, fingertips go amber-translucent, motes lift; wonder then grief.
import { framed, emberMotes, jointPx, glowPx, pond, pondFg, step, snowfall, sunSky, dissolveHeld, bodyBox, withBlur , liveActors } from './_helpers_c.mjs';
import * as P from '../lib/poses.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'boy' }], hour: () => 17.08 };
const AT = [0.1, 0, -1.6];
const path = framed({ at: AT, heightM: 0.75, from: 0.85, heightFrac: 0.86, lens: 85, azimuthDeg: 102, camHeight: 1.3, screenX: 0.46, screenY: 0.5 }, { at: AT, heightM: 0.75, from: 0.85, heightFrac: 0.94, lens: 85, azimuthDeg: 98, camHeight: 1.31, screenX: 0.48, screenY: 0.5 }, { dur: 1.6 });
const D = { d: 0 };
export function render(R) {
  liveActors(R);
  R.useCam(path); R.setLight({ L: [0.78, -0.55], rimA: 1 }); sunSky(R, 3.5, 88);
  pond(R, {}); snowfall(R, { n: 60, depth: [0.5, 10], seed: 5 });
  const lift = step(R.t, 0.5, 1.15), look = step(R.t, 0.9, 1.4), grief = step(R.t, 1.1, 1.6);
  D.d = step(R.t, 0.8, 1.5) * 0.55;
  D.origin = (out) => out.pr(out.sk.arms[1].wr); D.radius = (o, s) => s * 0.14; D.bbox = (o, s) => bodyBox(o, s); D.aspect = 1; D.spread = 1.6;
  R.actor('boy', (t) => ({ at: AT, worldYaw: 6 * (1 - look), ...P.standArms(), armL: { a: 0.9 + 0.55 * lift, b: 0.1 - 0.3 * lift, e: 1.3 + 0.2 * lift }, armR: { a: 0.1, b: 0.12, e: 0.2 }, hand: { L: 'open' }, headYaw: -6 * (1 - look) + 4 * look, headPitch: 0.1 * (1 - look) - 0.12 * look, visit: 0.3 + 0.7 * lift,
    face: { mouth: grief > 0.4 ? 'tremble' : lift > 0.8 ? 'smallO' : 'closed', brow: 0.2 + 0.7 * grief, browUp: 0.6 * look * (1 - grief), blush: 0.3, look: [0.2 * look, -0.45 * look], tear: grief > 0.75 ? (grief - 0.75) * 2.5 : 0 }, noShadow: true }), { held: dissolveHeld(D) });
  R.flush();
  const a = R.lastActor, h = jointPx(a, 'wr', 1);
  if (h && lift > 0.2) { glowPx(R, h.x, h.y, R.W * 0.36 * lift, '#FFB347', 0.65 * lift); emberMotes(R, D.pts && D.pts.length ? D.pts : [{ x: h.x, y: h.y }], { k: lift, n: 30, rise: 0.22, seed: 9, size: 1.2, spread: 0.6 }); }
  pondFg(R, { reeds: 7, reedX: 0.9, reedSide: 1, reedZ: -0.7 });
}
