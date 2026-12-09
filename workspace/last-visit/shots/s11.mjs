// S11 - the rule: 1.2 s hush (the Visitor turns its back to us at the table); then an extra mother notices the small child about to speak and CLAPS A HAND OVER ITS MOUTH on "mar" (f694-700 => local f97-103); behind them the unaware Visitor lifts a cup.
import { orbitPath, withSpring, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack, kitchenItems, cup } from '../sets/interior.mjs';
import { bgFocus } from '../lib/world.mjs';
import { CHARS } from '../assets/index.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, settle, smooth, fidget } from '../lib/acting.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'x_f1' }], hour: () => 7.8 };
const path = withHandheld(withSpring(orbitPath({ center: [1.0, 0.95, -0.5], radius: 2.6, height: 1.2, a0: -6, a1: 12, t0: 0, t1: 4.0, lens: 38, ease: 'inOut' }), { duration: 5, freq: 2.2, zeta: 0.5 }), { amp: 0.005 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.7, -0.3] });
  kitchenBack(R, { lamp: 1 });
  kitchenItems(R, { tableX: 0.2, tableZ: -0.5, tw: 1.1, td: 1.1, chairs: [{ x: 0.2, z: 0.6, flip: 0 }, { x: 1.2, z: -0.5, flip: 1 }, { x: -0.8, z: -0.5, flip: -1 }], onTable: [(R2, a, b, c) => cup('#E8DCC6', true)(R2, a, b, c, -0.15, 0.2), (R2, a, b, c) => cup('#C9503E')(R2, a, b, c, 0.2, -0.1)] });
  bgFocus(R, { blur: 2, dim: 0.4, tint: '#FFF3DC' });
  const turn = step(R.t, 0.2, 1.2), sip = step(R.t, 2.6, 3.3) * (1 - step(R.t, 3.6, 3.95));
  R.actor('visitor', (t) => ({ at: [0.2, 0, 0.62], worldYaw: 90 + 90 * turn, visit: 1, ...P.sit(CHARS.visitor, 0.46), armR: { ikWorld: [0.2 + 0.1, 0.78 + 0.4 * sip, 0.2 - 0.1 * sip], pole: [0.5, -1, 0.1] }, hand: { R: 'hold' }, armL: { a: 0.9, b: 0.1, e: 0.8 }, headPitch: -0.2 * sip, bob: 0 }));
  const slap = settle(R.t, 3.2, { freq: 5, zeta: 0.5 }), snap = step(R.t, 3.1, 3.25);
  R.actor('x_c2', (t) => ({ ...fidget(t, 5, { arms: false, k: 1.6 }), sideLean: 0.32 * Math.sin(t * 3.1), at: [1.2, 0, -0.5], worldYaw: -95, scale: 0.9, ...P.sit(CHARS.x_c2, 0.34), ...P.handsOnTable(0.8), headYaw: 15 * snap + 6 * Math.sin(t * 3), face: t < 3.2 ? { mouth: 'bigO', open: 0.8, brow: 0, browUp: 0.7 } : { mouth: 'closed', brow: 0.2, browUp: 1 }, bob: 0.004 * Math.sin(t * 10) }));
  R.actor('x_f1', (t) => ({ ...fidget(t, 6, { arms: false, k: 1.6 }), at: [1.6, 0, -0.55], worldYaw: -92, ...P.standArms(), armL: { ikWorld: [1.24 + 0.2 * (1 - slap), 0.79 + 0.18 * (1 - slap), -0.52], pole: [0.2, -1, -0.5] }, hand: { L: 'flat' }, headYaw: -12 * snap + 6 * Math.sin(t * 3.4), lean: 0.12 * snap + 0.05 * Math.sin(t * 4), face: t < 3.15 ? { mouth: 'smile', brow: 0.2 } : { mouth: 'smallO', brow: 0.9, browUp: 1 } }));
  R.flush();
}
