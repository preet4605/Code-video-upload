// S66 - ECU Biscuit's eye (same ECU as S39): the reflection in it is still only Lily's red coat; the eye now rests on the boy; a long slow blink. Amber. Local fallback dog-eye until Builder A's Biscuit asset exists.
import { smooth, step, bump, hash, glowPx } from './_helpers_c.mjs';
export const meta = { framing: [{ f0: 0, type: 'ecu', main: 'biscuit' }], noSubject: true, hour: () => 15.5 };
export function render(R) {
  const { ctx, W, H, f, t } = R;
  // soft amber background (blurred porch)
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#E8A850'); g.addColorStop(1, '#8A5A3A'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.filter = `blur(${(12 * W / 540).toFixed(1)}px)`; ctx.fillStyle = '#6B4A34'; for (let i = 0; i < 6; i++) ctx.fillRect(W * (0.1 + i * 0.17), 0, W * 0.05, H); ctx.restore();
  // fur: short strokes around the eye
  const cx = W * 0.5 + Math.sin(t * 1.5) * W * 0.004, cy = H * 0.44, push = 1 + 0.03 * t;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(push, push);
  const fur = (n, base, spread) => { for (let i = 0; i < n; i++) { const an = hash(i, 1) * 7, r = W * (0.1 + spread * hash(i, 2)), x = Math.cos(an) * r * 1.3, y = Math.sin(an) * r * 0.95; ctx.strokeStyle = [base, '#B9824A', '#D6AC72', '#9A6A3C'][i % 4]; ctx.lineWidth = W * 0.012; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an + 1.4) * W * 0.05, y + Math.sin(an + 1.4) * W * 0.05); ctx.stroke(); } };
  ctx.fillStyle = '#C99A5B'; ctx.beginPath(); ctx.ellipse(0, 0, W * 0.62, H * 0.3, 0, 0, 7); ctx.fill(); fur(220, '#C99A5B', 0.55);
  // brow tuft + lids
  const blink = (() => { const u = f / 14; return u < 1 ? Math.sin(Math.min(1, u) * Math.PI) : 0; })(); // one long slow blink from f0..14? shape: half close then open
  const lid = f < 4 ? 0 : bump(f, 9, 5);
  ctx.fillStyle = '#8A5A34'; ctx.beginPath(); ctx.ellipse(0, -H * 0.075, W * 0.34, H * 0.04, -0.05, 0, 7); ctx.fill();
  // eye white rim + iris
  const ew = W * 0.3, eh = H * 0.115 * (1 - 0.92 * lid);
  ctx.fillStyle = '#3A2418'; ctx.beginPath(); ctx.ellipse(0, 0, ew * 1.08, eh * 1.12 + 1, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, ew, eh, 0, 0, 7); ctx.clip();
  ctx.fillStyle = '#4B2C16'; ctx.fillRect(-ew, -eh, ew * 2, eh * 2); const look = smooth((f - 2) / 8); const ix = -ew * 0.28 * look, iy = -eh * 0.05;
  const ig = ctx.createRadialGradient(ix, iy, 0, ix, iy, eh * 1.1); ig.addColorStop(0, '#0C0705'); ig.addColorStop(0.45, '#2A160A'); ig.addColorStop(0.7, '#6A3C1C'); ig.addColorStop(1, '#3A200E'); ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, eh * 1.05, 0, 7); ctx.fill();
  // reflection: Lily's red coat (bottom-right of the cornea) + window light
  ctx.fillStyle = 'rgba(215,38,61,0.85)'; ctx.beginPath(); ctx.ellipse(ix + eh * 0.42, iy + eh * 0.42, eh * 0.4, eh * 0.28, 0.5, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(242,230,207,0.8)'; ctx.beginPath(); ctx.arc(ix + eh * 0.28, iy + eh * 0.26, eh * 0.07, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ix - eh * 0.4, iy - eh * 0.45, eh * 0.2, eh * 0.15, -0.5, 0, 7); ctx.fill(); ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(ix - eh * 0.05, iy - eh * 0.2, eh * 0.07, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
  // upper lid + lower lid shadow
  ctx.fillStyle = '#B7864F'; ctx.beginPath(); ctx.ellipse(0, -eh * 1.2, ew * 1.05, eh * 0.55 + lid * eh * 0.9, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = '#3A2418'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.ellipse(0, 0, ew, eh, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
  ctx.restore();
  glowPx(R, W * 0.85, H * 0.15, W * 0.8, '#FFC070', 0.35);
}
