// S34 - from behind, tele: the pair walking away down the lane in long gold shadows, swinging joined hands; behind them Lily's small prints (clean snow beyond 5 m).
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { streetScene } from '../sets/town.mjs';
import { footprints, walkPrints } from '../lib/footprints.mjs';
import { snowfall, plane, paper, quad, rgbaH } from '../lib/world.mjs';
import { pairWalk, bloom } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'wide', main: 'boy' }], hour: () => 15.4 };
const V = 1.15, pts = [[0.0, 3.0], [0.0, -8.0]];
const pw = pairWalk({ pts, speed: V, side: 1, gap: 0.3, behind: 0.3, y: 0.52, hops: true });
const trail = walkPrints([[-0.3, 8.0], [-0.3, -8.0]], { t0: -5 / V, speed: V, who: 'lily', step: 0.42 }).map((p) => ({ ...p, yaw: 180 }));
const path = withHandheld((t) => { const u = t / 1.23; return { pos: [0.15, 1.35, 10.3 - 0.34 * u], target: [0.0, 1.0, -6], lens: 80 }; }, { amp: 0.002 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.1, -0.5], minUp: 0.2 });
  streetScene(R, { lit: 0.7 });
  // long gold shadows toward the camera
  const b = pw.boyAt(R.t).at, l = pw.lilyAt(R.t).at;
  for (const [f, h, w] of [[b, 1.5, 0.2], [l, 1.2, 0.16]]) quad(R, [[f[0] - w, 0.006, f[2]], [f[0] + w, 0.006, f[2]], [f[0] + w * 0.4 + 0.25, 0.006, f[2] + h * 3.4], [f[0] - w * 0.4 + 0.25, 0.006, f[2] + h * 3.4]], rgbaH(R.sky.shadow, 0.42));
  footprints(R, trail, { y: 0 });
  R.actor('boy', (tt) => ({ ...pw.boy(tt), face: { mouth: 'smile' } }));
  R.actor('lily', (tt) => ({ ...pw.lily(tt), headYaw: 20 * Math.sin(tt * 2) }));
  R.flush();
  bloom(R, { x: 0.5, y: 0.3, r: 0.8, a: 0.25 });
  snowfall(R, { n: 30, depth: [3, 14], seed: 12 });
}
