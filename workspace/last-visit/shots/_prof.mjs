import { keyPath } from '../lib/kit2/camera3d.mjs';
import { kitchenBack } from '../sets/interior.mjs';
import * as P from '../lib/poses.mjs';
export const meta = { framing: [{ f0: 0, type: 'geo' }], hour: () => 8 };
const path = keyPath([{ t: 0, pos: [0.3, 1.0, 1.3], target: [0.3, 0.9, -1.0], lens: 40 }, { t: 2, pos: [0.3, 1.0, 1.3], target: [0.3, 0.9, -1.0], lens: 40 }]);
export function render(R) { R.useCam(path); kitchenBack(R, {}); let i = 0; for (const [id, yaw] of [['boy', 90], ['lily', 90], ['boy', 60], ['lily', 60]]) { const x = -0.9 + 0.6 * i++; R.actor(id, () => ({ at: [x, 0, -1.0], worldYaw: R.sky ? yaw : yaw, ...P.standArms(), face: { mouth: 'smile', smile: 0.6 } })); } R.flush(); }
