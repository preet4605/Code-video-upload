// S46 - CU Lily running toward the pond (camera ahead, backing): panting, eyes on the pond; three 2-frame cold memory flashes on pulses 18-20 (local 1, 14, 26): ice crack / a boy's hand / black water; her braid whips across the lens.
import { withHandheld } from '../lib/kit2/camera3d.mjs';
import { bokehBG, memoryFlash, kidRun, fgBlob, bloom, snowKick, LILY, bump, step } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'lily' }], hour: () => 16.5 };
const V = 4.0, bz = (t) => 14.5 - V * t;
const run = kidRun(LILY, [[0.0, 20.0], [0.0, -30.0]], { t0: 0, speed: V, ramp: 0.01, startD: 5.4 });
const path = withHandheld((t) => ({ pos: [0.04, 0.88, bz(t) - 1.55 + 0.0], target: [0.0, 0.82, bz(t) + 1.0], lens: 85 }), { amp: 0.006, rotDeg: 0.3 });
export function render(R) {
  const { ctx, W, H, f } = R;
  // camera is AHEAD of her (z smaller), looking back (+z) at her running toward us: build the path with the camera looking +z
  R.useCam((t) => ({ pos: [0.03, 0.9, 14.5 - V * t - 1.5], target: [0.0, 0.84, 14.5 - V * t + 1.0], lens: 85 }));
  R.setLight({ L: [0.5, -0.6], rimA: 1 });
  bokehBG(R, { sun: [0.5, 0.3], seed: 7 });
  R.actor('lily', (tt) => ({ ...run(tt), at: [0.0, 0, 14.5 - V * tt], worldYaw: 180 + 6 * Math.sin(tt * 9), headPitch: 0.04, face: { mouth: 'bigO', open: 0.5 + 0.4 * Math.sin(tt * 14), brow: 0.6 + 0.4 * step(tt, 0.5, 1.2), browUp: 0.5, blush: 0.9, wide: 0.5 } })); R.flush();
  bloom(R, { x: 0.5, y: 0.25, r: 0.8, a: 0.3 });
  for (const f0 of [1, 14, 26]) if (f >= f0 && f < f0 + 2) memoryFlash(R, ['crack', 'hand', 'water'][[1, 14, 26].indexOf(f0)], 0.92);
  const bw = bump(R.t, 0.78, 0.06); if (bw > 0.02) { ctx.save(); ctx.globalAlpha = 0.9; ctx.strokeStyle = '#1A1014'; ctx.lineCap = 'round'; ctx.lineWidth = W * 0.05; ctx.filter = 'blur(6px)'; ctx.beginPath(); ctx.moveTo(-W * 0.1, H * (0.55 + 0.1 * (1 - bw))); ctx.quadraticCurveTo(W * 0.5, H * 0.35, W * 1.1, H * (0.6 - 0.2 * bw)); ctx.stroke(); ctx.strokeStyle = '#D7263D'; ctx.lineWidth = W * 0.03; ctx.beginPath(); ctx.moveTo(W * 0.85, H * (0.5 - 0.1 * bw)); ctx.lineTo(W * 1.05, H * 0.48); ctx.stroke(); ctx.restore(); }
}
