// S25 - REACTION MS at the table: Lily digs in (chocolate on her lip); Dad stirs his coffee and stares into it; MOM stands behind Lily and stares at the BOY (eye height 1.4 m, over Lily's head), her smile slipping, then turns to the sink. The boy glances at everyone. A 0.6 s quiet hold (scripted).
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack, kitchenItems, cup, plate } from '../sets/interior.mjs';
import { CHARS } from '../assets/index.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, lerp, fidget, fgBlob } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'geo', main: 'mom' }], hour: () => 8.1 };
const path = withHandheld(keyPath([{ t: 0, pos: [0.2, 1.3, 3.5], target: [0.2, 1.0, -1.2], lens: 40 }, { t: 1.83, pos: [0.2, 1.27, 3.1], target: [0.2, 1.0, -1.2], lens: 40, ease: 'inOut' }]), { amp: 0.003 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.8, -0.3] });
  kitchenBack(R, { lamp: 1 });
  kitchenItems(R, { tw: 1.0, td: 1.5, tableX: 0.2, tableZ: -0.6, chairs: [{ x: 0.2, z: -1.65, flip: 0 }, { x: -0.8, z: -0.9, flip: -1 }, { x: 1.15, z: -0.6, flip: 1 }], onTable: [(R2, a, b, c) => plate()(R2, a, b, c, 0, -0.5), (R2, a, b, c) => cup('#C9503E', true)(R2, a, b, c, -0.25, 0.1)] });
  const t = R.t, turn = step(t, 1.25, 1.65), eat = 0.5 + 0.5 * Math.sin(t * 10), stir = Math.sin(t * 9);
  R.actor('dad', (tt) => ({ ...fidget(tt, 1, { arms: false, k: 0.9 }), at: [-0.8, 0, -0.9], worldYaw: 70, ...P.sit(CHARS.dad), ...P.handsOnTable(), armR: { ikWorld: [-0.3 + 0.03 * stir, 0.86, -0.85 + 0.03 * Math.cos(tt * 9)], pole: [0, -1, 0.5] }, hand: { R: 'hold', L: 'flat' }, headPitch: 0.3, sideLean: 0.04 * Math.sin(tt * 3), face: { mouth: 'closed', brow: 0.7, tear: 0.2 } }));
  R.actor('lily', (tt) => ({ ...fidget(tt, 3, { arms: false, k: 1.0 }), at: [0.2, 0, -1.65], worldYaw: 5, ...P.sit(CHARS.lily), armR: { ikWorld: [0.3, 0.84 + 0.1 * eat, -1.0], pole: [0.4, -1, 0] }, armL: { a: 0.6, b: 0.1, e: 0.8 }, hand: { R: 'hold', L: 'open' }, headPitch: 0.1 * eat, bob: 0.006 * eat, sideLean: 0.12 * Math.sin(tt * 4), lean: 0.05 * Math.sin(tt * 2.3), face: { mouth: eat > 0.5 ? 'smile' : 'grin', smile: 0.8, open: 0.2 + 0.4 * eat, brow: 0.5, blush: 0.7 } }));
  R.actor('boy', (tt) => ({ ...fidget(tt, 6, { arms: false, k: 0.9 }), at: [1.15, 0, -0.6], worldYaw: -80, ...P.sit(CHARS.boy), ...P.handsOnTable(0.9), headYaw: 40 * Math.sin(tt * 2.2), sideLean: 0.04 * Math.sin(tt * 3), face: { mouth: 'closed', brow: 0.5, look: [0.5 * Math.sin(tt * 2.2), 0] } }));
  R.actor('mom', (tt) => ({ ...fidget(tt, 2, { arms: false, k: 0.7 }), at: [0.2, 0, -2.2], worldYaw: lerp(8, -90, turn), ...P.standArms(), armL: { a: 0.6, b: 0.1, e: 1.0 }, armR: { a: 0.6, b: 0.1, e: 1.0 }, hand: { L: 'flat', R: 'flat' }, headYaw: lerp(42, 0, turn) , sideLean: 0.04 * Math.sin(tt * 3.4), face: { mouth: turn > 0.4 ? 'frown' : 'smile', smile: lerp(0.8, -0.2, step(tt, 0.7, 1.2)), brow: 0.8, tear: 0.8, look: [0.8, -0.05] } }));
  R.flush();
  fgBlob(R, (c, W, H) => { c.fillStyle = '#7A2A3A'; c.beginPath(); c.roundRect(W * 0.78, H * 0.88, W * 0.16, H * 0.12, 12); c.fill(); c.fillStyle = '#E8DCC6'; c.fillRect(W * 0.78, H * 0.86, W * 0.16, H * 0.03); }, 9); // jam jar
}
