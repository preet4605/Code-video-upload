// S14 - MCU hall mirror in the red-door house: Mom's hands throw a floral bedsheet over it; for 3 frames the mirror still shows the hall, then the sheet takes it. One hand tucks the corner with a shaking thumb, one lingers and presses flat. Cloth billows (sheetT wave).
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { hallBack } from '../sets/interior.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, smooth, lerp } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'insert' }], hour: () => 7.7, noSubject: true };
const path = withHandheld(keyPath([{ t: 0, pos: [-0.75, 1.42, -3.0], target: [0.93, 1.32, -3.15], lens: 35 }, { t: 1.63, pos: [-0.55, 1.4, -3.0], target: [0.93, 1.3, -3.15], lens: 35, ease: 'inOut' }]), { amp: 0.004 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.5, -0.3] });
  const t = R.t, cover = step(t, 0.16, 0.7), tuck = step(t, 1.0, 1.25), press = bump(t, 1.38, 0.25);
  hallBack(R, { sheet: cover, sheetT: t * (1.2 - 0.7 * cover) });
  const y = 2.2 - 1.2 * cover;
  R.actor('mom', (tt) => ({ at: [0.55, 0, -2.3], worldYaw: 90, ...P.standArms(), lean: 0.1, armL: { ikWorld: [0.86, lerp(y, 0.95, tuck), lerp(-3.55, -3.5 + 0.006 * Math.sin(tt * 45), tuck)], pole: [0.2, -1, -0.5] }, armR: { ikWorld: [0.86, lerp(y, 1.5, step(tt, 0.7, 1.0)) - 0.02 * press, lerp(-2.7, -3.05, step(tt, 0.2, 0.6))], pole: [0.2, -1, 0.5] }, hand: { L: 'open', R: 'flat' }, face: { mouth: 'tremble', brow: 0.7 }, headYaw: -9 * Math.sin(tt * 4), sideLean: 0.12 * Math.sin(tt * 3.3), lean: 0.1 + 0.06 * Math.sin(tt * 5) }));
  R.flush();
}
