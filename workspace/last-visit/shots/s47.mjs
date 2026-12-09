// S47 - IMAGINATION (desaturated rose-grey, soft edge): Lily at the pond edge turns and looks, then dissolves into ember motes from her hands up (local 5-24); her beanie drops to the snow; glitch cut back to reality on the last frames.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { snowfall, plane } from '../lib/world.mjs';
import { pondScene, NB, withBlur, bloom, step, smooth, lerp, tmpLayer, LILY } from './_helpers_b.mjs';
import * as P from '../lib/poses.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'lily' }], hour: () => 16.55 };
const path = withHandheld(keyPath([{ t: 0, pos: [0.2, 1.1, 16.4], target: [0.0, 0.7, 13.4], lens: 50 }, { t: 1.2, pos: [0.2, 1.08, 15.8], target: [0.0, 0.7, 13.4], lens: 50, ease: 'inOut' }]), { amp: 0.003 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.1, -0.5], minUp: 0.2 }); const t = R.t, { ctx, W, H } = R;
  pondScene(R, { memorial: false }); R.flash = 0.8;
  const d = step(t, 0.2, 0.85), turn = step(t, 0.0, 0.3);
  R.actor('lily', (tt) => ({ at: [0.0, 0, 13.4], worldYaw: lerp(150, 25, smooth(step(tt, 0, 0.35))), ...P.standArms(), armL: { a: 0.35, b: 0.3, e: 0.5 }, armR: { a: 0.35, b: 0.3, e: 0.5 }, hand: { L: 'open', R: 'open' }, headYaw: 0, headPitch: 0.05, dissolve: d, hidden: d >= 0.995, face: { mouth: 'smallO', brow: 0.8, wide: 0.5 } }), { ice: 0 }); R.flush();
  // the beanie drops to the snow once she is gone
  if (d > 0.7) { const k = step(t, 0.55, 0.85), p = R.cam.project(0.0, 0.0, 13.4), y = p.y - p.scale * (1.0 * (1 - k * k)) + 0; ctx.fillStyle = '#F2E6CF'; ctx.beginPath(); ctx.ellipse(p.x, y, p.scale * 0.16, p.scale * 0.1, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(p.x, y - p.scale * 0.1, p.scale * 0.04, 0, 7); ctx.fill(); }
  bloom(R, { x: 0.5, y: 0.35, r: 0.8, a: 0.2 }); snowfall(R, { n: 20, depth: [1, 10], seed: 22 });
  // soft edge (imagination) + glitch on the last frames
  ctx.save(); const g = ctx.createRadialGradient(W / 2, H * 0.5, W * 0.35, W / 2, H * 0.5, W * 0.85); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,50,80,0.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (R.f >= 33) { const L = tmpLayer('glitch', W, H); L.ctx.drawImage(ctx.canvas, 0, 0); for (let i = 0; i < 9; i++) { const y = (i / 9) * H, sh = (i % 2 ? 1 : -1) * W * 0.05 * (1 + i % 3); ctx.drawImage(L.canvas, 0, y, W, H / 9, sh, y, W, H / 9); } }
}
