// S40 - tele wide of the village clock tower: the minute hand ticks to 12 and lands on pulse 3 (f2366 = local end) with 4 frames of overshoot; crows burst off the roof at local 0 (pulse 1). Slight push 6%.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { villageScene } from '../sets/town.mjs';
import { plane, paper, snowfall } from '../lib/world.mjs';
import { snowTufts, bloom, smooth, step, bump } from './_helpers_b.mjs';
import { hash } from '../lib/kit2/util.mjs';
export const meta = { framing: [{ f0: 0, type: 'geo' }], hour: () => 16.0, noSubject: true };
const path = withHandheld(keyPath([{ t: 0, pos: [-6.0, 9.4, -4], target: [-9.0, 11.6, -41], lens: 135 }, { t: 1.2, pos: [-6.5, 9.4, -10], target: [-9.0, 11.8, -41], lens: 135, ease: 'inOut' }]), { amp: 0.004, rotDeg: 0.05 });
export function render(R) {
  R.useCam(path); const t = R.t;
  villageScene(R, { lit: () => 0.9, smokeFrom: 0 });
  // clock face over the village set's own (static) one, hands animated: minute ticks 56 -> 60 with an overshoot of 4 frames on the landing
  const landing = 36 / 30, tick = (a) => Math.floor((t - a) / 0.3); const mmin = 56 + Math.min(4, Math.max(0, Math.floor(t / 0.28) + 0.0)) + 0;
  const over = t > landing - 0.02 ? 0 : 0, ang = (m) => (m / 60) * Math.PI * 2;
  const mAng = ang(Math.min(60, 56 + Math.floor(t / 0.3))) + (t > 1.05 ? 0.16 * Math.exp(-(t - 1.05) * 18) * Math.sin((t - 1.05) * 60) + 0.0 : 0);
  plane(R, -9, 7.5, -41, (c) => { c.beginPath(); c.arc(0, 5.2, 1.05, 0, 7); c.fillStyle = '#F6EEDC'; c.fill(); c.strokeStyle = '#4A3A30'; c.lineWidth = 0.1; c.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(Math.sin(a) * 0.82, 5.2 + Math.cos(a) * 0.82); c.lineTo(Math.sin(a) * 0.95, 5.2 + Math.cos(a) * 0.95); c.lineWidth = 0.05; c.stroke(); }
    const ha = ang(4 * 5), hl = (a, l, w) => { c.beginPath(); c.moveTo(0, 5.2); c.lineTo(Math.sin(a) * l, 5.2 + Math.cos(a) * l); c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }; hl(ha, 0.5, 0.09); hl(mAng, 0.82, 0.06); c.beginPath(); c.arc(0, 5.2, 0.07, 0, 7); c.fillStyle = '#4A3A30'; c.fill(); });
  // crows burst off the roof at pulse 1 (t = 0)
  const cp = R.cam.project(-9, 12.6, -41);
  for (let i = 0; i < 9; i++) { const h1 = hash(i, 4, 1), h2 = hash(i, 4, 2), age = t + 0.02, x = cp.x + (h1 - 0.5) * cp.scale * 3 + (h1 - 0.5) * 1400 * age, y = cp.y - 4 * cp.scale * 0 + (-500 * age * (0.4 + h2)) + age * age * 60, fl = Math.sin(t * 26 + i * 2) * 0.6, s = Math.max(5, cp.scale * 0.45); R.ctx.strokeStyle = '#1A1626'; R.ctx.lineWidth = Math.max(2, s * 0.22); R.ctx.lineCap = 'round'; R.ctx.beginPath(); R.ctx.moveTo(x - s, y + s * fl * 0.6); R.ctx.quadraticCurveTo(x - s * 0.3, y - s * 0.35, x, y); R.ctx.quadraticCurveTo(x + s * 0.3, y - s * 0.35, x + s, y + s * fl * 0.6); R.ctx.stroke(); }
  bloom(R, { x: 0.3, y: 0.25, r: 0.9, a: 0.35 }); snowTufts(R, 0.0); snowfall(R, { n: 30, depth: [3, 30], seed: 16 });
  // rooftop edge, bottom
  R.ctx.fillStyle = '#6A5F78'; R.ctx.beginPath(); R.ctx.moveTo(0, R.H); R.ctx.lineTo(0, R.H * 0.95); R.ctx.lineTo(R.W * 0.55, R.H * 0.93); R.ctx.lineTo(R.W, R.H * 0.96); R.ctx.lineTo(R.W, R.H); R.ctx.fill();
}
