// _helpers_c.mjs - Builder C local helpers (S59-S85). Local fallbacks only; never edits lib/, assets/, sets/.
import { frameSubject } from '../lib/framing.mjs';
import { keyPath, withHandheld, withSpring, orbitPath, cranePath, dollyPath } from '../lib/kit2/camera3d.mjs';
import { pondBack, pondFront } from '../sets/pond.mjs';
import { snowfall, glowAt, rgbaH } from '../lib/world.mjs';
import { hash } from '../lib/kit2/util.mjs';
import { step, smooth, lerp, bump, settle, clamp } from '../lib/acting.mjs';
export { orbitPath, cranePath, dollyPath, step, smooth, lerp, bump, settle, clamp, frameSubject, keyPath, withHandheld, withSpring, hash, snowfall, glowAt, rgbaH };
export const FPS = 30;
/** camera path from two framing solves (a -> b over [0,dur] s), with light handheld. fs = frameSubject opts */
export function framed(a, b = null, { dur = 1.5, ease = 'inOut', amp = 0.004, rot = 0.1, seed = 7, W = 540, H = 960 } = {}) {
  const A = frameSubject({ ...a, W, H }), B = b ? frameSubject({ ...b, W, H }) : A;
  return withHandheld(keyPath([{ t: 0, ...A, ease }, { t: dur, ...B }]), { amp, rotDeg: rot, seed });
}
/** screen-space ember motes rising from a world/screen region. pts: array of {x,y} sources (px) or a bbox {x,y,w,h}; k 0..1 density */
export function emberMotes(R, src, { k = 1, n = 40, rise = 0.28, seed = 3, size = 1, spread = 1, t0 = 0, tint = null } = {}) {
  const { ctx, W, H } = R, t = R.t - t0; if (t < 0 || k <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const m = Math.round(n * k);
  for (let i = 0; i < m; i++) {
    const h1 = hash(i, seed, 11), h2 = hash(i, seed, 23), h3 = hash(i, seed, 37), life = 1.3 + h3 * 1.5, ph = (((t * 0.8 + h1 * life) % life) + life) % life / life;
    let x, y0;
    if (Array.isArray(src)) { const p = src[i % src.length]; x = p.x + (h2 - 0.5) * W * 0.05 * spread; y0 = p.y + (h1 - 0.5) * H * 0.02; }
    else { x = src.x + src.w * h2; y0 = src.y + src.h * (0.1 + 0.9 * h1); }
    const y = y0 - ph * H * rise * (0.6 + h3 * 0.8), xx = x + Math.sin(ph * 6 + h1 * 9) * W * 0.018 * spread + ph * W * 0.02;
    const r = Math.max(1, W * 0.0034 * (0.5 + h3) * size) * (1 - ph * 0.45), a = Math.sin(ph * Math.PI) * Math.min(1, k * 1.2);
    ctx.globalAlpha = a * 0.35; ctx.fillStyle = '#FF7A2F'; ctx.beginPath(); ctx.arc(xx, y, r * 2.8, 0, 7); ctx.fill();
    ctx.globalAlpha = a * 0.95; ctx.fillStyle = tint || '#FFC060'; ctx.beginPath(); ctx.arc(xx, y, r, 0, 7); ctx.fill();
  }
  ctx.restore();
}
/** hand / body point from the last drawn actor (set by compositor R.lastActor): joint name wr|el|sh|head, side 1=L -1=R */
export function jointPx(ret, joint, side = 1) { if (!ret) return null; const { sk, pr } = ret.out; if (joint === 'head') return pr(sk.headC); const j = sk.arms[side]; return pr(j[joint]); }
/** soft warm glow disc in screen space */
export function glowPx(R, x, y, r, col = '#FFB347', a = 0.6) { const { ctx } = R; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgbaH(col, a)); g.addColorStop(0.4, rgbaH(col, a * 0.35)); g.addColorStop(1, rgbaH(col, 0)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
/** standard pond scene wrapper: back, snowfall bg, call fg() for after-flush stuff */
export function pond(R, o = {}) { pondBack(R, { memorial: o.memorial ?? true, flame: o.flame ?? 0, ...o }); }
export function pondFg(R, o = {}) { pondFront(R, o); }
export function blurFg(R, fn, px = 3) { const { ctx } = R; ctx.save(); try { ctx.filter = `blur(${Math.max(0.5, px * (R.W / 540))}px)`; } catch {} fn(ctx); ctx.filter = 'none'; ctx.restore(); }
/** brightness/vignette helper for CU: warm key glow from a side */
export function keyGlow(R, x, y, r, col = '#FFC070', a = 0.35) { glowPx(R, x, y, r, col, a); }

// ───────────────────────── blur / focus ─────────────────────────
/** draw whatever fn draws with a canvas blur (px at 540 wide). */
export function withBlur(R, px, fn) { const { ctx } = R; ctx.save(); if (px > 0.2) ctx.filter = `blur(${(px * R.W / 540).toFixed(2)}px)`; fn(); ctx.filter = 'none'; ctx.restore(); }
/** flush queued items with a blur */
export function flushBlur(R, px) { withBlur(R, px, () => R.flush()); }

// ───────────────────────── character state helpers ─────────────────────────
/** eye centre in screen px of a drawn actor's head (approx. from the rig's face layout) */
export function eyePx(ret, spec, side = 1) {
  const { sk, pr } = ret.out, hc = pr(sk.headC), s = ret.s, P = spec.prop, E = spec.face || {};
  const yawH = sk.yaw + (sk.headYaw || 0) * Math.PI / 180, cs = Math.cos(yawH), sn = Math.sin(yawH), wsq = Math.max(0.12, Math.abs(cs));
  const rx = P.headH * P.headW * 0.5 * s, ry = P.headH * 0.5 * s;
  const fx = sn * rx * 0.62, fy = (sk.headPitch || 0) * ry * 0.7 + ry * (E.eyeY ?? 0.08);
  const roll = sk.headRoll || 0, dx = fx + side * rx * (E.sep ?? 0.42) * wsq, dy = fy;
  return { x: hc.x + dx * Math.cos(roll) - dy * Math.sin(roll), y: hc.y + dx * Math.sin(roll) + dy * Math.cos(roll), er: rx * (E.eye ?? 0.2), rx, ry };
}
/** a single tear (water drop + highlight) rolling down a cheek from an eye. u 0..1 progress; ember = amber glowing tear */
export function tearDrop(R, e, u, { side = 1, ember = false, size = 1 } = {}) {
  if (u <= 0 || u >= 1.2) return; const { ctx } = R, uu = Math.min(1, u), x = e.x + side * e.er * (0.15 + 0.5 * uu), y = e.y + e.er * (1.3 + 5.2 * uu * uu), r = e.er * 0.34 * size;
  ctx.save();
  if (ember) { ctx.globalCompositeOperation = 'lighter'; for (let i = 1; i <= 6; i++) { const uy = uu - i * 0.06; if (uy < 0) break; ctx.globalAlpha = 0.5 * (1 - i / 7); ctx.fillStyle = '#FFB347'; ctx.beginPath(); ctx.arc(e.x + side * e.er * (0.15 + 0.5 * uy), e.y + e.er * (1.3 + 5.2 * uy * uy), r * 0.8 * (1 - i / 8), 0, 7); ctx.fill(); } ctx.globalAlpha = 1; ctx.fillStyle = '#FFE0A0'; }
  else ctx.fillStyle = 'rgba(205,232,255,0.92)';
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.8, r * 1.25, 0, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.3, r * 0.22, 0, 7); ctx.fill(); ctx.restore();
}
/** wet eye: glossy water line + highlight, k 0..1 */
export function wetEye(R, e, k) { if (k <= 0) return; const { ctx } = R; ctx.save(); ctx.globalAlpha = 0.75 * k; ctx.strokeStyle = 'rgba(200,230,255,0.9)'; ctx.lineWidth = Math.max(1.2, e.er * 0.16); ctx.beginPath(); ctx.ellipse(e.x, e.y + e.er * 0.12, e.er * 0.95, e.er * 1.05, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); ctx.globalAlpha = 0.35 * k; ctx.fillStyle = 'rgba(190,225,255,0.9)'; ctx.beginPath(); ctx.ellipse(e.x, e.y + e.er * 0.75, e.er * 0.9, e.er * 0.28, 0, 0, 7); ctx.fill(); ctx.restore(); }
/** breath fog puff at a mouth position (px), k 0..1 phase */
export function breathPuff(R, x, y, k, { dirx = 0.3, size = 1, a = 0.5 } = {}) { if (k <= 0 || k >= 1) return; const { ctx, W } = R; ctx.save(); for (let i = 0; i < 5; i++) { const u = Math.min(1, k + i * 0.05), px = x + dirx * W * 0.12 * u + i * W * 0.012, py = y - W * 0.08 * u - i * W * 0.006, r = W * (0.02 + 0.06 * u) * size; const g = ctx.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(255,255,255,${a * (1 - k) * 0.7})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(px - r, py - r, r * 2, r * 2); } ctx.restore(); }

/** `held` callback factory: dark paper silhouette (for sun-behind shots) - tints the drawn rig before the light pass */
export const silhouetteHeld = (col = 'rgba(52,30,78,0.86)') => (c, out, s) => { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = col; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); };
/** `held` callback factory: ember dissolve with a chosen origin. st = {d 0..1, origin:(out,s)=>{x,y}, R (px radius fn), seed, cell}; collects erased-cell positions in st.pts */
export function dissolveHeld(st) {
  return (c, out, s) => {
    const d = st.d || 0; st.pts = []; if (d <= 0) return;
    const o = st.origin(out, s), RR = st.radius(out, s), cell = Math.max(4, c.canvas.width * (st.cell ?? 0.014)), bb = st.bbox(out, s), seed = st.seed ?? 3;
    c.save(); c.globalCompositeOperation = 'destination-out';
    for (let y = bb.y; y < bb.y + bb.h; y += cell) for (let x = bb.x; x < bb.x + bb.w; x += cell) {
      const hv = hash(Math.floor(x / cell), Math.floor(y / cell), seed), dist = Math.hypot(x - o.x, (y - o.y) * (st.aspect ?? 1)) / RR, thr = d * 1.5 - dist * (st.spread ?? 1.0);
      if (hv < thr) { c.globalAlpha = Math.min(1, (thr - hv) * 3.5); c.beginPath(); c.arc(x + cell / 2, y + cell / 2, cell * (0.6 + hv * 0.5), 0, 7); c.fill(); if (hv < thr - 0.25 && hv < 0.5) st.pts.push({ x: x + cell / 2, y: y + cell / 2 }); }
    }
    c.restore();
  };
}
/** bbox of a drawn actor's body from its joints (px, in layer space) */
export const bodyBox = (out, s, pad = 1.2) => { const pts = []; const { sk, pr } = out; for (const sd of [-1, 1]) { pts.push(pr(sk.arms[sd].wr), pr(sk.arms[sd].sh), pr(sk.legs[sd].ank)); } pts.push(pr(sk.headC), pr(sk.pelvis)); const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), x0 = Math.min(...xs) - s * 0.3 * pad, x1 = Math.max(...xs) + s * 0.3 * pad, y0 = Math.min(...ys) - s * 0.35 * pad, y1 = Math.max(...ys) + s * 0.15; return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; };

// ───────────────────────── time effects ─────────────────────────
/** hit-stop: freeze shot time for `n` frames after frame f0 (local frames). returns remapped t (s) */
export const hitStopT = (t, f0, n) => { const f = t * FPS; return f < f0 ? t : f < f0 + n ? f0 / FPS : (f - n) / FPS; };

// ───────────────────────── pond pair staging ─────────────────────────
export const BX = -0.32, LX = 0.32, PZ = -1.9; // boy / Lily at the pond edge (facing each other along x)
export const sunSky = (R, el, az = 96) => { R.sky = { ...R.sky, el, az }; };
/** kneeling boy (both knees) facing +x at position at */
export const kneel = (k = 1) => ({ legL: { a: 0, k: 1.5 * k, b: 0.04 }, legR: { a: 0, k: 1.5 * k, b: 0.04 }, pelvisY: 0.34 + 0.42 * (1 - k) });
/** hug pair states. u 0..1 embrace; returns {boy, lily} state fns. gap = chest distance */
export function hugStates({ cx = 0, z = PZ, u = (t) => 1, shake = (t) => 0, boyFace = () => ({}), lilyFace = () => ({}), boyVisit = () => 0.8, boyExtra = () => ({}) } = {}) {
  const boy = (t) => { const e = u(t), g = 0.36 - 0.14 * e, bx = cx - g / 2, lx = cx + g / 2, sh = shake(t);
    return { at: [bx, 0, z], worldYaw: 62, ...kneel(1), lean: 0.1 + 0.14 * e, headPitch: 0.35 * e, headYaw: -10 * e, visit: boyVisit(t), bob: 0.004 * sh,
      armL: { ikWorld: [lx + 0.1, 0.8 - 0.02 * sh, z + 0.12], pole: [0, -1, 0.6] }, armR: { ikWorld: [lx + 0.1, 0.64, z - 0.12], pole: [0, -1, -0.6] }, hand: { L: 'hold', R: 'hold' }, face: { mouth: 'closed', brow: 0.6, blush: 0.3, blink: 0.9, ...boyFace(t) }, ...boyExtra(t) }; };
  const lily = (t) => { const e = u(t), g = 0.36 - 0.14 * e, lx = cx + g / 2, bx = cx - g / 2, sh = shake(t);
    return { at: [lx, 0, z], worldYaw: -62, lean: 0.26 * e, headPitch: 0.3 * e, headYaw: 10 * e, bob: 0.004 * sh,
      armL: { ikWorld: [bx - 0.04, 0.82, z - 0.2], pole: [0, -1, -0.6] }, armR: { ikWorld: [bx - 0.05, 0.68, z + 0.2], pole: [0, -1, 0.6] }, hand: { L: 'fist', R: 'fist' }, face: { mouth: 'tremble', brow: 1, blush: 0.8, blink: 0.9, ...lilyFace(t) } }; };
  return { boy, lily };
}
/** put the sun on screen: glow + disc at world direction (az, el) is handled by R.sky override; here a warm bloom on top of the frame */
export function bloom(R, a, col = '#FFF0D0') { if (a <= 0) return; const { ctx, W, H } = R; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.45, H * 0.7); g.addColorStop(0, rgbaH(col, 0.8 * a)); g.addColorStop(1, rgbaH(col, 0.15 * a)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
/** barrel/zoom lens punch applied to the canvas after drawing */
import { lensPunch, applyLensWarp } from '../lib/kit2/camera3d.mjs';
import { createCanvas } from '../lib/canvas.mjs';
let _tmp = null;
export function lensWarp(R, e, { barrelK = 0.3, zoomK = 0.1 } = {}) { if (e <= 0.01) return; const { ctx, W, H } = R; if (!_tmp || _tmp.width !== W) _tmp = createCanvas(W, H); const x = _tmp.getContext('2d'); x.clearRect(0, 0, W, H); x.drawImage(ctx.canvas, 0, 0); applyLensWarp(ctx, _tmp, { barrel: e * barrelK, zoom: 1 + e * zoomK }); }
export { lensPunch };
export const lbCurve = (a0, a1, b0, b1, mx = 1.5) => (t) => { const f = t * FPS; return f < a0 ? 0 : f < a1 ? mx * smooth((f - a0) / (a1 - a0)) : f < b0 ? mx : f < b1 ? mx * (1 - smooth((f - b0) / (b1 - b0))) : 0; };

/** foreground OTS Lily (back of head, beanie + pom-pom, braid with red ribbon, red puffer shoulder), drawn flat in screen space, soft. side -1 left / 1 right. size ~ head width as fraction of W */
export function lilyOTS(R, { side = -1, size = 0.5, y = 0.72, blur = 5, sway = 0, rim = '#FFB347' } = {}) {
  const { ctx, W, H } = R, hw = W * size, cx = side < 0 ? W * 0.02 : W * 0.98, cy = H * y, t = R.t;
  ctx.save(); ctx.filter = `blur(${(blur * W / 540).toFixed(1)}px)`;
  // shoulder / puffer
  ctx.fillStyle = '#C21F36'; ctx.beginPath(); ctx.ellipse(cx + side * hw * 0.1, cy + hw * 1.1, hw * 1.35, hw * 0.75, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8F1426'; ctx.lineWidth = W * 0.004; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.ellipse(cx + side * hw * 0.1, cy + hw * (0.75 + i * 0.28), hw * 1.25, hw * 0.1, 0, 0, Math.PI); ctx.stroke(); }
  // cream collar
  ctx.fillStyle = '#F2E6CF'; ctx.beginPath(); ctx.ellipse(cx, cy + hw * 0.62, hw * 0.55, hw * 0.2, 0, 0, 7); ctx.fill();
  // hair + head
  { const hg = ctx.createRadialGradient(cx - side * hw * 0.25, cy - hw * 0.1, hw * 0.05, cx, cy, hw * 0.7); hg.addColorStop(0, '#6B4A3C'); hg.addColorStop(0.5, '#3A2A24'); hg.addColorStop(1, '#2A1D1A'); ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(cx, cy, hw * 0.62, hw * 0.66, 0, 0, 7); ctx.fill(); }
  // braid
  const bx = cx - side * hw * 0.55, sw = Math.sin(t * 1.7) * hw * 0.04 + sway * hw; ctx.fillStyle = '#3A2A24';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(bx + sw * i * 0.3, cy + hw * (0.1 + i * 0.22), hw * 0.13, hw * 0.13, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#D7263D'; ctx.beginPath(); ctx.ellipse(bx + sw * 1.4, cy + hw * 1.22, hw * 0.14, hw * 0.07, 0, 0, 7); ctx.fill();
  // beanie + pom
  ctx.fillStyle = '#F2E6CF'; ctx.beginPath(); ctx.ellipse(cx, cy - hw * 0.28, hw * 0.64, hw * 0.46, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(cx - hw * 0.64, cy - hw * 0.3, hw * 1.28, hw * 0.14);
  ctx.beginPath(); ctx.arc(cx + sway * hw, cy - hw * 0.78, hw * 0.2, 0, 7); ctx.fill();
  // warm rim on the sun side
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgbaH(rim, 0.9); ctx.lineWidth = W * 0.016; ctx.beginPath(); ctx.ellipse(cx, cy, hw * 0.63, hw * 0.67, 0, -Math.PI * 0.9, -Math.PI * 0.1); ctx.stroke();
  ctx.filter = 'none'; ctx.restore();
}

/** robust ground print (no behind-camera basis): kind 'lily' star tread (stays) or 'boy' (big, glassy; k = melt 0..1 remaining). L = length m; yaw deg (0 = toward +z, 90 = toward +x). */
export function stampPrint(R, { x, z, yaw = 90, L = 0.19, foot = 'L', k = 1, amber = 0, kind = 'lily', detail = 1 }) {
  const { ctx, cam } = R; if (k <= 0.02) return; const e = 0.12 * L + 0.02;
  const O = cam.project(x, 0.004, z); if (!O.visible || O.x < -300 || O.x > R.W + 300 || O.y < -200 || O.y > R.H + 300) return;
  const yr = yaw * Math.PI / 180, fx = Math.sin(yr), fz = Math.cos(yr), sx = Math.cos(yr), sz = -Math.sin(yr);
  const F = cam.project(x + fx * e, 0.004, z + fz * e), S = cam.project(x + sx * e, 0.004, z + sz * e); if (!F.visible || !S.visible) return;
  const a = [(F.x - O.x) / e, (F.y - O.y) / e], b = [(S.x - O.x) / e, (S.y - O.y) / e], sg = foot === 'L' ? -1 : 1;
  ctx.save(); ctx.setTransform(a[0], a[1], b[0], b[1], O.x, O.y); ctx.scale(L * k, L * k);
  const sole = (dx, dy, s = 1) => { ctx.beginPath(); ctx.ellipse(-0.3 * s + dx, dy, 0.2 * s, 0.17 * s, 0, 0, 7); ctx.ellipse(0.22 * s + dx, dy + 0.01 * sg, 0.3 * s, 0.2 * s, 0, 0, 7); };
  ctx.fillStyle = 'rgba(40,60,130,0.28)'; sole(0.05, 0.05, 1.12); ctx.fill();                       // pressed-in shadow rim
  ctx.fillStyle = kind === 'boy' ? '#B4CBE8' : '#9DB6DA'; sole(0, 0); ctx.fill();               // bowl
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; sole(0.03, -0.045, 0.96); ctx.fill();                  // lit lip
  ctx.fillStyle = kind === 'boy' ? '#AFC6E4' : '#8FA8D0'; sole(-0.015, 0.02, 0.9); ctx.fill();
  if (kind === 'lily' && detail) { ctx.strokeStyle = 'rgba(60,80,150,0.65)'; ctx.lineWidth = 0.035; ctx.lineCap = 'round'; for (const cx of [-0.3, 0.26]) for (let i = 0; i < 5; i++) { const an = (i / 5) * Math.PI * 2, r1 = 0.04, r2 = 0.13; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * r1, Math.sin(an) * r1 * 0.9); ctx.lineTo(cx + Math.cos(an) * r2, Math.sin(an) * r2 * 0.9); ctx.stroke(); } ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 8; i++) { ctx.fillRect(-0.45 + i * 0.12, -0.2 + ((i * 37) % 5) * 0.08, 0.03, 0.03); } }
  if (amber > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,170,70,${0.6 * amber})`; sole(0, 0, 1.05); ctx.fill(); }
  ctx.restore();
}

/** local sun disc (screen space) drawn after the backdrop: clipped by a horizon line so it sits behind the hills. k 0..1 brightness */
export function sunDisc(R, { x = 0.5, y = 0.5, r = 0.12, clipY = 0.62, k = 1 } = {}) {
  const { ctx, W, H } = R; if (k <= 0) return;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H * clipY); ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  let g = ctx.createRadialGradient(W * x, H * y, 0, W * x, H * y, W * r * 5);
  g.addColorStop(0, `rgba(255,190,110,${0.55 * k})`); g.addColorStop(0.3, `rgba(255,120,80,${0.22 * k})`); g.addColorStop(1, 'rgba(255,90,70,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over';
  g = ctx.createRadialGradient(W * x, H * y, 0, W * x, H * y, W * r);
  g.addColorStop(0, `rgba(255,248,214,${k})`); g.addColorStop(0.75, `rgba(255,214,130,${k})`); g.addColorStop(1, `rgba(255,170,90,${k})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W * x, H * y, W * r, 0, 7); ctx.fill();
  ctx.restore();
}
/** cool dusk-blue silhouette with a warm sun-side rim (dir +1 = sun on the right, -1 left); held callback for R.actor */
export function rimSilhouette(dir = 1, { base = 'rgba(48,40,96,0.8)', rim = 'rgba(255,170,90,0.75)' } = {}) {
  return (c, o, s) => {
    const w = c.canvas.width, h = c.canvas.height; c.save(); c.globalCompositeOperation = 'source-atop';
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(dir > 0 ? w : 0, 0, dir > 0 ? w * 0.35 : w * 0.65, 0); g.addColorStop(0, rim); g.addColorStop(1, 'rgba(255,170,90,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore();
  };
}

/** wrap R.actor so every state gets slow head sway, brow wobble and breath weight: no face holds still (call at the top of render) */
export function liveActors(R, { k = 1 } = {}) {
  if (R._live) return R; R._live = true; const orig = R.actor.bind(R);
  R.actor = (id, fn, o) => orig(id, (t) => {
    const s = fn(t), ph = (id.charCodeAt(0) % 7) * 1.1;
    const face = { ...(s.face || {}) }; face.browUp = (face.browUp || 0) + 0.16 * k * (0.5 + 0.5 * Math.sin(t * 1.9 + ph));
    if (face.look == null) face.look = [0.12 * k * Math.sin(t * 1.3 + ph), 0.06 * k * Math.sin(t * 0.9)];
    return { ...s, face, headYaw: (s.headYaw || 0) + 3.2 * k * Math.sin(t * 1.5 + ph), headPitch: (s.headPitch || 0) + 0.05 * k * Math.sin(t * 2.1 + ph), headRoll: (s.headRoll || 0) + 0.035 * k * Math.sin(t * 1.1 + ph), bob: (s.bob || 0) + 0.004 * k * Math.sin(t * 2.4 + ph), lean: (s.lean || 0) + 0.1 * k * Math.sin(t * 1.7 + ph), sideLean: (s.sideLean || 0) + 0.18 * k * Math.sin(t * 1.3 + ph) };
  }, o);
  return R;
}
/** cool dusk vignette over the backdrop (call after pond()/sets, before actors) so warm faces separate */
export function duskVignette(R, { a = 0.6, cy = 0.42 } = {}) {
  const { ctx, W, H } = R; ctx.save();
  const g = ctx.createRadialGradient(W * 0.5, H * cy, W * 0.2, W * 0.5, H * cy, H * 0.62);
  g.addColorStop(0, 'rgba(30,40,100,0)'); g.addColorStop(1, `rgba(28,36,96,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
