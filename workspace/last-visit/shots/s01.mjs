// S01 HOOK - pre-dawn Mirror Pond, low dolly over the ice toward the memorial; flame dies on "maut" (f30-36); smoke curls; 3 layers of snow.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { pondBack, pondFront, MEMORIAL } from '../sets/pond.mjs';
import { snowfall } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'geo' }], noSubject: true };
const path = withHandheld(keyPath([
  { t: 0, pos: [1.0, 0.3, 1.9], target: [-0.8, 0.9, -4.6], lens: 28, ease: 'inOut' },
  { t: 1.9, pos: [-0.2, 0.55, -0.6], target: [-1.0, 0.75, -4.6], lens: 28 },
]), { amp: 0.008, rotDeg: 0.15 });
export function render(R) {
  R.useCam(path);
  const fl = R.t < 1.0 ? 1 : Math.max(0, 1 - (R.t - 1.0) / 0.2);
  const lean = R.t > 0.95 ? 1 : 0;
  pondBack(R, { flame: fl < 1 && fl > 0 ? fl : fl, smoke: 1.2 });
  snowfall(R, { n: 110, speed: 0.55, depth: [1, 12], seed: 3 });
  pondFront(R, { reeds: 12, reedX: -0.7, reedSide: -1, reedZ: -1.6 });
  snowfall(R, { n: 30, speed: 0.8, depth: [0.6, 2.2], seed: 9, size: 0.012, alpha: 0.7 });
}
