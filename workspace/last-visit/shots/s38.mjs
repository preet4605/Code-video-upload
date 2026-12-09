// S38 - CU Biscuit: head tilt, gaze slides up past Lily's mitten under his chin and locks onto the BOY (taller, eye height 1.4 m); pupils follow when the boy shifts. Amber backlight.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { houseExtScene } from '../sets/town.mjs';
import { plane } from '../lib/world.mjs';
import { dogShade, dogFront, withBlur, bloom, step, bump, smooth, lerp } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'biscuit' }], hour: () => 15.3 };
const path = withHandheld(keyPath([{ t: 0, pos: [0.0, 0.42, -0.2], target: [0.0, 0.44, -1.4], lens: 118 }, { t: 1.3, pos: [0.0, 0.42, -0.3], target: [0.0, 0.45, -1.4], lens: 118, ease: 'out' }]), { amp: 0.0015 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.6, -0.4] });
  const t = R.t, up = step(t, 0.45, 0.9), shift = bump(t, 1.0, 0.25);
  withBlur(R, 9, () => { houseExtScene(R, { lamp: 0.6 }); });
  R.ctx.save(); R.ctx.fillStyle = 'rgba(25,18,34,0.5)'; R.ctx.fillRect(0, R.H * 0.62, R.W, R.H * 0.4); R.ctx.restore();
  dogShade(R, 0, 0.3, -1.45, 1.0, 0.8);
  R.markSubject('biscuit', () => dogFront(R, 0.0, 0.0, -1.4, { s: 1.0, ear: 0.75, whimper: 0.5, tilt: lerp(0.12, 0.05, up) + 0.07 * Math.sin(t * 4), lookX: lerp(-0.9, 0.35 + 0.4 * shift, up), lookY: lerp(-0.4, 1.0, up), brow: 0.9 * up + 0.2, blink: t > 1.05 && t < 1.2 ? Math.sin((t - 1.05) / 0.15 * Math.PI) : 0 }));
  // Lily's mitten under his chin
  plane(R, 0.02 - 0.0, 0.14, -1.33, (c) => { const y = 0.0 + 0.012 * Math.sin(t * 3) * (1 - up); c.fillStyle = '#7A2B3A'; c.beginPath(); c.ellipse(0, y, 0.085, 0.06, 0.1, 0, 7); c.fill(); c.strokeStyle = '#4A1522'; c.lineWidth = 0.006; c.stroke(); c.fillStyle = '#F2E6CF'; c.fillRect(-0.04, -0.12 + y, 0.08, 0.07); });
  bloom(R, { x: 0.8, y: 0.15, r: 0.8, a: 0.35 });
}
