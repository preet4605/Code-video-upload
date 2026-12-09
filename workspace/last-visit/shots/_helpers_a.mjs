// helpers for Builder A shots (S13-S30): cold false-memory grade, drawn paper hands that WRAP a prop, blurred foreground blobs.
import { createCanvas } from '@napi-rs/canvas';
export { step, bump, smooth, lerp, settle, fidget, blendPose, clamp, pathWalker } from '../lib/acting.mjs';
/** cold desaturated false-memory look (the one tint change of the reel): call after everything is drawn */
export function coldGrade(R, k = 1) {
  const { ctx, W, H } = R; ctx.save();
  ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = 0.62 * k; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.55 * k; ctx.fillStyle = '#6E8FB8'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(10,20,50,0)'); g.addColorStop(1, `rgba(10,20,50,${0.5 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
/** soft blurred foreground blob (cup rim, sugar bowl, fruit bowl) */
export function fgBlob(R, draw, blur = 7) {
  const { ctx, W, H } = R; const c = createCanvas(W, H), x = c.getContext('2d'); draw(x, W, H);
  ctx.save(); ctx.filter = `blur(${(blur * W / 540).toFixed(1)}px)`; ctx.drawImage(c, 0, 0); ctx.filter = 'none'; ctx.restore();
}
/** a paper hand at world point (wx,wy,wz): palm + 4 fingers that curl round `grip` (a pixel-space unit direction) + thumb. ang rotates in screen space. */
export function paperHand(R, [wx, wy, wz], { ang = 0, skin = '#EDBB96', size = 0.05, curl = 1, shade = '#B98A68' } = {}) {
  const p = R.cam.project(wx, wy, wz); if (!p.visible) return; const { ctx } = R, s = p.scale * size;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang); ctx.lineWidth = Math.max(1.2, s * 0.06); ctx.strokeStyle = shade; ctx.fillStyle = skin;
  // forearm
  ctx.beginPath(); ctx.roundRect(-s * 0.7, s * 0.4, s * 1.4, s * 3.4, s * 0.5); ctx.fill(); ctx.stroke();
  // palm
  ctx.beginPath(); ctx.ellipse(0, 0, s * 1.15, s * 1.0, 0, 0, 7); ctx.fill(); ctx.stroke();
  // four fingers, curling over the prop edge (they bend back toward the palm by `curl`)
  for (let i = 0; i < 4; i++) { const fx = -s * 0.85 + i * s * 0.57, fl = s * (1.15 - 0.1 * Math.abs(i - 1.5)), bend = curl * s * 0.5;
    ctx.beginPath(); ctx.moveTo(fx - s * 0.24, -s * 0.5); ctx.quadraticCurveTo(fx - s * 0.26, -s * 0.5 - fl, fx + bend * 0.2, -s * 0.5 - fl - bend * 0.3); ctx.quadraticCurveTo(fx + s * 0.26, -s * 0.5 - fl, fx + s * 0.24, -s * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // thumb
  ctx.beginPath(); ctx.ellipse(s * 1.05, -s * 0.1, s * 0.34, s * 0.85, -0.7, 0, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
}
export const SKIN = { boy: '#EDBB96', lily: '#F3C9A6', mom: '#EBB48E', dad: '#D9A07C' };
