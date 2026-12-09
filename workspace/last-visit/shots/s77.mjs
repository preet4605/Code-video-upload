// S77 - THE HUG: he drops to his knees and wraps her; her face buries in his chest; camera orbits 25deg; letterbox LB2 (f4029-4125); pond catching sunset.
import { orbitPath, withHandheld, pond, pondFg, step, smooth, snowfall, sunSky, hugStates, emberMotes, lbCurve, glowPx, PZ } from './_helpers_c.mjs';
import { bgFocus } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'boy' }], hour: () => 17.24, letterbox: lbCurve(0, 10, 999, 1000) };
const path = withHandheld(orbitPath({ center: [0, 0.6, PZ], radius: 1.9, height: 0.85, a0: -12, a1: 13, t0: 0, t1: 1.7, lens: 40, ease: 'inOut' }), { amp: 0.003 });
export const hug = hugStates({ u: (t) => smooth((t - 0.1) / 0.8), shake: (t) => Math.sin(t * 22) * step(t, 0.9, 1.4), boyVisit: () => 0.9 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.5, -0.7], rimA: 1 }); sunSky(R, 1.0, 90);
  pond(R, {}); bgFocus(R, { blur: 2, dim: 0.35, tint: '#FFF3DC' }); snowfall(R, { n: 50, depth: [0.5, 8], seed: 61 });
  R.actor('boy', hug.boy); R.actor('lily', hug.lily, { ice: 0 });
  R.flush();
  emberMotes(R, { x: R.W * 0.2, y: R.H * 0.45, w: R.W * 0.5, h: R.H * 0.3 }, { k: step(R.t, 0.6, 1.2), n: 36, rise: 0.25, seed: 8 });
  snowfall(R, { n: 20, depth: [0.4, 1.5], seed: 62, size: 0.014, alpha: 0.6 });
  pondFg(R, { reeds: 6, reedX: -1.1, reedSide: -1, reedZ: -0.5 });
}
