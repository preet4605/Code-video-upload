// _helpers_c.mjs - Builder C local helpers (S59-S85). Local fallbacks only; never edits lib/, assets/, sets/.
import { frameSubject } from '../lib/framing.mjs';
import { keyPath, withHandheld, withSpring } from '../lib/kit2/camera3d.mjs';
import { pondBack, pondFront } from '../sets/pond.mjs';
import { snowfall, glowAt, rgbaH } from '../lib/world.mjs';
import { hash } from '../lib/kit2/util.mjs';
import { step, smooth, lerp, bump, settle, clamp } from '../lib/acting.mjs';
export { step, smooth, lerp, bump, settle, clamp, frameSubject, keyPath, withHandheld, withSpring, hash, snowfall, glowAt, rgbaH };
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
