// S31 - doorway OTS: Lily (low, left) and the boy (right) foreground, Mom at the counter back to us, shoulders shaking; "onions" f1855 (local 78): boy's forced grin; Mom turns smiling, wipes her eyes. Rack focus kids -> Mom.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack, kitchenItems } from '../sets/interior.mjs';
import * as P from '../lib/poses.mjs';
import { withBlur, step, bump, smooth, lerp, blendPose } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'boy' }], hour: () => 9.0 };
const path = withHandheld(keyPath([{ t: 0, pos: [-0.2, 1.2, 2.95], target: [0.5, 1.0, -1.6], lens: 35 }, { t: 3.8, pos: [-0.1, 1.17, 2.6], target: [0.55, 1.0, -1.6], lens: 35, ease: 'inOut' }]), { amp: 0.004 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.75, -0.3], keyA: 0.2 });
  const t = R.t, rack = step(t, 2.35, 3.0); // focus moves to Mom as she turns
  const turn = step(t, 2.75, 3.25), wipe = bump(t, 3.5, 0.3);
  withBlur(R, 4.2 * (1 - rack) + 0.6, () => {
    kitchenBack(R, { lamp: 1 }); kitchenItems(R, { tableX: -1.2, tableZ: -0.2, tw: 1.1, td: 0.9, chairs: [{ x: -0.3, z: -1.2, flip: 0 }] });
    // onion board at her elbow, halves uncut
    R.item([1.35, 0.9, -2.0], () => { const p = R.cam.project(1.35, 0.93, -2.05); if (!p.visible) return; const c = R.ctx, s = p.scale; c.fillStyle = '#C99A63'; c.fillRect(p.x - s * 0.17, p.y - s * 0.02, s * 0.34, s * 0.05); for (const dx of [-0.06, 0.07]) { c.beginPath(); c.ellipse(p.x + dx * s, p.y - s * 0.05, s * 0.05, s * 0.045, 0, 0, 7); c.fillStyle = '#F2E4C8'; c.fill(); c.strokeStyle = '#C79A7A'; c.lineWidth = 1.5; c.stroke(); } });
    const sob = Math.sin(t * 17) * (1 - turn);
    R.actor('mom', (tt) => ({ at: [1.55, 0, -1.75], worldYaw: lerp(180, 28, smooth(step(tt, 2.75, 3.3))), ...P.standArms(), armR: wipe > 0.05 ? { a: 1.5, b: 0.25, e: 2.3 } : { a: 0.7, b: 0.1, e: 1.5 }, armL: { a: 0.7, b: 0.1, e: 1.4 }, hand: { L: 'flat', R: 'flat' }, bob: 0.012 * sob, lean: 0.05 * sob, sideLean: 0.04 * sob, headPitch: 0.12 * (1 - turn), headYaw: -8 * turn, face: turn < 0.5 ? { mouth: 'tremble', brow: 0.8, tear: 0.5 } : { mouth: 'smile', brow: 0.55, tear: 1 - wipe, blush: 0.5 } }));
    R.flush();
  }, 'bg');
  const tug = bump(t, 0.9, 0.35), grin = step(t, 2.55, 2.8), look = step(t, 0.3, 0.7);
  R.actor('lily', (tt) => ({ at: [-0.1, 0, 0.55], worldYaw: 60, ...P.standArms(), armR: { ikWorld: [0.38, 0.78 + 0.06 * tug, 0.55], pole: [0, -1, 0.2] }, hand: { R: 'hold' }, headPitch: -0.28 * look, headYaw: -20 * look, headRoll: 0.06 * Math.sin(tt * 2), sideLean: 0.14 * Math.sin(tt * 1.7), lean: 0.1 * Math.sin(tt * 2.3), armL: { a: 0.3 + 0.9 * Math.max(0, Math.sin(tt * 2.6)), b: 0.2, e: 0.5 }, face: { mouth: tt > 2.5 ? 'smallO' : 'smile', brow: 0.6, browUp: 0.5 }, bob: 0.01 * Math.abs(Math.sin(tt * 3)) * tug }));
  R.actor('boy', (tt) => ({ at: [0.5, 0, 0.6], worldYaw: 65 - 50 * grin, ...P.standArms(), armL: { a: 0.1, b: 0.12, e: 0.2 }, headYaw: -20 * grin + 22 * Math.sin(tt * 1.9) * (1 - grin), headPitch: 0.1 * (1 - grin) + 0.06 * Math.sin(tt * 2.7), sideLean: 0.13 * Math.sin(tt * 2.1 + 1) + 0.03 * Math.sin(tt * 9) * grin, armR: { a: 0.15 + 0.9 * Math.max(0, Math.sin(tt * 2.2 + 1)), b: 0.15, e: 0.5 }, bob: 0.014 * bump(tt, 2.65, 0.2), lean: 0.02 + 0.02 * grin + 0.1 * Math.sin(tt * 1.6), face: grin > 0.3 ? { mouth: 'grin', brow: 0.55, blush: 0.3 } : { mouth: 'closed', brow: 0.6 } }));
  R.flush();
}
