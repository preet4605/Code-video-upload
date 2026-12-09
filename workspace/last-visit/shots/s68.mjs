// S68 - rack focus Lily -> boy; the gold halo that looked like Lily's moves onto the boy's edges while hers fades.
import { framed, pond, pondFg, step, smooth, snowfall, sunSky, glowPx, emberMotes, jointPx, flushBlur, bump , liveActors } from './_helpers_c.mjs';
import * as P from '../lib/poses.mjs';
import { bgFocus } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'boy' }], hour: () => 17.09 };
const C = [0, 0, -2.0];
const path = framed({ at: C, heightM: 1.55, from: 0, heightFrac: 0.62, lens: 50, azimuthDeg: 92, camHeight: 1.0, screenX: 0.5, screenY: 0.55 }, { at: C, heightM: 1.55, from: 0, heightFrac: 0.68, lens: 50, azimuthDeg: 90, camHeight: 1.0, screenX: 0.5, screenY: 0.55 }, { dur: 1.4 });
export function render(R) {
  liveActors(R);
  R.useCam(path); R.setLight({ L: [0.5, -0.7] }); sunSky(R, 3, 90);
  pond(R, {}); bgFocus(R, { blur: 2, dim: 0.35, tint: '#FFF3DC' }); snowfall(R, { n: 50, depth: [0.5, 10], seed: 8 });
  const rk = step(R.t, 0.2, 0.62), br = R.t * 0.9;
  const lilyS = (t) => ({ at: [-0.38, 0, -2.0], worldYaw: 30, ...P.standArms(), armL: { a: 0.3, b: 0.1, e: 0.8 }, armR: { a: 0.9, b: 0.2, e: 1.8 }, hand: { R: 'mitten' }, headYaw: 16 + 6 * smooth(Math.min(1, t / 0.6)), headPitch: -0.1, visit: 0, face: { mouth: 'tremble', brow: 0.9, blush: 0.7, look: [0.4, -0.2] }, scale: 1 });
  const boyS = (t) => ({ at: [0.34, 0, -2.0], worldYaw: -24, ...P.standArms(), armL: { a: 0.1, b: 0.12, e: 0.3 }, armR: { a: 0.1, b: 0.12, e: 0.3 }, headYaw: -14 + 6 * rk, visit: 0.25 + 0.75 * rk, face: { mouth: 'closed', brow: 0.3, blush: 0.2, look: [-0.5, 0] }, noBreath: false });
  R.actor('lily', lilyS, { ice: 0 }); flushBlur(R, 4.2 * rk);
  R.actor('boy', boyS); flushBlur(R, 4.2 * (1 - rk));
  const l = jointPx(R.lastActor, 'sh', 1);
  glowPx(R, R.W * 0.72, R.H * 0.42, R.W * 0.5, '#FFB347', 0.12 + 0.22 * rk);
  emberMotes(R, { x: R.W * 0.6, y: R.H * 0.4, w: R.W * 0.25, h: R.H * 0.35 }, { k: rk, n: 26, seed: 4, rise: 0.2 });
  pondFg(R, { reeds: 6, reedX: 1.0, reedSide: 1, reedZ: -0.9 });
}
