// stub card: id, time, narration (Devanagari) on the location colour with a slow moving sun disc - keeps the reel at the right length until the shot is built.
import { FONT_STACK } from './canvas.mjs';
const LOC = { POND: '#4A6FA5', VILLAGE: '#6E86B8', STREET: '#6E86B8', 'HOUSE-EXT': '#7A8FB0', KITCHEN: '#B07A56', HALL: '#9C7A66', 'LIVING ROOM': '#9A6F7C', SNOW: '#8FB0D4', ICE: '#5B6FA6', FLASHBACK: '#5E7388', LANE: '#7C93B4' };
export function stubRender(R, meta) {
  const { ctx, W, H } = R, k = W / 1080, key = Object.keys(LOC).find((x) => (meta.location || '').startsWith(x)) || 'POND', base = LOC[key];
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, base); g.addColorStop(1, '#1d2440'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const u = R.f / meta.frames; ctx.fillStyle = 'rgba(255,200,120,0.5)'; ctx.beginPath(); ctx.arc(W * (0.15 + 0.7 * u), H * 0.3 - Math.sin(u * 3.14) * H * 0.08, W * 0.09, 0, 7); ctx.fill();
  ctx.fillStyle = '#FFF6E3'; ctx.font = `bold ${110 * k}px ${FONT_STACK}`; ctx.textAlign = 'center'; ctx.fillText(meta.id, W / 2, H * 0.42);
  ctx.font = `bold ${38 * k}px ${FONT_STACK}`; ctx.fillText(`${(meta.start / 30).toFixed(2)}s - ${(meta.end / 30).toFixed(2)}s  ${meta.location}`, W / 2, H * 0.47);
  ctx.font = `bold ${34 * k}px ${FONT_STACK}`; ctx.fillStyle = '#FFE2B0';
  const words = (meta.narration || '').split(/\s+/); let line = '', y = H * 0.54; for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > W * 0.8 && line) { ctx.fillText(line, W / 2, y); y += 46 * k; line = w; } else line = t; } if (line) ctx.fillText(line, W / 2, y);
  ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(0, H * 0.74, W * u, 6 * k);
  R.sky = { phase: 'none' };
}
