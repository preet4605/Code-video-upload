// S78 - CU hug: her red mitten gripping his teal coat at the back, his chin on her pom-pom, eyes shut; embers lift from his shoulders; shoulders shake. Letterbox LB2 continues to f4125 (ease out in last 8 f).
import { framed, pond, pondFg, step, smooth, snowfall, sunSky, hugStates, emberMotes, lbCurve, glowPx, PZ, lilyOTS, liveActors, duskVignette } from './_helpers_c.mjs';
import { bgFocus } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'boy' }], hour: () => 17.25, letterbox: lbCurve(-2, -1, 1.2, 1.5, 1.5) };
const path = framed({ at: [0, 0.6, PZ], heightM: 0.5, from: 0, heightFrac: 0.6, lens: 85, azimuthDeg: 104, camHeight: 0.95, screenX: 0.5, screenY: 0.43 }, { at: [0, 0.6, PZ], heightM: 0.5, from: 0, heightFrac: 0.66, lens: 85, azimuthDeg: 98, camHeight: 0.95, screenX: 0.5, screenY: 0.43 }, { dur: 1.5 });
const hug = hugStates({ u: () => 1, shake: (t) => Math.sin(t * 20) * 0.8 + 0.2, boyVisit: () => 0.9 });
export function render(R) {
  liveActors(R);
  R.useCam(path); R.setLight({ L: [0.5, -0.75], rimA: 1 }); sunSky(R, 0.8, 90);
  pond(R, {}); bgFocus(R, { blur: 3, dim: 0.45, tint: '#FFF3DC' }); snowfall(R, { n: 40, depth: [0.5, 8], seed: 71 });
  R.actor('boy', hug.boy); R.actor('lily', hug.lily, { ice: 0 });
  R.flush();
  glowPx(R, R.W * 0.3, R.H * 0.35, R.W * 0.6, '#FFB347', 0.22);
  emberMotes(R, { x: R.W * 0.05, y: R.H * 0.45, w: R.W * 0.5, h: R.H * 0.3 }, { k: 1, n: 40, rise: 0.28, seed: 9 });
  pondFg(R, { reeds: 4, reedX: -1.0, reedSide: -1, reedZ: -0.5 });
}
