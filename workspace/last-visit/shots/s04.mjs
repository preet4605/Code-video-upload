// S04 - sunrise: the sun cracks the roofline on "sunrise" (f161-172); the front door opens and the VISITOR icon stands in it (amber rim + embers), steps onto the porch; first footprint appears.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { houseExtScene } from '../sets/town.mjs';
import { snowfall, glowAt } from '../lib/world.mjs';
import { pathWalker, step, blendPose, bump, lerp, settle } from '../lib/acting.mjs';
import { CHARS } from '../assets/index.mjs';
import { footprints } from '../lib/footprints.mjs';
export const meta = { framing: [{ f0: 0, type: 'wide', main: 'visitor' }], hour: (t) => 6.55 + t * 0.2 };
const path = withHandheld(keyPath([{ t: 0, pos: [0.2, 1.4, 7.6], target: [0, 1.6, -3.4], lens: 30 }, { t: 1.57, pos: [0.1, 1.5, 5.6], target: [0, 1.9, -3.4], lens: 30, ease: 'out' }]), { amp: 0.005 });
export function render(R) {
  R.useCam(path);
  const open = step(R.t, 0.1, 0.45);
  const A = houseExtScene(R, { doorOpen: open, lamp: 0.9, glow: 1.2 });
  // sun flare on the word "sunrise" (f161-172 => local f4-15)
  const fl = bump(R.f, 10, 8); if (fl > 0) glowAt(R, 6, 3.4, -30, 22, '#FFD27A', 0.8 * fl);
  const vis = pathWalker(CHARS.visitor, [[0, -3.2], [0.1, -1.1]], { t0: 0.55, speed: 0.55, kind: 'walk', y: 0.55, start: 0, idle: (t) => ({ headPitch: -0.12 * step(t, 1.05, 1.45), hand: { L: 'open', R: 'open' }, armL: { a: 0, b: 0.1, e: 0.15 }, armR: { a: 0, b: 0.1, e: 0.15 } }) });
  R.actor('visitor', (t) => { const s = vis(t); return { ...s, hidden: open < 0.3, visit: 1, noShadow: false, at: [s.at[0], s.at[2] > -1.9 ? 0.55 : 0.55, s.at[2]] }; });
  R.flush();
  footprints(R, [{ x: 0.1, z: -1.0, t0: 1.0, who: 'visitor', foot: 'L', yaw: 0 }]);
  snowfall(R, { n: 50, speed: 0.4, depth: [1.5, 14], seed: 2 });
}
