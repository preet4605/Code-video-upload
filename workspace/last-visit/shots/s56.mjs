// S56 - REVEAL 1: pan along the ice to the right of Lily's reflection while the camera dollies back and the lens tightens (dolly-zoom) until it ARRIVES at the empty spot beside her reflection on "koi nahi tha" (lock at local 37 = f3160, hold 0.5 s). At the top of the frame the boy's real boots stand on the ice with no reflection, Lily's boots have clear ones. No sting: the picture punctuates.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { pondScene, mirrorActor, bloom, step, smooth, lerp, bump } from './_helpers_b.mjs';
import { coolBehind } from './_helpers_b.mjs';
import * as P from '../lib/poses.mjs';
export const meta = { framing: [{ f0: 0, type: 'mcu', main: 'lily' }], hour: () => 16.82, actHold: { lily: [[32, 64]], boy: [[32, 64]] } };
const e = (t) => smooth(Math.min(1, t / 1.23));
const path = withHandheld((t) => { const u = e(t); return { pos: [lerp(-0.3, 0.45, u), lerp(1.15, 1.55, u), lerp(12.2, 13.8, u)], target: [lerp(-0.2, 0.45, u), 0.0, 10.9], lens: lerp(35, 50, u) }; }, { amp: 0.0015, rotDeg: 0.1 });
const LL = (tt) => ({ at: [-0.2, 0, 10.9], worldYaw: 3, ...P.standArms(), armL: { a: 0.9, b: 0.2, e: 1.9 }, armR: { ikWorld: [-0.15, 0.9, 11.0], pole: [0, -1, 0.3] }, hand: { L: 'fist', R: 'flat' }, face: { mouth: 'whimper', brow: 0.9, tear: 0.5 }, headRoll: 0.04 * Math.sin(tt * 2), headYaw: 14 * Math.sin(tt * 1.6), bob: 0.008 * Math.sin(tt * 5) });
const BB = (tt) => ({ at: [0.7, 0, 10.9], worldYaw: 0, ...P.standArms(), sideLean: 0.03 * Math.sin(tt * 1.5) + 0.05 * bump(tt, 0.7, 0.3), legL: { a: 0.0, k: 0.0 }, legR: { a: 0.0, k: 0.0 }, headYaw: 18 * Math.sin(tt * 1.9), bob: 0.008 * Math.sin(tt * 4), armL: { a: 0.1 + 0.25 * Math.sin(tt * 2.2), b: 0.12, e: 0.2 }, face: { mouth: 'closed', brow: 0.3 } });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.1, -0.5], minUp: 0.2 }); const { t } = R;
  pondScene(R, { bank: false }); coolBehind(R, { col: 'rgba(12,18,56,0.8)' });
  mirrorActor(R, 'lily', LL, { lag: 4, alpha: 0.75 });
  R.actor('lily', LL); R.actor('boy', BB); R.flush();
  bloom(R, { x: 0.5, y: 0.3, r: 1.0, a: 0.25 });
}
