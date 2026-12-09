// S53 - top-down: the hole in the ice; the boy's grey hat floats a second and spins, a mustard scarf tail trails and sinks; Lily crawling back, reaching a hand; the camera rises (pull-back 40%, 3 degree roll) and the ice seals under falling snow. Cold blue, a faint warm point where the scarf was. Slow-mo.
import { hash } from '../lib/kit2/util.mjs';
import { step, smooth, lerp, bump } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'geo' }], hour: () => 16.9, flash: true, noSubject: true };
export function render(R) {
  const { ctx, W, H } = R, t = R.t * (1 - 0.35 * smooth(R.t / 2.2)), u = smooth(R.t / 2.17), zoom = 1.0 - 0.4 * u, roll = 0.052 * u;
  ctx.save(); ctx.translate(W / 2, H * 0.46); ctx.rotate(roll); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H * 0.46);
  // ice slab: pale blue, snow-dusted, crack web
  const g = ctx.createRadialGradient(W / 2, H * 0.46, W * 0.1, W / 2, H * 0.46, W * 1.0); g.addColorStop(0, '#C6D8EC'); g.addColorStop(1, '#7E94B2'); ctx.fillStyle = g; ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.strokeStyle = 'rgba(245,250,255,0.75)'; ctx.lineCap = 'round'; for (let i = 0; i < 40; i++) { let a = hash(i, 1) * 6.28, x = W / 2, y = H * 0.46; ctx.lineWidth = 2.2 - (i % 3) * 0.6; ctx.beginPath(); ctx.moveTo(x, y); for (let s = 0; s < 6; s++) { a += (hash(i, s, 2) - 0.5) * 0.7; x += Math.cos(a) * W * 0.16; y += Math.sin(a) * W * 0.16; ctx.lineTo(x, y); } ctx.stroke(); }
  // the hole seals: radius shrinks, black water, ice-edge ring
  const seal = step(t, 1.1, 2.2), rh = W * 0.24 * (1 - 0.92 * seal);
  ctx.beginPath(); ctx.ellipse(W / 2, H * 0.46, rh * 1.02 + 2, rh * 0.85 + 2, 0.2, 0, 7); ctx.fillStyle = '#E8F2FC'; ctx.fill(); ctx.beginPath(); ctx.ellipse(W / 2, H * 0.46, rh, rh * 0.83, 0.2, 0, 7); ctx.fillStyle = '#060912'; ctx.fill();
  // hat floating, spinning, then drifting under
  const hatA = 1 - step(t, 0.9, 1.5), spin = t * 2.2; if (hatA > 0.02) { ctx.save(); ctx.globalAlpha = hatA; ctx.translate(W * 0.5 + W * 0.04 * Math.sin(t * 1.4), H * 0.46 + W * 0.02 * Math.cos(t)); ctx.rotate(spin); ctx.fillStyle = '#9AA3A8'; ctx.beginPath(); ctx.ellipse(0, 0, W * 0.09, W * 0.075, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#6B7378'; ctx.lineWidth = 2; ctx.stroke(); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * W * 0.09, W * 0.01, W * 0.035, W * 0.06, sd * 0.3, 0, 7); ctx.fillStyle = '#8A9298'; ctx.fill(); ctx.stroke(); } ctx.restore(); }
  // mustard scarf tail trailing then sinking
  const sa = 1 - step(t, 1.2, 2.0); if (sa > 0.02) { ctx.save(); ctx.globalAlpha = sa; ctx.strokeStyle = '#E3A21A'; ctx.lineCap = 'round'; ctx.lineWidth = W * 0.035; ctx.beginPath(); ctx.moveTo(W * 0.5 + W * 0.05, H * 0.46 + W * 0.02); ctx.bezierCurveTo(W * 0.6, H * 0.5 + 8 * Math.sin(t * 2), W * 0.62, H * 0.44, W * (0.7 - 0.1 * step(t, 1.2, 2.0)), H * 0.47 + 10 * Math.sin(t * 1.7)); ctx.stroke(); ctx.restore(); }
  // faint warm point where the scarf was
  const wp = step(t, 1.6, 2.4); if (wp > 0) { const g2 = ctx.createRadialGradient(W * 0.55, H * 0.46, 0, W * 0.55, H * 0.46, W * 0.14); g2.addColorStop(0, `rgba(255,170,70,${0.55 * wp})`); g2.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H); }
  // Lily crawling back (top-down): red puffer, cream beanie, braids; reaching a mitten toward the hole
  const reach = bump(t, 0.9, 0.9), lx = W * 0.5 - W * 0.36 + W * 0.05 * smooth(t / 1.4), ly = H * 0.46 + H * 0.18;
  ctx.save(); ctx.translate(lx, ly); ctx.rotate(-0.8); ctx.fillStyle = '#B81E33'; ctx.beginPath(); ctx.ellipse(0, 0, W * 0.07, W * 0.115, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#7A1020'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#8A1426'; ctx.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-W * 0.06, i * W * 0.04); ctx.lineTo(W * 0.06, i * W * 0.04); ctx.stroke(); }
  ctx.fillStyle = '#181012'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * W * 0.075, -W * 0.15, W * 0.015, W * 0.045, sd * 0.3, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#F2E6CF'; ctx.beginPath(); ctx.arc(0, -W * 0.15, W * 0.055, 0, 7); ctx.fill(); ctx.strokeStyle = '#B9AE98'; ctx.stroke(); ctx.beginPath(); ctx.arc(0, -W * 0.15, W * 0.018, 0, 7); ctx.fillStyle = '#FFF6E4'; ctx.fill();
  ctx.strokeStyle = '#B81E33'; ctx.lineWidth = W * 0.035; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(W * 0.04, -W * 0.06); ctx.lineTo(W * (0.07 + 0.1 * reach), -W * (0.16 + 0.1 * reach)); ctx.stroke(); ctx.fillStyle = '#7A2B3A'; ctx.beginPath(); ctx.arc(W * (0.07 + 0.1 * reach), -W * (0.17 + 0.1 * reach), W * 0.028, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-W * 0.04, -W * 0.06); ctx.lineTo(-W * 0.07, -W * 0.15); ctx.stroke(); ctx.restore();
  // snow settling: soft dusting increasing, flakes falling
  ctx.fillStyle = `rgba(240,246,255,${0.35 * seal})`; ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 70; i++) { const x = (hash(i, 1) * W + Math.sin(R.t * 0.9 + i) * 10) % W, y = (hash(i, 2) * H + R.t * (40 + hash(i, 3) * 50)) % H; ctx.beginPath(); ctx.arc(x, y, 1.2 + hash(i, 4) * 2.4, 0, 7); ctx.fill(); }
  R.flash = 0.9;
}
