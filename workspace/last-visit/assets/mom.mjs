// MOM: plum cardigan, cream apron, sage shawl, hair bun, bangles, flour on the thumb. Curvy: bust, waist, hips; slim sloped shoulders.
import { shade, paintEdge, mixc } from '../lib/rig.mjs';
import { ringBox } from './_parts.mjs';
const PLUM = '#7A3E65', APRON = '#F3E7D0', SAGE = '#8BA888';
export const mom = {
  id: 'mom', h: 1.65, reflects: true, age: 34,
  prop: { ankle: 0.05, legLen: 0.78, torso: 0.5, neck: 0.045, headH: 0.235, headW: 0.84, shHalf: 0.17, hipHalf: 0.105, upperArm: 0.29, foreArm: 0.26, armR: 0.037, legR: 0.062, handR: 0.036, footLen: 0.22 },
  col: { skin: '#E0A987', skinShade: '#C58F70', cloth: PLUM, sleeve: PLUM, pants: '#4A3C50', boots: '#3a2a2a', cuff: '#E3C06A', hair: '#2a1a16' },
  face: { eye: 0.205, lash: true, jaw: 0.8, sep: 0.42, eyeY: 0.1, iris: '#3b2417', brow: '#2a1a16', browW: 0.0075 },
  torso: [ { y: -0.44, wx: 0.2, wz: 0.15, sway: 1 }, { y: -0.2, wx: 0.205, wz: 0.145, sway: 0.6 }, { y: 0.0, wx: 0.2, wz: 0.145 }, { y: 0.19, wx: 0.15, wz: 0.115 }, { y: 0.35, wx: 0.168, wz: 0.135, zc: 0.03 }, { y: 0.45, wx: 0.175, wz: 0.115 }, { y: 0.52, wx: 0.15, wz: 0.09 } ],
  torsoDetail(ctx, { ring, s, facing, side, C }) {
    const b = ringBox(ring), cx = (b.x0 + b.x1) / 2 + side * (b.x1 - b.x0) * 0.2, w = b.x1 - b.x0, h = b.y1 - b.y0;
    // skirt part below the hip is the same plum dress; apron panel on the front
    if (facing > 0.05) { ctx.beginPath(); ctx.moveTo(cx - w * 0.2 * facing, b.y0 + h * 0.52); ctx.lineTo(cx + w * 0.2 * facing, b.y0 + h * 0.52); ctx.lineTo(cx + w * 0.3 * facing, b.y1 - h * 0.1); ctx.lineTo(cx - w * 0.3 * facing, b.y1 - h * 0.1); ctx.closePath(); paintEdge(ctx, APRON, s, shade(APRON, 0.8)); ctx.beginPath(); ctx.roundRect(cx - w * 0.12 * facing, b.y0 + h * 0.66, w * 0.24 * facing, h * 0.1, 3); ctx.fillStyle = shade(APRON, 0.93); ctx.fill(); ctx.strokeStyle = shade(APRON, 0.7); ctx.lineWidth = s * 0.004; ctx.stroke();
      ctx.strokeStyle = shade(PLUM, 0.65); ctx.lineWidth = s * 0.006; ctx.beginPath(); ctx.moveTo(cx, b.y0 + h * 0.08); ctx.lineTo(cx, b.y0 + h * 0.52); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(b.x0 + w * 0.25, b.y0 + h * 0.5); ctx.lineTo(b.x1 - w * 0.25, b.y0 + h * 0.5); ctx.lineTo(b.x1 - w * 0.2, b.y0 + h * 0.52); ctx.lineTo(b.x0 + w * 0.2, b.y0 + h * 0.52); ctx.fillStyle = APRON; ctx.fill(); }
  },
  drawNeckWear(ctx, { sk, pr, s, phase }) { if (phase !== 'front') return; const nb = pr(sk.neckBase), f = Math.abs(Math.cos(sk.yaw)); // sage shawl triangle over the shoulders
    ctx.beginPath(); ctx.moveTo(nb.x - s * (0.17 * f + 0.07), nb.y + s * 0.005); ctx.quadraticCurveTo(nb.x, nb.y - s * 0.03, nb.x + s * (0.17 * f + 0.07), nb.y + s * 0.005); ctx.lineTo(nb.x + s * 0.02 * f, nb.y + s * 0.2); ctx.lineTo(nb.x - s * 0.02 * f, nb.y + s * 0.2); ctx.closePath(); paintEdge(ctx, SAGE, s, shade(SAGE, 0.72)); },
  drawHairBack({ ctx, rx, ry, s, sec, cs, sn }) { const bx = -sn * rx * 0.0 + (sec.lx || 0) * rx * 0.3, by = -ry * 1.05; ctx.beginPath(); ctx.arc(bx, by, rx * 0.42, 0, 7); paintEdge(ctx, '#2a1a16', s, '#120a08'); ctx.beginPath(); ctx.arc(bx + rx * 0.1, by - rx * 0.1, rx * 0.12, 0, 7); ctx.fillStyle = '#4a3028'; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -ry * 0.05, rx * 1.03, ry * 1.0, 0, 0, 7); ctx.fillStyle = '#2a1a16'; ctx.fill(); },
  drawHairFront({ ctx, rx, ry, cs, sn, back }) { if (back) { ctx.beginPath(); ctx.ellipse(0, -ry * 0.05, rx * 1.0, ry * 0.98, 0, 0, 7); ctx.fillStyle = '#2a1a16'; ctx.fill(); return; } ctx.beginPath(); ctx.moveTo(-rx, -ry * 0.1); ctx.quadraticCurveTo(-rx * 0.5 + sn * rx * 0.2, -ry * 0.75, sn * rx * 0.25, -ry * 0.55); ctx.quadraticCurveTo(rx * 0.5 + sn * rx * 0.2, -ry * 0.75, rx, -ry * 0.1); ctx.lineTo(rx, -ry * 0.7); ctx.lineTo(-rx, -ry * 0.7); ctx.closePath(); ctx.fillStyle = '#2a1a16'; ctx.fill(); },
};
