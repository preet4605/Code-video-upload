// S02 - the candle smoke becomes chimney smoke; crane up over the village; chimneys light one by one; clock tower and the red-door house.
import { keyPath, cranePath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { villageScene, villageFg, HOUSE } from '../sets/town.mjs';
import { snowfall, smoke } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'geo' }], noSubject: true };
const path = withHandheld(keyPath([
  { t: 0, pos: [-1.5, 1.6, 10], target: [2.0, 4.6, -26], lens: 30 },
  { t: 1.7, pos: [1.0, 6.0, 8], target: [3.2, 8.6, -26], lens: 30, ease: 'inOut' },
]), { amp: 0.01, rotDeg: 0.12 });
export function render(R) {
  R.useCam(path);
  const beat = (i) => R.t > 0.15 + i * 0.145; // 6 chimney beats 4-5 frames apart
  villageScene(R, { lit: (seed) => (seed % 6 < 6 && beat(seed % 6) ? 1 : 0.2), smokeFrom: 0.0 });
  snowfall(R, { n: 70, speed: 0.5, depth: [2, 30], seed: 4 });
  villageFg(R, { pine: { x: -3.0, y: 7.4, z: 3.0 } });
}
