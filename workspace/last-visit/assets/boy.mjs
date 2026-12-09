// THE BOY (narrator, 12): deep teal-ink parka, long mustard scarf, grey ear-flap hat. Fingerless teal gloves. No reflection on ice (the clue).
import { shade, paintEdge, drawBackHead } from '../lib/rig.mjs';
import { hang, seams, ringBox } from './_parts.mjs';
const SKIN_B = '#D9A57F', TEAL = '#1F5F6B', MUST = '#E3A21A', HAT = '#B4623A', HAIR = '#4A382B';
export const boy = {
  id: 'boy', h: 1.5, reflects: false, age: 12,
  prop: { ankle: 0.05, legLen: 0.56, torso: 0.45, neck: 0.03, headH: 0.31, headW: 0.95, shHalf: 0.2, hipHalf: 0.1, upperArm: 0.27, foreArm: 0.26, armR: 0.05, legR: 0.072, handR: 0.048, footLen: 0.2 },
  col: { skin: '#D99D6E', skinShade: '#BE8359', cloth: TEAL, sleeve: TEAL, pants: '#2B3340', boots: '#4A3426', glove: '#2E7480', cuff: '#173F49', hair: '#1c1412', scarf: MUST },
  face: { eye: 0.215, sep: 0.4, eyeY: 0.12, iris: '#3b2417', brow: '#1c1412', browW: 0.009 },
  torso: [
    { y: -0.13, wx: 0.255, wz: 0.175 }, { y: 0.02, wx: 0.245, wz: 0.17, sway: 0.0 }, { y: 0.22, wx: 0.235, wz: 0.16 }, { y: 0.4, wx: 0.255, wz: 0.155 }, { y: 0.49, wx: 0.2, wz: 0.12 },
  ],
  torsoDetail(ctx, { ring, s, facing, side, C }) {
    const b = ringBox(ring), cx = (b.x0 + b.x1) / 2 + side * (b.x1 - b.x0) * 0.25, w = b.x1 - b.x0;
    // hem band
    ctx.save(); ctx.strokeStyle = shade(TEAL, 0.62); ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.moveTo(b.x0 + w * 0.05, b.y1 - s * 0.03); ctx.lineTo(b.x1 - w * 0.05, b.y1 - s * 0.03); ctx.stroke();
    if (facing > 0.1) { // zip + two chest pockets with lighter flaps
      ctx.strokeStyle = shade(TEAL, 0.55); ctx.lineWidth = s * 0.006; ctx.beginPath(); ctx.moveTo(cx, b.y0 + s * 0.06); ctx.lineTo(cx, b.y1 - s * 0.02); ctx.stroke();
      for (const sd of [-1, 1]) { const px = cx + sd * w * 0.24 * facing, py = b.y0 + (b.y1 - b.y0) * 0.55; ctx.beginPath(); ctx.roundRect(px - w * 0.1 * facing, py, w * 0.2 * facing, s * 0.07, s * 0.012); ctx.fillStyle = shade(TEAL, 1.18); ctx.fill(); ctx.strokeStyle = shade(TEAL, 0.62); ctx.lineWidth = s * 0.004; ctx.stroke(); }
    } else { ctx.beginPath(); ctx.roundRect(b.x0 + w * 0.3, b.y0 + (b.y1 - b.y0) * 0.5, w * 0.4, s * 0.06, s * 0.01); ctx.fillStyle = shade(TEAL, 1.12); ctx.fill(); }
    ctx.restore();
  },
  drawNeckWear(ctx, { sk, pr, s, pose, phase }) {
    const nb = pr(sk.neckBase), sec = pose.sec || {}, facing = Math.cos(sk.yaw);
    const tailFront = facing > -0.2; // tail hangs over the front-left chest when we see his front, down the back otherwise
    // collar ring (scarf wrap) is drawn in the BACK pass (behind the chin); the tail hangs in front when we see his front
    if (phase === 'back') { collar(); if (!tailFront) tail(1); return; }
    if (tailFront) tail(0);
    return;
    function collar() { ctx.beginPath(); ctx.ellipse(nb.x, nb.y + s * 0.012, s * (0.095 + 0.03 * Math.abs(facing)), s * 0.05, 0, 0, 7); paintEdge(ctx, MUST, s, shade(MUST, 0.7));
    ctx.beginPath(); ctx.ellipse(nb.x - s * 0.02, nb.y + s * 0.02, s * 0.06, s * 0.03, 0, 0, 7); ctx.fillStyle = shade(MUST, 1.1); ctx.fill(); }
    function tail(back) {
      const lag = (sec.lx || 0), sw = lag * 0.9 + (sec.wind || 0);
      const ox = nb.x + s * (back ? 0.0 : 0.075) * (1) + Math.sin(sk.yaw) * s * 0.04, oy = nb.y + s * 0.03, len = s * 0.42, w = s * 0.075;
      ctx.save(); ctx.translate(ox, oy); ctx.rotate(sw);
      ctx.beginPath(); ctx.moveTo(-w / 2, 0);
      const wave = Math.sin((sec.ph || 0) * 6) * s * 0.012;
      ctx.bezierCurveTo(-w / 2 + wave, len * 0.35, -w / 2 - wave, len * 0.7, -w / 2 + wave * 0.5, len);
      ctx.lineTo(w / 2 + wave * 0.5, len); ctx.bezierCurveTo(w / 2 - wave, len * 0.7, w / 2 + wave, len * 0.35, w / 2, 0); ctx.closePath();
      paintEdge(ctx, MUST, s, shade(MUST, 0.7));
      ctx.strokeStyle = shade(MUST, 0.8); ctx.lineWidth = Math.max(1, s * 0.01);
      for (let i = 0; i < 3; i++) { const yy = len * (0.45 + i * 0.14); ctx.beginPath(); ctx.moveTo(-w / 2 + wave * 0.5, yy); ctx.lineTo(w / 2 + wave * 0.5, yy); ctx.stroke(); }
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * w / 5 + wave * 0.5, len); ctx.lineTo(i * w / 5 + wave * 0.5 + 1, len + s * 0.03); ctx.stroke(); }
      ctx.restore();
    }
  },
  drawHairBack({ ctx, rx, ry, s, back, cs }) { ctx.beginPath(); ctx.ellipse(0, -ry * 0.05, rx * 1.02, ry * 1.0, 0, 0, 7); ctx.fillStyle = '#34261c'; ctx.fill(); },
  drawHairFront({ ctx, rx, ry, s, cs, sn, back }) {
    if (back) { drawBackHead(ctx, { rx, ry, s, col: HAIR, skin: SKIN_B }); return; }
    ctx.beginPath(); ctx.moveTo(-rx * 0.95, -ry * 0.25); ctx.quadraticCurveTo(-rx * 0.4 + sn * rx * 0.2, -ry * 0.45, 0 + sn * rx * 0.3, -ry * 0.28); ctx.quadraticCurveTo(rx * 0.45 + sn * rx * 0.2, -ry * 0.5, rx * 0.95, -ry * 0.25); ctx.lineTo(rx * 0.95, -ry * 0.55); ctx.lineTo(-rx * 0.95, -ry * 0.55); ctx.closePath(); ctx.fillStyle = '#1c1412'; ctx.fill();
  },
  drawHat({ ctx, rx, ry, s, cs, sn, sec, back }) {
    // knitted wool earflap hat (rust): soft dome with rib lines, a folded rib band (no hard rim), a fluffy pom, soft flaps with braided ties
    const D = shade(HAT, 0.74), L = shade(HAT, 1.22);
    ctx.beginPath(); ctx.ellipse(0, -ry * 0.42, rx * 1.1, ry * 0.72, 0, Math.PI, 0); ctx.lineTo(rx * 1.1, -ry * 0.3); ctx.lineTo(-rx * 1.1, -ry * 0.3); ctx.closePath(); paintEdge(ctx, HAT, s, D);
    ctx.save(); ctx.clip(); ctx.strokeStyle = D; ctx.globalAlpha = 0.45; ctx.lineWidth = Math.max(1, s * 0.0045); for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * rx * 0.22 * Math.abs(cs) - sn * rx * 0.1, -ry * 1.15); ctx.quadraticCurveTo(i * rx * 0.3, -ry * 0.7, i * rx * 0.2 * Math.abs(cs) + i * rx * 0.07, -ry * 0.3); ctx.stroke(); } ctx.globalAlpha = 0.5; ctx.strokeStyle = L; ctx.lineWidth = Math.max(1.4, s * 0.008); ctx.beginPath(); ctx.arc(-rx * 0.15, -ry * 0.3, rx * 0.8, Math.PI * 1.18, Math.PI * 1.5); ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.roundRect(-rx * 1.14, -ry * 0.46, rx * 2.28, ry * 0.26, ry * 0.13); paintEdge(ctx, shade(HAT, 0.94), s, D); // folded rib band, rounded
    ctx.save(); ctx.beginPath(); ctx.roundRect(-rx * 1.14, -ry * 0.46, rx * 2.28, ry * 0.26, ry * 0.13); ctx.clip(); ctx.strokeStyle = D; ctx.globalAlpha = 0.5; ctx.lineWidth = Math.max(1, s * 0.004); for (let i = -9; i <= 9; i++) { const x = i * rx * 0.12; ctx.beginPath(); ctx.moveTo(x, -ry * 0.46); ctx.lineTo(x, -ry * 0.2); ctx.stroke(); } ctx.restore();
    // soft pom: a cluster of fluffy dots
    for (let i = 0; i < 9; i++) { const a = i * 0.7, r = rx * 0.17; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.7, -ry * 1.2 + Math.sin(a) * r * 0.7, r * 0.8, 0, 7); ctx.fillStyle = shade(HAT, i % 2 ? 1.18 : 1.05); ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, -ry * 1.2, rx * 0.14, 0, 7); ctx.fillStyle = shade(HAT, 1.3); ctx.fill();
    const flapA = (sec.lx || 0) * 1.1, wide = Math.abs(cs), face = sn > 0 ? 1 : -1, out = sec.flapOut || 0;
    for (const sd of [-1, 1]) {
      if (sd === face && Math.abs(sn) > 0.45) continue; // the face-side flap hides behind the head in profile
      const x = sd * rx * (0.95 * wide + 0.1) + (sd === -face ? sd * rx * 0.1 * Math.abs(sn) : 0) + sd * rx * 0.22 * out, ang = sd * 0.07 + flapA + sd * 0.55 * out;
      ctx.save(); ctx.translate(x, -ry * 0.25); ctx.rotate(ang); const w = rx * 0.5, len = ry * 0.95;
      ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.quadraticCurveTo(w * 0.52, len * 0.75, 0, len * 0.98); ctx.quadraticCurveTo(-w * 0.52, len * 0.75, -w / 2, 0); ctx.closePath(); paintEdge(ctx, shade(HAT, 0.96), s, D);
      ctx.save(); ctx.clip(); ctx.strokeStyle = D; ctx.globalAlpha = 0.45; ctx.lineWidth = Math.max(1, s * 0.004); for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * w * 0.18, 0); ctx.lineTo(i * w * 0.14, len); ctx.stroke(); } ctx.restore();
      // braided tie hanging from the tip, ending in a small knot
      ctx.strokeStyle = shade(HAT, 0.8); ctx.lineWidth = Math.max(1.6, s * 0.009); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, len * 0.95); ctx.quadraticCurveTo(w * 0.1, len * 1.15, 0, len * 1.3); ctx.stroke(); ctx.beginPath(); ctx.arc(0, len * 1.33, rx * 0.07, 0, 7); ctx.fillStyle = shade(HAT, 1.1); ctx.fill(); ctx.restore();
    }
  },
};
