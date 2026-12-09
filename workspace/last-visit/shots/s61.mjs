// S61 - CRANE WIDE: Lily hops across the snow; behind her a long line of tiny star prints from the village to the pond: ONE set only; crane up 40% with spring settle; she turns and waves at us. 16:50 rose gold, long blue shadows; bush left fg.
import { keyPath, withHandheld, withSpring, snowfall, step, smooth, hash, stampPrint, withBlur } from './_helpers_c.mjs';
import { groundSnow, horizonY, pine } from '../lib/world.mjs';
import { walkPrints } from '../lib/footprints.mjs';
import { pathWalker, blendPose } from '../lib/acting.mjs';
import { villageScene } from '../sets/town.mjs';
import { CHARS } from '../assets/index.mjs';
export const meta = { framing: [{ f0: 0, type: 'wide', main: 'lily' }], hour: () => 16.83 };
const PTS = [[-2.0, -5.5], [-1.2, -3.6], [-0.3, -2.2], [0.2, -1.0]], V = 2.1;
const path = withHandheld(withSpring(keyPath([{ t: 0, pos: [0.2, 0.7, 1.9], target: [-0.3, 0.9, -5], lens: 30 }, { t: 2.03, pos: [0.25, 1.15, 1.7], target: [0.0, 0.7, -3.2], lens: 30, ease: 'inOut' }]), { duration: 3, freq: 2.2, zeta: 0.5 }), { amp: 0.004 });
const walk = pathWalker(CHARS.lily, PTS, { t0: 0.0, speed: V, kind: 'run', start: 160, ramp: 0.1 });
const prints = walkPrints(PTS, { t0: 0, speed: V, who: 'lily', step: 0.55 });
const early = walkPrints([[-6.5, -40], [-2.0, -5.5]], { t0: -99, speed: 1, who: 'lily', step: 0.7 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.5, -0.4], rimA: 0.9 }); const { ctx, W, H, cam, t } = R;
  villageScene(R, { lit: () => 0.8 });
  groundSnow(R, { y: 0, zNear: 6, zFar: -60, lit: R.sky.snowLit, shd: R.sky.snowShade, far: R.sky.snowShade, drifts: 30, seed: 61, area: [-14, 14, -45, 4], glints: 120 });
  for (const p of early) stampPrint(R, { ...p, L: 0.38, detail: 0 });
  for (const p of prints) if (t > p.t0 + 0.05) stampPrint(R, { ...p, L: 0.38, detail: 0 });
  const end = pathWalker; const wave = step(t, 1.5, 1.8);
  R.actor('lily', (tt) => { const w = walk(tt), stopped = tt > 1.6; const hop = w.moving ? 0 : 0; return stopped ? { ...w, worldYaw: 160 - 160 * smooth((tt - 1.6) / 0.3), armL: { a: 2.5 + 0.35 * Math.sin(tt * 14), b: 0.35, e: 0.4 }, hand: { L: 'open' }, headYaw: 0, face: { mouth: 'grin', brow: 0, blush: 0.7 } } : { ...w, face: { mouth: 'grin', brow: 0, blush: 0.7 } }; }, { ice: undefined });
  R.flush();
  snowfall(R, { n: 50, depth: [0.8, 16], seed: 151, alpha: 0.7 });
  // bush, left foreground (soft)
  ctx.save(); ctx.filter = `blur(${(3 * W / 540).toFixed(1)}px)`; for (let i = 0; i < 12; i++) { const x = W * (0.0 + 0.12 * hash(i, 1)), y = H * (0.82 + 0.15 * hash(i, 2)); ctx.strokeStyle = i % 2 ? '#6B5446' : '#85705B'; ctx.lineWidth = W * 0.01; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, H); ctx.quadraticCurveTo(x + W * 0.05, y, x + W * (0.02 + 0.14 * hash(i, 3)), y - H * (0.1 + 0.08 * hash(i, 4))); ctx.stroke(); } ctx.fillStyle = 'rgba(245,250,255,0.9)'; ctx.beginPath(); ctx.ellipse(W * 0.06, H * 0.97, W * 0.2, H * 0.03, 0, 0, 7); ctx.fill(); ctx.restore();
}
