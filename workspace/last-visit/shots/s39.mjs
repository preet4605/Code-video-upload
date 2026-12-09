// S39 - ECU Biscuit's eye: slow 25% push; in the glossy highlight for ~0.5 s two small reflected figures: a red coat and ... only the red coat (the boy is missing). Long blink, small sigh of fog.
import { keyPath } from '../lib/kit2/camera3d.mjs';
import { step, bump, smooth, lerp, bloom, tmpLayer } from './_helpers_b.mjs';
import { shade } from '../lib/rig.mjs';
import { hash } from '../lib/kit2/util.mjs';
export const meta = { framing: [{ f0: 0, type: 'ecu', main: 'dog' }], hour: () => 15.6, noSubject: true };
export function render(R) {
  const { ctx, W, H, t } = R, u = smooth(t / 3.0), k = 1 + 0.25 * u, cx = W * 0.5 + W * 0.02 * Math.sin(t * 1.3), cy = H * 0.47, ER = W * 0.5 * k;
  // fur background, amber backlight gradient
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#E7B070'); g.addColorStop(0.5, '#B9803F'); g.addColorStop(1, '#6E4524'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.strokeStyle = 'rgba(80,46,20,0.25)'; ctx.lineWidth = 2; for (let i = 0; i < 90; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H, a = -1.1 + hash(i, 3) * 0.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 40, y + Math.sin(a) * 40); ctx.stroke(); } ctx.restore();
  // eye socket: darker fur ring + lids
  ctx.fillStyle = '#5A3720'; ctx.beginPath(); ctx.ellipse(cx, cy, ER * 1.12, ER * 0.78, -0.1, 0, 7); ctx.fill();
  const blink = t > 2.05 && t < 2.75 ? Math.sin((t - 2.05) / 0.7 * Math.PI) : 0, open = 1 - 0.97 * Math.pow(blink, 0.7);
  ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, ER, ER * 0.62 * open + 1, -0.1, 0, 7); ctx.clip();
  ctx.fillStyle = '#F2E2C8'; ctx.fillRect(0, 0, W, H);
  const look = 0.05 * Math.sin(t * 0.9), ix = cx + ER * 0.08 + ER * look, iy = cy + ER * 0.02; ctx.fillStyle = '#6A3C1C'; ctx.beginPath(); ctx.arc(ix, iy, ER * 0.58, 0, 7); ctx.fill();
  const ig = ctx.createRadialGradient(ix, iy, ER * 0.1, ix, iy, ER * 0.58); ig.addColorStop(0, '#B8742E'); ig.addColorStop(0.6, '#7A4420'); ig.addColorStop(1, '#2A150A'); ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, ER * 0.58, 0, 7); ctx.fill();
  ctx.fillStyle = '#0B0605'; ctx.beginPath(); ctx.arc(ix, iy, ER * 0.3, 0, 7); ctx.fill();
  // window-shaped highlight with the reflection of the yard: snow, sky, and ONE small red figure (Lily); empty snow where the boy should be
  const hx = ix - ER * 0.24, hy = iy - ER * 0.24, hw = ER * 0.44, hh = ER * 0.38; ctx.save(); ctx.beginPath(); ctx.roundRect(hx - hw / 2, hy - hh / 2, hw, hh, hw * 0.18); ctx.clip();
  const sg = ctx.createLinearGradient(0, hy - hh / 2, 0, hy + hh / 2); sg.addColorStop(0, '#FFF3DC'); sg.addColorStop(0.55, '#FFE2B0'); sg.addColorStop(0.56, '#F4F8FF'); sg.addColorStop(1, '#DCE8F5'); ctx.fillStyle = sg; ctx.fillRect(hx - hw / 2, hy - hh / 2, hw, hh);
  const show = bump(t, 1.35, 0.45); ctx.globalAlpha = 0.25 + 0.75 * show;
  const fx = hx + hw * 0.18, fy = hy + hh * 0.38, fs = hh * 0.55; ctx.fillStyle = '#D7263D'; ctx.beginPath(); ctx.ellipse(fx, fy - fs * 0.25, fs * 0.2, fs * 0.3, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#F2E6CF'; ctx.beginPath(); ctx.arc(fx, fy - fs * 0.62, fs * 0.13, 0, 7); ctx.fill(); ctx.fillStyle = '#34304D'; ctx.fillRect(fx - fs * 0.12, fy, fs * 0.09, fs * 0.2); ctx.fillRect(fx + fs * 0.03, fy, fs * 0.09, fs * 0.2);
  ctx.globalAlpha = 1; ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(ix + ER * 0.2, iy + ER * 0.2, ER * 0.055, 0, 7); ctx.fill();
  const wet = ctx.createLinearGradient(0, cy + ER * 0.3, 0, cy + ER * 0.62); wet.addColorStop(0, 'rgba(255,240,220,0)'); wet.addColorStop(1, 'rgba(255,240,220,0.5)'); ctx.fillStyle = wet; ctx.fillRect(0, cy, W, ER);
  ctx.restore();
  // upper lid line, brow tremble
  ctx.strokeStyle = '#2A150A'; ctx.lineWidth = ER * 0.05; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(cx, cy, ER, ER * 0.62 * open + 1, -0.1, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
  ctx.fillStyle = '#7A4A26'; ctx.beginPath(); ctx.ellipse(cx - ER * 0.1, cy - ER * 0.92 + 4 * Math.sin(t * 22) * 0.4, ER * 0.7, ER * 0.16, -0.12, 0, 7); ctx.fill();
  // exhale fog (late)
  const f = step(t, 2.5, 3.0) * (1 - step(t, 3.0, 3.0)); const fg = ctx.createRadialGradient(W * 0.3, H * 0.9, 0, W * 0.3, H * 0.9, W * 0.5); fg.addColorStop(0, `rgba(255,255,255,${0.45 * Math.min(1, (t - 2.5) * 1.5) * (t > 2.5 ? 1 : 0)})`); fg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = fg; ctx.fillRect(0, H * 0.4, W, H * 0.6);
  // wet fur strands bottom, soft
  ctx.save(); ctx.filter = 'blur(5px)'; ctx.strokeStyle = 'rgba(90,50,24,0.8)'; ctx.lineWidth = W * 0.02; for (let i = 0; i < 12; i++) { const x = hash(i, 9) * W; ctx.beginPath(); ctx.moveTo(x, H); ctx.quadraticCurveTo(x + 20, H * 0.93, x + 50 * (hash(i, 8) - 0.5), H * 0.86); ctx.stroke(); } ctx.restore();
  bloom(R, { x: 0.8, y: 0.1, r: 0.9, a: 0.3 });
}
