// S48 - crane in: Lily stops dead at the pond's edge, a small red figure before a giant mirror of rose-gold sky, shoulders drop; the boy enters left running and skids to a stop on the bank behind a snow bank (hands on knees, panting) - outside the ice's reflection. Reeds left edge.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { snowfall, plane, paper } from '../lib/world.mjs';
import { coolBehind, pondScene, NB, kidRun, bloom, withBlur, step, smooth, lerp, bump, snowKick, BOY, LILY } from './_helpers_b.mjs';
import { pondFront } from '../sets/pond.mjs';
import { walkPose, gaitPhase } from '../lib/gait.mjs';
import * as P from '../lib/poses.mjs';
export const meta = { framing: [{ f0: 0, type: 'wide', main: 'lily' }], hour: () => 16.62 };
const path = withHandheld(keyPath([{ t: 0, pos: [0.5, 1.7, 17.2], target: [0.1, 0.8, 13.6], lens: 32 }, { t: 1.07, pos: [0.05, 1.0, 15.3], target: [0.05, 0.72, 13.9], lens: 45, ease: 'inOut' }]), { amp: 0.004 });
const lrun = kidRun(LILY, [[0.35, 15.3], [0.35, 13.6]], { t0: 0, speed: 4.0, ramp: 0.01 });
const brun = kidRun(BOY, [[-1.5, 13.9], [-0.3, 13.9]], { t0: 0, speed: 5.2, ramp: 0.01, yawBias: 0 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.1, -0.5], minUp: 0.2 }); const t = R.t, stopL = 1.2 / 4.0 > 0 ? 5.4 / 4.0 : 0;
  pondScene(R, {}); coolBehind(R, { col: 'rgba(12,18,56,0.74)' });
  const lt = 1.7 / 4.0, bt = 1.5 / 5.2 + 0.2;
  R.actor('lily', (tt) => { if (tt < lt) return { ...lrun(tt), visit: 0.0 }; const k = step(tt, lt, lt + 0.35); return { at: [0.35, 0, 13.6], worldYaw: 180, ...P.standArms(), lean: 0.08 * (1 - k) - 0.05 * k, headPitch: 0.35 * k, armL: { a: 0.1, b: 0.12, e: 0.2 }, armR: { a: 0.1, b: 0.12, e: 0.2 }, bob: -0.02 * k, hand: { L: 'fist', R: 'fist' } }; }, { ice: 0 });
  R.actor('boy', (tt) => { if (tt < bt - 0.2) return { ...brun(tt), face: { mouth: 'bigO', brow: 0.8 } }; const k = step(tt, bt - 0.2, bt + 0.2), pant = Math.sin(tt * 16);
    const b = brun(bt - 0.2); return { at: [b.at[0] + 0.25 * k, 0, 13.9], worldYaw: 60, sec: { flapOut: 0.8 }, legL: { a: 0.45 * (1 - k) + 0.2, k: 0.5, b: 0.1 }, legR: { a: -0.1, k: 0.3 }, lean: 0.25 + 0.5 * k, bob: -0.03 * k + 0.012 * pant * k, armL: { ikWorld: [b.at[0] + 0.25 * k + 0.1, 0.52, 13.7], pole: [0, -1, 0.2] }, armR: { ikWorld: [b.at[0] + 0.25 * k + 0.1, 0.5, 14.1], pole: [0, -1, 0.2] }, hand: { L: 'hold', R: 'hold' }, headPitch: 0.35 * k, face: { mouth: 'bigO', open: 0.4 + 0.3 * pant, brow: 0.6 } }; });
  R.flush();
  // snow bank the boy stays behind (foreground left), reeds at the left edge
  plane(R, -1.2, 0, 15.0, (c) => { paper(c, [[-1.6, 0], [-1.2, 0.35], [-0.5, 0.5], [0.3, 0.38], [0.9, 0.18], [1.2, 0]], R.sky.snowLit, { shadow: 0.03, lw: 0.01 }); });
  pondFront(R, { reedX: -1.6, reedZ: 15.4, reeds: 10, reedSide: -1 });
  bloom(R, { x: 0.5, y: 0.32, r: 1.0, a: 0.3 }); snowfall(R, { n: 25, depth: [1, 12], seed: 23 });
}
