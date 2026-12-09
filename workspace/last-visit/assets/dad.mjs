// DAD: rust sweater (rolled sleeves), loosened navy tie, charcoal trousers, moustache, no hat. Broad shoulders, V torso.
import { shade, paintEdge } from '../lib/rig.mjs';
import { ringBox } from './_parts.mjs';
const RUST = '#9C4B2E', TIE = '#3B4A6B';
export const dad = {
  id: 'dad', h: 1.8, reflects: true, age: 38, foreSkin: true,
  prop: { ankle: 0.055, legLen: 0.88, torso: 0.54, neck: 0.055, headH: 0.245, headW: 0.86, shHalf: 0.29, hipHalf: 0.115, upperArm: 0.31, foreArm: 0.28, armR: 0.058, legR: 0.078, handR: 0.05, footLen: 0.26 },
  col: { skin: '#C98E67', skinShade: '#AE7753', cloth: RUST, sleeve: RUST, pants: '#33353C', boots: '#2d2220', hair: '#1a1210' },
  face: { eye: 0.18, sep: 0.42, eyeY: 0.1, browK: 1.2, iris: '#2e1c12', brow: '#1a1210', browW: 0.011 },
  torso: [ { y: -0.06, wx: 0.2, wz: 0.15 }, { y: 0.12, wx: 0.225, wz: 0.16 }, { y: 0.32, wx: 0.28, wz: 0.17 }, { y: 0.48, wx: 0.34, wz: 0.16 }, { y: 0.56, wx: 0.28, wz: 0.12 } ],
  torsoDetail(ctx, { ring, s, facing, side }) {
    const b = ringBox(ring), cx = (b.x0 + b.x1) / 2 + side * (b.x1 - b.x0) * 0.22, w = b.x1 - b.x0, h = b.y1 - b.y0;
    ctx.save(); ctx.strokeStyle = shade(RUST, 0.62); ctx.lineWidth = s * 0.014; ctx.beginPath(); ctx.moveTo(b.x0 + w * 0.12, b.y1 - s * 0.012); ctx.lineTo(b.x1 - w * 0.12, b.y1 - s * 0.012); ctx.stroke();
    if (facing > 0.1) { ctx.beginPath(); ctx.moveTo(cx - w * 0.1 * facing, b.y0 + s * 0.02); ctx.lineTo(cx + w * 0.1 * facing, b.y0 + s * 0.02); ctx.lineTo(cx, b.y0 + h * 0.2); ctx.closePath(); ctx.fillStyle = '#E8DCC8'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - w * 0.035, b.y0 + h * 0.12); ctx.lineTo(cx + w * 0.035, b.y0 + h * 0.12); ctx.lineTo(cx + w * 0.05, b.y0 + h * 0.62); ctx.lineTo(cx, b.y0 + h * 0.7); ctx.lineTo(cx - w * 0.05, b.y0 + h * 0.62); ctx.closePath(); paintEdge(ctx, TIE, s, shade(TIE, 0.7)); }
    ctx.restore();
  },
  drawHairBack({ ctx, rx, ry }) { ctx.beginPath(); ctx.ellipse(0, -ry * 0.07, rx * 1.02, ry * 1.0, 0, 0, 7); ctx.fillStyle = '#1a1210'; ctx.fill(); },
  drawHairFront({ ctx, rx, ry, sn, back, s, cs }) { if (back) { ctx.beginPath(); ctx.ellipse(0, -ry * 0.07, rx * 1.0, ry * 0.97, 0, 0, 7); ctx.fillStyle = '#1a1210'; ctx.fill(); return; } ctx.beginPath(); ctx.moveTo(-rx, -ry * 0.1); ctx.quadraticCurveTo(-rx * 0.3 + sn * rx * 0.2, -ry * 0.55, sn * rx * 0.3, -ry * 0.42); ctx.quadraticCurveTo(rx * 0.4 + sn * rx * 0.2, -ry * 0.6, rx, -ry * 0.1); ctx.lineTo(rx, -ry * 0.75); ctx.lineTo(-rx, -ry * 0.75); ctx.closePath(); ctx.fillStyle = '#1a1210'; ctx.fill();
    // moustache + stubble
    const f = Math.abs(cs); if (f > 0.3) { ctx.beginPath(); const mx = sn * rx * 0.25, my = ry * 0.42; ctx.moveTo(mx - rx * 0.32 * f, my + ry * 0.04); ctx.quadraticCurveTo(mx, my - ry * 0.1, mx + rx * 0.32 * f, my + ry * 0.04); ctx.quadraticCurveTo(mx, my + ry * 0.1, mx - rx * 0.32 * f, my + ry * 0.04); ctx.fillStyle = '#1a1210'; ctx.fill(); } },
};
