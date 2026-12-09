// LILY (7): cherry-red A-line puffer, cream pom-pom beanie, black sideways braids with red ribbons, wine mittens. Big head, short legs, round cheeks.
import { shade, paintEdge } from '../lib/rig.mjs';
import { hang, seams, ringBox } from './_parts.mjs';
const RED = '#D7263D', CREAM = '#F2E6CF', WINE = '#7A2B3A';
export const lily = {
  id: 'lily', h: 1.2, reflects: true, age: 7, armK: 0.9,
  prop: { ankle: 0.045, legLen: 0.4, torso: 0.33, neck: 0.025, headH: 0.29, headW: 1.0, shHalf: 0.145, hipHalf: 0.085, upperArm: 0.2, foreArm: 0.19, armR: 0.052, legR: 0.062, handR: 0.055, footLen: 0.16 },
  col: { skin: '#EDBE9C', skinShade: '#D6A07F', cloth: RED, sleeve: RED, pants: '#34304D', boots: '#5a3a30', glove: WINE, cuff: CREAM, hair: '#181012' },
  face: { eye: 0.25, lash: true, gap: true, jaw: 0.78, sep: 0.4, eyeY: 0.13, iris: '#3a2418', brow: '#181012', browW: 0.0085 },
  torso: [ { y: -0.27, wx: 0.265, wz: 0.19, sway: 1 }, { y: -0.1, wx: 0.23, wz: 0.175, sway: 0.5 }, { y: 0.06, wx: 0.2, wz: 0.16 }, { y: 0.24, wx: 0.195, wz: 0.15 }, { y: 0.34, wx: 0.17, wz: 0.12 } ],
  torsoDetail(ctx, { ring, s, facing, side }) {
    const b = ringBox(ring); seams(ctx, ring, s, shade(RED, 0.72), 5, b.y0 + s * 0.05, b.y1 - s * 0.02);
    ctx.save(); ctx.strokeStyle = shade(RED, 0.6); ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.moveTo(b.x0 + (b.x1 - b.x0) * 0.04, b.y1 - s * 0.01); ctx.lineTo(b.x1 - (b.x1 - b.x0) * 0.04, b.y1 - s * 0.01); ctx.stroke();
    if (facing > 0.1) { const cx = (b.x0 + b.x1) / 2 + side * (b.x1 - b.x0) * 0.25; ctx.strokeStyle = shade(RED, 0.55); ctx.lineWidth = s * 0.005; ctx.beginPath(); ctx.moveTo(cx, b.y0 + s * 0.05); ctx.lineTo(cx, b.y1); ctx.stroke(); for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + k * (b.x1 - b.x0) * 0.1, b.y0 + (b.y1 - b.y0) * 0.35, s * 0.012, 0, 7); ctx.fillStyle = CREAM; ctx.fill(); } }
    ctx.restore();
  },
  drawNeckWear(ctx, { sk, pr, s, phase, pose }) { if (phase !== 'back') return; const nb = pr(sk.neckBase), f = Math.abs(Math.cos(sk.yaw)); ctx.beginPath(); ctx.ellipse(nb.x, nb.y + s * 0.01, s * (0.075 + 0.04 * f), s * 0.04, 0, 0, 7); paintEdge(ctx, CREAM, s, shade(CREAM, 0.75)); },
  drawHairBack({ ctx, rx, ry, s, sec, cs, sn }) {
    ctx.beginPath(); ctx.ellipse(0, -ry * 0.05, rx * 1.03, ry * 1.0, 0, 0, 7); ctx.fillStyle = '#181012'; ctx.fill();
    const sw = (sec.lx || 0) * 1.2, wide = Math.abs(cs);
    for (const sd of [-1, 1]) { // braids stick out sideways then hang, swinging; red ribbon at the end
      const x = sd * rx * (0.92 * wide + 0.15), y = ry * 0.1; ctx.save(); ctx.translate(x, y); ctx.rotate(sd * 0.32 + sw);
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, i * ry * 0.34, rx * 0.15, ry * 0.2, 0, 0, 7); paintEdge(ctx, '#201418', s, '#0a0608'); }
      ctx.beginPath(); ctx.ellipse(0, ry * 1.28, rx * 0.2, ry * 0.1, 0, 0, 7); ctx.fillStyle = RED; ctx.fill(); ctx.restore();
    }
  },
  drawHairFront({ ctx, rx, ry, cs, sn, back }) { if (back) { ctx.beginPath(); ctx.ellipse(0, -ry * 0.05, rx * 1.0, ry * 0.98, 0, 0, 7); ctx.fillStyle = '#181012'; ctx.fill(); return; } ctx.beginPath(); ctx.moveTo(-rx * 0.98, -ry * 0.2); ctx.quadraticCurveTo(-rx * 0.3 + sn * rx * 0.3, -ry * 0.55, rx * 0.1 + sn * rx * 0.3, -ry * 0.2); ctx.quadraticCurveTo(rx * 0.5 + sn * rx * 0.3, -ry * 0.5, rx * 0.98, -ry * 0.2); ctx.lineTo(rx, -ry * 0.6); ctx.lineTo(-rx, -ry * 0.6); ctx.closePath(); ctx.fillStyle = '#181012'; ctx.fill(); },
  drawHat({ ctx, rx, ry, s, sec }) {
    ctx.beginPath(); ctx.ellipse(0, -ry * 0.45, rx * 1.05, ry * 0.68, 0, Math.PI, 0); ctx.lineTo(rx * 1.05, -ry * 0.3); ctx.lineTo(-rx * 1.05, -ry * 0.3); ctx.closePath(); paintEdge(ctx, CREAM, s, shade(CREAM, 0.78));
    ctx.beginPath(); ctx.roundRect(-rx * 1.07, -ry * 0.43, rx * 2.14, ry * 0.2, ry * 0.1); paintEdge(ctx, shade(CREAM, 0.94), s, shade(CREAM, 0.7));
    const py = -ry * 1.12 - Math.max(0, (sec.ly || 0)) * ry * 0.15, px = (sec.lx || 0) * rx * 0.5;
    ctx.beginPath(); ctx.arc(px, py, rx * 0.26, 0, 7); paintEdge(ctx, shade(CREAM, 1.02), s, shade(CREAM, 0.72));
    ctx.strokeStyle = shade(CREAM, 0.85); ctx.lineWidth = Math.max(0.8, s * 0.004); for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * rx * 0.1 + px, py - rx * 0.2); ctx.lineTo(i * rx * 0.1 + px, py + rx * 0.2); ctx.stroke(); }
  },
};
