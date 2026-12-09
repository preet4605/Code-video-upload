// S49 - CU tears on the sub boom (cut f2730; boom peaks 91.46 s = local 14, decays): Lily's eyes fill and a tear gathers, lip tremor, blink; the 15% push eats her face; the tear drops on the last frame (local 46). Pom-pom edge foreground left.
import { withHandheld } from '../lib/kit2/camera3d.mjs';
import { bokehBG, fgBlob, bloom, step, smooth, bump, lerp, LILY } from './_helpers_b.mjs';
import { coolBehind } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'lily' }], hour: () => 16.68 };
export function render(R) {
  const t = R.t, u = smooth(t / 1.57);
  R.useCam(withHandheld((tt) => ({ pos: [0.04, 0.93, 13.4 + 1.45 - 0.5 * smooth(tt / 1.57)], target: [0.0, 0.9, 13.4], lens: 85 }), { amp: 0.002 }));
  R.setLight({ L: [0.55, -0.6], rimA: 1 });
  bokehBG(R, { sun: [0.45, 0.3], seed: 9 }); coolBehind(R, { col: 'rgba(12,18,56,0.72)' });
  const g = step(t, 0.1, 1.1), boom = bump(t, 0.47, 0.5);
  R.actor('lily', (tt) => ({ at: [0.0, 0, 13.4], worldYaw: 8, armL: { a: 0.1, b: 0.12, e: 0.2 }, armR: { a: 0.1, b: 0.12, e: 0.2 }, headPitch: 0.08 - 0.05 * g, headRoll: 0.03 * Math.sin(tt * 5), face: { mouth: 'tremble', brow: 0.9 + 0.1 * g, tear: tt > 0.9 ? Math.min(1, (tt - 0.9) / 0.65) : 0, lid: 0.25 + 0.2 * g, wide: 0.2, blush: 0.9, blink: tt > 0.62 && tt < 0.78 ? Math.sin((tt - 0.62) / 0.16 * Math.PI) : 0 }, bob: 0.004 * Math.sin(tt * 24) * g })); R.flush();
  fgBlob(R, { x: R.W * 0.03, y: R.H * 0.28, w: R.W * 0.3, h: R.H * 0.28, col: '#F2E6CF', a: 0.9, blur: 14 });
  bloom(R, { x: 0.5, y: 0.2, r: 0.9, a: 0.25 });
  if (R.f < 6) { R.ctx.fillStyle = `rgba(255,236,210,${0.5 * (1 - R.f / 6)})`; R.ctx.fillRect(0, 0, R.W, R.H); }
}
