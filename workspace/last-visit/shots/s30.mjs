// S30 - INSERT TV in the living room: a small TV shows a news helicopter shot of the frozen Mirror Pond with blue-red lights; his hand yanks the plug (fingers wrapped round it, cord whips, spark); the screen collapses to a white dot. Doily on the TV at the bottom; 3% push.
import { FONT_STACK } from '../lib/canvas.mjs';
import { step, bump, lerp, paperHand, SKIN } from './_helpers_a.mjs';
import { hash } from '../lib/kit2/util.mjs';
export const meta = { framing: [{ f0: 0, type: 'insert' }], hour: () => 9.4, noSubject: true, holdOk: [[0, 12]] };
export function render(R) {
  const { ctx, W, H, t } = R, k = W / 540, push = 1 + 0.03 * (t / 1.27), yank = step(t, 0.58, 0.7), off = step(t, 0.62, 0.72), col = step(t, 0.64, 0.9), dotFade = 1 - step(t, 0.95, 1.25);
  ctx.save(); ctx.translate(W / 2, H * 0.45); ctx.scale(push, push); ctx.translate(-W / 2, -H * 0.45);
  // wallpaper + cabinet
  ctx.fillStyle = '#B79A7C'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? 'rgba(130,100,80,0.18)' : 'rgba(255,230,200,0.08)'; ctx.fillRect(i * W / 11, 0, W / 22, H); }
  ctx.fillStyle = '#6A4630'; ctx.fillRect(0, H * 0.62, W, H * 0.38); ctx.fillStyle = '#8A5E3C'; ctx.fillRect(0, H * 0.62, W, 6 * k);
  const bw = W * 0.8, bh = H * 0.34, bx = W * 0.1, by = H * 0.27; // TV body
  ctx.fillStyle = 'rgba(20,14,12,0.35)'; ctx.fillRect(bx + 8 * k, by + 12 * k, bw, bh + 10 * k); ctx.fillStyle = '#4A4F58'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh + 10 * k, 22 * k); ctx.fill(); ctx.strokeStyle = '#2A2E34'; ctx.lineWidth = 4 * k; ctx.stroke();
  const sx = bx + 22 * k, sy = by + 22 * k, sw = bw - 44 * k, sh = bh - 34 * k;
  ctx.save(); ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 26 * k); ctx.clip();
  if (col < 1) { ctx.save(); const cy = sy + sh / 2; ctx.translate(sx + sw / 2, cy); ctx.scale(1 - 0.0 * col, Math.max(0.01, 1 - col)); ctx.translate(-(sx + sw / 2), -cy);
    const g = ctx.createLinearGradient(0, sy, 0, sy + sh); g.addColorStop(0, '#16224A'); g.addColorStop(0.6, '#3C5A92'); g.addColorStop(1, '#9AB4D8'); ctx.fillStyle = g; ctx.fillRect(sx, sy, sw, sh);
    ctx.fillStyle = '#DCE8F4'; ctx.beginPath(); ctx.ellipse(sx + sw * 0.5, sy + sh * 0.72, sw * 0.38, sh * 0.2, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.moveTo(sx + sw * 0.3, sy + sh * 0.7); ctx.lineTo(sx + sw * 0.36, sy + sh * 0.78); ctx.moveTo(sx + sw * 0.6, sy + sh * 0.66); ctx.lineTo(sx + sw * 0.7, sy + sh * 0.7); ctx.stroke(); // aerial: ice + cracks
    for (let i = 0; i < 6; i++) { const on = Math.floor(t * 8 + i) % 2, x = sx + sw * (0.2 + 0.12 * i), y = sy + sh * (0.55 + 0.1 * Math.sin(i * 2)); ctx.fillStyle = on ? 'rgba(235,50,60,0.95)' : 'rgba(60,110,255,0.95)'; ctx.beginPath(); ctx.arc(x, y, 5 * k, 0, 7); ctx.fill(); ctx.fillStyle = on ? 'rgba(235,50,60,0.25)' : 'rgba(60,110,255,0.25)'; ctx.beginPath(); ctx.arc(x, y, 14 * k, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(200,30,30,0.95)'; ctx.fillRect(sx, sy + sh - 30 * k, sw, 30 * k); ctx.fillStyle = '#fff'; ctx.font = `bold ${15 * k}px ${FONT_STACK}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('LIVE  MIRROR POND: THIN ICE', sx + 10 * k, sy + sh - 15 * k);
    ctx.globalAlpha = 0.08; ctx.fillStyle = '#000'; for (let y2 = sy; y2 < sy + sh; y2 += 4 * k) ctx.fillRect(sx, y2, sw, 1.5 * k); ctx.restore(); }
  if (col >= 0.6) { const a = dotFade * (0.4 + 0.6 * (1 - step(t, 0.95, 1.25))); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(sx + sw / 2, sy + sh / 2, (4 + 10 * (1 - col)) * k * (0.4 + 0.6 * dotFade), 0, 7); ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${0.22 * a})`; ctx.beginPath(); ctx.arc(sx + sw / 2, sy + sh / 2, 26 * k * dotFade, 0, 7); ctx.fill(); }
  ctx.restore();
  { const gl = (1 - off) * 0.4; if (gl > 0) { const g = ctx.createRadialGradient(W / 2, by + bh / 2, 10, W / 2, by + bh / 2, W * 0.85); g.addColorStop(0, `rgba(90,140,255,${gl})`); g.addColorStop(1, 'rgba(90,140,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } } // blue wall glow
  // cord from the TV to the wall socket (left, low), whips on the yank
  const sock = [W * 0.14, H * 0.8], plugX = lerp(sock[0], sock[0] + W * 0.34, yank), plugY = lerp(sock[1], sock[1] + H * 0.06, yank);
  ctx.fillStyle = '#E6DCC8'; ctx.fillRect(sock[0] - 28 * k, sock[1] - 40 * k, 56 * k, 80 * k); ctx.fillStyle = '#2A2420'; ctx.fillRect(sock[0] - 8 * k, sock[1] - 14 * k, 6 * k, 12 * k); ctx.fillRect(sock[0] + 4 * k, sock[1] - 14 * k, 6 * k, 12 * k); // wall socket
  ctx.strokeStyle = '#1C1816'; ctx.lineWidth = 6 * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(W * 0.5, by + bh + 10 * k); ctx.bezierCurveTo(W * 0.5, H * 0.72, plugX + 40 * k * Math.sin(t * 30) * bump(t, 0.7, 0.2), H * 0.78 + 30 * k * bump(t, 0.68, 0.15), plugX, plugY); ctx.stroke();
  ctx.fillStyle = '#2A2420'; ctx.beginPath(); ctx.roundRect(plugX - 14 * k, plugY - 20 * k, 28 * k, 40 * k, 6 * k); ctx.fill(); // the plug
  const sp = bump(t, 0.62, 0.07); if (sp > 0.05) { ctx.fillStyle = `rgba(255,236,150,${sp})`; for (let i = 0; i < 9; i++) { const a = i * 0.7 + t * 9; ctx.beginPath(); ctx.arc(sock[0] + Math.cos(a) * 34 * k * (0.5 + hash(1, i)), sock[1] + Math.sin(a) * 30 * k * (0.5 + hash(2, i)), 3 * k, 0, 7); ctx.fill(); } }
  ctx.restore();
  // the hand wraps the plug and yanks it away
  const hx = (plugX + 26 * k) / W, hy = (plugY) / H; const grabbing = step(t, 0.1, 0.42);
  { const hand = { x: lerp(W * 0.55, plugX + 18 * k, grabbing), y: lerp(H * 0.95, plugY + 22 * k, grabbing) }; ctx.save(); ctx.translate(hand.x, hand.y); ctx.rotate(lerp(-0.6, -1.4, yank)); const s = 36 * k, sk = SKIN.boy; ctx.lineWidth = 2.5 * k; ctx.strokeStyle = '#B98A68'; ctx.fillStyle = '#2F7C86'; ctx.beginPath(); ctx.roundRect(-s * 0.8, s * 0.6, s * 1.6, s * 4, s * 0.5); ctx.fill(); ctx.stroke(); ctx.fillStyle = sk; ctx.beginPath(); ctx.ellipse(0, 0, s * 1.2, s * 1.05, 0, 0, 7); ctx.fill(); ctx.stroke(); for (let i = 0; i < 4; i++) { const fx = -s * 0.9 + i * s * 0.6; ctx.beginPath(); ctx.moveTo(fx - s * 0.26, -s * 0.5); ctx.quadraticCurveTo(fx - s * 0.3, -s * 1.5, fx + s * 0.1 + s * 0.3, -s * 1.1); ctx.quadraticCurveTo(fx + s * 0.3, -s * 1.3, fx + s * 0.26, -s * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.ellipse(s * 1.15, -s * 0.2, s * 0.36, s * 0.9, -0.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  // doily on top of the TV, foreground bottom
  ctx.save(); ctx.globalAlpha = 0.95; ctx.fillStyle = '#F2EBDD'; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = (0.17 + 0.012 * Math.sin(i * 5)) * W; const x = W * 0.84 + Math.cos(a) * r, y = H * 0.97 + Math.sin(a) * r * 0.32; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.fill(); ctx.restore();
}
