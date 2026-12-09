// S24 - 6-frame cold cutaway on "pond": the black hole in the ice, a floating red mitten, ripples. Flash cut in and out.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { pondBack } from '../sets/pond.mjs';
import { snowfall } from '../lib/world.mjs';
import { step } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'geo' }], noSubject: true, hour: () => 7.2, holdOk: [[0, 5]] };
const path = withHandheld(keyPath([{ t: 0, pos: [0.3, 2.1, 0.5], target: [0.1, 0, -1.7], lens: 35 }, { t: 0.2, pos: [0.25, 1.85, 0.2], target: [0.1, 0, -1.7], lens: 38 }]), { amp: 0.01 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.2, -0.5] });
  pondBack(R, { cold: 1 }); const { ctx, cam, t } = R, X = 0.1, Z = -1.7;
  ctx.save(); ctx.strokeStyle = 'rgba(235,245,255,0.8)'; ctx.lineWidth = 1.6; for (let i = 0; i < 12; i++) { const a = i * 0.52 + 0.2; ctx.beginPath(); const p0 = cam.project(X, 0.01, Z); ctx.moveTo(p0.x, p0.y); let px = X, pz = Z; for (let j = 1; j <= 3; j++) { px += Math.cos(a + 0.3 * Math.sin(i * j)) * 0.45; pz += Math.sin(a + 0.3 * Math.sin(i * j)) * 0.45; const p = cam.project(px, 0.01, pz); ctx.lineTo(p.x, p.y); } ctx.stroke(); }
  ctx.fillStyle = 'rgba(6,12,30,0.96)'; ctx.beginPath(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI * 2, r = 0.42 * (1 + 0.18 * Math.sin(i * 3)); const p = cam.project(X + Math.cos(a) * r, 0.01, Z + Math.sin(a) * r); if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); } ctx.fill();
  for (let k = 0; k < 3; k++) { const ph = (t * 3 + k / 3) % 1; ctx.strokeStyle = `rgba(200,225,255,${0.7 * (1 - ph)})`; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI * 2, r = 0.3 + ph * 0.4; const p = cam.project(X + Math.cos(a) * r, 0.012, Z + Math.sin(a) * r); if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); } ctx.stroke(); }
  const m = cam.project(X + 0.12, 0.04 + 0.015 * Math.sin(t * 22), Z + 0.05); if (m.visible) { ctx.fillStyle = '#D7263D'; ctx.strokeStyle = '#7A1020'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(m.x, m.y, m.scale * 0.1, m.scale * 0.065, 0.4, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(m.x - m.scale * 0.09, m.y - m.scale * 0.045, m.scale * 0.04, m.scale * 0.055, 0.3, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.restore(); snowfall(R, { n: 90, speed: 0.9, depth: [0.6, 5], seed: 2 });
}
