// S50 - the 0.4 s drop-out: macro of the ice, a tear falls (local 0-3), lands at f2780 (local 3), one clean ripple ring expands over the last frames; sky mirrored, nothing else moves; ring continues across the cut.
import { hash } from '../lib/kit2/util.mjs';
import { step, smooth, lerp } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'insert' }], hour: () => 16.7, noSubject: true };
export function render(R) {
  const { ctx, W, H, f, sky } = R;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F8C4AE'); g.addColorStop(0.45, '#F29A82'); g.addColorStop(0.7, '#B88CB4'); g.addColorStop(1, '#4C5A98'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // mirrored sky bands + deep glass gradient
  ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#FFF2E0'; for (let i = 0; i < 4; i++) ctx.fillRect(0, H * (0.15 + i * 0.12), W, H * 0.012); ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.2; for (let i = 0; i < 14; i++) { ctx.beginPath(); const x = hash(i, 1) * W, y = hash(i, 2) * H; ctx.moveTo(x, y); ctx.lineTo(x + (hash(i, 3) - 0.5) * W * 0.5, y + (hash(i, 4) - 0.5) * H * 0.1); ctx.stroke(); } ctx.restore();
  const cx = W / 2, cy = H * 0.56, zz = 1 + 0.38 * (f / 12);
  // Lily's face reflected in the black ice (blurred, wobbling; the only reflection)
  ctx.save(); ctx.translate(cx, H * 0.5); ctx.rotate(0.05 * (f / 12)); ctx.scale(zz, zz); ctx.translate(-cx, -H * 0.5); const wob = (f >= 3 ? 1 : 0) * Math.sin(f * 1.7) * 12; ctx.filter = 'blur(4px)'; ctx.globalAlpha = 0.85; ctx.translate(wob, 0);
  ctx.fillStyle = '#16121F'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + sd * W * 0.3, H * 0.52, W * 0.05, H * 0.1, sd * 0.2, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#B81E33'; ctx.beginPath(); ctx.ellipse(cx, H * 0.86, W * 0.46, H * 0.16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#F0C2A0'; ctx.beginPath(); ctx.ellipse(cx, H * 0.5, W * 0.29, H * 0.19, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#F2E6CF'; ctx.beginPath(); ctx.ellipse(cx, H * 0.33, W * 0.33, H * 0.1, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(cx - W * 0.33, H * 0.325, W * 0.66, H * 0.045); ctx.beginPath(); ctx.arc(cx, H * 0.225, W * 0.06, 0, 7); ctx.fill();
  ctx.fillStyle = '#2A1A1A'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + sd * W * 0.12, H * 0.5, W * 0.045, H * 0.04, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + sd * W * 0.12 - 4, H * 0.49, W * 0.014, 0, 7); ctx.fill(); ctx.fillStyle = '#2A1A1A'; }
  ctx.fillStyle = 'rgba(230,110,120,0.5)'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + sd * W * 0.19, H * 0.55, W * 0.05, H * 0.025, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#8A3A3A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, H * 0.6, W * 0.06, 0.2, Math.PI - 0.2, true); ctx.stroke();
  ctx.restore(); ctx.save(); ctx.fillStyle = 'rgba(30,44,110,0.33)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  // the tear falls then lands
  if (f < 3) { const y = lerp(H * 0.1, cy, (f / 3) ** 2); ctx.fillStyle = 'rgba(210,235,255,0.95)'; ctx.beginPath(); ctx.ellipse(cx, y, W * 0.012, W * 0.022, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(210,235,255,0.35)'; ctx.lineWidth = W * 0.006; ctx.beginPath(); ctx.moveTo(cx, y - W * 0.08); ctx.lineTo(cx, y); ctx.stroke(); }
  if (f >= 3) { const k = (f - 3) / 9, r = W * (0.03 + 0.3 * smooth(k)); ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.5); for (const [m, a, lw] of [[1, 0.9, 5], [0.72, 0.5, 3], [0.45, 0.3, 2]]) { ctx.strokeStyle = `rgba(255,248,236,${a * (1 - 0.35 * k)})`; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, 0, r * m, 0, 7); ctx.stroke(); } ctx.strokeStyle = 'rgba(70,90,150,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * 1.04, 0, 7); ctx.stroke(); ctx.restore(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(cx, cy, W * 0.01, W * 0.005, 0, 0, 7); ctx.fill(); }
}
