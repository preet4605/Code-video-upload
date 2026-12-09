// S42 - side track: Lily runs L>R along the snow lane (real run cycle, braids flying, boots kicking snow); sign "Mirror Pond ->" sweeps through as a foreground occluder (local 14-27); the pond glints at the lane's end; her prints stay crisp behind her.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { footprints, walkPrints } from '../lib/footprints.mjs';
import { snowfall } from '../lib/world.mjs';
import { laneSide, signPost, kidRun, snowKick, bloom, snowTufts, LILY } from './_helpers_b.mjs';
import { gateFn } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'wide', main: 'lily' }], hour: () => 16.15, get locomotion() { return [{ id: 'lily', fn: gateFn(run, V), t0: 0.2, t1: 1.6, speed: V }]; } };
const V = 3.5, X0 = 20, pts = [[X0, 0.0], [X0 + 40, 0.0]];
const run = kidRun(LILY, pts, { t0: 0, speed: V, ramp: 0.01, startD: 0.3, yawBias: -32 });
const prints = walkPrints(pts, { t0: 0, speed: V, who: 'lily', step: 0.95 }).map((p) => ({ ...p, yaw: 90 }));
const path = withHandheld((t) => { const x = X0 + 0.3 + V * t; return { pos: [x - 0.35, 0.8, 2.45], target: [x + 0.5, 0.62, 0], lens: 35 }; }, { amp: 0.006 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.6, -0.35], rimA: 1 });
  laneSide(R, { pondX: X0 + 34, signX: 0 });
  footprints(R, prints, { y: 0 });
  R.actor('lily', (tt) => ({ ...run(tt), headYaw: 6, face: { mouth: 'grin', brow: 0, blush: 0.7 } }));
  R.flush();
  snowKick(R, prints, { dirX: 1, size: 0.045 });
  // sign foreground occluder (sweeps through f14-f27)
  signPost(R, X0 + 0.3 + V * 0.65 + 0.2, 1.35);
  bloom(R, { x: 0.9, y: 0.35, r: 0.9, a: 0.3 }); snowTufts(R, 0.7, 7); snowfall(R, { n: 30, depth: [0.8, 10], seed: 18 });
}
