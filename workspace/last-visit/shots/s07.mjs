// S07 - REACTION MCU: the toddler looks up at the Visitor (who stands behind her): wide eyes -> proud grin; its hand reaches down to ruffle her hair, stops half an inch short, then LANDS ON her head.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack, kitchenItems } from '../sets/interior.mjs';
import { bgFocus } from '../lib/world.mjs';
import { CHARS } from '../assets/index.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, lerp, settle, fidget } from '../lib/acting.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'x_c1' }], hour: () => 7.7 };
const HEAD = [-1.0, 0.9, -0.6]; // toddler head top (world)
const path = withHandheld(keyPath([{ t: 0, pos: [-1.08, 0.62, 0.2], target: [-1.02, 0.64, -0.6], lens: 42 }, { t: 1.2, pos: [-1.06, 0.62, 0.14], target: [-1.02, 0.64, -0.6], lens: 42 }]), { amp: 0.004 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.8, -0.35] });
  kitchenBack(R, {}); kitchenItems(R, { tableX: 0.3, tableZ: -1.5, chairs: [{ x: -0.3, z: -1.7, flip: 1 }] });
  bgFocus(R, { blur: 4, dim: 0.58 });
  // the Visitor stands behind-right of her, crouched a little; only the coat, hat brim and the descending hand are in the frame
  R.actor('visitor', (t) => { const reach = step(t, 0.2, 0.6), stop = bump(t, 0.68, 0.1), land = step(t, 0.78, 0.9); const dy = 0.2 * (1 - reach) + 0.045 * stop * (1 - land);
    return { ...fidget(t, 2, { arms: false, head: 0.3, k: 0.6 }), at: [-0.62, 0, -0.3], worldYaw: -80, crouch: 0.3, visit: 1, ...P.standArms(), armL: { ikWorld: [HEAD[0] + 0.01, HEAD[1] - 0.05 + dy - 0.012 * land, HEAD[2] + 0.02], pole: [0.3, -1, 0.5] }, hand: { L: 'flat', R: 'open' }, headPitch: 0.35, lean: 0.25 }; });
  R.actor('x_c1', (t) => ({ at: [-1.0, 0, -0.6], worldYaw: 28, ...P.standArms(), headPitch: -0.3 + 0.1 * step(t, 0.7, 0.9), headYaw: -10 + 10 * Math.sin(t * 3.2), face: { mouth: t < 0.5 ? 'bigO' : 'grin', open: t < 0.5 ? 0.5 : 0.9, wide: t < 0.5 ? 1 : 0.2, brow: 0, browUp: t < 0.5 ? 1 : 0.3, blush: 0.9, look: [0.5, -0.8] }, bob: 0.004 * Math.sin(t * 12), headRoll: 0.07 * bump(t, 0.95, 0.2) + 0.16 * Math.sin(t * 5), px: 0.0, lean: 0.1 * Math.sin(t * 4), sideLean: 0.2 * Math.sin(t * 3) }));
  R.flush();
  // blurred foreground cup rim
  const { ctx, W, H } = R; ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = '#E8DCC6'; ctx.beginPath(); ctx.ellipse(W * 0.04, H * 0.62, W * 0.12, H * 0.07, 0.2, 0, 7); ctx.fill(); ctx.restore();
}
