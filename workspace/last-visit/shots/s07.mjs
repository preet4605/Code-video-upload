// S07 - REACTION MCU: the toddler looks up at the Visitor: wide eyes -> proud grin, a hand reaches to ruffle her hair, stops half an inch short, then lands.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack, kitchenItems } from '../sets/interior.mjs';
import { CHARS } from '../assets/index.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, blendPose, lerp } from '../lib/acting.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'x_c1' }], hour: () => 7.7 };
const path = withHandheld(keyPath([{ t: 0, pos: [-1.75, 0.95, 0.35], target: [-0.95, 0.9, -0.6], lens: 50 }, { t: 1.2, pos: [-1.7, 0.95, 0.2], target: [-0.95, 0.9, -0.6], lens: 50 }]), { amp: 0.005 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.8, -0.35] });
  kitchenBack(R, {}); kitchenItems(R, { chairs: [{ x: -0.3, z: -1.6, flip: 1 }] });
  const reach = (t) => step(t, 0.25, 0.65) * (1 - 0.0) - 0.06 * bump(t, 0.72, 0.1) * 0 + 0;
  R.actor('visitor', (t) => { const up = step(t, 0.2, 0.6), stop = bump(t, 0.7, 0.14), land = step(t, 0.85, 0.95); return { at: [-0.45, 0, -0.1], worldYaw: -145, visit: 1, ...P.standArms(), armR: { ikWorld: [-1.0 + 0.05 * (1 - up), 1.09 + 0.3 * (1 - up) + 0.05 * stop - 0.04 * land, -0.6 + 0.05 * (1 - up)], pole: [-0.6, -1, 0.3] }, hand: { R: 'open' }, headPitch: 0.15, headYaw: 20 }; });
  R.actor('x_c1', (t) => ({ at: [-1.0, 0, -0.6], worldYaw: -38, scale: 0.9, ...P.standArms(), headPitch: -0.28, headYaw: 14, face: { mouth: t < 0.5 ? 'smallO' : 'grin', brow: 0, browUp: t < 0.5 ? 1 : 0.2, blush: 0.7 }, bob: 0.004 * Math.sin(t * 12), headRoll: 0.06 * bump(t, 0.95, 0.2) }));
  R.flush();
}
