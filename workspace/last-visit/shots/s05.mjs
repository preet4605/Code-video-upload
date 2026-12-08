// S05 - same doorway, same camera, sky time-lapses to magenta-violet sunset (sun slides across the top in 20 frames); on "chale jaate hain" the Visitor's edges lift into embers and it is gone.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { houseExtScene } from '../sets/town.mjs';
import { snowfall, glowAt } from '../lib/world.mjs';
import { pathWalker, step, bump, smooth } from '../lib/acting.mjs';
import { CHARS } from '../assets/index.mjs';
import { footprints, walkPrints } from '../lib/footprints.mjs';
export const meta = { framing: [{ f0: 0, type: 'wide', main: 'visitor' }], hour: (t) => 6.6 + 10.7 * smooth(t / 0.7) * 1.0 + 0.0 * t };
const path = withHandheld(keyPath([{ t: 0, pos: [0.1, 1.5, 5.6], target: [0, 1.9, -3.4], lens: 30 }, { t: 1.67, pos: [0.1, 1.5, 5.2], target: [0, 1.9, -3.4], lens: 30 }]), { amp: 0.004 });
export function render(R) {
  R.useCam(path);
  const A = houseExtScene(R, { doorOpen: 1, lamp: 1, glow: 1 });
  const walkTo = [[0.1, -1.1], [0.1, 1.4], [3.2, 4.4]];
  const vis = pathWalker(CHARS.visitor, walkTo, { t0: 0.55, speed: 0.9, kind: 'walk', y: 0, start: 0 });
  const dissolve = step(R.t, 1.0, 1.6);
  R.actor('visitor', (t) => { const s = vis(t); const onPorch = s.at[2] < -0.85; return { ...s, visit: 1, dissolve, at: [s.at[0], onPorch ? 0.55 : (s.at[2] < 0.8 ? 0.55 * (1 - (s.at[2] + 0.85) / 1.65) : 0), s.at[2]], hidden: dissolve > 0.97 }; });
  R.flush();
  snowfall(R, { n: 50, speed: 0.4, depth: [1.5, 14], seed: 2 });
}
