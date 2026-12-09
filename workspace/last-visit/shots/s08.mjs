// S08 - hall: the Visitor walks in from the left and stops IN FRONT of the mirror; the mirror shows the empty hall (no figure); push locks onto the glass on "reflection".
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { hallBack, MIRROR } from '../sets/interior.mjs';
import { CHARS } from '../assets/index.mjs';
import * as P from '../lib/poses.mjs';
import { pathWalker, step, bump, fidget } from '../lib/acting.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'visitor' }], hour: () => 7.9 };
const path = withHandheld(keyPath([{ t: 0, pos: [-0.9, 1.35, -3.95], target: [0.9, 1.15, -3.2], lens: 20 }, { t: 2.17, pos: [-0.75, 1.35, -3.7], target: [0.9, 1.25, -3.2], lens: 24, ease: 'inOut' }]), { amp: 0.004 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.2, -0.5] });
  hallBack(R, {});
  const mz = -(MIRROR.z0 + MIRROR.z1) / 2 * -1; const zc = (MIRROR.z0 + MIRROR.z1) / 2; // mirror centre z
  const w = pathWalker(CHARS.visitor, [[0.4, zc - 1.2], [0.4, zc + 0.05]], { t0: 0.0, speed: 1.2, kind: 'walk', start: 180, faceEnd: 90, idle: (t) => ({ ...fidget(t, 4, { k: 0.8 }) }) });
  R.actor('visitor', (t) => { const s = w(t); const tilt = step(t, 1.2, 1.6), hand = step(t, 1.55, 1.95); return { ...s, visit: 1, headRoll: 0.18 * tilt, headYaw: -10 * tilt, ...(s.moving ? {} : { armR: { a: 1.1 * hand + 0.05, b: 0.1, e: 0.9 * hand + 0.15 }, hand: { R: 'flat' } }) }; });
  R.flush();
}
