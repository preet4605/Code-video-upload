// S70 - two-shot orbit 15deg; he kneels to her eye level, she looks up and sniffs; letterbox eases out (f3698-3710).
import { orbitPath, withSpring, withHandheld, pond, pondFg, step, smooth, snowfall, sunSky, glowPx, emberMotes, kneel, lbCurve, bump , liveActors } from './_helpers_c.mjs';
import * as P from '../lib/poses.mjs';
import { bgFocus } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'boy' }], hour: () => 17.12, letterbox: lbCurve(-1, 0, 0, 12) };
const path = withHandheld(orbitPath({ center: [0, 0.8, -1.9], radius: 2.1, height: 1.0, a0: -8, a1: 7, t0: 0, t1: 1.4, lens: 35, ease: 'inOut' }), { amp: 0.004 });
export function render(R) {
  liveActors(R);
  R.useCam(path); R.setLight({ L: [0.6, -0.6] }); sunSky(R, 3, 88);
  pond(R, {}); bgFocus(R, { blur: 2, dim: 0.35, tint: '#FFF3DC' }); snowfall(R, { n: 60, depth: [0.5, 10], seed: 6 });
  const k = step(R.t, 0.15, 1.0);
  R.actor('lily', (t) => ({ at: [0.45, 0, -1.9], worldYaw: -58, ...P.standArms(), armL: { a: 0.25, b: 0.12, e: 0.7 }, armR: { a: 0.25, b: 0.12, e: 0.7 }, hand: { L: 'mitten', R: 'mitten' }, headYaw: 0, headPitch: -0.3 * step(t, 0.1, 0.7) + 0.05 * Math.sin(t * 11) * bump(t, 0.9, 0.3), lean: -0.04, face: { mouth: 'tremble', brow: 0.9, blush: 0.8, look: [0, -0.35] } }), { ice: 0 });
  R.actor('boy', (t) => { const kk = k; return { at: [-0.4, 0, -1.9], worldYaw: 58, ...P.standArms(), legL: { a: 1.5 * kk, k: 1.5 * kk, b: 0.04 }, legR: { a: 0, k: 2.6 * kk, b: 0.04 }, pelvisY: undefined, ...(kk > 0.01 ? { pelvisY: 0.9 - 0.56 * kk + 0.001 } : {}), lean: 0.1 * kk, armL: { a: 0.4 * kk, b: 0.1, e: 0.6 }, armR: { ikWorld: [-0.4 + 0.0, 0.5, -1.9 + 0.0], pole: [0, -1, 0.5] }, hand: { R: 'hold' }, visit: 0.8, headPitch: -0.05, face: { mouth: 'smile', brow: 0.5, blush: 0.3, look: [0.4, 0.1] } }; });
  R.flush();
  emberMotes(R, { x: R.W * 0.2, y: R.H * 0.35, w: R.W * 0.3, h: R.H * 0.4 }, { k: 0.8, n: 30, rise: 0.25, seed: 5 });
  pondFg(R, { reeds: 8, reedX: -1.2, reedSide: -1, reedZ: -0.6 });
}
