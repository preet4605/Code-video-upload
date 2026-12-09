// S45 - whip-pan + push (local f0-f12) reveals the frozen Mirror Pond blazing rose-gold; Lily a red speck racing toward the glass with a gold edge-glow (the false Visit light). Bare branch top.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { bareTree, snowfall } from '../lib/world.mjs';
import { pondScene, NB, kidRun, withBlur, bloom, snowKick, step, LILY } from './_helpers_b.mjs';
import { gateFn } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'wide', main: 'lily' }], hour: () => 16.45, get locomotion() { return [{ id: 'lily', fn: gateFn(run, 4.2), t0: 0.4, t1: 1.4, speed: 4.2 }]; } };
const run = kidRun(LILY, [[0.8, 20.8], [0.8, 8]], { t0: 0, speed: 4.2, ramp: 0.01, startD: 0.0, yawBias: 0 });
const whipP = keyPath([{ t: 0, pos: [-1.6, 1.9, 26.5], target: [-26, 1.4, 12], lens: 24 }, { t: 0.4, pos: [-0.4, 1.8, 25.5], target: [0.2, 1.0, 6], lens: 24, ease: 'out' }, { t: 1.5, pos: [0.0, 1.9, 23.5], target: [0.4, 0.9, 6], lens: 24, ease: 'inOut' }]);
const P3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const path = withHandheld((t) => { const w = whipP(t), z = 20.8 - 4.2 * t, k = Math.min(1, Math.max(0, (t - 0.3) / 0.35)), s = k * k * (3 - 2 * k), c = { pos: [0.35, 1.0, z + 2.25], target: [0.8, 0.75, z - 5], lens: 36 }; return { ...w, pos: P3(w.pos, c.pos, s), target: P3(w.target, c.target, s), lens: w.lens + (c.lens - w.lens) * s }; }, { amp: 0.004 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.1, -0.5], minUp: 0.2 });
  const whip = 1 - step(R.f, 3, 12);
  withBlur(R, 9 * whip, () => {
    pondScene(R, {}); 
    R.actor('lily', (tt) => ({ ...run(tt), visit: 0.45 }), { ice: 0 }); R.flush();
  }, 'whip');
  bareTree(R, -2.6, 0, 17.5, 6.5, 7, '#2E2848');
  bloom(R, { x: 0.5, y: 0.34, r: 1.0, a: 0.3 }); snowfall(R, { n: 30, depth: [1, 14], seed: 21 });
}
