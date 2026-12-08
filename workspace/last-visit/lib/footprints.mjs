/**
 * footprints.mjs - the clue engine. Prints are stamped on the ground plane (world-locked); per-character behaviour:
 *   'boy' / 'visitor' : form with a sparkle, go glassy, steam and SHRINK to nothing in ~0.5 s (melt)
 *   'lily'            : star-tread boot sole, small, they STAY (slow settle)
 *   opts.ghost        : draw the melted prints as translucent amber ghosts (rewind replay, S60)
 * footprints(R, list, {y, now}) - list: [{x,z,t0,who,foot:'L'|'R',yaw(deg world: 0 = walking toward +z)}]; t0 in shot-local seconds.
 * walkPrints(pts, {t0, speed, who, step}) -> list of prints along a polyline (alternating feet, one per step).
 */
import { shade } from './rig.mjs';
const SIZE = { boy: 0.27, visitor: 0.3, lily: 0.19 };
export function footprints(R, list, { y = 0, ghost = 0, now = R.t, snow = R.sky.snowShade, lit = R.sky.snowLit } = {}) {
  const { ctx, cam } = R;
  for (const p of list) {
    const age = now - p.t0; if (age < 0) continue;
    const L = SIZE[p.who] || 0.25, melts = p.who !== 'lily';
    let k = 1, glass = 0, sparkle = 0, steam = 0;
    if (melts) { if (age > 0.5 && !ghost) continue; k = age < 0.18 ? 1 : Math.max(0, 1 - (age - 0.18) / 0.32); glass = Math.min(1, age / 0.18); sparkle = age < 0.14 ? 1 - age / 0.14 : 0; steam = age > 0.15 && age < 0.5 ? 1 - Math.abs(age - 0.32) / 0.17 : 0; if (ghost) { k = 1; } }
    const yawR = (p.yaw || 0) * Math.PI / 180, s = Math.sin(yawR), c = Math.cos(yawR);
    const O = cam.project(p.x, y + 0.005, p.z); if (!O.visible || O.x < -80 || O.x > R.W + 80 || O.y < -40 || O.y > R.H + 80) continue;
    const A = cam.project(p.x + s, y + 0.005, p.z + c), B = cam.project(p.x + c, y + 0.005, p.z - s);
    ctx.save(); ctx.setTransform(A.x - O.x, A.y - O.y, B.x - O.x, B.y - O.y, O.x, O.y);
    const sign = p.foot === 'L' ? -1 : 1, kk = melts ? Math.max(0.05, k) : 1, a = ghost ? 0.55 : 1;
    ctx.scale(L * kk, L * kk);
    // sole: heel + ball blobs, pressed-in (shadow side) with a lit lower lip
    const sole = (dx, dy) => { ctx.beginPath(); ctx.ellipse(-0.28 + dx, sign * 0.0 + dy, 0.2, 0.15, 0, 0, 7); ctx.ellipse(0.28 + dx, sign * 0.02 + dy, 0.28, 0.18, 0, 0, 7); };
    ctx.globalAlpha = 0.85 * a; sole(0.0, 0.0); ctx.fillStyle = ghost ? 'rgba(255,170,70,0.5)' : shade('#8FA8D0', 0.9 + glass * 0.1); ctx.fill();
    ctx.globalAlpha = 0.7 * a; sole(0.03, -0.035); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(); sole(-0.02, 0.035); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(60,80,150,0.18)'; ctx.fill();
    if (p.who === 'lily') { ctx.strokeStyle = 'rgba(70,90,150,0.5)'; ctx.lineWidth = 0.035; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0.28, 0.02); ctx.lineTo(0.28 + Math.cos(i * 2.09) * 0.14, 0.02 + Math.sin(i * 2.09) * 0.1); ctx.stroke(); } }
    if (glass > 0.6 && melts) { ctx.globalAlpha = 0.5 * glass * k; sole(0, 0); ctx.fillStyle = 'rgba(210,235,255,0.7)'; ctx.fill(); }
    ctx.restore();
    if (sparkle > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = Math.max(2, O.scale * 0.09) * (0.6 + sparkle); ctx.fillStyle = `rgba(255,250,235,${sparkle})`; ctx.fillRect(O.x - r, O.y - r * 0.18, r * 2, r * 0.36); ctx.fillRect(O.x - r * 0.18, O.y - r, r * 0.36, r * 2); ctx.restore(); }
    if (steam > 0) { ctx.save(); const g = ctx.createRadialGradient(O.x, O.y - O.scale * 0.1, 0, O.x, O.y - O.scale * 0.1, O.scale * 0.25); g.addColorStop(0, `rgba(255,255,255,${0.35 * steam})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(O.x - O.scale * 0.3, O.y - O.scale * 0.4, O.scale * 0.6, O.scale * 0.5); ctx.restore(); }
  }
}
export function walkPrints(pts, { t0 = 0, speed = 1, who = 'boy', step = 0.5 } = {}) {
  const out = []; let L = 0, n = 0; const segs = [];
  for (let i = 0; i < pts.length - 1; i++) { const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dz); segs.push({ a: pts[i], dx, dz, l, s0: L, yaw: Math.atan2(dx, dz) * 180 / Math.PI }); L += l; }
  for (let d = step * 0.5; d < L; d += step) { const sg = segs.find((s) => d <= s.s0 + s.l) || segs[segs.length - 1], u = (d - sg.s0) / sg.l, side = (n % 2 ? 1 : -1) * 0.09; const nx = Math.cos(sg.yaw * Math.PI / 180), nz = -Math.sin(sg.yaw * Math.PI / 180); out.push({ x: sg.a[0] + sg.dx * u + nx * side, z: sg.a[1] + sg.dz * u + nz * side, yaw: sg.yaw, foot: n % 2 ? 'R' : 'L', who, t0: t0 + d / speed }); n++; }
  return out;
}
