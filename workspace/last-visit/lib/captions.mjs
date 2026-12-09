// captions.mjs - BIG Devanagari captions from preprod/captions.json (key word gold), burned in by the compositor.
// Phone-size spec: ~7.5 % of frame height per line (font 128 px @1080 wide, 1.12 line height), bold, dark outline + drop shadow, max 2 lines,
// block sits in the lower-middle safe zone (last baseline at 0.80 H; nothing in the bottom 12 %).  A soft dark scrim under the text keeps it legible on snow.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, FONT_STACK } from './canvas.mjs';
export const CARDS = JSON.parse(fs.readFileSync(path.join(ROOT, 'preprod', 'captions.json'), 'utf8'));
const NARR = '#FFF8E8', KEY = '#FFC52E', LILY = '#FF9DB0', OUTLINE = '#10182C';
const easeOut = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
export function cardAt(gf) { for (const c of CARDS) if (gf >= c.f0 && gf < c.f1 + 3) return c; return null; }
/** greedy wrap into lines at font size px within maxW; returns { lines, space } */
function layout(ctx, card, px, maxW) {
  ctx.font = `bold ${px}px ${FONT_STACK}`;
  const space = ctx.measureText(' ').width * 0.9, words = card.words.map((w, i) => ({ w, key: i === card.key, wd: ctx.measureText(w).width }));
  const lines = [[]]; let cur = 0;
  for (const wd of words) { const add = (lines[lines.length - 1].length ? space : 0) + wd.wd; if (cur + add > maxW && lines[lines.length - 1].length) { lines.push([wd]); cur = wd.wd; } else { lines[lines.length - 1].push(wd); cur += add; } }
  return { lines, space };
}
export const CAPTION_SPEC = { fontFrac: 128 / 1920, lineFrac: 0.075, baseFrac: 0.80, maxLines: 2, widthFrac: 0.92 };
export function drawCaption(ctx, W, H, gf, { yBase = null, hideRanges = [] } = {}) {
  const card = cardAt(gf); if (!card) return null;
  const age = gf - card.f0, fade = gf >= card.f1 ? 1 - (gf - card.f1) / 3 : 1;
  if (fade <= 0) return null;
  const maxW = W * CAPTION_SPEC.widthFrac;
  let px = H * CAPTION_SPEC.fontFrac, lay;
  for (; px > H * 0.05; px -= H * 0.004) { lay = layout(ctx, card, px, maxW); if (lay.lines.length <= CAPTION_SPEC.maxLines) break; }
  const { lines, space } = lay, lh = Math.max(px * 1.12, H * CAPTION_SPEC.lineFrac);
  const pop = age < 5 ? 0.9 + 0.12 * easeOut(age / 3) - (age > 3 ? 0.02 * easeOut((age - 3) / 2) : 0) : 1;
  const baseY = (yBase ?? CAPTION_SPEC.baseFrac * H) - (lines.length - 1) * lh;
  const col = card.speaker === 'LILY' ? LILY : NARR, ow = Math.max(3, px * 0.11);
  ctx.save(); ctx.globalAlpha = Math.min(1, fade * (age < 2 ? 0.4 + age * 0.3 : 1)); ctx.textBaseline = 'alphabetic'; ctx.font = `bold ${px}px ${FONT_STACK}`; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  // scrim: soft dark band behind the block
  const top = baseY - px * 1.0, bot = baseY + (lines.length - 1) * lh + px * 0.35, g = ctx.createLinearGradient(0, top - px * 0.5, 0, bot + px * 0.5);
  g.addColorStop(0, 'rgba(12,18,40,0)'); g.addColorStop(0.3, 'rgba(12,18,40,0.34)'); g.addColorStop(0.7, 'rgba(12,18,40,0.34)'); g.addColorStop(1, 'rgba(12,18,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, top - px * 0.5, W, bot - top + px);
  ctx.translate(W / 2, baseY); ctx.scale(pop, pop); ctx.translate(-W / 2, -baseY);
  lines.forEach((ln, li) => {
    const tw = ln.reduce((a, w) => a + w.wd, 0) + space * (ln.length - 1); let x = (W - tw) / 2; const y = baseY + li * lh;
    for (const w of ln) {
      ctx.fillStyle = 'rgba(8,12,28,0.55)'; ctx.fillText(w.w, x + ow * 0.2, y + ow * 1.1);                   // drop shadow
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = ow * 2; ctx.strokeText(w.w, x, y);                            // strong dark outline
      ctx.fillStyle = w.key && card.speaker !== 'LILY' ? KEY : col; ctx.fillText(w.w, x, y);
      x += w.wd + space;
    }
  });
  ctx.restore(); return card;
}
