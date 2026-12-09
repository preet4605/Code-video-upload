// S37 - OTS low at the porch gap: kids crouch (backs to us); Biscuit's head edges out, ears flat, whimpering. Lily reaches in: tail thumps; the boy leans in: Biscuit presses back and whimpers louder; his hand stops mid-air, hurt.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { houseExtScene } from '../sets/town.mjs';
import { snowfall } from '../lib/world.mjs';
import * as P from '../lib/poses.mjs';
import { dogShade, dogFront, porchGap, snowTufts, bloom, withBlur, step, bump, smooth, lerp } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'boy' }], hour: () => 15.1 };
const path = withHandheld(keyPath([{ t: 0, pos: [-0.95, 0.55, 0.95], target: [0.3, 0.4, -0.1], lens: 32 }, { t: 2.4, pos: [-0.8, 0.52, 0.8], target: [0.3, 0.38, -0.1], lens: 32, ease: 'inOut' }]), { amp: 0.003 });
const squat = { legL: { a: 1.35, k: 2.45, b: 0.2 }, legR: { a: 1.35, k: 2.45, b: 0.2 } };
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.7, -0.3] });
  const t = R.t, lilyIn = bump(t, 0.7, 0.5), boyIn = step(t, 1.2, 1.6) * (1 - step(t, 2.0, 2.3));
  withBlur(R, 2.2, () => { houseExtScene(R, { lamp: 0.6 }); porchGap(R, { x0: -0.75, x1: 0.75 }); });
  const out = 0.22 + 0.25 * lilyIn - 0.2 * boyIn, wh = 0.35 + 0.65 * boyIn;
  dogShade(R, 0, 0.3, -1.6, 0.9, 0.75);
  R.markSubject('biscuit', () => dogFront(R, 0.0, 0.0, -1.7 + out, { s: 0.9, ear: 0.9, whimper: wh, tilt: 0.06 * Math.sin(t * 5) * (1 + boyIn), lookX: -0.3 * lilyIn + 0.6 * boyIn, lookY: 0.4, brow: 0.8, blink: Math.max(0, Math.sin((t - 1.9) * 15)) * (t > 1.9 && t < 2.1 ? 1 : 0) }));
  // tail thump
  R.ctx.save(); R.ctx.restore();
  R.actor('lily', (tt) => ({ at: [-0.52, 0, 0.0], worldYaw: 165, ...squat, pelvisY: 0.24, lean: 0.55, headPitch: 0.2, headYaw: 15 + 26 * Math.sin(tt * 2.2), armL: { ikWorld: [-0.12 - 0.05 * lilyIn, 0.22, -0.35], pole: [0, -1, 0.2] }, armR: { a: 0.4 + 0.5 * Math.sin(tt * 3), b: 0.2, e: 0.8 }, sideLean: 0.08 * Math.sin(tt * 2.1), hand: { L: 'open', R: 'open' }, face: { mouth: 'smile' } }));
  R.actor('boy', (tt) => ({ at: [0.55, 0, -0.05], worldYaw: 245, sec: { flapOut: 0.8 }, ...squat, pelvisY: 0.34, lean: 0.5 + 0.2 * boyIn, headPitch: 0.15, headYaw: 6 * Math.sin(tt * 1.8), armR: { ikWorld: [0.08, 0.36, -0.3 - 0.15 * boyIn], pole: [0.3, -1, 0.2] }, armL: { a: 0.4 + 0.5 * Math.sin(tt * 2.6), b: 0.15, e: 0.7 }, hand: { R: 'open', L: 'open' }, sideLean: -0.06 * boyIn + 0.07 * Math.sin(tt * 1.9) }));
  R.flush();
  bloom(R, { x: 0.15, y: 0.4, r: 0.9, a: 0.25 }); snowTufts(R, 0.9, 6);
  snowfall(R, { n: 25, depth: [0.4, 5], seed: 15 });
}
