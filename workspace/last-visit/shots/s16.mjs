// S16 - REACTION two-shot: MOM and DAD (first time we see their faces) hold huge fixed smiles at someone just left of the lens (a 12-year-old's eye height ~1.4 m), eyes wet. Mom's smile trembles; Dad's awkward thumbs-up; both laugh a beat too long; the smiles crack for 3 frames on "koshish" (t~1.55) and rebuild.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack, kitchenItems } from '../sets/interior.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, fidget, fgBlob } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'dad' }], hour: () => 7.7 };
const path = withHandheld(keyPath([{ t: 0, pos: [0.0, 1.25, 2.1], target: [0.0, 1.0, -1.3], lens: 50 }, { t: 2.43, pos: [0.0, 1.23, 1.9], target: [0.0, 1.0, -1.3], lens: 50, ease: 'inOut' }]), { amp: 0.003 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.8, -0.3] });
  kitchenBack(R, { lamp: 1 }); kitchenItems(R, { tableX: 0.2, tableZ: -2.1, tw: 1.8, td: 0.5, chairs: [] });
  const t = R.t, crack = bump(t, 1.58, 0.07), lg = (t > 1.9) ? 0.5 + 0.5 * Math.sin(t * 24) : 0;
  const smile = (tt, w) => crack > 0.4 ? { mouth: 'tremble', brow: 0.9, tear: 0.8, blush: 0.3 } : { mouth: 'grin', smile: 1, open: 0.2 + 0.4 * lg, brow: 0.35, tear: 0.55, blush: 0.5, look: [-0.8, 0.1] };
  R.actor('dad', (tt) => ({ ...fidget(tt, 1, { arms: false, k: 1.4 }), at: [-0.42, 0, -1.3], worldYaw: -16, ...P.standArms(), armL: { a: 1.2, b: 0.2, e: 1.65 + 0.12 * Math.sin(tt * 9) * step(tt, 0.6, 0.8) }, hand: { L: 'fist', R: 'open' }, headYaw: -12 + 3 * Math.sin(tt * 3), bob: 0.012 * lg, sideLean: 0.05 * Math.sin(tt * 3.6) + 0.04 * lg, face: smile(tt) }));
  R.actor('mom', (tt) => ({ ...fidget(tt, 2, { arms: false, k: 1.4 }), at: [0.4, 0, -1.3], worldYaw: -20, ...P.standArms(), armL: { a: 0.5, b: 0.1, e: 1.0 }, armR: { a: 0.35, b: 0.1, e: 0.9 + 0.2 * step(tt, 2.0, 2.2) }, hand: { L: 'flat', R: 'flat' }, headYaw: -14 + 4 * Math.sin(tt * 3.3), headRoll: 0.08 * Math.sin(tt * 4), bob: 0.012 * lg, sideLean: 0.05 * Math.sin(tt * 3.1) + 0.04 * lg, face: smile(tt) }));
  R.flush();
  fgBlob(R, (c, W, H) => { c.fillStyle = '#C9503E'; c.beginPath(); c.ellipse(W * 0.08, H * 0.97, W * 0.2, H * 0.06, 0, 0, 7); c.fill(); c.fillStyle = '#E2A63A'; c.beginPath(); c.arc(W * 0.14, H * 0.92, W * 0.07, 0, 7); c.fill(); c.fillStyle = '#7BA05B'; c.beginPath(); c.arc(W * 0.02, H * 0.93, W * 0.06, 0, 7); c.fill(); }, 6);
}
