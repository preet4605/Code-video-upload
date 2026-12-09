// THE BOY (narrator, 12): deep teal-ink parka, long mustard scarf, grey ear-flap hat. Fingerless teal gloves. No reflection on ice (the clue).
import { shade, paintEdge } from '../lib/rig.mjs';
import { hang, seams, ringBox } from './_parts.mjs';
const TEAL = '#1F5F6B', MUST = '#E3A21A', HAT = '#9AA3A8';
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
  drawHairBack({ ctx, rx, ry, s, back, cs }) { ctx.beginPath(); ctx.ellipse(0, -ry * 0.05, rx * 1.02, ry * 1.0, 0, 0, 7); ctx.fillStyle = '#1c1412'; ctx.fill(); },
  drawHairFront({ ctx, rx, ry, s, cs, sn, back }) {
    if (back) { ctx.beginPath(); ctx.ellipse(0, -ry * 0.05, rx * 1.0, ry * 0.98, 0, 0, 7); ctx.fillStyle = '#1c1412'; ctx.fill(); return; }
    ctx.beginPath(); ctx.moveTo(-rx * 0.95, -ry * 0.25); ctx.quadraticCurveTo(-rx * 0.4 + sn * rx * 0.2, -ry * 0.45, 0 + sn * rx * 0.3, -ry * 0.28); ctx.quadraticCurveTo(rx * 0.45 + sn * rx * 0.2, -ry * 0.5, rx * 0.95, -ry * 0.25); ctx.lineTo(rx * 0.95, -ry * 0.55); ctx.lineTo(-rx * 0.95, -ry * 0.55); ctx.closePath(); ctx.fillStyle = '#1c1412'; ctx.fill();
  },
  drawHat({ ctx, rx, ry, s, cs, sn, sec, back }) {
    // grey wool ear-flap hat: dome + band + flaps that swing
    ctx.beginPath(); ctx.ellipse(0, -ry * 0.42, rx * 1.1, ry * 0.7, 0, Math.PI, 0); ctx.lineTo(rx * 1.1, -ry * 0.3); ctx.lineTo(-rx * 1.1, -ry * 0.3); ctx.closePath(); paintEdge(ctx, HAT, s, shade(HAT, 0.72));
    ctx.beginPath(); ctx.roundRect(-rx * 1.12, -ry * 0.42, rx * 2.24, ry * 0.2, ry * 0.08); paintEdge(ctx, shade(HAT, 0.85), s, shade(HAT, 0.6));
    ctx.beginPath(); ctx.arc(0, -ry * 1.13, rx * 0.12, 0, 7); ctx.fillStyle = shade(HAT, 1.12); ctx.fill();
    const flapA = (sec.lx || 0) * 1.1, wide = Math.abs(cs);
    for (const sd of [-1, 1]) {
      const face = sn > 0 ? 1 : -1, out = sec.flapOut || 0; // the flap on the FACE side hides behind the head once he turns (it used to hang over the eye/nose in profile); sec.flapOut 0..1 swings the near flap outward
      if (sd === face && Math.abs(sn) > 0.45) continue;
      const x = sd * rx * (0.95 * wide + 0.1) - (sd === -face ? sd * rx * 0.1 * Math.abs(sn) * -1 : 0) + sd * rx * 0.22 * out;
      hang(ctx, x, -ry * 0.25, ry * 1.05, rx * 0.5, sd * 0.07 + flapA + sd * 0.55 * out, shade(HAT, 0.92), s, 0.75);
      ctx.beginPath(); ctx.arc(x + Math.sin(flapA + sd * 0.55 * out) * ry * 1.0, -ry * 0.25 + ry * 1.0, rx * 0.12, 0, 7); ctx.fillStyle = shade(HAT, 0.8); ctx.fill();
    }
  },
};
