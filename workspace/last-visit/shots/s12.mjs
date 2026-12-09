// S12 - the child blurts it; the Visitor looks at its hands; the amber rim brightens and the figure lifts into embers from the fingertips up in 0.8 s on "gayab" (f777-786 => local f58-67), ending as the riser cuts (f808). Pull back to the empty chair: a coat on the seat, a steaming cup, the extras' arms closing a hug on air.
import { keyPath, withSpring, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack, kitchenItems, cup } from '../sets/interior.mjs';
import { CHARS } from '../assets/index.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, settle, smooth, blendPose, fidget } from '../lib/acting.mjs';
import { quad, box } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'visitor' }], hour: () => 7.8 };
const path = withHandheld(withSpring(keyPath([{ t: 0, pos: [1.8, 1.3, 2.2], target: [0.5, 0.95, -0.3], lens: 36 }, { t: 1.93, pos: [1.6, 1.25, 2.0], target: [0.5, 0.95, -0.3], lens: 36, ease: 'out' }, { t: 4.1, pos: [2.1, 1.35, 3.4], target: [0.4, 0.9, -0.3], lens: 36, ease: 'inOut' }]), { duration: 4, freq: 2, zeta: 0.6 }), { amp: 0.005 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.7, -0.3] });
  kitchenBack(R, { lamp: 1 });
  kitchenItems(R, { tableX: 0.2, tableZ: -0.5, tw: 1.1, td: 1.1, chairs: [{ x: 0.2, z: 0.6, flip: 0 }, { x: 1.2, z: -0.5, flip: 1 }, { x: -0.8, z: -0.5, flip: -1 }], onTable: [(R2, a, b, c) => cup('#E8DCC6', true)(R2, a, b, c, -0.15, 0.2), (R2, a, b, c) => cup('#C9503E')(R2, a, b, c, 0.2, -0.1)] });
  const diss = step(R.t, 1.93, 2.75), gone = diss > 0.985, look = step(R.t, 1.0, 1.6);
  if (gone) R.item([0.2, 0.3, 0.55], () => { // the coat left on the chair seat
    const { ctx } = R; quad(R, [[-0.05, 0.5, 0.45], [0.45, 0.5, 0.45], [0.42, 0.52, 0.8], [-0.02, 0.52, 0.8]], '#CDBFA6', { edge: '#8A7A66' }); quad(R, [[-0.05, 0.5, 0.45], [0.45, 0.5, 0.45], [0.45, 0.95, 0.34], [-0.05, 0.95, 0.34]], '#D9CBB0', { edge: '#8A7A66' }); });
  R.actor('visitor', (t) => ({ at: [0.2, 0, 0.62], worldYaw: 180 - 50 * look, visit: 0.7 + 0.5 * bump(t, 2.1, 0.5), dissolve: diss, hidden: gone, ...P.sit(CHARS.visitor, 0.46), armL: { a: 1.15, b: 0.12, e: 1.0 }, armR: { a: 1.15, b: 0.12, e: 1.0 }, hand: { L: 'open', R: 'open' }, headPitch: 0.35 * look, headYaw: -20 * look }));
  const blurt = bump(R.t, 0.35, 0.5);
  R.actor('x_c2', (t) => ({ ...fidget(t, 5, { arms: false, k: 1.6 }), sideLean: 0.2 * Math.sin(t * 3.1), at: [1.2, 0, -0.5], worldYaw: -95, scale: 0.9, ...P.sit(CHARS.x_c2, 0.34), ...P.handsOnTable(0.8), face: t < 1.2 ? { mouth: 'bigO', open: 0.5 + 0.5 * Math.sin(t * 18), brow: 0.3, browUp: 0.8 } : { mouth: t > 2.0 ? 'bigO' : 'smallO', open: 1, brow: 0.8, browUp: 1 } }));
  const close = step(R.t, 2.8, 3.5);
  R.actor('x_f1', (t) => ({ ...fidget(t, 6, { arms: false, k: 1.2 }), sideLean: 0.16 * Math.sin(t * 2.7), at: [1.5, 0, 0.55], worldYaw: -150, ...P.standArms(), ...(close > 0 ? { armL: { ikWorld: [0.45 - 0.2 * close, 1.0, 0.7 - 0.0 * close], pole: [0.3, -1, 0.3] }, armR: { ikWorld: [0.7 - 0.45 * close, 1.0, 0.5], pole: [-0.3, -1, 0.3] }, hand: { L: 'open', R: 'open' } } : {}), face: t < 1.9 ? { mouth: 'smallO', brow: 0.9, browUp: 1 } : { mouth: t > 3.0 ? 'tremble' : 'bigO', brow: 1, browUp: 1 }, lean: 0.12 * close + 0.05 * Math.sin(t * 4), headYaw: 8 * Math.sin(t * 3.4) }));
  R.flush();
}
