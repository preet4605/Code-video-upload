// S06 - a generic warm family table (extras): the amber-rimmed Visitor shares a plate and laughs, a toddler hugs it round the waist ("gale" f317-322 => local f63-68); camera orbits 25 degrees with spring settle; steaming kettle foreground.
import { orbitPath, withSpring, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack, kitchenItems, cup, plate } from '../sets/interior.mjs';
import { CHARS } from '../assets/index.mjs';
import * as P from '../lib/poses.mjs';
import { bump, step, settle, blendPose, lerp, fidget } from '../lib/acting.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'visitor' }], hour: () => 7.7 };
const path = withHandheld(withSpring(orbitPath({ center: [0.1, 1.0, -1.3], radius: 1.65, height: 1.2, a0: -12, a1: 12, t0: 0, t1: 3.0, lens: 36, ease: 'inOut' }), { duration: 4, freq: 2, zeta: 0.6 }), { amp: 0.006 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.8, -0.35] });
  kitchenBack(R, { fog: 0.0 });
  kitchenItems(R, { tw: 1.0, td: 1.5, tableX: 0.2, tableZ: -0.6, chairs: [{ x: 0.2, z: -1.65, flip: 0 }, { x: -0.8, z: -0.9, flip: -1 }, { x: 1.15, z: -0.6, flip: 1 }], onTable: [(R2, tx, ty, tz) => plate()(R2, tx, ty, tz, 0, -0.5), (R2, tx, ty, tz) => plate('#F3E6CF')(R2, tx, ty, tz, -0.2, 0.2), (R2, tx, ty, tz) => cup('#E8DCC6', true)(R2, tx, ty, tz, 0.25, 0.1), (R2, tx, ty, tz) => cup('#C9503E')(R2, tx, ty, tz, -0.1, -0.2)] });
  const laugh = (t, ph = 0) => 0.5 + 0.5 * Math.sin(t * 20 + ph);
  R.actor('visitor', (t) => ({ ...fidget(t, 1, { arms: false, k: 1.3 }), sideLean: 0.16 * Math.sin(t * 2.9), lean: 0.1 * Math.sin(t * 3.7), at: [0.2, 0, -1.65], worldYaw: 5, ...P.sit(CHARS.visitor), visit: 1, ...blendPose(P.handsOnTable(), { armR: { ikWorld: [0.1 + 0.07 * Math.sin(t * 4), 0.84 + 0.12 * Math.max(0, Math.sin(t * 4 + 1)), -0.95], pole: [0.4, -1, -0.2] }, hand: { R: 'hold' }, armL: { ikWorld: [0.35, 0.86 + 0.2 * bump(t, 1.9, 0.5), -1.1] } }, 0.7), bob: 0.012 * bump(t, 1.6, 0.9) * laugh(t), headRoll: 0.08 * Math.sin(t * 9) * bump(t, 1.7, 0.9) + 0.12 * Math.sin(t * 5.5), headYaw: 14 * Math.sin(t * 3.1), face: { mouth: t > 1.2 && t < 2.2 ? 'grin' : 'smile', brow: 0 } }));
  const hug = settle(R.t, 2.1, { freq: 4, zeta: 0.5 }), hu = step(R.t, 1.95, 2.2);
  R.actor('x_c1', (t) => ({ at: [-0.55 + 0.45 * hug, 0, -1.75], worldYaw: 80, scale: 1.0, ...blendPose(P.standArms({ a: 0.1 }), { armL: { ikWorld: [-0.02, 0.6, -1.5], pole: [0.5, -1, -0.2] }, armR: { ikWorld: [0.2, 0.6, -1.5], pole: [-0.5, -1, -0.2] }, hand: { L: 'fist', R: 'fist' } }, hu), headPitch: -0.12 * hug, headYaw: -10, face: { mouth: 'grin', brow: 0 }, bob: 0.01 * Math.sin(t * 14) }));
  R.actor('x_f1', (t) => ({ ...fidget(t, 3, { arms: false, k: 1.5 }), at: [-0.8, 0, -0.9], worldYaw: 70, ...P.sit(CHARS.x_f1), ...P.handsOnTable(), headRoll: -0.1 * Math.sin(t * 9) * bump(t, 1.6, 1.0), bob: 0.012 * laugh(t, 1) * bump(t, 1.5, 1.0), face: { mouth: 'grin', brow: 0 } }));
  R.flush();
  const { ctx, W, H } = R; ctx.save(); ctx.globalAlpha = 0.8; const kx = W * 0.86, ky = H * 0.96; ctx.fillStyle = '#C9D3DA'; ctx.beginPath(); ctx.ellipse(kx, ky, W * 0.15, H * 0.06, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#8A96A0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(kx, ky - H * 0.035, W * 0.11, Math.PI, 0); ctx.stroke(); ctx.restore();
  for (let i = 0; i < 6; i++) { const ph = ((R.t * 0.5 + i / 6) % 1); ctx.fillStyle = `rgba(245,248,252,${0.3 * (1 - ph)})`; ctx.beginPath(); ctx.arc(kx + Math.sin(ph * 6 + i) * 14, ky - H * 0.08 - ph * H * 0.2, 12 + ph * 28, 0, 7); ctx.fill(); }
}
