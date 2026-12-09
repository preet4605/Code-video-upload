// S65 - ECU MOM's wet eyes (onion-doorway moment) aimed at the camera/boy; lip bitten; blink, tear. Soft backlit window.
import { framed, step, smooth, bump, glowPx, eyePx, wetEye, tearDrop, withBlur , liveActors } from './_helpers_c.mjs';
import { kitchenBack } from '../sets/interior.mjs';
import * as P from '../lib/poses.mjs';
import { CHARS } from '../assets/index.mjs';
export const meta = { framing: [{ f0: 0, type: 'ecu', main: 'mom' }], hour: () => 7.9 };
const AT = [0.2, 0, -1.2];
const path = framed({ at: AT, heightM: 0.3, from: 1.3, heightFrac: 1.0, lens: 120, azimuthDeg: 90, camHeight: 1.5, screenX: 0.5, screenY: 0.5 }, { at: AT, heightM: 0.3, from: 1.3, heightFrac: 1.05, lens: 120, azimuthDeg: 90, camHeight: 1.5, screenX: 0.5, screenY: 0.5 }, { dur: 0.6 });
export function render(R) {
  liveActors(R, { k: 0.3 });
  R.useCam(path); R.setLight({ L: [0.3, -0.8], keyA: 0.2 }); const f = R.f;
  withBlur(R, 6, () => { kitchenBack(R, { lamp: 1 }); R.flush(); });
  const blink = bump(f, 8, 1.6);
  R.actor('mom', (t) => ({ at: AT, worldYaw: 0, ...P.standArms(), noShadow: true, headRoll: 0.03 * Math.sin(t * 6), face: { mouth: 'tremble', brow: 1, blush: 0.5, look: [0, 0], blink } }));
  R.flush();
  const a = R.lastActor; if (a) { const sp = CHARS.mom; for (const sd of [-1, 1]) wetEye(R, eyePx(a, sp, sd), 1); tearDrop(R, eyePx(a, sp, 1), (f - 9) / 9, { side: 1 }); }
  glowPx(R, R.W * 0.5, R.H * 0.05, R.W * 0.9, '#FFF0D0', 0.35);
}
