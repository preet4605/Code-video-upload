// S33 - ground-level track backing ahead of them: his boot lifts, a print appears; Lily's small boot lands in it and hops on; prints glint and soften behind her. Backlit crystals.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { footprints, walkPrints } from '../lib/footprints.mjs';
import { snowfall } from '../lib/world.mjs';
import { laneSide, pairWalk, bloom, fgBlob, withBlur } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'insert' }], hour: () => 15.2 };
const V = 1.1, pts = [[0.0, -1.0], [0.0, 7.0]];
const pw = pairWalk({ pts, speed: V, side: -1, gap: 0.36, behind: 0.62, y: 0.5, hops: true });
const bootP = walkPrints(pts, { t0: 0, speed: V, who: 'boy', step: 0.55 }).map((p) => ({ ...p, yaw: 0 }));
const lilyP = walkPrints(pts, { t0: 0.56, speed: V, who: 'lily', step: 0.55 }).map((p) => ({ ...p, x: p.x - 0.02, yaw: 0 }));
const path = withHandheld((t) => { const z = -1 + V * t; return { pos: [-0.95, 0.11, z + 1.5 + 0.2 * t], target: [0.1, 0.03, z - 0.5], lens: 32, roll: 0 }; }, { amp: 0.003 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.25, -0.5], minUp: 0.2 });
  const { cam } = R;
  withBlur(R, 1.4, () => { laneSide(R, { pondX: 60 }); });
  footprints(R, bootP.filter((p) => p.t0 < 3), { y: 0 }); footprints(R, lilyP, { y: 0 });
  R.actor('boy', (tt) => ({ ...pw.boy(tt), headYaw: 8, face: { mouth: 'smile', brow: 0.2 } }));
  R.actor('lily', (tt) => ({ ...pw.lily(tt), headYaw: -10, headPitch: -0.1, face: { mouth: 'grin', brow: 0 } }));
  R.flush();
  bloom(R, { x: 0.6, y: 0.35, r: 0.9, a: 0.3 });
  fgBlob(R, { x: R.W * 0.04, y: R.H * 0.98, w: R.W * 0.34, h: R.H * 0.1, col: '#F2F8FF', a: 0.95, blur: 6 }); fgBlob(R, { x: R.W * 0.97, y: R.H * 0.96, w: R.W * 0.3, h: R.H * 0.09, col: '#E4EEFA', a: 0.95, blur: 6 });
  snowfall(R, { n: 30, depth: [0.4, 4], seed: 9 });
}
