// S43 - MS side track: the BOY runs L>R in deep snow (knee drive, arm pump, hat flaps flapping); under his boots tiny sparkles bloom and vanish: no prints behind him; Lily's crisp ones sit in the lane beside. Powder flies off the fence he brushes; fence posts blur in the foreground.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { footprints, walkPrints } from '../lib/footprints.mjs';
import { snowfall, plane, paper } from '../lib/world.mjs';
import { laneSide, kidRun, snowKick, bloom, snowTufts, withBlur, BOY } from './_helpers_b.mjs';
import { gateFn } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'boy' }], hour: () => 16.2, get locomotion() { return [{ id: 'boy', fn: gateFn(run, V), t0: 0.2, t1: 1.5, speed: V }]; } };
const V = 3.7, X0 = 14.5, pts = [[X0, 0.1], [X0 + 40, 0.1]];
const run = kidRun(BOY, pts, { t0: 0, speed: V, ramp: 0.01, startD: 0.3, yawBias: -32 });
const boyP = walkPrints(pts, { t0: 0, speed: V, who: 'boy', step: 1.1 }).map((p) => ({ ...p, yaw: 90 }));
const lilyP = walkPrints([[X0 - 8, -0.55], [X0 + 40, -0.55]], { t0: -8 / 3.5, speed: 3.5, who: 'lily', step: 0.95 }).map((p) => ({ ...p, yaw: 90 }));
const path = withHandheld((t) => { const x = X0 + 0.3 + V * t; return { pos: [x - 0.2, 0.9, 2.05], target: [x + 0.4, 0.78, 0], lens: 35 }; }, { amp: 0.01, rotDeg: 0.4 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.6, -0.3], rimA: 1 });
  laneSide(R, { pondX: X0 + 40, treeX: X0 + 12 });
  footprints(R, lilyP, { y: 0 }); footprints(R, boyP, { y: 0 });
  R.actor('boy', (tt) => ({ ...run(tt), face: { mouth: 'bigO', brow: 0.7, blush: 0.4 } }));
  R.flush();
  snowKick(R, boyP, { dirX: 1, size: 0.06, n: 9 });
  // powder flying off the fence he brushes
  const fx = X0 + 0.3 + V * R.t, c = R.ctx; for (let i = 0; i < 12; i++) { const q = R.cam.project(fx - 0.2 - i * 0.12 * (1 + R.t), 0.8 + 0.1 * Math.sin(i * 2) + 0.5 * (R.t % 0.3), 0.6); if (q.visible) { c.fillStyle = `rgba(255,255,255,${0.5 - i * 0.03})`; c.beginPath(); c.arc(q.x, q.y, Math.max(1.5, q.scale * 0.02), 0, 7); c.fill(); } }
  // foreground fence posts (blurred) - world locked, rushing past
  withBlur(R, 5, () => { for (let k = -2; k < 6; k++) { const px = Math.floor((X0 + 0.3 + V * R.t) / 1.2) * 1.2 + k * 1.2; plane(R, px, 0, 1.55, (c2) => { paper(c2, [[-0.05, 0], [0.05, 0], [0.05, 1.0], [0, 1.07], [-0.05, 1.0]], '#8A6A52', { shadow: 0, lw: 0.008 }); c2.fillStyle = '#EEF5FB'; c2.fillRect(-0.06, 0.98, 0.12, 0.06); }); } }, 'fg');
  bloom(R, { x: 0.8, y: 0.3, r: 0.9, a: 0.3 }); snowfall(R, { n: 30, depth: [0.8, 10], seed: 19 });
}
