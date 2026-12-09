// S79 - OTS CU boy speaks "अब कभी भी बर्फ़ पर अकेले मत जाना": smiles through tears, edges glow, embers rise steadily; Lily's shoulder + braid fg.
import { framed, pond, pondFg, step, smooth, snowfall, sunSky, eyePx, wetEye, tearDrop, bump, glowPx, emberMotes, lilyOTS, liveActors, duskVignette } from './_helpers_c.mjs';
import * as P from '../lib/poses.mjs';
import { CHARS } from '../assets/index.mjs';
import { bgFocus } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'boy' }], hour: () => 17.26 };
const AT = [0.05, 0, -2.0];
const path = framed({ at: AT, heightM: 0.75, from: 0.85, heightFrac: 0.78, lens: 50, azimuthDeg: 84, camHeight: 1.15, screenX: 0.62, screenY: 0.41 }, { at: AT, heightM: 0.75, from: 0.85, heightFrac: 0.86, lens: 50, azimuthDeg: 88, camHeight: 1.15, screenX: 0.62, screenY: 0.41 }, { dur: 2.8 });
export function render(R) {
  liveActors(R);
  R.useCam(path); R.setLight({ L: [0.2, -0.9], rimA: 1 }); sunSky(R, 0.6, 90);
  pond(R, {}); bgFocus(R, { blur: 3, dim: 0.45, tint: '#FFF3DC' }); snowfall(R, { n: 40, depth: [0.5, 8], seed: 81 });
  R.actor('boy', (t) => { const talk = Math.sin(t * 13) * 0.5 + 0.5, words = t < 2.6 ? 1 : 0; return { at: AT, worldYaw: 4, ...P.standArms(), headYaw: -8 + 4 * Math.sin(t * 1.7), headRoll: 0.04 * Math.sin(t * 2.1), headPitch: 0.06 * Math.sin(t * 3), visit: 1, face: { mouth: words ? ['smile', 'smallO', 'smile', 'closed'][Math.floor(t * 8) % 4] : 'smile', open: talk, brow: 0.55, blush: 0.45, look: [-0.4, 0.05] } }; });
  R.flush();
  const a = R.lastActor; if (a) { const sp = CHARS.boy; for (const sd of [-1, 1]) wetEye(R, eyePx(a, sp, sd), 0.8); tearDrop(R, eyePx(a, sp, 1), ((R.t * 0.6) % 1.1), { side: 1, ember: true }); }
  glowPx(R, R.W * 0.45, R.H * 0.3, R.W * 0.8, '#FFB347', 0.24);
  emberMotes(R, { x: R.W * 0.2, y: R.H * 0.7, w: R.W * 0.7, h: R.H * 0.2 }, { k: 1, n: 44, rise: 0.4, seed: 5 });
  lilyOTS(R, { side: -1, size: 0.46, y: 0.78, blur: 4.5, sway: 0.015 * Math.sin(R.t * 3) });
  pondFg(R, { reeds: 3, reedX: 1.0, reedSide: 1, reedZ: -0.6 });
}
