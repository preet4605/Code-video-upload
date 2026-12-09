/**
 * interior.mjs - KITCHEN (six camera setups share one 3D room), HALL (long corridor, covered mirrors) and the sofa/living nook. Rooms are exact projected quads
 * (walls, floor planks, window, stove, shelves) so any camera is valid; table/chairs/stove are depth-sorted items so characters sit between them.
 *   kitchenBack(R,o)  walls floor window shelf calendar stove     o: {fog, wipes:[{u,v,r}], lamp, kettle, steam}
 *   kitchenItems(R,o) registers table + chairs + cups via R.item(...)   o: {cups, plates, chairs:[{x,z,flip}], tableAt}
 *   hallBack(R,o)     corridor, doors, hooks, mirrors (o.mirror: 'right'|'end'), sheets (o.sheet 0..1), strip (o.strip)
 * Window: world rect WIN (x0..x1, y0..y1) on the back wall z = KZ.
 */
import { quad, rectOn, box, glowAt, smoke, groundBlob, P, paper, plane } from '../lib/world.mjs';
import { shade, mixc } from '../lib/rig.mjs';
import { hash } from '../lib/kit2/util.mjs';

export const KZ = -2.6, KX0 = -2.4, KX1 = 2.4, KH = 2.6;
export const WIN = { x0: -0.3, x1: 1.1, y0: 1.0, y1: 2.1, z: KZ + 0.01 };
const C = { wall: '#F0D5AE', wainscot: '#86A596', floor: '#B07C52', floorLine: '#8A5E3E', wood: '#8B5E3C', ceil: '#E2C79F' };
const lineW = (R) => Math.max(0.8, R.W * 0.0022);
function polyline(R, pts, col, w) { const c = R.ctx; let on = false; c.beginPath(); for (const p of pts) { const q = R.cam.project(p[0], p[1], p[2]); if (!q.visible) { on = false; continue; } if (!on) { c.moveTo(q.x, q.y); on = true; } else c.lineTo(q.x, q.y); } c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
function gradQuad(R, pts, c0, c1, a, b) { const A = R.cam.project(...a), B = R.cam.project(...b); const P2 = R.cam.projectPoly(pts); if (P2.length < 3) return; const c = R.ctx; const g = c.createLinearGradient(A.x, A.y, B.x, B.y); g.addColorStop(0, c0); g.addColorStop(1, c1); c.beginPath(); c.moveTo(P2[0].x, P2[0].y); P2.forEach((p) => c.lineTo(p.x, p.y)); c.closePath(); c.fillStyle = g; c.fill(); }
const warm = (R) => R.lampCol || '#FFD9A0';

export function kitchenBack(R, o = {}) {
  const { ctx, cam } = R, x0 = KX0, x1 = KX1, zb = KZ, zf = 6, h = KH, cx = cam.pos[0];
  ctx.fillStyle = '#C9A57E'; ctx.fillRect(0, 0, R.W, R.H);
  // floor with plank lines, brighter near the window
  gradQuad(R, [[x0, 0, zb], [x1, 0, zb], [x1, 0, zf], [x0, 0, zf]], mixc(C.floor, '#E0A66E', 0.35), shade(C.floor, 0.85), [0, 0, zb], [0, 0, 2.5]);
  for (let i = 0; i <= 16; i++) polyline(R, [[x0 + i * 0.3, 0, zb], [x0 + i * 0.3, 0, zf]], shade(C.floor, 0.82), lineW(R) * 0.8);
  // back wall + wainscot + baseboard
  gradQuad(R, [[x0, 0, zb], [x1, 0, zb], [x1, h, zb], [x0, h, zb]], mixc(C.wall, '#FFE6BE', 0.3), shade(C.wall, 0.86), [0.4, 2, zb], [-2.4, 1, zb]);
  rectOn(R, [0, 0, zb], [1, 0, 0], [0, 1, 0], x0, 0, x1, 0.95, C.wainscot, { edge: shade(C.wainscot, 0.7), lw: lineW(R) });
  rectOn(R, [0, 0, zb], [1, 0, 0], [0, 1, 0], x0, 0.93, x1, 1.0, shade(C.wood, 1.2), { edge: shade(C.wood, 0.8), lw: lineW(R) });
  // side walls
  if (cx > x0 + 0.4) { quad(R, [[x0, 0, zb], [x0, 0, zf], [x0, h, zf], [x0, h, zb]], shade(C.wall, 0.78)); rectOn(R, [x0, 0, 0], [0, 0, 1], [0, 1, 0], zb, 0, zf, 0.95, shade(C.wainscot, 0.78)); }
  if (cx < x1 - 0.4) { quad(R, [[x1, 0, zf], [x1, 0, zb], [x1, h, zb], [x1, h, zf]], shade(C.wall, 0.8)); rectOn(R, [x1, 0, 0], [0, 0, -1], [0, 1, 0], -zf, 0, -zb, 0.95, shade(C.wainscot, 0.8)); }
  // window (frosted glass lit cold, warm wood frame)
  const wz = zb + 0.01;
  rectOn(R, [0, 0, wz], [1, 0, 0], [0, 1, 0], WIN.x0 - 0.08, WIN.y0 - 0.08, WIN.x1 + 0.08, WIN.y1 + 0.08, C.wood, { edge: shade(C.wood, 0.7), lw: lineW(R) });
  const gl = cam.projectPoly([[WIN.x0, WIN.y0, wz], [WIN.x1, WIN.y0, wz], [WIN.x1, WIN.y1, wz], [WIN.x0, WIN.y1, wz]]);
  if (gl.length > 2) {
    const ys = gl.map((p) => p.y), xs = gl.map((p) => p.x); const g = ctx.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys)); const day = R.sky.snowLit; g.addColorStop(0, mixc('#DCEBFA', R.sky.mid, 0.2)); g.addColorStop(1, mixc('#F6FBFF', R.sky.hor, 0.2));
    ctx.save(); ctx.beginPath(); ctx.moveTo(gl[0].x, gl[0].y); gl.forEach((p) => ctx.lineTo(p.x, p.y)); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.clip();
    const fog = o.fog ?? 0.0; if (fog > 0) { ctx.fillStyle = `rgba(240,246,252,${fog})`; ctx.fillRect(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); }
    // wiped circles reveal what is outside (o.outside(ctx, rectPx) paints it)
    for (const w of o.wipes || []) { const q = cam.project(WIN.x0 + w.u, WIN.y0 + w.v, wz); ctx.save(); ctx.beginPath(); ctx.arc(q.x, q.y, q.scale * w.r, 0, 7); ctx.clip(); ctx.fillStyle = w.fill || R.sky.snowLit; ctx.fillRect(q.x - q.scale * w.r, q.y - q.scale * w.r, q.scale * w.r * 2, q.scale * w.r * 2); if (w.paint) w.paint(ctx, { ...q, r: q.scale * w.r }); ctx.restore(); }
    ctx.restore();
    for (const m of [(WIN.x0 + WIN.x1) / 2]) rectOn(R, [0, 0, wz], [1, 0, 0], [0, 1, 0], m - 0.025, WIN.y0, m + 0.025, WIN.y1, C.wood, {});
    rectOn(R, [0, 0, wz], [1, 0, 0], [0, 1, 0], WIN.x0, (WIN.y0 + WIN.y1) / 2 - 0.02, WIN.x1, (WIN.y0 + WIN.y1) / 2 + 0.02, C.wood, {});
    rectOn(R, [0, 0, wz], [1, 0, 0], [0, 1, 0], WIN.x0 - 0.12, WIN.y0 - 0.1, WIN.x1 + 0.12, WIN.y0 - 0.04, shade(C.wood, 1.15), { edge: shade(C.wood, 0.7), lw: lineW(R) }); // sill
  }
  // window light on the floor: long soft parallelogram toward the room
  quad(R, [[WIN.x0, 0.01, zb], [WIN.x1, 0.01, zb], [WIN.x1 - 0.7, 0.01, zb + 2.4], [WIN.x0 - 0.7, 0.01, zb + 2.4]], 'rgba(255,238,200,0.28)');
  // shelf of mugs (left of the window)
  rectOn(R, [0, 0, zb], [1, 0, 0], [0, 1, 0], -1.9, 1.55, -0.55, 1.6, shade(C.wood, 1.1), { edge: shade(C.wood, 0.7), lw: lineW(R) });
  for (let i = 0; i < 6; i++) { const mx = -1.8 + i * 0.22, mh = 0.1 + hash(2, i) * 0.03; rectOn(R, [0, 0, zb + 0.02], [1, 0, 0], [0, 1, 0], mx, 1.6, mx + 0.1, 1.6 + mh, ['#D7B36A', '#C9503E', '#E8DCC6', '#4C78A8', '#D7B36A', '#7BA08A'][i], { edge: 'rgba(0,0,0,0.25)', lw: lineW(R) * 0.7 }); }
  // wall calendar (right of the window)
  rectOn(R, [0, 0, zb], [1, 0, 0], [0, 1, 0], 1.45, 1.2, 1.95, 1.85, '#F7F0E0', { edge: '#8A6A50', lw: lineW(R) }); rectOn(R, [0, 0, zb], [1, 0, 0], [0, 1, 0], 1.45, 1.65, 1.95, 1.85, '#B3322E', {});
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) rectOn(R, [0, 0, zb], [1, 0, 0], [0, 1, 0], 1.5 + c * 0.09, 1.25 + r * 0.09, 1.55 + c * 0.09, 1.29 + r * 0.09, 'rgba(60,50,40,0.4)', {});
  // stove + counter on the right wall
  if (o.stove !== false) { box(R, 1.9, 0, -2.0, 0.9, 0.9, 0.8, { front: '#D9D3C9', side: '#B5AEA3', top: '#4A4A52' }); box(R, 1.9, 0.9, -2.0, 0.9, 0.05, 0.8, { front: '#3c3c44', top: '#4A4A52' }); box(R, 1.1, 0, -2.2, 0.9, 0.9, 0.55, { front: '#8EA89A', side: '#6F887A', top: '#E8DCC6' });
    // kettle on the stove + steam
    const kp = cam.project(1.9, 1.05, -2.0); if (kp.visible) { ctx.beginPath(); ctx.ellipse(kp.x, kp.y - kp.scale * 0.07, kp.scale * 0.14, kp.scale * 0.11, 0, 0, 7); ctx.fillStyle = '#C9D3DA'; ctx.fill(); ctx.strokeStyle = '#7A8892'; ctx.lineWidth = lineW(R); ctx.stroke(); ctx.beginPath(); ctx.arc(kp.x, kp.y - kp.scale * 0.2, kp.scale * 0.1, Math.PI, 0); ctx.stroke(); }
    smoke(R, 1.9, 1.15, -2.0, { h: 0.9, w: 0.09, lean: -0.3, alpha: 0.5, n: 6, rise: 0.4 }); }
  // door to the hall (left wall back corner)
  rectOn(R, [0, 0, zb], [1, 0, 0], [0, 1, 0], -2.35, 0, -1.8, 2.05, shade(C.wood, 1.25), { edge: shade(C.wood, 0.75), lw: lineW(R) });
  // pendant lamp glow
  const lp = o.lamp ?? 1; glowAt(R, 0.2, 2.2, -0.4, 1.6, '#FFC878', 0.55 * lp);
}

export function kitchenItems(R, o = {}) {
  const { ctx, cam } = R, tx = o.tableX ?? 0.2, tz = o.tableZ ?? -0.5;
  // table (oilcloth, blue checker) as an item at its own depth
  R.item([tx, 0, tz + 0.3], () => {
    const w = o.tw ?? 1.5, d = o.td ?? 0.9, h = 0.76;
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(R, tx + dx * (w / 2 - 0.06), 0, tz + dz * (d / 2 - 0.06), 0.07, h, 0.07, { front: C.wood }, {});
    // top slab
    box(R, tx, h - 0.05, tz, w, 0.05, d, { front: '#4C78A8', top: '#5F8BBA', side: '#3E6591' });
    // checker on the top face
    const NX = Math.round(w / 0.19), NZ = Math.round(d / 0.18); for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) if ((i + j) % 2 === 0) quad(R, [[tx - w / 2 + (i * w) / NX, h, tz - d / 2 + (j * d) / NZ], [tx - w / 2 + ((i + 1) * w) / NX, h, tz - d / 2 + (j * d) / NZ], [tx - w / 2 + ((i + 1) * w) / NX, h, tz - d / 2 + ((j + 1) * d) / NZ], [tx - w / 2 + (i * w) / NX, h, tz - d / 2 + ((j + 1) * d) / NZ]], 'rgba(244,234,216,0.85)');
    groundBlob(R, tx, 0, tz, 1.0, 0.6, 'rgba(60,40,30,0.3)');
    for (const it of o.onTable || []) it(R, tx, h, tz);
  });
  for (const ch of o.chairs ?? [{ x: -0.85, z: -0.6, flip: 1 }, { x: 1.25, z: -0.6, flip: -1 }, { x: 0.2, z: -1.35, flip: 0 }]) R.item([ch.x, 0, ch.z], () => chair(R, ch.x, ch.z, ch.flip));
}
export function chair(R, x, z, flip = 0) {
  const c = { front: '#C99A63', side: '#A97D4C', top: '#D9AD78' };
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(R, x + dx * 0.19, 0, z + dz * 0.19, 0.045, 0.46, 0.045, { front: C.wood }, {});
  box(R, x, 0.44, z, 0.46, 0.05, 0.46, c);
  if (flip === 0) box(R, x, 0.49, z - 0.21, 0.46, 0.5, 0.04, c); else box(R, x + flip * 0.21, 0.49, z, 0.04, 0.5, 0.46, c);
}
/** helper props for table items */
export const cup = (col = '#E8DCC6', steam = false) => (R, tx, ty, tz, dx = 0, dz = 0) => { const p = R.cam.project(tx + dx, ty, tz + dz); if (!p.visible) return; const c = R.ctx, s = p.scale; c.beginPath(); c.roundRect(p.x - s * 0.045, p.y - s * 0.09, s * 0.09, s * 0.09, s * 0.015); c.fillStyle = col; c.fill(); c.strokeStyle = shade(col, 0.7); c.lineWidth = lineW(R); c.stroke(); c.beginPath(); c.arc(p.x + s * 0.05, p.y - s * 0.05, s * 0.025, -1.4, 1.4); c.stroke(); if (steam) smoke(R, tx + dx, ty + 0.1, tz + dz, { h: 0.3, w: 0.03, alpha: 0.4, n: 4, rise: 0.5, lean: 0.2 }); };
export const plate = (col = '#F3EADB') => (R, tx, ty, tz, dx = 0, dz = 0) => { const p = R.cam.project(tx + dx, ty, tz + dz); if (!p.visible) return; const c = R.ctx, s = p.scale; c.beginPath(); c.ellipse(p.x, p.y, s * 0.12, s * 0.045 * Math.max(0.3, Math.abs(R.cam.fwd[1]) + 0.25), 0, 0, 7); c.fillStyle = col; c.fill(); c.strokeStyle = shade(col, 0.7); c.lineWidth = lineW(R); c.stroke(); };

// ───── hall ─────
export const HX0 = -0.95, HX1 = 0.95, HZ0 = -6.5, HZ1 = 4, HH = 2.5;
export function hallBack(R, o = {}) {
  const { ctx, cam } = R, cx = cam.pos[0]; const wall = '#EAD0B4', trim = '#8B5E3C';
  ctx.fillStyle = '#B79877'; ctx.fillRect(0, 0, R.W, R.H);
  gradQuad(R, [[HX0, 0, HZ0], [HX1, 0, HZ0], [HX1, 0, HZ1], [HX0, 0, HZ1]], '#C48E5E', '#8A5E3E', [0, 0, HZ0], [0, 0, 2]);
  // runner rug
  quad(R, [[-0.4, 0.005, HZ0], [0.4, 0.005, HZ0], [0.4, 0.005, HZ1], [-0.4, 0.005, HZ1]], '#9C4B4B', { edge: '#C9A27A', lw: lineW(R) });
  // end wall with a glass door (cold morning bounce)
  rectOn(R, [0, 0, HZ0], [1, 0, 0], [0, 1, 0], HX0, 0, HX1, HH, shade(wall, 0.95), {});
  rectOn(R, [0, 0, HZ0 + 0.01], [1, 0, 0], [0, 1, 0], -0.4, 0, 0.4, 2.1, '#8B5E3C', { edge: shade(trim, 0.7), lw: lineW(R) }); rectOn(R, [0, 0, HZ0 + 0.02], [1, 0, 0], [0, 1, 0], -0.3, 0.9, 0.3, 1.95, mixc('#DCEBFA', R.sky.mid, 0.2), { edge: shade(trim, 0.7), lw: lineW(R) });
  const wl = (x, sgn) => { // wall quad along z with warm gradient falloff toward the far end
    gradQuad(R, [[x, 0, HZ0], [x, 0, HZ1], [x, HH, HZ1], [x, HH, HZ0]], shade(wall, 0.78), shade(wall, 1.02), [x, 1, HZ0], [x, 1, 2]);
  };
  if (cx > HX0 + 0.05) wl(HX0); if (cx < HX1 - 0.05) wl(HX1);
  // wainscot + doors on both walls
  for (const [x, sd] of [[HX0, 1], [HX1, -1]]) {
    const O = [x, 0, 0], U = [0, 0, -1];
    rectOn(R, O, U, [0, 1, 0], -HZ1, 0, -HZ0, 0.9, shade('#86A596', 0.85), {}); // z from HZ1.. use -z axis
  }
  // framed hall mirror on the right wall (mirror: 'right') or end wall
  const mir = (cb) => cb;
  hallMirror(R, o, 'right'); hallDoors(R); hooks(R);
  // ceiling lamp glow
  glowAt(R, 0, 2.3, -1.5, 1.6, '#FFC878', 0.6);
}
function hallDoors(R) {
  const trim = '#8B5E3C';
  for (const [z, w] of [[-4.2, 0.85], [-2.2, 0.8]]) { rectOn(R, [HX0, 0, 0], [0, 0, 1], [0, 1, 0], z - w / 2, 0, z + w / 2, 2.0, shade(trim, 1.3), { edge: shade(trim, 0.7), lw: lineW(R) }); rectOn(R, [HX0, 0, 0], [0, 0, 1], [0, 1, 0], z - w / 2 + 0.1, 0.15, z + w / 2 - 0.1, 1.9, shade(trim, 1.15), { edge: shade(trim, 0.7), lw: lineW(R) * 0.7 }); }
}
function hooks(R) { for (let i = 0; i < 5; i++) { const z = -0.6 - i * 0.28; rectOn(R, [HX0, 0, 0], [0, 0, 1], [0, 1, 0], z - 0.02, 1.55, z + 0.02, 1.7, '#5A4A3A', {}); if (i % 2 === 0) rectOn(R, [HX0 + 0.02, 0, 0], [0, 0, 1], [0, 1, 0], z - 0.09, 0.7, z + 0.09, 1.62, ['#4C6A8A', '#8A5A3A', '#6A7A5A'][i / 2], { edge: 'rgba(0,0,0,0.25)', lw: lineW(R) * 0.6 }); } }
export const MIRROR = { z0: -3.6, z1: -2.7, y0: 0.8, y1: 1.95 };
function hallMirror(R, o, where) {
  const x = HX1 - 0.02, Mz = MIRROR; const O = [x, 0, 0], U = [0, 0, -1];
  // frame
  rectOn(R, O, U, [0, 1, 0], -Mz.z1 - 0.05, Mz.y0 - 0.05, -Mz.z0 + 0.05, Mz.y1 + 0.05, '#7A5230', { edge: shade('#7A5230', 0.7), lw: lineW(R) });
  const sheet = o.sheet ?? 0;
  if (sheet < 1) {
    rectOn(R, O, U, [0, 1, 0], -Mz.z1, Mz.y0, -Mz.z0, Mz.y1, mixc('#C8D8E4', '#FFE9C4', 0.25), {}); // empty reflected hall: lighter, deeper
    rectOn(R, O, U, [0, 1, 0], -Mz.z1, Mz.y0, -Mz.z0, Mz.y0 + (Mz.y1 - Mz.y0) * 0.38, 'rgba(176,126,86,0.7)', {}); // floor in the reflection
    rectOn(R, O, U, [0, 1, 0], -Mz.z1 + 0.15, Mz.y0 + 0.05, -Mz.z1 + 0.45, Mz.y1 - 0.1, 'rgba(139,94,60,0.75)', {}); // reflected door
    if (o.mirrorFill) o.mirrorFill(R, (u, v) => [x, v, -u]);
    ctxSheen(R, O, U, Mz);
  }
  if (sheet > 0) sheetOver(R, O, U, Mz, sheet, o.strip ?? 0, o.sheetT ?? 0);
}
function ctxSheen(R, O, U, Mz) { quad(R, [[O[0], Mz.y0, -Mz.z1 + 0.0], [O[0], Mz.y0, -Mz.z1 + 0.25], [O[0], Mz.y1, -Mz.z1 + 0.55], [O[0], Mz.y1, -Mz.z1 + 0.3]].map(([a, b, c]) => [a, b, -c]).map(([a, b, c]) => [a, b, c]), 'rgba(255,255,255,0.12)'); }
function sheetOver(R, O, U, Mz, cover, strip, t) {
  // floral sheet hanging over the mirror; `strip` (0..1) = width of the slipped gap showing the reflection
  const zA = -Mz.z1, zB = -Mz.z0; const w = zB - zA;
  const gap = strip * 0.14;
  for (let i = 0; i < 8; i++) { const a = zA - 0.05 + ((w + 0.1) * i) / 8, b = zA - 0.05 + ((w + 0.1) * (i + 1)) / 8; const wave = Math.sin(t * 5 + i * 1.3) * 0.015 * (1 - cover * 0.5); const shadeK = 0.92 + 0.12 * Math.sin(i * 2.1);
    const yTop = Mz.y1 + 0.08, yBot = Mz.y1 + 0.08 - (Mz.y1 - Mz.y0 + 0.15) * cover + wave;
    if (gap > 0 && i === 4) { // the slipped strip shows the reflection
      rectOn(R, O, U, [0, 1, 0], a, Mz.y0, b, Mz.y1, '#D9E4EC', {}); continue; }
    rectOn(R, O, U, [0, 1, 0], a, yBot, b, yTop, shade('#F1E3D0', shadeK), { edge: 'rgba(120,90,70,0.35)', lw: lineW(R) * 0.7 });
    for (let k = 0; k < 4; k++) rectOn(R, O, U, [0, 1, 0], a + 0.02, yBot + 0.08 + k * 0.28 + (i % 2) * 0.1, a + 0.07, yBot + 0.13 + k * 0.28 + (i % 2) * 0.1, ['#C4605A', '#7BA08A', '#D9B04A'][(i + k) % 3], {});
  }
}
