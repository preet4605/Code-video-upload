/**
 * footprints.mjs - the clue engine. Prints are stamped on the ground plane (world-locked); per-character behaviour:
 *   'boy' / 'visitor' : form with a sparkle, go glassy, steam and SHRINK to nothing in ~0.5 s (melt)
 *   'lily'            : star-tread boot sole, small, they STAY (slow settle)
 *   opts.ghost        : draw the melted prints as translucent amber ghosts (rewind replay, S60)
 * footprints(R, list, {y, now}) - list: [{x,z,t0,who,foot:'L'|'R',yaw(deg world: 0 = walking toward +z)}]; t0 in shot-local seconds.
 * walkPrints(pts, {t0, speed, who, step}) -> list of prints along a polyline (alternating feet, one per step).
 */
import { shade } from './rig.mjs';
const SIZE = { boy: 0.34, visitor: 0.38, lily: 0.24 };
export function footprints(R, list, { y = 0, ghost = 0, now = R.t, snow = R.sky.snowShade, lit = R.sky.snowLit, life = 0.9, scale = 1, minPx = 15 } = {}) {
  // Each print is a pressed-in sole: blue-shadowed core (gradient), light lip on the lit side, crisp tread. Melting prints (boy/visitor): form with a sparkle,
  // glass over, then SOFTEN and FILL (core fades and shrinks, lip flattens to snow colour, steam) over `life` seconds. Lily's prints stay.
  const { ctx, cam } = R;
  for (const p of list) {
    const age = now - p.t0; if (age < 0) continue;
    const L = (SIZE[p.who] || 0.25) * scale, melts = p.who !== 'lily';
    let fill = 1, glass = 0, sparkle = 0, steam = 0, soft = 0;
    if (melts) { if (age > life && !ghost) continue; const u = Math.max(0, (age - life * 0.3) / (life * 0.7)); fill = ghost ? 1 : 1 - u; soft = Math.min(1, u); glass = Math.min(1, age / 0.2); sparkle = age < 0.16 ? 1 - age / 0.16 : 0; steam = age > 0.18 && age < life ? Math.sin(Math.PI * Math.min(1, (age - 0.18) / (life - 0.18))) : 0; }
    const yawR = (p.yaw || 0) * Math.PI / 180, s = Math.sin(yawR), c = Math.cos(yawR);
    const O = cam.project(p.x, y + 0.004, p.z); if (!O.visible || O.x < -120 || O.x > R.W + 120 || O.y < -60 || O.y > R.H + 120) continue;
    const A = cam.project(p.x + s, y + 0.004, p.z + c), B = cam.project(p.x + c, y + 0.004, p.z - s);
    const sign = p.foot === 'L' ? -1 : 1, a = ghost ? 0.6 : 1, grow = Math.min(1, 0.55 + age / 0.12 * 0.45);
    ctx.save(); ctx.setTransform(A.x - O.x, A.y - O.y, B.x - O.x, B.y - O.y, O.x, O.y); const bk = Math.min(3, Math.max(1, (minPx * R.W / 540) / Math.max(1, O.scale * L))); // far prints are enlarged to at least minPx on screen and get a dark outline (contrast at distance)
    ctx.scale(L * grow * bk, L * grow * bk);
    const sole = (dx, dy, k = 1) => { ctx.beginPath(); ctx.ellipse(-0.3 + dx, sign * 0.0 + dy, 0.2 * k, 0.16 * k, 0, 0, 7); ctx.ellipse(0.26 + dx, sign * 0.02 + dy, 0.3 * k, 0.2 * k, 0, 0, 7); ctx.rect(-0.3 + dx, -0.1 * k + dy, 0.56, 0.2 * k); };
    // 1. lit lip on the sun side (snow pushed up) and soft outer shadow
    ctx.globalAlpha = (0.9 - 0.7 * soft) * a; sole(0.035, -0.045, 1.12); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
    ctx.globalAlpha = (0.75 * fill + 0.1) * a; sole(0, 0, 1.08); ctx.fillStyle = ghost ? 'rgba(255,170,70,0.55)' : 'rgba(86,112,176,0.55)'; ctx.fill();
    // 2. deep blue core (the pressed depression) - shrinks as it fills
    const kk = Math.max(0.15, 1 - 0.55 * soft); ctx.globalAlpha = Math.min(1, fill * 1.15) * a; sole(0, 0.0, kk);
    const gr = ctx.createLinearGradient(0, -0.25, 0, 0.25); gr.addColorStop(0, ghost ? 'rgba(255,190,90,0.9)' : '#3F5E9E'); gr.addColorStop(1, ghost ? 'rgba(255,150,60,0.9)' : '#6F8FCB'); ctx.fillStyle = gr; ctx.fill();
    if (bk > 1.15 && fill > 0.2) { ctx.globalAlpha = Math.min(1, fill) * a * 0.85; sole(0, 0, 1.0); ctx.strokeStyle = 'rgba(25,40,100,0.9)'; ctx.lineWidth = 0.06; ctx.stroke(); }
    // 3. tread / heel line so it reads as a boot print
    if (fill > 0.4) { ctx.globalAlpha = 0.55 * fill * a; ctx.strokeStyle = 'rgba(210,230,255,0.9)'; ctx.lineWidth = 0.025; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(0.1 + i * 0.07, -0.12); ctx.lineTo(0.1 + i * 0.07, 0.12); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-0.42, 0); ctx.lineTo(-0.2, 0); ctx.stroke(); }
    // 4. glass sheen as it melts
    if (melts && glass > 0.5) { ctx.globalAlpha = 0.45 * glass * fill * a; sole(-0.02, -0.02, 0.9); ctx.fillStyle = 'rgba(225,242,255,0.8)'; ctx.fill(); }
    if (p.who === 'lily') { ctx.globalAlpha = 0.55; ctx.strokeStyle = 'rgba(40,60,130,0.6)'; ctx.lineWidth = 0.035; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0.28, 0.02); ctx.lineTo(0.28 + Math.cos(i * 2.09) * 0.14, 0.02 + Math.sin(i * 2.09) * 0.1); ctx.stroke(); } }
    ctx.restore();
    if (sparkle > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = Math.max(3, Math.min(O.scale * 0.05, 26)) * (0.6 + sparkle); ctx.fillStyle = `rgba(255,250,235,${sparkle})`; ctx.fillRect(O.x - r, O.y - r * 0.14, r * 2, r * 0.28); ctx.fillRect(O.x - r * 0.14, O.y - r, r * 0.28, r * 2); ctx.restore(); }
    if (steam > 0) { ctx.save(); const rr = O.scale * 0.3, cy = O.y - O.scale * 0.12 - steam * O.scale * 0.1; const g = ctx.createRadialGradient(O.x, cy, 0, O.x, cy, rr); g.addColorStop(0, `rgba(255,255,255,${0.5 * steam})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(O.x - rr, cy - rr, rr * 2, rr * 2); ctx.restore(); }
  }
}
export function walkPrints(pts, { t0 = 0, speed = 1, who = 'boy', step = 0.5 } = {}) {
  const out = []; let L = 0, n = 0; const segs = [];
  for (let i = 0; i < pts.length - 1; i++) { const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dz); segs.push({ a: pts[i], dx, dz, l, s0: L, yaw: Math.atan2(dx, dz) * 180 / Math.PI }); L += l; }
  for (let d = step * 0.5; d < L; d += step) { const sg = segs.find((s) => d <= s.s0 + s.l) || segs[segs.length - 1], u = (d - sg.s0) / sg.l, side = (n % 2 ? 1 : -1) * 0.09; const nx = Math.cos(sg.yaw * Math.PI / 180), nz = -Math.sin(sg.yaw * Math.PI / 180); out.push({ x: sg.a[0] + sg.dx * u + nx * side, z: sg.a[1] + sg.dz * u + nz * side, yaw: sg.yaw, foot: n % 2 ? 'R' : 'L', who, t0: t0 + d / speed }); n++; }
  return out;
}
