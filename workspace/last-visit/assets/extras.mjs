// EXTRAS: 4 body templates (adult m, adult f, child, elder; toddler is a small child) with flat 2-tone colours and dot faces. extra(kind, {coat, pants, skin, hair})
import { shade } from '../lib/rig.mjs';
const T = {
  m:  { h: 1.74, prop: { ankle: 0.05, legLen: 0.84, torso: 0.52, neck: 0.045, headH: 0.235, headW: 0.84, shHalf: 0.23, hipHalf: 0.11, upperArm: 0.3, foreArm: 0.27, armR: 0.05, legR: 0.07, handR: 0.045, footLen: 0.25 }, tor: [[-0.05, 0.2, 0.14], [0.15, 0.22, 0.15], [0.35, 0.27, 0.16], [0.5, 0.29, 0.14], [0.55, 0.22, 0.11]] },
  f:  { h: 1.6, prop: { ankle: 0.05, legLen: 0.76, torso: 0.48, neck: 0.04, headH: 0.225, headW: 0.84, shHalf: 0.16, hipHalf: 0.1, upperArm: 0.27, foreArm: 0.25, armR: 0.036, legR: 0.058, handR: 0.034, footLen: 0.21 }, tor: [[-0.35, 0.2, 0.14], [0, 0.19, 0.14], [0.2, 0.14, 0.11], [0.34, 0.16, 0.13], [0.46, 0.165, 0.11], [0.5, 0.14, 0.09]] },
  child: { h: 1.15, prop: { ankle: 0.045, legLen: 0.38, torso: 0.32, neck: 0.025, headH: 0.28, headW: 1.0, shHalf: 0.14, hipHalf: 0.08, upperArm: 0.19, foreArm: 0.18, armR: 0.05, legR: 0.06, handR: 0.05, footLen: 0.15 }, tor: [[-0.05, 0.17, 0.14], [0.12, 0.18, 0.14], [0.28, 0.17, 0.13], [0.33, 0.14, 0.11]] },
  toddler: { h: 0.9, prop: { ankle: 0.04, legLen: 0.27, torso: 0.26, neck: 0.02, headH: 0.27, headW: 1.08, shHalf: 0.115, hipHalf: 0.07, upperArm: 0.15, foreArm: 0.14, armR: 0.045, legR: 0.055, handR: 0.048, footLen: 0.13 }, tor: [[-0.05, 0.15, 0.13], [0.1, 0.16, 0.13], [0.22, 0.15, 0.12], [0.27, 0.13, 0.1]] },
  elder: { h: 1.58, prop: { ankle: 0.05, legLen: 0.74, torso: 0.48, neck: 0.04, headH: 0.23, headW: 0.86, shHalf: 0.19, hipHalf: 0.105, upperArm: 0.27, foreArm: 0.25, armR: 0.042, legR: 0.062, handR: 0.04, footLen: 0.22 }, tor: [[-0.1, 0.2, 0.15], [0.15, 0.21, 0.16], [0.35, 0.24, 0.16], [0.46, 0.22, 0.13], [0.5, 0.17, 0.11]], hunch: 0.12 },
};
export function extra(kind, { coat = '#C06A4A', pants = '#4C4C60', skin = '#D9A47C', hair = '#2a2020', id, style = null } = {}) {
  const t = T[kind];
  return {
    id: id || `x_${kind}`, h: t.h, reflects: true, extra: true, kind, hunch: t.hunch || 0,
    prop: t.prop, col: { skin, skinShade: shade(skin, 0.86), cloth: coat, sleeve: coat, pants, boots: '#3a2c28', hair },
    face: { eye: kind === 'toddler' ? 0.25 : kind === 'child' ? 0.21 : 0.16, sep: 0.4, eyeY: kind === 'toddler' || kind === 'child' ? 0.14 : 0.1, iris: '#2a1a14', brow: hair, browW: 0.007, lash: kind === 'f', jaw: kind === 'toddler' ? 0.75 : 0.86 },
    torso: t.tor.map(([y, wx, wz]) => ({ y, wx, wz })),
    drawHairBack({ ctx, rx, ry }) { ctx.beginPath(); ctx.ellipse(0, -ry * 0.07, rx * 1.02, ry, 0, 0, 7); ctx.fillStyle = kind === 'elder' ? '#D8D4D0' : hair; ctx.fill(); },
    drawHairFront({ ctx, rx, ry, sn, back }) {
      const hc = kind === 'elder' ? '#D8D4D0' : hair;
      if ((kind === 'toddler' || kind === 'child') && !back) { // fringe swoop + little tuft (never a flat black bowl)
        ctx.beginPath(); ctx.moveTo(-rx, -ry * 0.18); ctx.bezierCurveTo(-rx * 0.6, -ry * 0.62, -rx * 0.1 + sn * rx * 0.2, -ry * 0.5, rx * 0.15 + sn * rx * 0.3, -ry * 0.34); ctx.bezierCurveTo(rx * 0.5, -ry * 0.55, rx * 0.8, -ry * 0.4, rx, -ry * 0.18); ctx.lineTo(rx, -ry * 0.9); ctx.lineTo(-rx, -ry * 0.9); ctx.closePath(); ctx.fillStyle = hc; ctx.fill();
        ctx.beginPath(); ctx.ellipse(sn * rx * 0.1, -ry * 1.0, rx * 0.16, ry * 0.2, 0.3, 0, 7); ctx.fill(); return; }
      ctx.beginPath(); ctx.moveTo(-rx, -ry * 0.1); ctx.quadraticCurveTo(0 + sn * rx * 0.2, -ry * 0.7, rx, -ry * 0.1); ctx.lineTo(rx, -ry * 0.8); ctx.lineTo(-rx, -ry * 0.8); ctx.closePath(); ctx.fillStyle = hc; ctx.fill(); },
  };
}
