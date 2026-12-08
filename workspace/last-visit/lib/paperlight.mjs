// paperlight.mjs - character light pass on a bbox: broad cel shadow on the shadow side, warm key kiss, THIN rim on the lit side only (fading along the edge).
import { hex2rgb } from './rig.mjs';
const rgba = (c, a) => { const [r, g, b] = hex2rgb(c); return `rgba(${r},${g},${b},${a})`; };
/** layer: {canvas,ctx} holding one character; tmp: second canvas same size; bb:{x,y,w,h} region; L = unit screen vector from subject TOWARD the light */
export function shadeLayer(layer, tmp, bb, light, rimPx) {
  const { x, y, w, h } = bb, ctx = layer.ctx, t = tmp.ctx, L = light.L;
  const cx = x + w / 2, cy = y + h / 2, ext = (Math.abs(L[0]) * w + Math.abs(L[1]) * h) / 2;
  // 1. broad shadow gradient (shadow side = away from the light)
  ctx.save(); ctx.globalCompositeOperation = 'source-atop';
  let g = ctx.createLinearGradient(cx + L[0] * ext, cy + L[1] * ext, cx - L[0] * ext, cy - L[1] * ext);
  g.addColorStop(0, rgba(light.key || '#FFE6B8', light.keyA ?? 0.16)); g.addColorStop(0.45, 'rgba(0,0,0,0)'); g.addColorStop(0.62, rgba(light.shadow || '#2a2f66', 0)); g.addColorStop(1, rgba(light.shadow || '#2a2f66', light.shadowA ?? 0.34));
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.restore();
  // 2. cel band on the shadow side (mask minus mask shifted toward the light)
  const band = Math.max(2, w * 0.035);
  t.save(); t.clearRect(x, y, w, h); t.globalCompositeOperation = 'source-over'; t.drawImage(layer.canvas, x, y, w, h, x, y, w, h);
  t.globalCompositeOperation = 'source-in'; t.fillStyle = rgba(light.shadow || '#2a2f66', 0.28); t.fillRect(x, y, w, h);
  t.globalCompositeOperation = 'destination-out'; t.drawImage(layer.canvas, x, y, w, h, x + L[0] * band, y + L[1] * band, w, h);
  t.restore();
  ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.drawImage(tmp.canvas, x, y, w, h, x, y, w, h); ctx.restore();
  // 3. thin rim on the lit side only: mask minus mask shifted AWAY from the light, faded along the edge by a gradient toward the lit side
  const rw = rimPx || 2, rim = light.rim || '#FFD9A0';
  t.save(); t.clearRect(x, y, w, h); t.globalCompositeOperation = 'source-over'; t.drawImage(layer.canvas, x, y, w, h, x, y, w, h);
  t.globalCompositeOperation = 'destination-out'; t.drawImage(layer.canvas, x, y, w, h, x - L[0] * rw, y - L[1] * rw, w, h);
  t.globalCompositeOperation = 'source-in'; t.fillStyle = rgba(rim, light.rimA ?? 0.95); t.fillRect(x, y, w, h);
  t.globalCompositeOperation = 'destination-in';
  g = t.createLinearGradient(cx - L[0] * ext * 0.2, cy - L[1] * ext * 0.2, cx + L[0] * ext, cy + L[1] * ext); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  t.fillStyle = g; t.fillRect(x, y, w, h); t.restore();
  ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.drawImage(tmp.canvas, x, y, w, h, x, y, w, h); ctx.restore();
}
