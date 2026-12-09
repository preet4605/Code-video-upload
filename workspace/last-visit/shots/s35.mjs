// S35 - MCU Lily looks up at him with a proud grin, squints in the sun, squeezes; for 5 frames a faint double exposure of last winter (same pose, blue coat). Orbit 10 deg.
import { orbitPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { houseExtScene } from '../sets/town.mjs';
import * as P from '../lib/poses.mjs';
import { withBlur, bloom, fgBlob, step, bump, tmpLayer, intoLayer } from './_helpers_b.mjs';
import { coolBehind } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'lily' }], hour: () => 15.5 };
const path = withHandheld(orbitPath({ center: [0, 0.78, 0], radius: 1.55, height: 0.95, a0: -6, a1: 6, t0: 0, t1: 1.2, lens: 85, ease: 'inOut' }), { amp: 0.002 });
const pose = (tt, who) => { const sq = bump(tt, 0.7, 0.25); return { at: [0, 0, 0], worldYaw: who === 'old' ? 14 : 8, ...P.standArms(), armL: { ikWorld: [0.42, 0.42 + 0.02 * sq, 0.5], pole: [0, -1, 0] }, hand: { L: 'hold' }, headPitch: -0.32 + (who === 'old' ? 0.1 : 0), headYaw: who === 'old' ? -14 : -6, headRoll: who === 'old' ? 0.12 : 0.14 * Math.sin(tt * 3.4), bob: 0.012 * Math.sin(tt * 5), sideLean: who === 'old' ? 0 : 0.12 * Math.sin(tt * 3.1), lean: who === 'old' ? 0 : 0.09 * Math.sin(tt * 2.4), face: { mouth: 'grin', brow: 0.1, browUp: 0.4, blush: 0.7, blink: who === 'old' ? 0 : 0.45 + 0.2 * sq } }; };
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.6, -0.55], rim: '#FFD08A', rimA: 1 });
  withBlur(R, 7, () => { houseExtScene(R, { lamp: 0.5 }); }); coolBehind(R, { col: 'rgba(12,18,56,0.74)' });
  R.actor('lily', (tt) => pose(tt, 'now'));
  R.flush();
  if (R.f >= 14 && R.f < 19) { const k = Math.sin(((R.f - 14) / 5) * Math.PI); const L = intoLayer(R, 'ghost', () => { R.actor('lily_old', (tt) => ({ ...pose(tt, 'old'), at: [0.03, 0, 0] })); R.flush(); }); R.ctx.save(); R.ctx.globalAlpha = 0.42 * k; R.ctx.globalCompositeOperation = 'screen'; R.ctx.drawImage(L.canvas, 0, 0); R.ctx.restore(); }
  bloom(R, { x: 0.8, y: 0.15, r: 0.9, a: 0.4 });
  fgBlob(R, { x: R.W * 0.92, y: R.H * 0.96, w: R.W * 0.34, h: R.H * 0.16, col: '#2E7480', a: 0.9, blur: 10 });
}
