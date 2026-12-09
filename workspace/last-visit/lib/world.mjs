/**
 * world.mjs - mini 3D paper-diorama toolkit on top of kit2 camera3d: exact projected quads/boxes, fronto-parallel paper planes (affine from 3 projected
 * points, so a plane moves with true parallax), perspective snow ground with drifts and glints, pines, houses, fences, world-locked snowfall,
 * smoke, lamp glows. Everything is a pure function of (cam, world position, time): no state.
 */
import { hash, mulberry32 } from './kit2/util.mjs';
import { shade, mixc, hex2rgb } from './rig.mjs';
const rgbaH = (c, a) => { const [r, g, b] = hex2rgb(c); return `rgba(${r},${g},${b},${a})`; };
export { rgbaH };

/** projected world polygon fill (+ optional paper edge). pts: [[x,y,z],...] */
export function quad(R, pts, fill, { edge = null, alpha = 1, lw = 1 } = {}) {
  const P = R.cam.projectPoly(pts); if (P.length < 3) return false;
  const c = R.ctx; c.beginPath(); c.moveTo(P[0].x, P[0].y); for (let i = 1; i < P.length; i++) c.lineTo(P[i].x, P[i].y); c.closePath();
  if (alpha !== 1) c.globalAlpha = alpha; c.fillStyle = fill; c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } if (alpha !== 1) c.globalAlpha = 1; return true;
}
/** rectangle on an arbitrary plane given origin O and axes U,V (world vectors), u0..u1 x v0..v1 in metres */
export function rectOn(R, O, U, V, u0, v0, u1, v1, fill, opts) {
  const p = (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v, O[2] + U[2] * u + V[2] * v];
  return quad(R, [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)], fill, opts);
}
/** axis-aligned box with 3 visible faces shaded (lit top, key side, shadow side). colors {top,front,side}; (x,y,z) = base centre. */
export function box(R, x, y, z, w, h, d, c, { edge = true, light = R.sky?.key } = {}) {
  const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y + h, cam = R.cam;
  const e = edge ? shade(c.front, 0.68) : null;
  const camX = cam.pos[0], camZ = cam.pos[2];
  // front (+z) face, side faces facing the camera, top (if camera above)
  quad(R, [[x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]], c.front, { edge: e });
  if (camX < x0) quad(R, [[x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]], c.side || shade(c.front, 0.8), { edge: e });
  else if (camX > x1) quad(R, [[x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1]], c.side || shade(c.front, 0.8), { edge: e });
  if (cam.pos[1] > y1) quad(R, [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], c.top || shade(c.front, 1.12), { edge: e });
}

/** fronto-parallel paper plane at world (x,y0,z): draw(ctx) works in METRES (u right, v up); transform from 3 projected points. Returns projection info. */
export function plane(R, x, y0, z, draw, { pad = 0, shadow = false } = {}) {
  const cam = R.cam, O = cam.project(x, y0, z); if (!O.visible || O.depth < 0.5) return null;
  const A = cam.project(x + 1, y0, z), B = cam.project(x, y0 + 1, z);
  const ctx = R.ctx; ctx.save();
  const mf = R.mirror ? -1 : 1; // mirror = reflection pass (v flipped about the plane base: the water line)
  ctx.setTransform(A.x - O.x, A.y - O.y, mf * (B.x - O.x), mf * (B.y - O.y), O.x, O.y);
  draw(ctx, O.scale);
  ctx.restore(); return O;
}
/** wobbling deckle: build a closed Path2D-like polyline from a base polygon [[u,v]...] with a seeded jitter (cut-paper edge) */
export function deckle(poly, seed = 1, amp = 0.012, sub = 3) {
  const out = []; const rnd = mulberry32(seed);
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; for (let k = 0; k < sub; k++) { const t = k / sub; out.push([a[0] + (b[0] - a[0]) * t + (rnd() - 0.5) * amp, a[1] + (b[1] - a[1]) * t + (rnd() - 0.5) * amp]); } }
  return out;
}
export function polyPath(ctx, poly) { ctx.beginPath(); ctx.moveTo(poly[0][0], poly[0][1] * -1); for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], -poly[i][1]); ctx.closePath(); }
/** NOTE: plane() maps v up to screen-up already (B projected), so draw plane shapes with +v up directly: use P(ctx,poly) below */
export function P(ctx, poly) { ctx.beginPath(); ctx.moveTo(poly[0][0], poly[0][1]); for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]); ctx.closePath(); }
/** cut-paper fill with a soft drop shadow offset onto what is behind (sx,sy in metres) */
export function paper(ctx, poly, fill, { shadow = 0.04, edge = true, scale = 1, shadowCol = 'rgba(30,40,90,0.28)', lw = 0.012 } = {}) {
  if (shadow) { ctx.save(); ctx.translate(shadow * 0.5, -shadow); P(ctx, poly); ctx.fillStyle = shadowCol; ctx.fill(); ctx.restore(); }
  P(ctx, poly); ctx.fillStyle = fill; ctx.fill(); if (edge) { ctx.strokeStyle = shade(fill, 0.74); ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}

// ───── snow ground (perspective): gradient + blue drift shadows + crystal glints ─────
export function groundSnow(R, { y = 0, zNear = 8, zFar = -80, xr = 120, lit = '#EAF3FB', shd = '#8FB6D9', far = null, drifts = 26, seed = 4, tintTo = null, glints = 40, area = [-12, 12, -14, 6] } = {}) {
  const cam = R.cam, ctx = R.ctx;
  const poly = cam.projectPoly([[-xr, y, zNear], [xr, y, zNear], [xr, y, zFar], [-xr, y, zFar]]);
  if (poly.length < 3) return;
  const hor = cam.project(cam.pos[0] + cam.fwd[0] * 900, y, cam.pos[2] + cam.fwd[2] * 900);
  let top = Math.min(...poly.map((p) => p.y)), bot = Math.max(...poly.map((p) => p.y));
  const g = ctx.createLinearGradient(0, top, 0, Math.max(bot, top + 1)); g.addColorStop(0, far || mixc(lit, R.sky?.hor || '#cdd', 0.45)); g.addColorStop(0.35, lit); g.addColorStop(1, mixc(lit, shd, 0.28));
  ctx.beginPath(); ctx.moveTo(poly[0].x, poly[0].y); for (const p of poly) ctx.lineTo(p.x, p.y); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  // drifts: long blue shadow ellipses lying on the ground
  const rnd = mulberry32(seed);
  for (let i = 0; i < drifts; i++) {
    const x = area[0] + rnd() * (area[1] - area[0]), z = area[2] + rnd() * (area[3] - area[2]), rx = 0.8 + rnd() * 2.8, rz = 0.25 + rnd() * 0.8;
    const m = groundEllipse(cam, x, y, z, rx, rz); if (!m) continue;
    ctx.save(); ctx.setTransform(...m); ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fillStyle = rgbaH(shd, 0.28 + rnd() * 0.15); ctx.fill();
    ctx.translate(-0.12, -0.18); ctx.beginPath(); ctx.arc(0, 0, 0.8, 0, 7); ctx.fillStyle = rgbaH(lit, 0.55); ctx.fill(); ctx.restore();
  }
  // crystal glints (sparkles), stable in world space
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < glints; i++) {
    const x = area[0] + hash(seed, i, 1) * (area[1] - area[0]), z = area[2] + hash(seed, i, 2) * (area[3] - area[2]);
    const p = cam.project(x, y + 0.01, z); if (!p.visible || p.x < 0 || p.x > R.W || p.y < 0 || p.y > R.H) continue;
    const tw = 0.5 + 0.5 * Math.sin(R.t * (3 + hash(seed, i, 3) * 4) + i * 1.7), r = Math.max(0.8, p.scale * 0.012) * (0.5 + tw);
    ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * tw})`; ctx.fillRect(p.x - r, p.y - r * 0.3, r * 2, r * 0.6); ctx.fillRect(p.x - r * 0.3, p.y - r, r * 0.6, r * 2);
  }
  ctx.restore();
}
/** ground-plane ellipse affine matrix [a,b,c,d,e,f] for a unit circle (x radius rx, z radius rz) at world (x,y,z), or null */
export function groundEllipse(cam, x, y, z, rx, rz) {
  const O = cam.project(x, y, z); if (!O.visible) return null;
  const A = cam.project(x + 1, y, z), B = cam.project(x, y, z - 1);
  return [(A.x - O.x) * rx, (A.y - O.y) * rx, (B.x - O.x) * rz, (B.y - O.y) * rz, O.x, O.y];
}

// ───── trees, houses, fences ─────
/** snow-laden pine as a layered paper cut-out in metres, centred at base (0,0), height h */
export function pinePath(h, seed = 1) {
  const rnd = mulberry32(seed), tiers = 5 + Math.floor(rnd() * 2), pts = [[-0.04 * h, 0], [-0.04 * h, 0.12 * h]];
  const left = [], right = [];
  for (let i = 0; i < tiers; i++) { const y0 = 0.12 * h + (i * 0.8 * h) / tiers, w = 0.32 * h * (1 - i / (tiers + 0.7)), y1 = y0 + (0.8 * h) / tiers + 0.06 * h; left.push([-w, y0], [-w * 0.45, y0 + 0.04 * h]); right.push([w, y0], [w * 0.45, y0 + 0.04 * h]); }
  const L = [], Rr = [];
  for (let i = 0; i < tiers; i++) { const y0 = 0.12 * h + (i * 0.8 * h) / tiers, w = 0.32 * h * (1 - i / (tiers + 0.7)); L.push([-w, y0], [-w * 0.35, y0 + 0.07 * h]); Rr.push([w, y0], [w * 0.35, y0 + 0.07 * h]); }
  return [[-0.04 * h, 0], [-0.04 * h, 0.12 * h], ...L, [0, h], ...Rr.reverse(), [0.04 * h, 0.12 * h], [0.04 * h, 0]];
}
export function pine(R, x, y, z, h, { seed = 1, col = '#2F5A63', snow = '#EEF5FB', haze = 0, alpha = 1 } = {}) {
  const base = mixc(col, R.sky?.hor || '#aab', haze);
  plane(R, x, y, z, (ctx) => {
    const poly = pinePath(h, seed);
    ctx.globalAlpha = alpha; paper(ctx, poly, base, { shadow: 0.0, lw: h * 0.004 });
    // snow caps along tier tops
    ctx.fillStyle = mixc(snow, R.sky?.hor || '#aab', haze * 0.8);
    for (let i = 2; i < poly.length - 4; i += 2) { const a = poly[i], b = poly[i + 1]; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(b[0] * 0.8, b[1] - h * 0.022); ctx.lineTo(a[0] * 0.9, a[1] - h * 0.02); ctx.closePath(); ctx.fill(); }
    ctx.globalAlpha = 1;
  });
}
export function bareTree(R, x, y, z, h, seed = 1, col = '#3A3550') {
  plane(R, x, y, z, (ctx) => {
    const rnd = mulberry32(seed); ctx.strokeStyle = col; ctx.lineCap = 'round';
    const br = (x0, y0, ang, len, w, d) => { const x1 = x0 + Math.sin(ang) * len, y1 = y0 + Math.cos(ang) * len; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); if (d > 0) { br(x1, y1, ang + 0.5 + rnd() * 0.4, len * 0.7, w * 0.65, d - 1); br(x1, y1, ang - 0.5 - rnd() * 0.4, len * 0.7, w * 0.65, d - 1); if (rnd() < 0.5) br(x1, y1, ang + (rnd() - 0.5) * 0.3, len * 0.6, w * 0.6, d - 1); } };
    br(0, 0, 0, h * 0.4, h * 0.035, 4);
  });
}
/** snow-capped house block (front face) in plane metres: walls, tin roof with snow cap, door/window glow. */
export function houseFace(ctx, w, h, { wall = '#C9A27A', roof = '#7B8794', snow = '#EEF5FB', door = '#B3322E', lamp = '#FFD9A0', glow = 1, chimney = true, windows = 2, seed = 1, roofH = 0.55 * 1 } = {}) {
  const rh = h * roofH * 0.55;
  paper(ctx, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], wall, { shadow: 0.05, lw: 0.012 });
  // roof (tin)
  paper(ctx, [[-w / 2 - 0.15, h], [w / 2 + 0.15, h], [w / 2 - 0.05, h + rh], [-w / 2 + 0.05, h + rh]], roof, { shadow: 0.05 });
  ctx.fillStyle = snow; ctx.beginPath(); ctx.moveTo(-w / 2 - 0.2, h - 0.02); ctx.quadraticCurveTo(0, h + rh + 0.12, w / 2 + 0.2, h - 0.02); ctx.lineTo(w / 2 - 0.05, h + rh + 0.0); ctx.lineTo(-w / 2 + 0.05, h + rh + 0.0); ctx.closePath(); ctx.fill();
  if (chimney) { paper(ctx, [[w * 0.18, h + rh * 0.3], [w * 0.3, h + rh * 0.3], [w * 0.3, h + rh + 0.4], [w * 0.18, h + rh + 0.4]], '#8C5A48', { shadow: 0.03 }); ctx.fillStyle = snow; ctx.fillRect(w * 0.17, h + rh + 0.38, w * 0.14, 0.07); }
  // windows (warm lit paper)
  const wn = windows, ww = Math.min(0.9, w / (wn * 2.2));
  for (let i = 0; i < wn; i++) { const cx = -w / 2 + (w * (i + 0.5)) / wn, cy = h * 0.58; if (door && i === Math.floor(wn / 2)) continue; paper(ctx, [[cx - ww / 2, cy - ww * 0.6], [cx + ww / 2, cy - ww * 0.6], [cx + ww / 2, cy + ww * 0.6], [cx - ww / 2, cy + ww * 0.6]], mixc('#7a8fa8', lamp, glow), { shadow: 0, lw: 0.012 }); ctx.strokeStyle = shade(wall, 0.6); ctx.lineWidth = 0.012; ctx.beginPath(); ctx.moveTo(cx, cy - ww * 0.6); ctx.lineTo(cx, cy + ww * 0.6); ctx.stroke(); }
  if (door) { const dw = Math.min(0.9, w * 0.22), dh = h * 0.72; paper(ctx, [[-dw / 2 + w * 0.0, 0], [dw / 2, 0], [dw / 2, dh], [-dw / 2, dh]], door, { shadow: 0, lw: 0.012 }); ctx.fillStyle = '#F3D27A'; ctx.beginPath(); ctx.arc(dw * 0.28, dh * 0.45, 0.04, 0, 7); ctx.fill(); }
}
export function fence(R, x0, x1, z, { h = 0.9, y = 0, col = '#8A6A52', snow = '#EEF5FB', gap = 0.32 } = {}) {
  for (let x = x0; x <= x1; x += gap) plane(R, x, y, z, (ctx) => { paper(ctx, [[-0.045, 0], [0.045, 0], [0.045, h], [0, h + 0.07], [-0.045, h]], col, { shadow: 0.015, lw: 0.008 }); ctx.fillStyle = snow; ctx.fillRect(-0.055, h - 0.02, 0.11, 0.06); });
  plane(R, (x0 + x1) / 2, y, z, (ctx) => { const w = x1 - x0; ctx.fillStyle = shade(col, 0.9); ctx.fillRect(-w / 2, h * 0.3, w, 0.05); ctx.fillRect(-w / 2, h * 0.7, w, 0.05); ctx.fillStyle = snow; ctx.fillRect(-w / 2, h * 0.7 + 0.04, w, 0.02); });
}

// ───── atmosphere ─────
/** world-locked snowfall in 3 depth layers (toward-camera drift), cheap: ~n dots */
export function snowfall(R, { n = 90, speed = 0.7, wind = 0.25, depth = [1.2, 16], seed = 5, alpha = 0.85, size = 0.0085 } = {}) {
  const cam = R.cam, ctx = R.ctx, t = R.T ?? R.t, F = cam.fwd, Rt = cam.right, U = cam.up;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const layer = i % 3, d = depth[0] + hash(seed, i, 1) * (depth[1] - depth[0]) * (layer === 0 ? 0.25 : layer === 1 ? 0.6 : 1);
    const half = d * 0.55, vy = (0.8 + layer * 0.15) * speed;
    const x0 = (hash(seed, i, 2) - 0.5) * 2 * half * 1.1, ph = hash(seed, i, 3) * 40;
    const yRaw = ((hash(seed, i, 4) * 2 * half * 1.9 - vy * (t + ph)) % (2 * half * 1.9)); const yy = (yRaw < 0 ? yRaw + 2 * half * 1.9 : yRaw) - half * 0.95;
    const xs = x0 + Math.sin(t * 0.8 + i) * 0.18 * d * 0.2 + wind * (t * 0.2 + ph) * 0.0 + Math.sin(i * 3.1 + t * 0.6) * 0.1;
    const wp = [cam.pos[0] + F[0] * d + Rt[0] * xs + U[0] * yy, cam.pos[1] + F[1] * d + Rt[1] * xs + U[1] * yy, cam.pos[2] + F[2] * d + Rt[2] * xs + U[2] * yy];
    const p = cam.project(wp[0], wp[1], wp[2]); if (!p.visible || p.x < -10 || p.x > R.W + 10 || p.y < -10 || p.y > R.H + 10) continue;
    const r = Math.max(0.9, p.scale * size * (0.6 + hash(seed, i, 5) * 0.8) * (layer === 0 ? 1.5 : 1));
    ctx.globalAlpha = alpha * (layer === 0 ? 0.55 : 0.9); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
  }
  ctx.restore();
}
/** smoke / steam column: soft puffs rising from world point, leaning with wind */
export function smoke(R, x, y, z, { h = 2.4, t0 = 0, w = 0.35, lean = 0.5, alpha = 0.55, col = '#E8EAF2', n = 9, rise = 0.6 } = {}) {
  const ctx = R.ctx, t = R.t - t0; if (t < 0) return;
  for (let i = 0; i < n; i++) {
    const ph = (((t * rise + i / n) % 1) + 1) % 1, age = ph, py = y + age * h, px = x + lean * age * age * h * 0.5 + Math.sin(age * 5 + i * 2.1) * w * 0.4;
    const p = R.cam.project(px, py, z); if (!p.visible) continue; const r = p.scale * (w * 0.5 + age * w * 1.4);
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, rgbaH(col, alpha * (1 - age) * 0.8)); g.addColorStop(1, rgbaH(col, 0));
    ctx.fillStyle = g; ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
  }
}
export function glowAt(R, x, y, z, r, col, a = 1) { const p = R.cam.project(x, y, z); if (!p.visible) return; const rr = p.scale * r; const g = R.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr); g.addColorStop(0, rgbaH(col, 0.9 * a)); g.addColorStop(0.4, rgbaH(col, 0.35 * a)); g.addColorStop(1, rgbaH(col, 0)); R.ctx.fillStyle = g; R.ctx.fillRect(p.x - rr, p.y - rr, rr * 2, rr * 2); }
/** soft-edged contact blob on ground */
export function groundBlob(R, x, y, z, rx, rz, col = 'rgba(40,50,110,0.3)') { const m = groundEllipse(R.cam, x, y, z, rx, rz); if (!m) return; const c = R.ctx; c.save(); c.setTransform(...m); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); }
export const horizonY = (cam, y = 0) => { const p = cam.project(cam.pos[0] + cam.fwd[0] * 5000, y, cam.pos[2] + cam.fwd[2] * 5000); return p.y; };

/** shallow depth of field for CU/MCU: call after the set is drawn and BEFORE R.flush() draws the characters. Blurs + dims (+ tints) everything painted so far,
 *  so the face is brighter and sharper than the soft background (value separation, "real close-up"). o: { blur px@540 (default 3), dim 0..1 (0.3), tint '#2A1E2E' } */
import { createCanvas } from './canvas.mjs';
let _bt = null;
export function bgFocus(R, { blur = 3, dim = 0.3, tint = '#2A1E2E' } = {}) {
  const { ctx, W, H } = R; if (!_bt || _bt.width !== W || _bt.height !== H) _bt = createCanvas(W, H);
  const t = _bt.getContext('2d'); t.clearRect(0, 0, W, H); t.drawImage(ctx.canvas, 0, 0);
  ctx.save(); ctx.filter = `blur(${(blur * W / 540).toFixed(1)}px)`; ctx.drawImage(_bt, 0, 0); ctx.filter = 'none'; ctx.restore();
  if (dim > 0) { ctx.save(); ctx.globalAlpha = dim; ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}

/** sun disc + glow at a world point (call right after drawSky, before hills/trees so they occlude it). o: {x=-40,y=14,z=-150, r=7 (m), col='#FFE2A0', glow=1, rays=0..1} */
export function sunDisc(R, o = {}) {
  const { ctx } = R, p = R.cam.project(o.x ?? -40, o.y ?? 14, o.z ?? -150); if (!p.visible) return;
  const r = Math.max(6, p.scale * (o.r ?? 7)), col = o.col || '#FFE2A0', g = o.glow ?? 1;
  ctx.save(); const gr = ctx.createRadialGradient(p.x, p.y, r * 0.5, p.x, p.y, r * 7); gr.addColorStop(0, `rgba(255,226,160,${0.55 * g})`); gr.addColorStop(1, 'rgba(255,226,160,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, R.W, R.H);
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,250,235,0.7)'; ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.7, 0, 7); ctx.fill(); ctx.restore();
}
