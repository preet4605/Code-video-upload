// S10 - frosted kitchen window: the Visitor wipes a circle in the fog (3 passes), sees only blank white; on "death" (f567-573) the clear patch shows the pond far away for 4 frames, then the fog creeps back. Then it looks at its own hands.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack, kitchenItems, WIN, KZ } from '../sets/interior.mjs';
import { CHARS } from '../assets/index.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, smooth, lerp } from '../lib/acting.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'visitor' }], hour: () => 7.8 };
const path = withHandheld(keyPath([{ t: 0, pos: [0.45, 1.4, 0.9], target: [0.45, 1.45, -2.6], lens: 42 }, { t: 2.63, pos: [0.4, 1.4, 0.4], target: [0.45, 1.45, -2.6], lens: 42, ease: 'inOut' }]), { amp: 0.004 });
const wipeC = [0.62, 0.62];
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.3, -0.5] });
  const t = R.t, pond = t > 1.63 && t < 1.77, fogBack = step(t, 1.8, 2.5);
  const wipes = [{ u: wipeC[0], v: wipeC[1], r: 0.1 + 0.2 * step(t, 0.15, 1.5), fill: '#F4F8FC' }];
  if (pond) wipes[0].paint = (ctx, q) => { ctx.fillStyle = '#6B86C0'; ctx.beginPath(); ctx.ellipse(q.x, q.y + q.scale * 0.04, q.scale * 0.2, q.scale * 0.04, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#4A4A6A'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q.x - q.scale * 0.1, q.y); ctx.lineTo(q.x - q.scale * 0.1, q.y - q.scale * 0.1); ctx.stroke(); };
  kitchenBack(R, { fog: 0.82, wipes: wipes.map((w) => ({ ...w, r: w.r * (1 - 0.5 * fogBack) })) });
  kitchenItems(R, { chairs: [{ x: -0.7, z: -1.0, flip: 1 }] });
  const ph = t * 4.2, ex = WIN.x0 + wipeC[0] + 0.14 * Math.cos(ph), ey = WIN.y0 + wipeC[1] + 0.1 * Math.sin(ph * 1.3);
  R.actor('visitor', (tt) => { const look = step(tt, 1.9, 2.4); return { at: [0.45, 0, -2.0], worldYaw: 180 - 70 * look, visit: 1, ...P.standArms(), armR: look < 0.5 ? { ikWorld: [ex, ey, KZ + 0.1], pole: [0.4, -1, 0.1] } : { ikWorld: [0.45 + 0.12, 1.2 + 0.1 * look, -1.6], pole: [0.3, -1, 0.3] }, hand: { R: 'flat', L: 'open' }, armL: look > 0.5 ? { ikWorld: [0.32, 1.15, -1.62], pole: [-0.3, -1, 0.3] } : { a: 0.05, b: 0.1, e: 0.15 }, headPitch: 0.2 * look, headYaw: -10 * look, headRoll: 0.06 * bump(tt, 1.2, 0.5) }; });
  R.flush();
  // cup and saucer on the sill, foreground blurred
  const { ctx, W, H } = R; ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = '#E8DCC6'; ctx.beginPath(); ctx.roundRect(W * 0.06, H * 0.9, W * 0.18, H * 0.075, 8); ctx.fill(); ctx.fillStyle = '#CFC1A4'; ctx.beginPath(); ctx.ellipse(W * 0.15, H * 0.975, W * 0.17, H * 0.014, 0, 0, 7); ctx.fill(); ctx.restore();
}
