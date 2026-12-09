/**
 * actor.mjs - place a rig character in the 3D scene: contact shadow, secondary-motion spring, light pass, visit effect (amber rim, motes,
 * translucent edges, dissolve), ice reflection (spec.reflects false = the Boy has none), subject capture for the motion gates.
 *   drawActor(R, 'boy', (t)=>({ at:[x,0,z], yaw, ...pose }), { visit, ice, alpha })
 * State fn is evaluated at t and a few earlier frames (spring for flaps/scarf/braids/pom-pom).
 */
import { createCanvas } from './canvas.mjs';
import { drawRig, hex2rgb, D2R } from './rig.mjs';
import { shadeLayer } from './paperlight.mjs';
import { contactShadow } from './kit2/grounding.mjs';
import { hash } from './kit2/util.mjs';
import { CHARS } from '../assets/index.mjs';
import { drawBiscuit } from '../assets/biscuit.mjs';

const pool = new Map();
function getLayer(key, W, H) { let e = pool.get(key); if (!e || e.canvas.width !== W || e.canvas.height !== H) { const canvas = createCanvas(W, H); e = { canvas, ctx: canvas.getContext('2d') }; pool.set(key, e); } return e; }

/** damped spring lag of a driver channel over the last ~0.6 s -> secondary motion angle channels */
function springSec(fn, t, fps = 30) {
  let x = 0, v = 0, y = 0, vy = 0; const dt = 1 / fps, n = 16;
  const drv = (tt) => { const s = fn(tt); return [((s.headYaw || 0) * D2R) * 0.9 + (s.at ? s.at[0] * 0.9 : 0) + (s.px || 0) * 0.9 + (s.dragX || 0) + (s.yaw || 0) * D2R * 0.15, (s.bob || 0) * 14 + (s.at ? s.at[1] * 2.5 : 0) + (s.air || 0) * 4 - (s.crouch || 0) * 5]; };
  let u = drv(t - n * dt); x = 0; y = 0;
  for (let i = -n + 1; i <= 0; i++) {
    const d = drv(t + i * dt);
    const ax = 180 * (d[0] - x) - 14 * v, ay = 220 * (d[1] - y) - 15 * vy;
    v += ax * dt; x += v * dt; vy += ay * dt; y += vy * dt;
  }
  const d = drv(t);
  return { lx: Math.max(-0.9, Math.min(0.9, (d[0] - x) * 6)), ly: Math.max(-0.9, Math.min(0.9, (d[1] - y) * 1.5)) };
}

const blinkAt = (id, t) => { // hash-scheduled blink every ~3.2 s, 0.16 s long
  const per = 3.1, k = Math.floor(t / per), off = 0.4 + hash(k, id.length * 7) * 2.2, d = t - (k * per + off);
  return d > 0 && d < 0.16 ? Math.sin((d / 0.16) * Math.PI) : 0;
};

export function drawActor(R, id, stFn, opts = {}) {
  const cam = R.cam;
  const spec = CHARS[id] || opts.spec; if (!spec) throw new Error('unknown character ' + id);
  const { ctx, W, H, t } = R;
  let st = stFn(t);
  if (st.hidden) return null;
  if (st.worldYaw != null) { const f = cam.fwd, psi0 = Math.atan2(-f[0], -f[2]) * 180 / Math.PI; st = { ...st, yaw: st.worldYaw - psi0 }; const raw = stFn; stFn = (tt) => { const q = raw(tt); return q.worldYaw != null ? { ...q, yaw: q.worldYaw - psi0 } : q; }; }
  const at = st.at || [0, 0, 0];
  const p = cam.project(at[0], at[1], at[2]); if (!p.visible) return null;
  const s = p.scale * (st.scale || 1);
  // world-space IK targets -> character space (needs worldYaw): armL/armR: { ikWorld:[x,y,z] }
  if (st.worldYaw != null) { const psi = st.worldYaw * D2R, cp = Math.cos(psi), sp = Math.sin(psi); for (const k of ['armL', 'armR']) { const A = st[k]; if (A && A.ikWorld) { const dx = A.ikWorld[0] - at[0], dz = A.ikWorld[2] - at[2]; st = { ...st, [k]: { ...A, ik: [dx * cp - dz * sp, A.ikWorld[1] - at[1], dx * sp + dz * cp], ikWorld: undefined } }; } } }
  const sec = { ...springSec(stFn, t), ph: t, wind: st.wind || 0 };
  const pose = { ...st, sec: { ...sec, ...(st.sec || {}) } };
  // breathing + blink + micro sway so nothing is a mannequin
  const breath = Math.sin((t / 3.5) * Math.PI * 2);
  pose.bob = (pose.bob || 0) + (st.noBreath ? 0 : 0.004 * spec.h * breath);
  pose.lean = (pose.lean || 0) + (st.noBreath ? 0 : 0.012 * breath);
  pose.face = { ...(pose.face || {}) };
  if (pose.face.blink == null) pose.face.blink = blinkAt(id, t);
  // layout the bbox on screen
  const hpx = spec.h * s, wpx = hpx * 1.1;
  const x0 = Math.max(0, Math.floor(p.x - wpx * 0.65)), x1 = Math.min(W, Math.ceil(p.x + wpx * 0.65)), y0 = Math.max(0, Math.floor(p.y - hpx * 1.22 - (st.air || 0) * s)), y1 = Math.min(H, Math.ceil(p.y + hpx * 0.12));
  if (x1 <= x0 || y1 <= y0) return null;
  const bb = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  const lay = getLayer('lay' + id, W, H), tmp = getLayer('tmp', W, H);
  lay.ctx.clearRect(bb.x, bb.y, bb.w, bb.h);
  // ground shadow first (on the main canvas), pointing away from the key light
  if (!st.noShadow) contactShadow(ctx, cam, [at[0], at[1], at[2]], { radius: 0.5 * (spec.shadowR || 1), heightM: spec.h, opacity: R.light.shadowA ?? 0.5, lift: st.air || 0, aspect: 0.55, color: R.light.shadowRGB || '40,50,110' });
  lay.ctx.save(); lay.ctx.beginPath(); lay.ctx.rect(bb.x, bb.y, bb.w, bb.h); lay.ctx.clip();
  const out = drawRig(lay.ctx, spec, pose, { s, ox: p.x, oy: p.y });
  lay.ctx.restore();
  if (opts.held) opts.held(lay.ctx, out, s);
  if (st.sinkClip != null) { const base0 = cam.project(at[0], st.sinkClip, at[2]).y; lay.ctx.save(); lay.ctx.globalCompositeOperation = 'destination-in'; lay.ctx.fillStyle = '#000'; lay.ctx.fillRect(bb.x, bb.y, bb.w, Math.max(0, base0 - bb.y)); lay.ctx.restore(); }
  // light pass
  const LL = R.lightDirFor ? R.lightDirFor(at) : R.light.L;
  const visit = st.visit || opts.visit || 0;
  shadeLayer(lay, tmp, bb, { ...R.light, L: LL, rim: visit ? '#FFB347' : R.light.rim }, Math.max(1.5, W * 0.0048));
  if (visit) { visitGlow(lay, tmp, bb, visit, W, LL, id, t); amberRim(lay, tmp, bb, visit, W); }
  // dissolve (ember): erase a noisy front moving up from the feet/hands, spawn embers along it
  const diss = st.dissolve || 0;
  if (diss > 0) dissolve(lay, bb, diss, id, t, W);
  // reflection on ice (the Boy has none)
  const iceY = st.ice ?? opts.ice;
  if (iceY != null && (spec.reflects !== false) && !st.noReflect) {
    const rf = getLayer('refl', W, H); rf.ctx.clearRect(0, 0, W, H);
    const baseY = p.y; const bh = Math.min(hpx * 0.9, H - baseY);
    rf.ctx.save(); rf.ctx.translate(0, baseY * 2); rf.ctx.scale(1, -1); rf.ctx.drawImage(lay.canvas, bb.x, bb.y, bb.w, bb.h, bb.x, bb.y, bb.w, bb.h); rf.ctx.restore();
    rf.ctx.globalCompositeOperation = 'destination-out'; const g = rf.ctx.createLinearGradient(0, baseY, 0, baseY + bh); g.addColorStop(0, 'rgba(0,0,0,0.45)'); g.addColorStop(1, 'rgba(0,0,0,1)'); rf.ctx.fillStyle = g; rf.ctx.fillRect(0, baseY, W, bh + 2); rf.ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.globalAlpha = (R.light.reflA ?? 0.55) * (st.alpha ?? 1); ctx.beginPath(); ctx.rect(0, baseY, W, bh); ctx.clip(); ctx.drawImage(rf.canvas, 0, 0); ctx.restore();
  }
  // paper drop shadow: every figure is a paper layer lying on the background; a soft dark halo (offset away from the light) separates it in value
  if (opts.paperShadow !== false) { ctx.save(); ctx.globalAlpha = (st.alpha ?? 1) * 0.9; const cl = hex2rgb(spec.col.cloth), lum = (0.2126 * cl[0] + 0.7152 * cl[1] + 0.0722 * cl[2]) / 255; ctx.shadowColor = lum < 0.42 ? `rgba(255,238,205,${R.light.paperGlowA ?? 0.8})` : `rgba(24,20,48,${R.light.paperShadowA ?? 0.55})`; ctx.shadowBlur = Math.max(5, W * 0.024); ctx.shadowOffsetX = lum < 0.42 ? 0 : -LL[0] * W * 0.007; ctx.shadowOffsetY = lum < 0.42 ? 0 : -LL[1] * W * 0.007; ctx.drawImage(lay.canvas, bb.x, bb.y, bb.w, bb.h, bb.x, bb.y, bb.w, bb.h); ctx.restore(); }
  ctx.save(); ctx.globalAlpha = (st.alpha ?? 1) * (1 - 0.1 * visit);
  if (visit) { ctx.shadowColor = 'rgba(255,160,50,0.95)'; ctx.shadowBlur = Math.max(8, W * 0.04) * visit; }
  ctx.drawImage(lay.canvas, bb.x, bb.y, bb.w, bb.h, bb.x, bb.y, bb.w, bb.h);
  ctx.restore();
  if (visit || diss) embers(ctx, bb, Math.max(visit, diss ? 1 : 0), diss, id, t, W, st.emberTint);
  if (R.capture) R.capture(id, lay.canvas, bb);
  return { bb, out, foot: p, s, pose };
}

function amberRim(lay, tmp, bb, k, W) {
  const { x, y, w, h } = bb, t = tmp.ctx, rw = Math.max(2.2, W * 0.0085);
  t.save(); t.clearRect(x, y, w, h); t.drawImage(lay.canvas, x, y, w, h, x, y, w, h);
  t.globalCompositeOperation = 'destination-out'; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) t.drawImage(lay.canvas, x, y, w, h, x + dx * rw, y + dy * rw, w, h);
  t.globalCompositeOperation = 'source-in'; t.fillStyle = `rgba(255,188,80,${0.95 * k})`; t.fillRect(x, y, w, h); t.restore();
  lay.ctx.save(); lay.ctx.globalCompositeOperation = 'source-atop'; lay.ctx.drawImage(tmp.canvas, x, y, w, h, x, y, w, h); lay.ctx.restore();
}
function dissolve(lay, bb, d, id, t, W) {
  const { x, y, w, h } = bb, c = lay.ctx; c.save(); c.globalCompositeOperation = 'destination-out';
  // front sweeps from the extremities (fingertips/feet) upward: erase blobs wherever local noise < d
  const cell = Math.max(5, W * 0.016), nx = Math.ceil(w / cell), ny = Math.ceil(h / cell);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const px = x + i * cell, py = y + j * cell, hv = hash(i, j, id.length);
    const edge = Math.abs((px + cell / 2 - (x + w / 2)) / (w / 2)); // extremities first = far from the spine
    const thr = d * 1.35 - (1 - edge) * 0.35 - (1 - (py - y) / h) * 0.0;
    if (hv < thr) { c.globalAlpha = Math.min(1, (thr - hv) * 4); c.beginPath(); c.arc(px + cell / 2, py + cell / 2, cell * (0.55 + hv * 0.3), 0, 7); c.fill(); }
  }
  c.restore();
}
export function embers(ctx, bb, k, diss, id, t, W, tint) {
  const n = Math.round(10 + 26 * k + 40 * (diss || 0));
  ctx.save();
  for (let i = 0; i < n; i++) {
    const h1 = hash(i, 17, id.length), h2 = hash(i, 23, id.length), h3 = hash(i, 31, id.length);
    const life = 1.2 + h3 * 1.6, ph = ((t * 0.9 + h1 * life) % life) / life;
    const x = bb.x + bb.w * (0.2 + 0.6 * h2) + Math.sin(ph * 6 + h1 * 9) * bb.w * 0.05, y = bb.y + bb.h * (0.15 + 0.75 * h1) - ph * bb.h * 0.3;
    const r = Math.max(0.9, W * 0.0028 * (0.5 + h3)) * (1 - ph * 0.5), a = Math.sin(ph * Math.PI);
    ctx.globalAlpha = a * 0.5; ctx.fillStyle = '#FF8A2E'; ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, 7); ctx.fill();
    ctx.globalAlpha = a * 0.95; ctx.fillStyle = '#FFC85A'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.restore();
}

/** Visit look: warm inner glow on the lit side (value separation), crumbling translucent edge (noise bites along the silhouette edge) */
function visitGlow(lay, tmp, bb, k, W, L, id, t) {
  const { x, y, w, h } = bb, c = lay.ctx, cx = x + w / 2, cy = y + h / 2, ext = (Math.abs(L[0]) * w + Math.abs(L[1]) * h) / 2;
  c.save(); c.globalCompositeOperation = 'source-atop';
  const g = c.createLinearGradient(cx + L[0] * ext, cy + L[1] * ext, cx - L[0] * ext * 0.2, cy - L[1] * ext * 0.2); g.addColorStop(0, `rgba(255,176,70,${0.28 * k})`); g.addColorStop(1, 'rgba(255,176,70,0)'); c.fillStyle = g; c.fillRect(x, y, w, h);
  const g2 = c.createLinearGradient(cx - L[0] * ext, cy - L[1] * ext, cx, cy); g2.addColorStop(0, 'rgba(40,28,24,0.28)'); g2.addColorStop(1, 'rgba(40,28,24,0)'); c.fillStyle = g2; c.fillRect(x, y, w, h);
  c.restore();
  // translucent crumbling edge: erode the edge band with seeded holes (animated slowly)
  const rw = Math.max(2.5, W * 0.01), t2 = tmp.ctx; t2.save(); t2.clearRect(x, y, w, h); t2.drawImage(lay.canvas, x, y, w, h, x, y, w, h); t2.globalCompositeOperation = 'destination-out';
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) t2.drawImage(lay.canvas, x, y, w, h, x + dx * rw, y + dy * rw, w, h);
  t2.restore(); // t2 = edge band
  const cell = Math.max(4, W * 0.012), nx = Math.ceil(w / cell), ny = Math.ceil(h / cell);
  c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath();
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (hash(i, j, 41 + Math.floor(t * 5)) < 0.3) { c.rect(x + i * cell, y + j * cell, cell * 0.8, cell * 0.8); } }
  c.clip(); c.globalAlpha = 0.85; c.drawImage(tmp.canvas, x, y, w, h, x, y, w, h); c.restore();
}

/** BISCUIT: R.dog((t)=>({at:[x,y,z], dir:1|-1, pose, crouch, earFlat, tremble, headTurn, eyeReflect, scale})). Contact shadow + light pass + capture (id 'biscuit'). */
export function drawDog(R, stFn, opts = {}) {
  const { ctx, W, H, t, cam } = R, st = stFn(t), at = st.at || [0, 0, 0], p = cam.project(at[0], at[1], at[2]); if (!p.visible) return null;
  const s = p.scale * (st.scale || 1), bb0 = { x: Math.max(0, Math.floor(p.x - 0.8 * s)), y: Math.max(0, Math.floor(p.y - 0.75 * s)), w: 0, h: 0 }; const x1 = Math.min(W, Math.ceil(p.x + 0.8 * s)), y1 = Math.min(H, Math.ceil(p.y + 0.12 * s)); if (x1 <= bb0.x || y1 <= bb0.y) return null; const bb = { ...bb0, w: x1 - bb0.x, h: y1 - bb0.y };
  const lay = getLayer('lay' + id, W, H), tmp = getLayer('tmp', W, H); lay.ctx.clearRect(bb.x, bb.y, bb.w, bb.h);
  contactShadow(ctx, cam, [at[0], at[1], at[2]], { radius: 0.3 * (st.scale || 1), heightM: 0.45, opacity: R.light.shadowA ?? 0.5, aspect: 0.55, color: R.light.shadowRGB || '40,50,110' });
  lay.ctx.save(); lay.ctx.beginPath(); lay.ctx.rect(bb.x, bb.y, bb.w, bb.h); lay.ctx.clip();
  const breath = Math.sin((t / 2.6) * Math.PI * 2); drawBiscuit(lay.ctx, { ...st, x: p.x, y: p.y - 0.004 * s * breath, s, t, blink: st.blink ?? blinkAt('biscuit', t) }); lay.ctx.restore();
  shadeLayer(lay, tmp, bb, { ...R.light, L: R.light.L }, Math.max(1.5, W * 0.004));
  ctx.save(); ctx.globalAlpha = st.alpha ?? 1; ctx.drawImage(lay.canvas, bb.x, bb.y, bb.w, bb.h, bb.x, bb.y, bb.w, bb.h); ctx.restore();
  if (R.capture) R.capture('biscuit', lay.canvas, bb);
  return { bb, foot: p, s };
}
