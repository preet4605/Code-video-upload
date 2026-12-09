// S41 - close on the clasped hands: on pulse 4 (local 18) her mitten slips out of his; his open hand hangs, fingers curled; the camera tilts up 40 deg and Lily is already sprinting away, red against gold snow.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { footprints, walkPrints } from '../lib/footprints.mjs';
import { laneSide, pairWalk, kidRun, snowKick, bloom, snowTufts, step, smooth, bump, lerp } from './_helpers_b.mjs';
import { gateFn } from './_helpers_b.mjs';
import { snowfall } from '../lib/world.mjs';
import { LILY, BOY } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu' }, { f0: 34, type: 'wide', main: 'lily' }], hour: () => 16.08, get locomotion() { return [{ id: 'lily', fn: gateFn(run, 3.6), t0: 0.9, t1: 1.45, speed: 3.6 }]; } };
const X0 = 20;
const run = kidRun(LILY, [[X0 + 0.0, 0.42], [X0 + 30, 0.42]], { t0: 0.66, speed: 3.6, ramp: 0.25, extra: () => ({ headYaw: 12 }) });
const trail = walkPrints([[X0, 0.42], [X0 + 30, 0.42]], { t0: 0.66, speed: 3.6, who: 'lily', step: 0.62 }).map((p) => ({ ...p, yaw: 90 }));
const key = keyPath([{ t: 0, pos: [X0 - 3.1, 0.62, 0.21], target: [X0 + 0.1, 0.55, 0.21], lens: 70 }, { t: 0.6, pos: [X0 - 3.05, 0.64, 0.21], target: [X0 + 0.15, 0.58, 0.21], lens: 70, ease: 'out' }, { t: 0.95, pos: [X0 - 2.6, 0.85, 0.6], target: [X0 + 1.8, 1.0, 0.3], lens: 38, ease: 'inOut' }, { t: 1.47, pos: [X0 + 0.2, 0.9, 1.5], target: [X0 + 3.4, 0.6, 0.4], lens: 52, ease: 'inOut' }]);
const path = withHandheld(key, { amp: 0.004 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.7, -0.35], rimA: 1 });
  const t = R.t, slip = step(t, 0.58, 0.72), C = [X0 + 0.0 + 0.0, 0.55, 0.22];
  laneSide(R, { pondX: X0 + 26 });
  footprints(R, trail, { y: 0 });
  R.actor('boy', (tt) => ({ at: [X0 - 0.02, 0, 0.0], worldYaw: 90 - 40 * step(tt, 0.8, 1.2), legL: { a: 0.05, k: 0.1 }, legR: { a: -0.05, k: 0.1 }, armR: { ikWorld: [X0 + 0.05, 0.55, 0.2 + 0.0], pole: [0, -1, 0.1] }, armL: { a: 0.05, b: 0.1, e: 0.2 }, hand: { R: slip > 0.5 ? 'fist' : 'hold', L: 'open' }, lean: 0.03 + 0.06 * (1 - step(tt, 0.9, 1.3)), headYaw: 25 * step(tt, 0.6, 0.9), face: { mouth: step(tt, 0.7, 1.0) > 0.5 ? 'smallO' : 'smile', brow: 0.2 + 0.5 * step(tt, 0.7, 1.0) } }));
  R.actor('lily', (tt) => { if (tt < 0.62) return { at: [X0 + 0.02, 0, 0.42], worldYaw: 90, legL: { a: 0.04, k: 0.1 }, legR: { a: -0.04, k: 0.1 }, armL: { ikWorld: [X0 + 0.07, 0.55, 0.2], pole: [0, -1, 0] }, hand: { L: 'hold', R: 'open' }, headYaw: -40, headPitch: -0.2, lean: 0.02, face: { mouth: 'smile' } }; return { ...run(tt), armL: { a: 1.0, b: 0.2, e: 1.4 }, ...(tt < 0.8 ? { armL: { ikWorld: [X0 + 0.07 + 0.3 * (tt - 0.62), 0.55 - 0.9 * (tt - 0.62), 0.25], pole: [0, -1, 0] } } : {}), face: { mouth: 'grin' } }; });
  R.flush();
  snowKick(R, trail, { dirX: 1 });
  bloom(R, { x: 0.8, y: 0.2, r: 0.9, a: 0.35 }); snowTufts(R, 0.8, 8); snowfall(R, { n: 25, depth: [0.5, 8], seed: 17 });
}
