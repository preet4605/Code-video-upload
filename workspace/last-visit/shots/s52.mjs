// S52 - THE TRUE MEMORY (cold, clear, slow-mo 100% -> 60%): the BOY, chest-deep in the black hole of cracking ice, shoves small red Lily with both hands up onto the thick ice; the crack web races; she skids away on her belly. Low track, ice splinters foreground. Roles of S19 reversed.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { pondBack } from '../sets/pond.mjs';
import { quad, groundEllipse, snowfall, rgbaH, groundBlob } from '../lib/world.mjs';
import { coolBehind, step, smooth, lerp, bump, fgBlob, withBlur, snowKick } from './_helpers_b.mjs';
import { hash } from '../lib/kit2/util.mjs';
import * as P from '../lib/poses.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'boy' }], hour: () => 16.9 };
const warp = (t) => t * (1 - 0.4 * smooth(t / 1.93));
const HX = 0.0, HZ = 6.0;
export function render(R) {
  const tau = warp(R.t), { ctx, cam: _c } = R;
  R.useCam(withHandheld((t) => { const w = warp(t); return { pos: [0.0 + 0.25 * w, 0.6, HZ + 1.3], target: [0.2 + 0.25 * w, 0.45, HZ], lens: 38 }; }, { amp: 0.004 }));
  R.setLight({ L: [0.1, -0.5], minUp: 0.2, rimA: 0.3 });
  pondBack(R, { cold: 0.5, memorial: false });
  coolBehind(R, { col: 'rgba(12,18,56,0.62)' });
  const cam = R.cam;
  // the hole + radiating crack web (grows with tau)
  const m = groundEllipse(cam, HX, 0.004, HZ, 0.95, 0.7);
  if (m) { ctx.save(); ctx.setTransform(...m); ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fillStyle = '#080B14'; ctx.fill(); ctx.lineWidth = 0.05; ctx.strokeStyle = 'rgba(235,245,255,0.8)'; ctx.stroke(); ctx.restore(); }
  const k = smooth(tau / 0.7); ctx.save(); ctx.strokeStyle = 'rgba(240,248,255,0.85)'; ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) { let a = hash(i, 5) * 6.283, x = HX, z = HZ; const len = (1.6 + hash(i, 6) * 3.2) * k; let first = true, lastq = null; const steps = 7; for (let s = 0; s <= steps; s++) { const d = (s / steps) * len; a += (hash(i, s, 7) - 0.5) * 0.5; const px = HX + Math.cos(a) * d, pz = HZ + Math.sin(a) * d * 0.8, q = cam.project(px, 0.006, pz); if (!q.visible) { first = true; continue; } if (lastq && !first) { ctx.lineWidth = Math.max(0.8, q.scale * 0.016 * (1 - s / 9)); ctx.beginPath(); ctx.moveTo(lastq.x, lastq.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } lastq = q; first = false; } }
  ctx.restore();
  const push = step(tau, 0.45, 0.95), skid = step(tau, 0.85, 1.7);
  const lx = HX + 0.72 + 1.5 * skid;
  R.actor('boy', (tt) => { const w = warp(tt), pu = step(w, 0.45, 0.95), strain = 1 - step(w, 1.0, 1.4); return { at: [HX, -0.66, HZ], worldYaw: 90, sinkClip: 0.0, lean: 0.1 + 0.35 * pu, bob: 0.02 * Math.sin(w * 10), armL: { ikWorld: [HX + 0.62 + 0.3 * pu, 0.26, HZ + 0.12], pole: [0, -1, 0.3] }, armR: { ikWorld: [HX + 0.62 + 0.3 * pu, 0.22, HZ - 0.1], pole: [0, -1, -0.3] }, hand: { L: 'flat', R: 'flat' }, headYaw: -30, sec: { flapOut: 0.7 }, headPitch: 0.1, face: { mouth: 'bigO', open: 0.4, brow: 1, wide: 0.3, blush: 0.2, lid: 0.0 } }; });
  R.actor('lily', (tt) => { const w = warp(tt), sk = step(w, 0.85, 1.7), crawl = 1 - step(w, 0.5, 0.9); return { at: [HX + 0.72 + 1.5 * sk + 0.12 * Math.sin(w * 8) * crawl * 0, 0, HZ], worldYaw: 90, lean: lerp(1.05, 1.42, step(w, 0.5, 1.0)), pelvisY: lerp(0.3, 0.1, step(w, 0.55, 1.0)), legL: { a: lerp(1.2, -0.25, step(w, 0.55, 1.0)), k: lerp(2.0, 0.2, step(w, 0.55, 1.0)) }, legR: { a: lerp(1.0, -0.25, step(w, 0.55, 1.0)), k: lerp(2.2, 0.3, step(w, 0.55, 1.0)) }, armL: { ikWorld: [HX + 1.1 + 1.5 * sk, 0.05, HZ + 0.12], pole: [0, -1, 0.2] }, armR: { ikWorld: [HX + 1.1 + 1.5 * sk, 0.05, HZ - 0.12], pole: [0, -1, -0.2] }, hand: { L: 'flat', R: 'flat' }, headPitch: -0.5, face: { mouth: 'whimper', brow: 1, tear: 0.6, wide: 0.4 } }; });
  R.flush();
  // spray at the hole as he shoves
  ctx.save(); for (let i = 0; i < 14; i++) { const a = hash(i, 3), age = Math.max(0, tau - 0.5 - a * 0.1), q = cam.project(HX + 0.3 + a * 0.8 + age * 1.2, 0.05 + 1.6 * age - 5 * age * age, HZ + (hash(i, 4) - 0.5) * 0.8); if (age <= 0 || !q.visible) continue; ctx.fillStyle = `rgba(220,235,255,${0.8 * (1 - Math.min(1, age / 0.5))})`; ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(1.2, q.scale * 0.018), 0, 7); ctx.fill(); } ctx.restore();
  // ice splinters foreground (soft)
  fgBlob(R, { x: R.W * 0.1, y: R.H * 0.9, w: R.W * 0.3, h: R.H * 0.03, col: '#DDEBFA', a: 0.8, blur: 5, shape: 'rect', rot: -0.3 }); fgBlob(R, { x: R.W * 0.88, y: R.H * 0.85, w: R.W * 0.22, h: R.H * 0.025, col: '#DDEBFA', a: 0.8, blur: 4, shape: 'rect', rot: 0.5 });
  snowfall(R, { n: 30, depth: [0.8, 9], seed: 24 });
}
