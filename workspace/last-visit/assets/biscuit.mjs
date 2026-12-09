// BISCUIT the dog (tan beagle-ish, brown droopy ears, white blaze/chest/tail tip, 0.45 m at the shoulder). Not a rig: a side-view paper cut-out with a 3/4 or FRONT head.
// drawBiscuit(ctx, o): screen space, origin = ground under the body centre, s = px per metre.
//  o: { dir:+1|-1 (faces screen right/left), pose:'stand'|'sit'|'crouch'|'whimper'|'stare'|'walk', crouch 0..1 (belly to ground, "under the porch" crouch), earFlat 0..1, tail (wag angle rad),
//       tremble 0..1 (whimper shake), headTurn 0..1 (0 = profile, 1 = looks straight at camera), look:[x,y], eyeReflect: null | '#D7263D' (S39 red coat reflected in the eye), blink 0..1, t, walkPh }
import { shade, paintEdge } from '../lib/rig.mjs';
const TAN = '#C99A5B', EAR = '#7A4A2A', WHITE = '#F6EBD8', DARK = '#2A1A14';
export const BISCUIT = { id: 'biscuit', h: 0.45, len: 0.75 };
export function drawBiscuit(ctx, o) {
  const { x, y, s } = o, d = o.dir || 1, pose = o.pose || 'stand', t = o.t || 0;
  const cr = o.crouch ?? (pose === 'crouch' ? 1 : 0), sit = pose === 'sit' ? 1 : 0, wh = pose === 'whimper' ? 1 : 0;
  const trem = (o.tremble ?? wh * 0.8) * Math.sin(t * 38) * 0.006 * s, flat = o.earFlat ?? (wh || cr ? 1 : 0.15), turn = o.headTurn ?? (pose === 'stare' ? 1 : 0.0);
  const bodyH = 0.27 - 0.14 * cr - 0.04 * sit, bodyL = 0.36, legL = 0.19 - 0.12 * cr - 0.05 * sit;
  ctx.save(); ctx.translate(x + trem, y); ctx.scale(d, 1);
  const P = (u, v) => [u * s, -v * s];
  const body = (c) => { ctx.beginPath(); ctx.ellipse(0, -(legL + bodyH * 0.5) * s, bodyL * s, bodyH * 0.55 * s, 0, 0, 7); };
  // tail (behind): wag
  const tw = o.tail ?? (pose === 'stand' || pose === 'walk' ? 0.35 * Math.sin(t * 9) : 0.1 * Math.sin(t * 5)); { const [tx, ty] = P(-bodyL * 0.92, legL + bodyH * 0.6 - sit * 0.1); ctx.save(); ctx.translate(tx, ty); ctx.rotate(-0.8 + tw + cr * 0.9 + wh * 0.5 + sit * 0.3); ctx.beginPath(); ctx.moveTo(0, -0.03 * s); ctx.quadraticCurveTo(0.2 * s, -0.06 * s, 0.34 * s, 0); ctx.lineTo(0.34 * s, 0.035 * s); ctx.quadraticCurveTo(0.2 * s, 0.03 * s, 0, 0.03 * s); ctx.closePath(); paintEdge(ctx, shade(TAN, 0.95), s, shade(TAN, 0.7)); ctx.beginPath(); ctx.ellipse(0.33 * s, 0.005 * s, 0.05 * s, 0.025 * s, 0, 0, 7); ctx.fillStyle = WHITE; ctx.fill(); ctx.restore(); }
  // far legs, body, near legs
  const wp = o.walkPh ?? 0, legs = [[-0.24, 0.5, -1], [0.24, 0.5, -1], [-0.2, 0, 1], [0.28, 0, 1]];
  const leg = (lx, ph, nearSign) => { const sw = pose === 'walk' ? Math.sin((wp + ph) * 6.283) * 0.1 : 0; const [px, py] = P(lx + sw, legL + 0.02); ctx.beginPath(); ctx.roundRect(px - 0.032 * s, py, 0.064 * s, legL * s, 0.03 * s); paintEdge(ctx, nearSign < 0 ? shade(TAN, 0.82) : TAN, s, shade(TAN, 0.65)); ctx.beginPath(); ctx.ellipse(px + 0.015 * s, -0.012 * s - (sit ? 0 : 0), 0.05 * s, 0.026 * s, 0, 0, 7); ctx.fillStyle = WHITE; ctx.fill(); };
  for (const [lx, ph, ns] of legs.filter((l) => l[2] < 0)) leg(lx, ph, ns);
  body(); paintEdge(ctx, TAN, s, shade(TAN, 0.7));
  ctx.save(); body(); ctx.clip(); ctx.fillStyle = WHITE; ctx.beginPath(); ctx.ellipse(bodyL * 0.78 * s, -(legL + bodyH * 0.3) * s, 0.17 * s, 0.17 * s, 0, 0, 7); ctx.fill(); ctx.fillStyle = shade(TAN, 0.8); ctx.fillRect(-bodyL * s, -(legL + bodyH * 0.45) * s, bodyL * 2 * s, bodyH * 0.14 * s * 0); ctx.fillStyle = 'rgba(70,40,25,0.22)'; ctx.beginPath(); ctx.ellipse(-0.05 * s, -(legL + bodyH * 0.85) * s, 0.28 * s, 0.07 * s, 0, 0, 7); ctx.fill(); ctx.restore();
  for (const [lx, ph, ns] of legs.filter((l) => l[2] > 0)) leg(lx, ph, ns);
  // head
  const hx = bodyL * 0.95 + 0.07 + 0.02 * sit, hy = legL + bodyH * (0.95 + 0.25 * (1 - cr) + 0.2 * sit) - 0.06 * wh, hr = 0.115, bob = wh ? 0.01 * Math.sin(t * 7) : 0;
  const [cx, cyy] = P(hx, hy + bob);
  const eyeFront = (ex, ey, k) => { const w = 0.03 * s, h = 0.034 * s * (1 - 0.9 * (o.blink || 0)); ctx.beginPath(); ctx.ellipse(ex, ey, w, h, 0, 0, 7); ctx.fillStyle = '#FFF6E8'; ctx.fill(); const lk = o.look || [0, 0]; const px = ex + lk[0] * w * 0.4, py = ey + lk[1] * h * 0.4; ctx.beginPath(); ctx.arc(px, py, w * 0.78, 0, 7); ctx.fillStyle = '#3A2214'; ctx.fill(); ctx.beginPath(); ctx.arc(px, py, w * 0.42, 0, 7); ctx.fillStyle = DARK; ctx.fill(); ctx.beginPath(); ctx.arc(px - w * 0.25, py - h * 0.3, w * 0.28, 0, 7); ctx.fillStyle = o.eyeReflect || '#fff'; ctx.fill(); if (o.eyeReflect) { ctx.beginPath(); ctx.arc(px + w * 0.15, py + h * 0.2, w * 0.2, 0, 7); ctx.fillStyle = o.eyeReflect; ctx.fill(); } else { ctx.beginPath(); ctx.arc(px + w * 0.25, py + h * 0.3, w * 0.12, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill(); } };
  if (turn < 0.5) { // profile head
    ctx.beginPath(); ctx.ellipse(cx, cyy, hr * s, hr * 0.92 * s, 0, 0, 7); paintEdge(ctx, TAN, s, shade(TAN, 0.7));
    ctx.beginPath(); ctx.roundRect(cx + hr * 0.4 * s, cyy - 0.02 * s, 0.17 * s, 0.1 * s, 0.045 * s); paintEdge(ctx, WHITE, s, shade(WHITE, 0.75)); ctx.beginPath(); ctx.ellipse(cx + (hr * 0.4 + 0.17) * s, cyy - 0.005 * s, 0.028 * s, 0.022 * s, 0, 0, 7); ctx.fillStyle = DARK; ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + hr * 0.45 * s, cyy + 0.075 * s); ctx.quadraticCurveTo(cx + 0.18 * s, cyy + (0.09 + (wh ? 0.02 : 0)) * s, cx + 0.26 * s, cyy + 0.06 * s); ctx.strokeStyle = shade(WHITE, 0.55); ctx.lineWidth = Math.max(1, s * 0.006); ctx.stroke();
    eyeFront(cx + 0.05 * s, cyy - 0.03 * s, 1); ctx.beginPath(); ctx.moveTo(cx + 0.02 * s, cyy - 0.085 * s + wh * 0.01 * s); ctx.lineTo(cx + 0.085 * s, cyy - (0.075 + 0.02 * wh) * s); ctx.strokeStyle = shade(TAN, 0.55); ctx.lineWidth = Math.max(1.2, s * 0.008); ctx.stroke();
    const sw = 0.03 * Math.sin(t * 6) * (1 - flat); ctx.save(); ctx.translate(cx - 0.03 * s, cyy - 0.03 * s); ctx.rotate(0.15 - flat * 1.0 + sw); ctx.beginPath(); ctx.moveTo(-0.03 * s, 0); ctx.quadraticCurveTo(-0.09 * s, 0.1 * s, -0.04 * s, 0.2 * s); ctx.quadraticCurveTo(0.04 * s, 0.22 * s, 0.07 * s, 0.1 * s); ctx.quadraticCurveTo(0.05 * s, 0.02 * s, 0.03 * s, -0.01 * s); ctx.closePath(); paintEdge(ctx, EAR, s, shade(EAR, 0.65)); ctx.restore();
  } else { // front-facing head (looks at us)
    ctx.save(); ctx.translate(cx, cyy);
    for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * hr * 0.85 * s, -0.04 * s); ctx.rotate(sg * (0.12 + flat * 0.9)); ctx.beginPath(); ctx.moveTo(-0.04 * s, 0); ctx.quadraticCurveTo(-0.1 * s * sg - 0.02 * s, 0.12 * s, -0.03 * s * sg, 0.24 * s); ctx.quadraticCurveTo(sg * 0.06 * s, 0.25 * s, sg * 0.07 * s, 0.1 * s); ctx.quadraticCurveTo(0.05 * s, 0.02 * s, 0.03 * s, -0.01 * s); ctx.closePath(); paintEdge(ctx, EAR, s, shade(EAR, 0.65)); ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(0, 0, hr * 0.95 * s, hr * s, 0, 0, 7); paintEdge(ctx, TAN, s, shade(TAN, 0.7));
    ctx.beginPath(); ctx.moveTo(-0.018 * s, -hr * s); ctx.lineTo(0.018 * s, -hr * s); ctx.lineTo(0.05 * s, 0.1 * s); ctx.lineTo(-0.05 * s, 0.1 * s); ctx.closePath(); ctx.fillStyle = WHITE; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0.06 * s, 0.065 * s, 0.05 * s, 0, 0, 7); paintEdge(ctx, WHITE, s, shade(WHITE, 0.75)); ctx.beginPath(); ctx.ellipse(0, 0.035 * s, 0.03 * s, 0.021 * s, 0, 0, 7); ctx.fillStyle = DARK; ctx.fill();
    eyeFront(-0.05 * s, -0.025 * s, -1); eyeFront(0.05 * s, -0.025 * s, 1);
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.02 * s, -0.07 * s - wh * 0.015 * s); ctx.lineTo(sg * 0.08 * s, -0.07 * s + wh * 0.01 * s); ctx.strokeStyle = shade(TAN, 0.5); ctx.lineWidth = Math.max(1.2, s * 0.008); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-0.025 * s, 0.1 * s); ctx.quadraticCurveTo(0, (wh ? 0.1 : 0.12) * s, 0.025 * s, 0.1 * s); ctx.strokeStyle = shade(WHITE, 0.5); ctx.lineWidth = Math.max(1, s * 0.006); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
