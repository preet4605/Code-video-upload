// S53 - the true memory, top-down: the BOY is in the black water, his face turned up (grey hat, mustard scarf floating), both hands shoving LILY (red puffer, cream beanie, braids) up onto the ice; then he lets go and slips under, hat spinning, scarf sinking, the hole seals, Lily reaching back. Cold blue memory light. Slow-mo; camera rises.
import { hash } from '../lib/kit2/util.mjs';
import { step, smooth, lerp, bump } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'geo' }], hour: () => 16.9, flash: true, noSubject: true };
export function render(R) {
  const { ctx, W, H } = R, t = R.t * (1 - 0.35 * smooth(R.t / 2.2)), u = smooth(R.t / 2.17), zoom = 1.0 - 0.38 * u, roll = 0.05 * u;
  const HCx = W * 0.5, HCy = H * 0.6;
  ctx.save(); ctx.translate(W / 2, H * 0.5); ctx.rotate(roll); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H * 0.5);
  const g = ctx.createRadialGradient(HCx, HCy, W * 0.1, HCx, HCy, W * 1.1); g.addColorStop(0, '#CFE0F2'); g.addColorStop(1, '#6F87AE'); ctx.fillStyle = g; ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.strokeStyle = 'rgba(245,250,255,0.8)'; ctx.lineCap = 'round'; for (let i = 0; i < 40; i++) { let a = hash(i, 1) * 6.28, x = HCx, y = HCy; ctx.lineWidth = 2.4 - (i % 3) * 0.6; ctx.beginPath(); ctx.moveTo(x, y); for (let s = 0; s < 6; s++) { a += (hash(i, s, 2) - 0.5) * 0.7; x += Math.cos(a) * W * 0.16; y += Math.sin(a) * W * 0.16; ctx.lineTo(x, y); } ctx.stroke(); }
  const seal = step(t, 1.2, 2.3), rh = W * 0.27 * (1 - 0.92 * seal);
  ctx.beginPath(); ctx.ellipse(HCx, HCy, rh * 1.03 + 2, rh * 0.9 + 2, 0, 0, 7); ctx.fillStyle = '#EAF3FC'; ctx.fill(); ctx.beginPath(); ctx.ellipse(HCx, HCy, rh, rh * 0.88, 0, 0, 7); ctx.fillStyle = '#0A1426'; ctx.fill();
  // water rings
  ctx.strokeStyle = 'rgba(160,200,240,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 2; k++) { const rr = rh * (0.45 + 0.25 * ((t * 0.7 + k * 0.5) % 1)); ctx.beginPath(); ctx.ellipse(HCx, HCy, rr, rr * 0.88, 0, 0, 7); ctx.stroke(); }
  // THE BOY in the water: arms up to Lily's boots, face up
  const ba = 1 - step(t, 1.0, 1.7), push = smooth(step(t, 0.05, 0.9)), bx = HCx, by = HCy + W * 0.03 + W * 0.05 * step(t, 1.0, 1.7);
  const ly = H * 0.3 - H * 0.07 * push - H * 0.1 * step(t, 1.0, 2.3);
  const lbootY = ly + H * 0.19;
  if (ba > 0.02) { ctx.save(); ctx.globalAlpha = ba;
    ctx.fillStyle = '#1F4E52'; ctx.beginPath(); ctx.ellipse(bx, by + W * 0.14, W * 0.17, W * 0.1, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2A6A70'; ctx.lineCap = 'round'; ctx.lineWidth = W * 0.05; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx + sd * W * 0.14, by + W * 0.1); ctx.quadraticCurveTo(bx + sd * W * 0.2, (by + lbootY) / 2, bx + sd * W * 0.05, lbootY + W * 0.02); ctx.stroke(); ctx.fillStyle = '#E8B58C'; ctx.beginPath(); ctx.arc(bx + sd * W * 0.05, lbootY + W * 0.015, W * 0.032, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#E3A21A'; ctx.lineWidth = W * 0.04; ctx.beginPath(); ctx.ellipse(bx, by + W * 0.07, W * 0.1, W * 0.045, 0, 0.1, Math.PI * 1.9); ctx.stroke();
    ctx.fillStyle = '#E8B58C'; ctx.beginPath(); ctx.arc(bx, by, W * 0.085, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(bx + sd * W * 0.032, by - W * 0.005, W * 0.02, W * 0.026, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#2A1A14'; ctx.beginPath(); ctx.arc(bx + sd * W * 0.032, by - W * 0.018, W * 0.011, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; }
    ctx.strokeStyle = '#2A1A14'; ctx.lineWidth = 3; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx + sd * W * 0.05, by - W * 0.045); ctx.lineTo(bx + sd * W * 0.015, by - W * 0.036); ctx.stroke(); }
    ctx.fillStyle = '#6A2A2A'; ctx.beginPath(); ctx.ellipse(bx, by + W * 0.042, W * 0.016, W * 0.022, 0, 0, 7); ctx.fill();
    ctx.restore(); }
  // hat on his head then floating and spinning away
  { const off = step(t, 0.95, 1.6), hx = bx + W * 0.12 * off, hy = by - W * 0.05 - W * 0.02 * off, hA = 1 - step(t, 1.5, 2.1); ctx.save(); ctx.globalAlpha = hA; ctx.translate(hx, hy); ctx.rotate(t * 2.2 * off); ctx.fillStyle = '#9AA3A8'; ctx.beginPath(); ctx.ellipse(0, 0, W * 0.09, W * 0.07, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-W * 0.09, -1, W * 0.18, W * 0.02); ctx.strokeStyle = '#6B7378'; ctx.lineWidth = 2; ctx.stroke(); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * W * 0.09, W * 0.03, W * 0.026, W * 0.05, sd * 0.2, 0, 7); ctx.fillStyle = '#8A9298'; ctx.fill(); ctx.stroke(); } ctx.restore(); }
  // mustard scarf tail trailing then sinking, faint warm point where it was
  { const sa = 1 - step(t, 1.4, 2.1); if (sa > 0.02) { ctx.save(); ctx.globalAlpha = sa; ctx.strokeStyle = '#E3A21A'; ctx.lineCap = 'round'; ctx.lineWidth = W * 0.035; ctx.beginPath(); ctx.moveTo(bx + W * 0.08, by + W * 0.08); ctx.bezierCurveTo(bx + W * 0.2, by + W * 0.1 + 6 * Math.sin(t * 2), bx + W * 0.2, by - W * 0.02, bx + W * 0.1 * (1 + step(t, 1.4, 2.1)), by + W * 0.04); ctx.stroke(); ctx.restore(); }
    const wp = step(t, 1.7, 2.5); if (wp > 0) { const g2 = ctx.createRadialGradient(bx, by, 0, bx, by, W * 0.15); g2.addColorStop(0, `rgba(255,170,70,${0.5 * wp})`); g2.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H); } }
  // LILY top-down on the ice above the hole: boots at the hole's edge, then crawling away, a mitten reaching back
  { const rx = HCx, reach = bump(t, 1.4, 0.8); ctx.save(); ctx.translate(rx, ly);
    ctx.fillStyle = '#4A2030'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sd * W * 0.035 - W * 0.025, H * 0.1, W * 0.05, H * 0.07, 8); ctx.fill(); ctx.fillStyle = '#2E1A1A'; ctx.beginPath(); ctx.ellipse(sd * W * 0.035, H * 0.175, W * 0.03, W * 0.022, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#4A2030'; }
    ctx.fillStyle = '#C42038'; ctx.beginPath(); ctx.ellipse(0, 0, W * 0.1, H * 0.1, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#7A1020'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = '#8A1426'; ctx.lineWidth = 1.5; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-W * 0.09, i * H * 0.025); ctx.lineTo(W * 0.09, i * H * 0.025); ctx.stroke(); }
    ctx.strokeStyle = '#C42038'; ctx.lineCap = 'round'; ctx.lineWidth = W * 0.04; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * W * 0.09, -H * 0.05); ctx.lineTo(sd * W * (0.1 + 0.06 * reach * (sd > 0 ? 1 : 0.3)), -H * (0.12 + 0.07 * reach)); ctx.stroke(); ctx.fillStyle = '#7A2B3A'; ctx.beginPath(); ctx.arc(sd * W * (0.1 + 0.06 * reach * (sd > 0 ? 1 : 0.3)), -H * (0.125 + 0.07 * reach), W * 0.03, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#181012'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * W * 0.085, -H * 0.1, W * 0.016, W * 0.05, sd * 0.3, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#F2E6CF'; ctx.beginPath(); ctx.arc(0, -H * 0.1, W * 0.062, 0, 7); ctx.fill(); ctx.strokeStyle = '#B9AE98'; ctx.stroke(); ctx.beginPath(); ctx.arc(0, -H * 0.1, W * 0.02, 0, 7); ctx.fillStyle = '#FFF6E4'; ctx.fill(); ctx.restore(); }
  ctx.fillStyle = `rgba(240,246,255,${0.35 * seal})`; ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.restore();
  ctx.save(); ctx.fillStyle = 'rgba(40,80,170,0.14)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 70; i++) { const x = (hash(i, 1) * W + Math.sin(R.t * 0.9 + i) * 10) % W, y = (hash(i, 2) * H + R.t * (40 + hash(i, 3) * 50)) % H; ctx.beginPath(); ctx.arc(x, y, 1.2 + hash(i, 4) * 2.4, 0, 7); ctx.fill(); }
  R.flash = 0.55;
}
