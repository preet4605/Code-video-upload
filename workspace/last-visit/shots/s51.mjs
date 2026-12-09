// S51 - MCU Lily: the ring settles, she slowly turns toward the boy (camera = his POV) and speaks, tears and fog in her breath, chin trembling; head turn local 0-21, then lip-synced speech. Slow 10% push. Ring match across the cut.
import { withHandheld } from '../lib/kit2/camera3d.mjs';
import { coolBehind, bokehBG, fgBlob, bloom, step, smooth, bump, lerp, mirrorActor } from './_helpers_b.mjs';
import { hash } from '../lib/kit2/util.mjs';
export const meta = { framing: [{ f0: 0, type: 'mcu', main: 'lily' }], hour: () => 16.75 };
export function render(R) {
  const t = R.t, { ctx, W, H } = R;
  R.useCam(withHandheld((tt) => ({ pos: [0.05, 1.0, 13.4 + 2.3 - 0.23 * smooth(tt / 2.57)], target: [0.0, 0.84, 13.4], lens: 70 }), { amp: 0.003 }));
  R.setLight({ L: [0.5, -0.55], rimA: 1 });
  bokehBG(R, { sun: [0.4, 0.3], seed: 11 }); coolBehind(R, { col: 'rgba(12,18,56,0.86)' });
  const turn = step(t, 0.0, 0.7), talk = t > 0.7 ? 1 : 0;
  const syl = (tt) => (tt > 0.7 && tt < 2.45 ? Math.max(0, Math.sin(tt * 15.5 + Math.sin(tt * 3) * 2)) : 0);
  R.actor('lily', (tt) => ({ at: [0.0, 0, 13.4], worldYaw: lerp(-55, 8, smooth(step(tt, 0, 0.7))), armL: { a: 0.1, b: 0.12, e: 0.2 }, armR: { a: 0.1, b: 0.12, e: 0.2 }, headYaw: lerp(-30, 0, smooth(step(tt, 0, 0.7))) + 9 * Math.sin(tt * 2.3), headPitch: 0.05 + 0.1 * Math.sin(tt * 2.4), headRoll: 0.1 * Math.sin(tt * 2.1), sideLean: 0.26 * Math.sin(tt * 1.9), lean: 0.12 * Math.sin(tt * 2.9), face: { mouth: 'bigO', open: 0.12 + 0.6 * syl(tt), brow: 0.85, tear: 0.25 + 0.5 * ((tt * 0.5) % 1), lid: 0.2, blush: 0.9, blink: (tt > 1.5 && tt < 1.66) ? Math.sin((tt - 1.5) / 0.16 * Math.PI) : 0 }, bob: 0.004 * Math.sin(tt * 22) })); R.flush();
  // breath fog drifting up from her mouth
  ctx.save(); for (let i = 0; i < 6; i++) { const ph = ((t * 0.6 + i / 6) % 1), x = W * (0.5 + 0.04 * Math.sin(ph * 5 + i)), y = H * (0.52 - 0.16 * ph), r = W * (0.04 + 0.1 * ph); const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${0.35 * (1 - ph)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); } ctx.restore();
  fgBlob(R, { x: W * 1.0, y: H * 0.9, w: W * 0.5, h: H * 0.3, col: '#E4EEFA', a: 0.9, blur: 16 });
  bloom(R, { x: 0.45, y: 0.2, r: 0.9, a: 0.25 });
  // ripple ring match (fades over the first frames)
  if (R.f < 10) { const k = R.f / 10; ctx.save(); ctx.translate(W / 2, H * 0.92); ctx.scale(1, 0.25); ctx.strokeStyle = `rgba(255,248,236,${0.6 * (1 - k)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, W * (0.3 + 0.25 * k), 0, 7); ctx.stroke(); ctx.restore(); }
}
