// S76 - CU boy reaction to "Thank you": crumples, lip trembles, one tear leaves an ember trail down his cheek, nods. Her shoulder soft fg. Gold backlight.
import { framed, pond, pondFg, step, smooth, snowfall, sunSky, eyePx, wetEye, tearDrop, bump, glowPx, emberMotes, lilyOTS, jointPx, liveActors, duskVignette } from './_helpers_c.mjs';
import * as P from '../lib/poses.mjs';
import { CHARS } from '../assets/index.mjs';
import { bgFocus } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'boy' }], hour: () => 17.22 };
const AT = [0, 0, -2.0];
const path = framed({ at: AT, heightM: 0.75, from: 0.85, heightFrac: 0.84, lens: 85, azimuthDeg: 92, camHeight: 1.3, screenX: 0.5, screenY: 0.41 }, { at: AT, heightM: 0.75, from: 0.85, heightFrac: 0.86, lens: 85, azimuthDeg: 90, camHeight: 1.3, screenX: 0.5, screenY: 0.41 }, { dur: 1.3 });
export function render(R) {
  liveActors(R);
  R.useCam(path); R.setLight({ L: [0.0, -0.95], rimA: 1 }); sunSky(R, 2.2, 90);
  pond(R, {}); bgFocus(R, { blur: 3, dim: 0.45, tint: '#FFF3DC' }); snowfall(R, { n: 40, depth: [0.5, 8], seed: 51 });
  const cr = step(R.t, 0.2, 0.7), nod = bump(R.t, 0.95, 0.18) + bump(R.t, 1.2, 0.12);
  R.actor('boy', (t) => ({ at: AT, worldYaw: 0, ...P.standArms(), headPitch: 0.1 * cr + 0.14 * nod, headRoll: 0.04 * Math.sin(t * 9) * cr, visit: 0.9, bob: 0.003 * Math.sin(t * 24) * cr, face: { mouth: 'tremble', brow: 0.5 + 0.5 * cr, blush: 0.5, look: [0.1, 0.15] }, noShadow: true }));
  R.flush();
  const a = R.lastActor; if (a) { const spec = CHARS.boy; for (const sd of [-1, 1]) wetEye(R, eyePx(a, spec, sd), 0.4 + 0.6 * cr); tearDrop(R, eyePx(a, spec, 1), (R.t - 0.55) / 0.8, { side: 1, ember: true, size: 1.2 }); }
  glowPx(R, R.W * 0.5, R.H * 0.28, R.W * 0.8, '#FFB347', 0.28);
  emberMotes(R, { x: R.W * 0.1, y: R.H * 0.6, w: R.W * 0.8, h: R.H * 0.25 }, { k: 0.8, n: 34, rise: 0.25, seed: 7 });
  lilyOTS(R, { side: 1, size: 0.34, y: 0.95, blur: 6 });
  pondFg(R, { reeds: 3, reedX: -1.0, reedSide: -1, reedZ: -0.6 });
}
