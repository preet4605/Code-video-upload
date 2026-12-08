// captions.mjs - big Devanagari captions from preprod/captions.json (word-timestamp synced, key word gold), burned in by the compositor.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, FONT_STACK } from './canvas.mjs';
export const CARDS = JSON.parse(fs.readFileSync(path.join(ROOT, 'preprod', 'captions.json'), 'utf8'));
const NARR = '#FFF6E3', KEY = '#FFC24A', LILY = '#FF8FA3', SHADOW = '#14323A';
const easeOut = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
export function cardAt(gf) { for (const c of CARDS) if (gf >= c.f0 && gf < c.f1 + 3) return c; return null; }
/** layout: returns lines [[{w,key}...]] with widths in px at font size px */
function layout(ctx, card, px, maxW) {
  ctx.font = `bold ${px}px ${FONT_STACK}`;
  const space = ctx.measureText(' ').width, words = card.words.map((w, i) => ({ w, key: i === card.key, wd: ctx.measureText(w).width }));
  const lines = [[]]; let cur = 0;
  for (const wd of words) { const add = (lines[lines.length - 1].length ? space : 0) + wd.wd; if (cur + add > maxW && lines[lines.length - 1].length) { lines.push([wd]); cur = wd.wd; } else { lines[lines.length - 1].push(wd); cur += add; } }
  return { lines, space };
}
export function drawCaption(ctx, W, H, gf, { yBase = null, hideRanges = [] } = {}) {
  const card = cardAt(gf); if (!card) return null;
  const k = W / 1080, small = card.cps > 15, px = (small ? 56 : 68) * k;
  const age = gf - card.f0, fade = gf >= card.f1 ? 1 - (gf - card.f1) / 3 : 1;
  if (fade <= 0) return null;
  const pop = small ? 1 : (age < 5 ? 0.88 + 0.16 * easeOut(age / 3) - (age > 3 ? 0.04 * easeOut((age - 3) / 2) : 0) : 1);
  const { lines, space } = layout(ctx, card, px, 880 * k);
  const lh = px * 1.3, baseY = (yBase ?? 1480 * H / 1920) - (lines.length - 1) * lh;
  const col = card.speaker === 'LILY' ? LILY : NARR;
  ctx.save(); ctx.globalAlpha = Math.min(1, fade * (age < 2 ? 0.4 + age * 0.3 : 1)); ctx.textBaseline = 'alphabetic'; ctx.font = `bold ${px}px ${FONT_STACK}`; ctx.lineJoin = 'round';
  ctx.translate(W / 2, baseY); ctx.scale(pop, pop); ctx.translate(-W / 2, -baseY);
  lines.forEach((ln, li) => {
    const tw = ln.reduce((a, w) => a + w.wd, 0) + space * (ln.length - 1); let x = (W - tw) / 2; const y = baseY + li * lh;
    for (const w of ln) {
      ctx.fillStyle = SHADOW; ctx.fillText(w.w, x + 0, y + 6 * k); ctx.fillText(w.w, x + 2 * k, y + 5 * k);
      ctx.fillStyle = w.key && card.speaker !== 'LILY' ? KEY : col; ctx.fillText(w.w, x, y);
      x += w.wd + space;
    }
  });
  ctx.restore(); return card;
}
