// S71 - OTS CU boy: Lily's braid + red shoulder soft in the foreground, his face sharp, eyes shining, voice cracking; embers lift off his shoulders.
import { framed, pond, pondFg, step, smooth, snowfall, sunSky, emberMotes, jointPx, eyePx, wetEye, tearDrop, flushBlur, bump, glowPx, lilyOTS, liveActors, duskVignette } from './_helpers_c.mjs';
import * as P from '../lib/poses.mjs';
import { CHARS } from '../assets/index.mjs';
import { bgFocus } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'boy' }], hour: () => 17.13 };
const AT = [0.1, 0, -2.2];
const path = framed({ at: AT, heightM: 0.75, from: 0.85, heightFrac: 0.80, lens: 50, azimuthDeg: 118, camHeight: 1.12, screenX: 0.64, screenY: 0.41 }, { at: AT, heightM: 0.75, from: 0.85, heightFrac: 0.88, lens: 50, azimuthDeg: 114, camHeight: 1.12, screenX: 0.64, screenY: 0.41 }, { dur: 1.7 });
export function render(R) {
  liveActors(R);
  R.useCam(path); R.setLight({ L: [0.7, -0.6] }); sunSky(R, 3, 88);
  pond(R, {}); bgFocus(R, { blur: 3, dim: 0.45, tint: '#FFF3DC' }); snowfall(R, { n: 50, depth: [0.5, 8], seed: 11 });
  const cr = step(R.t, 0.45, 1.5), sp = bump(R.t, 0.9, 0.5) + bump(R.t, 1.3, 0.2);
  // foreground Lily from behind (canonical), soft
  const cam = R.cam, LP = [cam.pos[0] + cam.fwd[0] * 1.0 - cam.right[0] * 0.13, 0.3, cam.pos[2] + cam.fwd[2] * 1.0 - cam.right[2] * 0.15];
  R.actor('boy', (t) => ({ at: AT, worldYaw: -20, ...P.standArms(), headYaw: -8 + 3 * Math.sin(t * 9) * cr, headPitch: 0.08 + 0.05 * sp, visit: 0.8, bob: 0.003 * Math.sin(t * 14) * cr, face: { mouth: cr > 0.5 ? 'tremble' : 'smallO', open: 0.4 + 0.3 * Math.sin(t * 16), brow: 0.6 + 0.4 * cr, blush: 0.5, look: [-0.5, 0] } }));
  R.flush();
  lilyOTS(R, { side: -1, size: 0.5, y: 0.72, blur: 4.5, sway: 0.02 * Math.sin(R.t * 5) });
  const a = R.lastActor; if (a) { const spec = CHARS.boy; for (const sd of [-1, 1]) { const e = eyePx(a, spec, sd); wetEye(R, e, 0.5 + 0.5 * cr); } tearDrop(R, eyePx(a, spec, 1), (R.t - 1.0) / 0.7, { side: 1 }); }
  const sh = a && jointPx(a, 'sh', 1); emberMotes(R, [{ x: sh?.x ?? R.W * 0.8, y: sh?.y ?? R.H * 0.7 }, { x: (sh?.x ?? 400) - R.W * 0.5, y: (sh?.y ?? 600) }], { k: 0.9, n: 34, rise: 0.25, seed: 6 });
  pondFg(R, { reeds: 5, reedX: 1.0, reedSide: 1, reedZ: -0.6 });
}
