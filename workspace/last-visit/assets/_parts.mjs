// shared drawing helpers for character specs (paper-cut parts in the head/torso frames)
import { shade, paintEdge } from '../lib/rig.mjs';
export const sgn = (v) => (v < 0 ? -1 : 1);
/** dangling strand/flap hanging from (x,y) in head space, rotated by ang (rad, + = swings to +x), length len, width w */
export function hang(ctx, x, y, len, w, ang, fill, s, taper = 0.8) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w * taper / 2, len * 0.92); ctx.quadraticCurveTo(0, len * 1.08, -w * taper / 2, len * 0.92); ctx.closePath();
  paintEdge(ctx, fill, s, shade(fill, 0.7)); ctx.restore();
}
/** quilted horizontal seams across a torso ring (puffer) */
export function seams(ctx, ring, s, color, n = 4, y0, y1) {
  const xs = ring.map((p) => p.x), L = Math.min(...xs), R = Math.max(...xs);
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = Math.max(0.8, s * 0.004);
  for (let i = 1; i <= n; i++) { const y = y0 + ((y1 - y0) * i) / (n + 1); ctx.beginPath(); ctx.moveTo(L + (R - L) * 0.08, y); ctx.quadraticCurveTo((L + R) / 2, y + s * 0.012, R - (R - L) * 0.08, y); ctx.stroke(); }
  ctx.restore();
}
export const ringBox = (ring) => { const xs = ring.map((p) => p.x), ys = ring.map((p) => p.y); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
