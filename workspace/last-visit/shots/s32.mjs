// S32 - CU clasped hands (red mitten on his hand, knuckles tight) pulling back to a wide: the shadows of the pair swing round the snow like a sundial; clock tower hands turn.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { houseExtScene } from '../sets/town.mjs';
import { groundSnow, plane, paper, quad, fence, snowfall } from '../lib/world.mjs';
import { pairWalk, step, smooth, lerp, bump, rgbaH } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu' }, { f0: 20, type: 'wide', main: 'boy' }], hour: (t) => 12 + 3.2 * smooth(t / 1.8) };
const pw = pairWalk({ pts: [[-1.0, 0], [4.0, 0]], speed: 0.9, side: -1, gap: 0.42, y: 0.58 });
const rel = keyPath([{ t: 0, pos: [1.5, 0.68, 0.55], target: [0.0, 0.58, 0.2], lens: 50 }, { t: 0.7, pos: [1.9, 0.8, 1.2], target: [0.1, 0.6, 0.2], lens: 50, ease: 'out' }, { t: 1.87, pos: [3.2, 0.95, 5.6], target: [0.5, 0.8, 0.1], lens: 28, ease: 'inOut' }]);
const path = withHandheld((t) => { const k = rel(t), x = pw.boyAt(t).at[0]; return { ...k, pos: [k.pos[0] + x, k.pos[1], k.pos[2]], target: [k.target[0] + x, k.target[1], k.target[2]] }; }, { amp: 0.004 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.5, -0.3] });
  const { ctx, cam, W, H, sky, t } = R;
  // houseExt scene as a backdrop only (it draws sky + snow + house)
  houseExtScene(R, { lamp: 0.4 });
  // fence in front, snow covered, bottom
  fence(R, -3, 3, 1.4, { h: 0.7 });
  // the sundial: both shadows swing from short & blue (noon) to long gold on the ground
  const u = smooth(t / 1.8), ang = lerp(-1.9, -0.55, u) , len = lerp(0.35, 2.6, u);
  const bb = pw.boyAt(t).at, ll = pw.lilyAt(t).at, feetB = bb, feetL = ll;
  for (const [fx, h, w] of [[feetB, 1.5, 0.22], [feetL, 1.2, 0.17]]) {
    const dx = Math.cos(ang), dz = Math.sin(ang), L = len * h, nx = -dz * w, nz = dx * w;
    quad(R, [[fx[0] + nx * 0.6, 0.006, fx[2] + nz * 0.6], [fx[0] - nx * 0.6, 0.006, fx[2] - nz * 0.6], [fx[0] + dx * L - nx * 0.2, 0.006, fx[2] + dz * L - nz * 0.2], [fx[0] + dx * L + nx * 0.2, 0.006, fx[2] + dz * L + nz * 0.2]], rgbaH(sky.shadow, 0.5));
  }
  const sq = bump(t, 1.2, 0.3);
  R.actor('boy', (tt) => ({ ...pw.boy(tt), face: { mouth: 'smile', brow: 0.4 } }));
  R.actor('lily', (tt) => ({ ...pw.lily(tt), headYaw: -30, headPitch: -0.25 - 0.1 * sq, face: { mouth: 'grin' } }));
  R.flush();
  snowfall(R, { n: 40, depth: [0.5, 10], seed: 8 });
}
