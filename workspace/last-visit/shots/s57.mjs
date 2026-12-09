// S57 - REACTION MCU: the boy turns his head (hat flaps swinging, overshoot and settle), eyes searching behind him; swallow, blink; background a soft snowfield with a single dark line; scarf tail foreground left; slow rack.
import { withHandheld } from '../lib/kit2/camera3d.mjs';
import { bokehBG, fgBlob, bloom, step, smooth, lerp, settle, bump, withBlur } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'mcu', main: 'boy' }], hour: () => 16.85 };
export function render(R) {
  const { ctx, W, H, t } = R;
  R.useCam(withHandheld((tt) => ({ pos: [0.05, 1.2, 12.1 + 3.0 - 0.15 * tt], target: [0.0, 1.12, 12.1], lens: 70 }), { amp: 0.005, rotDeg: 0.3 }));
  R.setLight({ L: [0.45, -0.5], rimA: 1 });
  const rack = step(t, 0.55, 1.0);
  withBlur(R, 3 + 5 * rack, () => { bokehBG(R, { sun: [0.3, 0.3], seed: 13, floor: 0.7, trees: false }); ctx.fillStyle = 'rgba(70,60,100,0.7)'; ctx.fillRect(0, H * 0.7 - 2, W, 5); for (let i = 0; i < 12; i++) { ctx.fillStyle = 'rgba(70,60,100,0.6)'; ctx.fillRect(W * (0.05 + i * 0.083), H * 0.66, 4, H * 0.045); } }, 'bg2');
  const turn = smooth(step(t, 0.12, 0.55)) + 0.12 * Math.sin(Math.max(0, t - 0.55) * 14) * Math.exp(-Math.max(0, t - 0.55) * 5) * (t > 0.55 ? 1 : 0);
  R.actor('boy', (tt) => { const tn = smooth(step(tt, 0.12, 0.55)) + (tt > 0.55 ? 0.12 * Math.sin((tt - 0.55) * 14) * Math.exp(-(tt - 0.55) * 5) : 0); return { at: [0.0, 0, 12.1], worldYaw: 6 + 16 * tn, armL: { a: 0.05, b: 0.12, e: 0.2 }, armR: { a: 0.05, b: 0.12, e: 0.2 }, headYaw: 16 * tn, headPitch: 0.04 * tn, headRoll: 0.06 * Math.sin(tt * 3), bob: 0.01 * bump(tt, 0.85, 0.12), face: { mouth: tt > 0.8 && tt < 1.0 ? 'closed' : 'smallO', brow: 0.5 + 0.4 * tn, browUp: 0.6 * tn, wide: 0.3 + 0.5 * tn, look: [0.9 * tn, 0.05], blink: tt > 1.0 && tt < 1.14 ? Math.sin((tt - 1.0) / 0.14 * Math.PI) : 0 } }; }); R.flush();
  fgBlob(R, { x: W * 0.04, y: H * 0.7, w: W * 0.12, h: H * 0.5, col: '#E3A21A', a: 0.9, blur: 12, shape: 'rect', rot: 0.1 });
  bloom(R, { x: 0.3, y: 0.2, r: 0.9, a: 0.3 });
}
