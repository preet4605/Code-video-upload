// S20 - walking track down the house hall: the hall mirror under a floral sheet. At the end the sheet has slipped: a hand-wide strip of reflection shows ONLY a red blur (Lily racing past) although the Boy runs right behind her in the real hall (the hardest clue, ~8 frames, whip across at local 44-52).
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { hallBack } from '../sets/interior.mjs';
import { rectOn } from '../lib/world.mjs';
import { CHARS } from '../assets/index.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, lerp, pathWalker, fidget } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'geo' }], noSubject: true, hour: () => 7.9, locomotion: [{ id: 'lily', fn: (t) => ({ ...lilyW(t), at: [0, 0, 2.6 * t], yaw: 0, worldYaw: 0 }), t0: 0.3, t1: 2.2, speed: 2.6 }] };
const path = withHandheld(keyPath([{ t: 0, pos: [0.05, 1.35, 3.9], target: [0, 1.25, -5], lens: 28 }, { t: 1.4, pos: [0.05, 1.35, 0.4], target: [0, 1.25, -6], lens: 28 }, { t: 1.75, pos: [0.0, 1.35, -0.3], target: [0.93, 1.3, -3.2], lens: 40, ease: 'inOut' }, { t: 2.8, pos: [0.05, 1.35, -0.6], target: [0.93, 1.3, -3.2], lens: 40 }]), { amp: 0.006 });
const lilyW = (t) => pathWalker(CHARS.lily, [[-0.5, 0.83], [-0.5, -6.2]], { speed: 2.6, kind: 'run' })(t), lily = pathWalker(CHARS.lily, [[-0.5, 0.83], [-0.5, -6.2]], { speed: 2.6, kind: 'run' }), boy = pathWalker(CHARS.boy, [[0.15, 1.9], [0.15, -6.2]], { speed: 2.6, kind: 'run' });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.6, -0.3] });
  const t = R.t;
  hallBack(R, { sheet: 1, strip: t > 1.55 ? 1 : 0, sheetT: t });
  R.item([0.9, 1.2, -3.2], () => { if (t < 1.55 || t > 2.25) return; const a = 0.85 * step(t, 1.55, 1.62) * (1 - step(t, 2.1, 2.25)); // the strip: only a red blur
    rectOn(R, [0.93, 0, 0], [0, 0, -1], [0, 1, 0], 3.15, 0.55, 3.275, 1.15, `rgba(215,38,61,${a})`, {}); rectOn(R, [0.93, 0, 0], [0, 0, -1], [0, 1, 0], 3.15, 1.15, 3.275, 1.3, `rgba(120,60,50,${a * 0.5})`, {}); });
  R.actor('lily', (tt) => ({ ...lily(tt), face: { mouth: 'grin', smile: 1, open: 0.5, brow: 0.4 }, sideLean: 0.05 * Math.sin(tt * 8) }));
  R.actor('boy', (tt) => { const w = boy(tt); return { ...w, face: { mouth: 'smile', smile: 0.4, brow: 0.5 }, ...(w.moving ? { armL: { a: 0.9, b: 0.2, e: 0.2 } } : {}) }; });
  R.flush();
}
