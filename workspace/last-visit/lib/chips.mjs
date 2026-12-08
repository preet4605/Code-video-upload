// chips.mjs - hand-cut paper name/age chips ("मैं · 12", "Lily · 7"): cream paper, amber rim, drop shadow, spring pop-in at t0 (global frame time), hold, fade.
import { settle } from './acting.mjs';
import { FONT_STACK } from './canvas.mjs';
export function chip(R, text, x, y, f0, { hold = 60, size = 46, tilt = -0.04 } = {}) {
  const gf = R.gf, a = gf - f0; if (a < 0 || a > hold + 6) return;
  const { ctx, W } = R, k = W / 1080, px = size * k, sc = Math.max(0.01, settle(a / 30, 0, { freq: 3.5, zeta: 0.42 })), fade = a > hold ? 1 - (a - hold) / 6 : 1;
  ctx.save(); ctx.globalAlpha = fade; ctx.translate(x * W, y * R.H); ctx.rotate(tilt); ctx.scale(sc, sc); ctx.font = `bold ${px}px ${FONT_STACK}`;
  const tw = ctx.measureText(text).width, w = tw + px * 1.1, h = px * 1.55;
  ctx.fillStyle = 'rgba(20,50,58,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 4 * k, -h / 2 + 7 * k, w, h, h * 0.22); ctx.fill();
  ctx.fillStyle = '#FFB347'; ctx.beginPath(); ctx.roundRect(-w / 2 - 3 * k, -h / 2 - 3 * k, w + 6 * k, h + 6 * k, h * 0.26); ctx.fill();
  ctx.fillStyle = '#FFF3DC'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h * 0.22); ctx.fill();
  ctx.fillStyle = '#14323A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, px * 0.06); ctx.restore();
}
