// S18 - MS two-shot: LILY bounds in (red coat, cream pom-pom hat, braids, missing tooth) next to the Boy; her head reaches his shoulder. Chip "Lily - 7" pops on "saat" (f1123 = local 41). He ruffles the pom-pom and grins a little too hard. Gentle gold window edge on Lily (visit 0.2: the misdirect).
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack, kitchenItems } from '../sets/interior.mjs';
import { CHARS } from '../assets/index.mjs';
import { chip } from '../lib/chips.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, fidget, lerp, pathWalker } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'boy' }], hour: () => 7.8 };
const path = withHandheld(keyPath([{ t: 0, pos: [0.1, 1.22, 1.75], target: [0.1, 0.95, -0.6], lens: 35 }, { t: 2.3, pos: [0.12, 1.2, 1.45], target: [0.12, 0.95, -0.6], lens: 35, ease: 'inOut' }]), { amp: 0.003 });
const walk = pathWalker(CHARS.lily, [[-1.5, -0.6], [-0.3, -0.6]], { t0: 0.0, speed: 2.6, kind: 'run', faceEnd: 35 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.8, -0.3] });
  kitchenBack(R, { lamp: 1 }); kitchenItems(R, { tableX: 0.2, tableZ: -1.9, tw: 1.4, td: 0.5, chairs: [{ x: 1.2, z: -1.6, flip: 1 }] });
  const t = R.t, arr = step(t, 0.45, 0.6), ruf = bump(t, 1.55, 0.35) * (0.5 + 0.5 * Math.sin(t * 22)), tug = bump(t, 1.2, 0.3);
  R.actor('lily', (tt) => { const w = walk(tt); const hop = tt > 0.5 ? 0.06 * Math.abs(Math.sin(tt * 7)) * (1 - step(tt, 1.9, 2.2)) : 0; return { ...w, ...(tt > 0.55 ? { ...fidget(tt, 5, { arms: false, k: 1.2 }), ...P.standArms({ a: 0.1 }) } : {}), air: hop, visit: 0.2, face: { mouth: 'grin', smile: 1, open: 0.4, brow: 0.5, blush: 0.7, look: [0.6, 0.2] }, headYaw: tt > 0.55 ? -12 + 6 * Math.sin(tt * 4) : 0, ...(tug > 0.1 && tt > 0.55 ? { armR: { a: 0.6 + 0.3 * tug, b: 0.2, e: 0.9 } } : {}), sideLean: 0.05 * Math.sin(tt * 6) }; });
  R.actor('boy', (tt) => ({ ...fidget(tt, 2, { arms: false, k: 1.1 }), at: [0.32, 0, -0.6], worldYaw: -12, ...P.standArms(), armR: { ikWorld: [-0.22 + 0.02 * ruf, 1.27 + 0.025 * ruf, -0.5], pole: [0.2, -1, 0.5] }, armL: { a: 0.1, b: 0.12, e: 0.25 }, hand: { R: 'flat', L: 'open' }, ...(tt < 1.3 ? { armR: { a: 0.1, b: 0.12, e: 0.25 } } : {}), headYaw: -22 + 5 * Math.sin(tt * 3), sideLean: 0.05 * Math.sin(tt * 3.4), face: { mouth: 'grin', smile: 0.9, open: 0.15, brow: 0.7, blush: 0.4, tear: 0.0, look: [-0.7, 0.1] } }));
  R.flush();
  chip(R, 'Lily · 7', 0.3, 0.2, 1123, { hold: 30, size: 52 });
}
