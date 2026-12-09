// S21 - MS DAD in the kitchen doorway: sleeves rolled. He crouches slightly to Lily, ruffles her hair, then sets his hand on the BOY's shoulder and holds it a beat too long; his eyes go to the boy's face and stay. The boy gives a small nod.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack, kitchenItems } from '../sets/interior.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, lerp, fidget } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'dad' }], hour: () => 7.95 };
const path = withHandheld(keyPath([{ t: 0, pos: [0.0, 1.1, 2.3], target: [0.0, 1.0, -0.8], lens: 40 }, { t: 1.6, pos: [0.0, 1.1, 2.1], target: [0.0, 1.0, -0.8], lens: 40, ease: 'inOut' }]), { amp: 0.003 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.8, -0.3] });
  kitchenBack(R, { lamp: 1 }); kitchenItems(R, { tableX: 0.2, tableZ: -2.1, tw: 1.8, td: 0.5, chairs: [] });
  const t = R.t, cr = bump(t, 0.55, 0.35), ruf = bump(t, 0.7, 0.25) * (0.5 + 0.5 * Math.sin(t * 24)), rest = step(t, 0.95, 1.2), toB = step(t, 0.9, 1.15);
  R.actor('lily', (tt) => ({ ...fidget(tt, 5, { arms: false, k: 1.2 }), at: [-0.55, 0, -0.8], worldYaw: 20, ...P.standArms({ a: 0.1 }), headPitch: -0.2 * cr, sideLean: 0.06 * Math.sin(tt * 4), face: { mouth: 'grin', smile: 1, open: 0.3, brow: 0.6, blush: 0.6 } }));
  R.actor('dad', (tt) => ({ ...fidget(tt, 1, { arms: false, k: 0.9 }), at: [0.0, 0, -0.8], worldYaw: -4, crouch: 0.22 * cr, ...P.standArms(), armR: { ikWorld: [-0.5 + 0.03 * ruf, 1.27 - 0.2 * cr * 0 + 0.02 * ruf, -0.74], pole: [-0.3, -1, 0.4] }, armL: { ikWorld: [lerp(0.2, 0.5, rest), lerp(0.9, 1.1, rest), lerp(-0.7, -0.74, rest)], pole: [0.3, -1, 0.3] }, hand: { R: 'flat', L: 'flat' }, headYaw: lerp(-14, 12, toB), headPitch: 0.1 * cr + 0.05 * bump(tt, 1.35, 0.15), sideLean: 0.04 * Math.sin(tt * 3), ...(tt < 0.5 ? { armR: { a: 0.1, b: 0.12, e: 0.2 } } : {}), face: { mouth: toB > 0.5 ? 'closed' : 'smile', smile: toB > 0.5 ? 0.1 : 0.7, brow: 0.7, tear: 0.4 * toB, look: [lerp(-0.7, 0.8, toB), 0] } }));
  R.actor('boy', (tt) => ({ ...fidget(tt, 7, { arms: false, k: 0.8 }), at: [0.55, 0, -0.8], worldYaw: 8, ...P.standArms(), headPitch: 0.2 * bump(tt, 1.35, 0.15), headYaw: 8 + 4 * Math.sin(tt * 3), sideLean: 0.04 * Math.sin(tt * 3.3), face: { mouth: 'smile', smile: 0.35, brow: 0.5, blush: 0.3, look: [-0.5, 0.1] } }));
  R.flush();
  { const { ctx, W, H } = R; ctx.fillStyle = '#6A4A38'; ctx.fillRect(0, 0, W * 0.07, H); const g = ctx.createLinearGradient(0, 0, W * 0.2, 0); g.addColorStop(0, 'rgba(40,24,16,0.55)'); g.addColorStop(1, 'rgba(40,24,16,0)'); ctx.fillStyle = g; ctx.fillRect(W * 0.07, 0, W * 0.2, H); } // doorframe edge
}
