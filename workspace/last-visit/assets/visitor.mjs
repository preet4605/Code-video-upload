// VISITOR icon: faceless adult-height cut-paper figure, flat warm-grey #E8D9C4, amber rim + embers (use drawActor visit:1). Gender-neutral long coat and brimmed hat.
import { shade, paintEdge } from '../lib/rig.mjs';
const PAPER = '#E8D9C4';
export const visitor = {
  id: 'visitor', h: 1.75, reflects: false, age: 40,
  prop: { ankle: 0.05, legLen: 0.82, torso: 0.52, neck: 0.04, headH: 0.235, headW: 0.84, shHalf: 0.2, hipHalf: 0.105, upperArm: 0.3, foreArm: 0.27, armR: 0.05, legR: 0.068, handR: 0.044, footLen: 0.24 },
  col: { skin: '#E4D3BC', skinShade: '#CDBBA2', cloth: PAPER, sleeve: PAPER, pants: '#D9C8B0', boots: '#BBA98F', glove: '#E4D3BC', hair: '#CDBBA2' },
  face: { eye: 0, sep: 0 }, faceless: true,
  torso: [ { y: -0.5, wx: 0.24, wz: 0.16, sway: 1 }, { y: -0.2, wx: 0.225, wz: 0.155, sway: 0.6 }, { y: 0.1, wx: 0.215, wz: 0.15 }, { y: 0.34, wx: 0.225, wz: 0.145 }, { y: 0.5, wx: 0.235, wz: 0.13 }, { y: 0.56, wx: 0.19, wz: 0.11 } ],
  torsoDetail(ctx, { ring, s, facing, side }) { if (facing > 0.1) { const xs = ring.map((p) => p.x), ys = ring.map((p) => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2 + side * (x1 - x0) * 0.2; ctx.strokeStyle = shade(PAPER, 0.8); ctx.lineWidth = s * 0.006; ctx.beginPath(); ctx.moveTo(cx, y0 + s * 0.05); ctx.lineTo(cx, y1); ctx.stroke(); ctx.fillStyle = shade(PAPER, 0.9); for (const k of [0.3, 0.5, 0.7]) { ctx.beginPath(); ctx.arc(cx + (x1 - x0) * 0.06, y0 + (y1 - y0) * k, s * 0.008, 0, 7); ctx.fill(); } } },
  drawHairBack({ ctx, rx, ry }) { ctx.beginPath(); ctx.ellipse(0, -ry * 0.05, rx * 1.02, ry, 0, 0, 7); ctx.fillStyle = shade(PAPER, 0.88); ctx.fill(); },
  drawHairFront() {},
  drawHat({ ctx, rx, ry, s }) { ctx.beginPath(); ctx.ellipse(0, -ry * 0.36, rx * 1.7, ry * 0.2, 0, 0, 7); paintEdge(ctx, shade(PAPER, 0.92), s, shade(PAPER, 0.7)); ctx.beginPath(); ctx.ellipse(0, -ry * 0.6, rx * 0.95, ry * 0.62, 0, Math.PI, 0); ctx.lineTo(rx * 0.95, -ry * 0.38); ctx.lineTo(-rx * 0.95, -ry * 0.38); ctx.closePath(); paintEdge(ctx, PAPER, s, shade(PAPER, 0.7)); },
};
