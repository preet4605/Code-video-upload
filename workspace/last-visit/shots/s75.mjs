// S75 - CU Lily "और मुझे तुम्हें Thank": tearful smile, mouth trembling then firm; her pom-pom foreground; rose rim.
import { framed, pond, pondFg, step, smooth, snowfall, sunSky, eyePx, wetEye, tearDrop, bump, glowPx, liveActors, duskVignette } from './_helpers_c.mjs';
import * as P from '../lib/poses.mjs';
import { CHARS } from '../assets/index.mjs';
import { bgFocus } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'lily' }], hour: () => 17.2 };
const AT = [0, 0, -1.9];
const path = framed({ at: AT, heightM: 0.62, from: 0.72, heightFrac: 0.84, lens: 85, azimuthDeg: 84, camHeight: 1.0, screenX: 0.5, screenY: 0.37 }, { at: AT, heightM: 0.62, from: 0.72, heightFrac: 0.90, lens: 85, azimuthDeg: 88, camHeight: 1.0, screenX: 0.5, screenY: 0.37 }, { dur: 1.2 });
export function render(R) {
  liveActors(R);
  R.useCam(path); R.setLight({ L: [0.7, -0.5], keyA: 0.22 }); sunSky(R, 2.2, 92);
  pond(R, {}); bgFocus(R, { blur: 3, dim: 0.45, tint: '#FFF3DC' }); snowfall(R, { n: 40, depth: [0.5, 8], seed: 41 });
  const firm = step(R.t, 0.75, 1.05), tr = bump(R.t, 0.4, 0.4);
  R.actor('lily', (t) => ({ at: AT, worldYaw: 8, ...P.standArms(), headYaw: -4, headRoll: 0.05 * (1 - firm), headPitch: 0.02, bob: 0.0025 * Math.sin(t * 22) * (1 - firm), face: { mouth: firm > 0.5 ? 'smile' : 'tremble', brow: 0.9 - 0.4 * firm, blush: 0.9, look: [-0.3, -0.1] } }), { ice: 0 });
  R.flush();
  const a = R.lastActor; if (a) for (const sd of [-1, 1]) { const e = eyePx(a, CHARS.lily, sd); wetEye(R, e, 1); } if (a) { tearDrop(R, eyePx(a, CHARS.lily, 1), (R.t - 0.1) / 0.9, { side: 1 }); tearDrop(R, eyePx(a, CHARS.lily, -1), (R.t - 0.35) / 0.9, { side: -1 }); }
  glowPx(R, R.W * 0.85, R.H * 0.3, R.W * 0.5, '#FF9A70', 0.22);
  pondFg(R, { reeds: 4, reedX: 1.0, reedSide: 1, reedZ: -0.7 });
}
