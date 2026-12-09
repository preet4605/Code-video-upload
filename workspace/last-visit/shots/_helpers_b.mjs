// _helpers_b.mjs - Builder B's local helpers for S31-S58 (built on the public APIs only; A owns lib/assets/sets).
// Contents: blur/DOF layers, hand-holding pair walker, kid run cycle, Biscuit (local fallback drawing), lane + pond scene wrappers, mirror actor (selective ice reflection),
// flashback top-down painter, small FX (embers, sun bloom, impact tick).
import { createCanvas } from '../lib/canvas.mjs';
import { drawActor } from '../lib/actor.mjs';
import { walkPose, gaitPhase } from '../lib/gait.mjs';
import { CHARS } from '../assets/index.mjs';
import { blendPose, clamp, lerp, smooth, step, bump, settle } from '../lib/acting.mjs';
import { shade, mixc, hex2rgb } from '../lib/rig.mjs';
import { hash, mulberry32 } from '../lib/kit2/util.mjs';
import { plane, paper, P, groundSnow, groundEllipse, pine, bareTree, glowAt, fence, snowfall, horizonY, quad, rectOn, rgbaH, groundBlob } from '../lib/world.mjs';
import { drawSky } from '../lib/sky.mjs';
import { pondBack, pondFront, ICE_EDGE_Z } from '../sets/pond.mjs';

export { clamp, lerp, smooth, step, bump, settle, blendPose, rgbaH };
export const BOY = CHARS.boy, LILY = CHARS.lily, MOM = CHARS.mom;
// last winter's coat for the S35 double exposure (local variant, id stays 'lily' for the hash-scheduled blink)
CHARS.lily_old = { ...CHARS.lily, col: { ...CHARS.lily.col, cloth: '#5B8FB9', sleeve: '#5B8FB9' } };

// ───── offscreen layers ─────
const pool = new Map();
export function tmpLayer(key, W, H) { let e = pool.get(key); if (!e || e.canvas.width !== W || e.canvas.height !== H) { const canvas = createCanvas(W, H); e = { canvas, ctx: canvas.getContext('2d') }; pool.set(key, e); } e.ctx.setTransform(1, 0, 0, 1, 0, 0); e.ctx.globalAlpha = 1; e.ctx.globalCompositeOperation = 'source-over'; e.ctx.filter = 'none'; return e; }
/** run fn() with R.ctx redirected to an offscreen layer, then composite it blurred by px (depth of field). fn must call R.flush() itself if it queued items. */
export function withBlur(R, px, fn, key = 'blur') {
  if (px < 0.4) { fn(); return; }
  const L = tmpLayer(key, R.W, R.H); L.ctx.clearRect(0, 0, R.W, R.H);
  const main = R.ctx; R.ctx = L.ctx;
  try { fn(); } finally { R.ctx = main; }
  main.save(); main.filter = `blur(${px.toFixed(2)}px)`; main.drawImage(L.canvas, -R.W * 0.025, -R.H * 0.025, R.W * 1.05, R.H * 1.05); main.restore();
}
/** draw `fn` into a layer, return the layer (no composite) */
export function intoLayer(R, key, fn) { const L = tmpLayer(key, R.W, R.H); L.ctx.clearRect(0, 0, R.W, R.H); const main = R.ctx; R.ctx = L.ctx; try { fn(); } finally { R.ctx = main; } return L; }

// ───── hand-holding pair walker (profile / 3-4 / from behind: the rig is a 3D skeleton so one cycle fits every view) ─────
const leftVec = (psi) => [Math.cos(psi * Math.PI / 180), -Math.sin(psi * Math.PI / 180)];
export function alongPath(pts) {
  const segs = []; let L = 0; for (let i = 0; i < pts.length - 1; i++) { const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dz); segs.push({ a: pts[i], dx, dz, l, s0: L, yaw: Math.atan2(dx, dz) * 180 / Math.PI }); L += l; }
  return { L, at(d) { d = clamp(d, 0, L); let sg = segs[segs.length - 1]; for (const s of segs) if (d <= s.s0 + s.l) { sg = s; break; } const u = sg.l ? (d - sg.s0) / sg.l : 0; return { x: sg.a[0] + sg.dx * u, z: sg.a[1] + sg.dz * u, yaw: sg.yaw }; } };
}
/** boy + Lily walking hand in hand along pts. Lily sits `side` (+1 = boy's left) at lateral `gap`, `behind` m behind him. Returns {boy(t), lily(t), clasp(t)->[x,y,z], boyAt(t), lilyAt(t)} */
export function pairWalk({ pts, speed = 1.15, t0 = 0, side = 1, gap = 0.42, behind = 0, y = 0.56, hops = false, lilyActs = null, boyActs = null, startOff = 0, face = null }) {
  const pa = alongPath(pts);
  const arm = side > 0 ? 'L' : 'R', arm2 = side > 0 ? 'R' : 'L', lArm = side > 0 ? 'R' : 'L';
  const place = (t, who) => { const d = startOff + (t - t0) * speed; const o = pa.at(d - (who === 'lily' ? behind : 0)); const lv = leftVec(o.yaw); const lat = who === 'lily' ? side * gap : 0; return { at: [o.x + lv[0] * lat, 0, o.z + lv[1] * lat], yaw: o.yaw }; };
  const clasp = (t) => { const b = place(t, 'boy'), l = place(t, 'lily'); const sw = Math.sin((t - t0) * 2 * Math.PI * 0.9); return [(b.at[0] * 0.45 + l.at[0] * 0.55), y + 0.03 * sw, (b.at[2] * 0.45 + l.at[2] * 0.55)]; };
  const mk = (who, spec, myArm, otherArm) => (t) => {
    const p = place(t, who), tt = Math.max(0, t - t0);
    let w = walkPose(spec, gaitPhase(spec, 'walk', speed, tt), speed, 'walk');
    if (who === 'lily' && hops) { const ph = gaitPhase(spec, 'run', speed * 0.85, tt); const r = walkPose(spec, ph, speed * 0.85, 'run'); w = { ...r, air: Math.max(r.air, 0.05 + 0.04 * Math.abs(Math.sin(ph * Math.PI))), lean: 0.06 }; }
    const C = clasp(t);
    const st = { ...w, at: p.at, worldYaw: face != null ? face : p.yaw, [`arm${myArm}`]: { ikWorld: C, pole: [0, -1, -0.15] }, hand: { [myArm]: 'hold', [otherArm]: 'open' } };
    return st;
  };
  return { boy: mk('boy', BOY, arm, arm2), lily: mk('lily', LILY, lArm, side > 0 ? 'L' : 'R'), clasp, boyAt: (t) => place(t, 'boy'), lilyAt: (t) => place(t, 'lily') };
}

/** kid run along a polyline: view-aware run cycle (kind 'run'), snow-kick tilt, arms pump. returns state fn */
// the Boy (12 y, h>=1.4) is not a 'kid' to lib/gait.mjs yet: same upright-stance sprint as lib kidRunLeg, applied locally (REQUESTS.md #7)
const runLc = (V) => 0.245 * V + 0.1, TC = 0.35, RD = 0.36, cosE2 = (u) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
function runLeg(p) { if (p < RD) { const u = p / RD; return { a: lerp(TC, -TC, u), k: 0.02 + 0.05 * Math.sin(Math.PI * u), f: lerp(0, 0.5, Math.max(0, (u - 0.6) / 0.4)), lift: 0 }; } const u = (p - RD) / (1 - RD), e = cosE2(u); return { a: lerp(-TC, TC, e) + 0.3 * Math.sin(Math.PI * u), k: 1.9 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.1)), 0.9), f: lerp(0.5, -0.1, u), lift: 0 }; }
/** locomotion-gate wrapper: character-frame state (forward travel on z, yaw 0) for motion_check */
export const gateFn = (fn, V) => (t) => ({ ...fn(t), at: [0, 0, V * t], yaw: 0, worldYaw: 0 });
export function kidRun(spec, pts, { t0 = 0, speed = 3.0, ramp = 0.2, extra = () => ({}), startD = 0, yawBias = 0 } = {}) {
  const pa = alongPath(pts);
  return (t) => {
    const tt = t - t0, d = startD + clamp(tt, 0, 99) * speed, o = pa.at(d);
    const k = clamp(tt / ramp), big = spec.h >= 1.4, ph = big ? (speed * Math.max(0, tt)) / runLc(speed) : gaitPhase(spec, 'run', speed, Math.max(0, tt));
    const w = walkPose(spec, ph, speed, 'run'), pp = ((ph % 1) + 1) % 1;
    return { ...w, ...(big ? { legL: runLeg(pp), legR: runLeg((pp + 0.5) % 1) } : {}), ...extra(t), at: [o.x, 0, o.z], worldYaw: o.yaw + yawBias, moving: true, lean: (w.lean || 0) * smooth(k) + 0.03 };
  };
}

// ───── BISCUIT (local drawing until A ships the asset): front view, tan beagle-ish dog, ears flat, whimper tremor ─────
const TAN = '#C99A5B', EAR = '#7A4E2C', WHITE = '#F4ECDD';
/** draw Biscuit's head+chest facing the camera in plane metres at world (x,y,z). o:{ear 0..1 flat, whimper 0..1, lookX,lookY, blink, tilt rad, out 0..1 (how far out of the dark), eyeOnly 0..1 (only eyes+nose visible), glint, alpha, s scale} */
export function dogFront(R, x, y, z, o = {}) {
  const s = o.s ?? 1, tilt = o.tilt || 0, ear = o.ear ?? 0.5, wh = o.whimper || 0, t = R.t;
  const trem = wh * 0.006 * Math.sin(t * 38);
  return plane(R, x, y, z, (c) => {
    c.save(); c.scale(s, s); c.translate(trem, 0); c.rotate(tilt);
    const eyeOnly = o.eyeOnly || 0;
    if (eyeOnly < 1) {
      c.globalAlpha = 1 - eyeOnly;
      // chest + shoulders
      paper(c, [[-0.2, -0.02], [0.2, -0.02], [0.24, 0.22], [0.12, 0.34], [-0.12, 0.34], [-0.24, 0.22]], TAN, { shadow: 0, lw: 0.004 });
      c.fillStyle = WHITE; c.beginPath(); c.ellipse(0, 0.12, 0.1, 0.15, 0, 0, 7); c.fill();
      // head
      c.beginPath(); c.ellipse(0, 0.43, 0.165, 0.15, 0, 0, 7); c.fillStyle = TAN; c.fill(); c.strokeStyle = shade(TAN, 0.72); c.lineWidth = 0.004; c.stroke();
      // white blaze + muzzle
      c.fillStyle = WHITE; c.beginPath(); c.moveTo(-0.025, 0.55); c.lineTo(0.025, 0.55); c.lineTo(0.055, 0.4); c.lineTo(-0.055, 0.4); c.closePath(); c.fill();
      c.beginPath(); c.ellipse(0, 0.375, 0.085, 0.065, 0, 0, 7); c.fillStyle = WHITE; c.fill();
      // droopy ears: hang down at the sides, flatter = wider and lower
      for (const sd of [-1, 1]) { c.save(); c.translate(sd * 0.13, 0.52); c.rotate(sd * (-0.15 - 0.9 * ear)); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(sd * 0.1, -0.02, sd * 0.1, -0.2); c.quadraticCurveTo(sd * 0.03, -0.27, -sd * 0.03, -0.18); c.closePath(); c.fillStyle = EAR; c.fill(); c.strokeStyle = shade(EAR, 0.7); c.lineWidth = 0.004; c.stroke(); c.restore(); }
      c.globalAlpha = 1;
    }
    // eyes (wet, glinting) + nose
    const lx = (o.lookX || 0), ly = (o.lookY || 0), bl = o.blink || 0, gl = o.glint ?? 1;
    for (const sd of [-1, 1]) {
      const ex = sd * 0.062, ey = 0.455;
      if (bl > 0.6) { c.strokeStyle = '#2A1810'; c.lineWidth = 0.007; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 0.03, ey); c.quadraticCurveTo(ex, ey - 0.012, ex + 0.03, ey); c.stroke(); continue; }
      c.fillStyle = eyeOnly > 0 ? `rgba(255,214,150,${0.35 + 0.6 * gl})` : '#241510'; c.beginPath(); c.ellipse(ex, ey, 0.032, 0.036 * (1 - 0.5 * bl), 0, 0, 7); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex + lx * 0.01 - 0.011, ey + 0.012 + ly * 0.01, 0.009, 0, 7); c.fill(); c.beginPath(); c.arc(ex + lx * 0.01 + 0.012, ey - 0.012 + ly * 0.01, 0.004, 0, 7); c.fill();
      c.fillStyle = '#241510'; c.beginPath(); c.ellipse(ex + lx * 0.012, ey + ly * 0.012, 0.018, 0.022, 0, 0, 7); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex + lx * 0.012 - 0.007, ey + ly * 0.012 + 0.008, 0.007, 0, 7); c.fill();
      // brow lift (worry)
      c.strokeStyle = shade(TAN, 0.6); c.lineWidth = 0.006; c.beginPath(); c.moveTo(ex - sd * 0.03, ey + 0.05 + 0.03 * (o.brow || 0)); c.lineTo(ex + sd * 0.03, ey + 0.05 + 0.005 * (o.brow || 0)); c.stroke();
    }
    c.fillStyle = '#1B1210'; c.beginPath(); c.ellipse(0, 0.395, 0.032, 0.022, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-0.01, 0.402, 0.008, 0.004, 0, 0, 7); c.fill();
    if (eyeOnly < 1) { // mouth: small quivering line under the nose
      c.strokeStyle = '#1B1210'; c.lineWidth = 0.005; c.beginPath(); c.moveTo(0, 0.375); c.lineTo(0, 0.355); c.moveTo(-0.04, 0.35 - 0.004 * wh); c.quadraticCurveTo(0, 0.335 - 0.01 * wh * Math.sin(t * 30), 0.04, 0.35 - 0.004 * wh); c.stroke();
    }
    c.restore();
  });
}

// ───── scenes ─────
/** side lane (x axis) with fences, row houses, sign, bare tree, long shadows; the pond glints far right. o:{sign:true, signX, fenceZ} */
export function laneSide(R, o = {}) {
  const { ctx, cam, W, H, sky } = R, hy = horizonY(cam), haze = (z) => Math.min(0.7, Math.max(0, (-z - 14) / 100));
  const hz = (c, z) => mixc(c, mixc(sky.hor, sky.mid, 0.35), haze(z));
  drawSky(ctx, W, H, hy, sky, cam, { seed: 11 });
  plane(R, 0, 0, -120, (c) => { paper(c, [[-250, 0], [-250, 24], [-140, 42], [-40, 26], [60, 48], [170, 30], [250, 36], [250, 0]], hz('#7A74B4', -120), { shadow: 0, edge: false }); });
  for (let i = 0; i < 14; i++) pine(R, -50 + i * 9 + hash(1, i) * 4, 0, -28 - hash(2, i) * 10, 6 + hash(3, i) * 4, { seed: i + 3, col: hz('#2D4F63', -30), snow: hz('#EEF5FB', -30), haze: haze(-30) });
  groundSnow(R, { y: 0, zNear: 6, zFar: -80, lit: sky.snowLit, shd: sky.snowShade, far: mixc(sky.snowLit, sky.hor, 0.4), drifts: 26, seed: 31, area: [-30, 70, -30, 5], glints: 90 });
  // the pond far right: a bright mirror band at the end of the lane
  const px = o.pondX ?? 34; const pm = groundEllipse(cam, px, 0.01, -9, 15, 5);
  if (pm) { ctx.save(); ctx.setTransform(...pm); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#FFD0B8'); g.addColorStop(0.7, '#F4A58A'); g.addColorStop(1, 'rgba(244,165,138,0)'); ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }
  // row of houses behind the far fence
  for (let i = 0; i < 12; i++) { const x = -26 + i * 7.2 + hash(5, i) * 2, w = 4 + hash(6, i) * 1.5, h = 2.4 + hash(7, i); plane(R, x, 0, -9 - hash(8, i) * 3, (c) => { paper(c, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], hz(['#C9A27A', '#B98C6A', '#D4B48A', '#9FB0A0'][i % 4], -10), { shadow: 0.05, lw: 0.012 }); paper(c, [[-w / 2 - 0.2, h], [w / 2 + 0.2, h], [w / 2 - 0.1, h + 0.9], [-w / 2 + 0.1, h + 0.9]], hz('#7B8794', -10), { shadow: 0.04 }); c.fillStyle = '#EEF5FB'; c.beginPath(); c.moveTo(-w / 2 - 0.25, h); c.quadraticCurveTo(0, h + 1.15, w / 2 + 0.25, h); c.lineTo(w / 2 - 0.1, h + 0.9); c.lineTo(-w / 2 + 0.1, h + 0.9); c.fill(); c.fillStyle = '#FFD9A0'; c.fillRect(-w * 0.28, h * 0.4, 0.55, 0.5); c.fillRect(w * 0.12, h * 0.4, 0.55, 0.5); }); }
  bareTree(R, o.treeX ?? -5, 0, -6.5, 5.2, 5, hz('#3A3550', -7));
  // far fence along the lane
  for (let x = -30; x < 70; x += 0.9) plane(R, x, 0, o.fenceZ ?? -3.2, (c) => { paper(c, [[-0.045, 0], [0.045, 0], [0.045, 0.95], [0, 1.02], [-0.045, 0.95]], '#8A6A52', { shadow: 0.012, lw: 0.008 }); c.fillStyle = '#EEF5FB'; c.fillRect(-0.055, 0.93, 0.11, 0.06); });
  plane(R, 20, 0, o.fenceZ ?? -3.2, (c) => { c.fillStyle = '#7A5A44'; c.fillRect(-60, 0.3, 120, 0.05); c.fillRect(-60, 0.68, 120, 0.05); c.fillStyle = '#EEF5FB'; c.fillRect(-60, 0.72, 120, 0.025); });
}
/** wooden hand-lettered sign "Mirror Pond ->" on a post at (x, z) facing +z */
export function signPost(R, x, z, o = {}) {
  plane(R, x, 0, z, (c) => {
    c.fillStyle = '#6A4A36'; c.fillRect(-0.05, 0, 0.1, 1.9); c.fillStyle = '#EEF5FB'; c.fillRect(-0.07, 1.86, 0.14, 0.05);
    paper(c, [[-0.7, 1.15], [0.62, 1.15], [0.8, 1.4], [0.62, 1.65], [-0.7, 1.65]], '#C99A63', { shadow: 0.03, lw: 0.012 });
    c.save(); c.translate(-0.03, 1.4); c.scale(1, -1); c.font = 'bold 0.2px "LV Latin"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#4A2E20'; c.fillText('Mirror Pond', -0.02, 0); c.restore();
    c.strokeStyle = '#4A2E20'; c.lineWidth = 0.025; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.45, 1.22); c.lineTo(0.5, 1.22); c.moveTo(0.4, 1.28); c.lineTo(0.52, 1.22); c.lineTo(0.4, 1.16); c.stroke();
  });
}
/** present-day pond seen from the NEAR bank (z >= NB): ice to the far bank. Wraps pondBack and paints the near bank. o: pondBack opts + {bank:true} */
export const NB = 14.0;
export function pondScene(R, o = {}) {
  pondBack(R, { memorial: o.memorial ?? true, flame: o.flame ?? 1, ...o });
  if (o.bank !== false) { const { sky } = R; groundSnow(R, { y: 0.1, zNear: NB + 30, zFar: NB, lit: sky.snowLit, shd: sky.snowShade, drifts: 14, seed: 41, area: [-14, 14, NB, NB + 14], glints: 60 }); const lip = R.cam.projectPoly([[-60, 0, NB], [60, 0, NB], [60, 0.1, NB], [-60, 0.1, NB]]); if (lip.length > 2) { const c = R.ctx; c.beginPath(); c.moveTo(lip[0].x, lip[0].y); lip.forEach((p) => c.lineTo(p.x, p.y)); c.closePath(); c.fillStyle = rgbaH(sky.snowShade, 0.95); c.fill(); } }
}

/** selective ice reflection: draws actor `id` mirrored about the ice (y=0) at world `at`, optionally lagged (frames) with its own state fn. Never call for the Boy. */
export function mirrorActor(R, id, stFn, { lag = 0, alpha = 0.6, depth = 0.9, ripple = 0, y = 0 } = {}) {
  const cam = R.cam, lagS = lag / 30;
  const st0 = stFn(R.t - lagS); if (st0.hidden) return;
  const at = st0.at || [0, 0, 0]; const foot = cam.project(at[0], y, at[2]); if (!foot.visible) return;
  const L = intoLayer(R, 'mirror', () => { drawActor(R, id, (tt) => ({ ...stFn(tt - lagS), noShadow: true, noReflect: true }), { ice: undefined }); });
  const ctx = R.ctx, base = foot.y, hpx = CHARS[id].h * foot.scale, bh = Math.min(hpx * depth, R.H - base + hpx);
  const M = tmpLayer('mirror2', R.W, R.H); M.ctx.clearRect(0, 0, R.W, R.H);
  M.ctx.save(); M.ctx.translate(0, base * 2); M.ctx.scale(1, -1); M.ctx.drawImage(L.canvas, 0, 0); M.ctx.restore();
  M.ctx.globalCompositeOperation = 'destination-out'; const g = M.ctx.createLinearGradient(0, base, 0, base + bh); g.addColorStop(0, 'rgba(0,0,0,0.25)'); g.addColorStop(1, 'rgba(0,0,0,1)'); M.ctx.fillStyle = g; M.ctx.fillRect(0, base, R.W, bh + 2); M.ctx.fillRect(0, 0, R.W, base); M.ctx.globalCompositeOperation = 'source-over';
  // ripple distortion: shift horizontal slices
  ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); ctx.rect(0, base, R.W, R.H - base); ctx.clip();
  if (ripple > 0) { const n = 36, hh = bh / n; for (let i = 0; i < n; i++) { const sy = base + i * hh, dx = Math.sin(R.t * 7 + i * 0.9) * ripple * (1 + i * 0.12); ctx.drawImage(M.canvas, 0, sy, R.W, hh + 1, dx, sy, R.W, hh + 1); } } else ctx.drawImage(M.canvas, 0, 0);
  // blue-ish ice tint over the reflection
  ctx.restore();
}

/** soft sun bloom + dust glints (gold hour) over the whole frame */
export function bloom(R, { x = 0.5, y = 0.2, r = 0.7, col = '#FFC27A', a = 0.35 } = {}) { const { ctx, W, H } = R; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(W * x, H * y, 0, W * x, H * y, W * r); g.addColorStop(0, rgbaH(col, a)); g.addColorStop(1, rgbaH(col, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
/** gentle grade: multiply tint to push the frame (use sparingly; phase tint is the compositor's job) */
export function wash(R, col, a, mode = 'source-over') { const { ctx, W, H } = R; ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
/** embers rising from a screen point (amber motes) */
export function emberBurst(R, cx, cy, k, { n = 26, spread = 0.12, rise = 0.25, seed = 3 } = {}) {
  const { ctx, W, H } = R; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const h1 = hash(i, seed, 1), h2 = hash(i, seed, 2), h3 = hash(i, seed, 3), ph = clamp(k * (0.6 + h3 * 0.8)), x = cx + (h1 - 0.5) * W * spread * 2 + Math.sin(ph * 5 + i) * W * 0.02, y = cy - ph * H * rise * (0.5 + h2) + (h2 - 0.5) * H * spread, a = Math.sin(Math.min(1, ph) * Math.PI) * 0.9, r = Math.max(1, W * 0.004 * (0.5 + h3)); ctx.fillStyle = `rgba(255,140,50,${a * 0.5})`; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, 7); ctx.fill(); ctx.fillStyle = `rgba(255,214,110,${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.restore();
}
/** foreground soft occluder: out-of-focus dark-ish shapes along an edge (blurred) */
export function fgBlob(R, { x, y, w, h, col = '#2A2438', a = 0.85, blur = 8, shape = 'ellipse', rot = 0 }) { const { ctx } = R; ctx.save(); ctx.filter = `blur(${blur}px)`; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); if (shape === 'ellipse') ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); else ctx.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * 0.3); ctx.fill(); ctx.restore(); }

/** dark opening in the lattice skirt (Biscuit's hiding gap) drawn over houseExtScene's skirt at its world position (HX porchZ -2.6 => lattice plane z=-1.68) */
export function porchGap(R, { x0 = -0.55, x1 = 0.55, y1 = 0.47, z = -1.675 } = {}) {
  rectOn(R, [0, 0, z], [1, 0, 0], [0, 1, 0], x0, 0.0, x1, y1, '#0E0C18', {});
  const p0 = R.cam.project(x0, 0, z), p1 = R.cam.project(x1, y1, z); if (!p0.visible) return;
  const c = R.ctx, g = c.createLinearGradient(0, p1.y, 0, p0.y); g.addColorStop(0, 'rgba(60,50,80,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(p0.x, p1.y, p1.x - p0.x, p0.y - p1.y);
}
/** hand-cut name chip that pops in (scale settle) above a world point */
export function nameChip(R, text, x, y, z, t0, { size = 0.2 } = {}) {
  const k = settle(R.t, t0, { freq: 3.6, zeta: 0.42 }); if (R.t < t0) return;
  plane(R, x, y, z, (c) => { c.scale(k, k); c.font = `bold ${size}px "LV Latin", "LV Devanagari"`; const w = c.measureText(text).width; c.beginPath(); c.roundRect(-w / 2 - 0.08, -size * 0.25, w + 0.16, size * 1.1, 0.06); c.fillStyle = '#FFF1D6'; c.fill(); c.strokeStyle = '#FFB347'; c.lineWidth = 0.022; c.stroke(); c.save(); c.translate(0, 0.0); c.scale(1, -1); c.textAlign = 'center'; c.fillStyle = '#5A3A22'; c.fillText(text, 0, 0); c.restore(); });
}
/** doubled snow tufts / clumps along the bottom corners (foreground occluders, soft) */
export function snowTufts(R, a = 0.95, blur = 5) { fgBlob(R, { x: R.W * 0.06, y: R.H * 1.0, w: R.W * 0.4, h: R.H * 0.1, col: '#F2F8FF', a, blur }); fgBlob(R, { x: R.W * 0.95, y: R.H * 0.99, w: R.W * 0.36, h: R.H * 0.09, col: '#E4EEFA', a, blur }); }

/** snow kicked up at each footfall (prints list {x,z,t0}): tiny white puffs thrown back and up, with gravity. dirX/dirZ = travel direction (puffs fly opposite). */
export function snowKick(R, list, { dirX = 1, dirZ = 0, life = 0.55, n = 7, size = 0.05, up = 1.1, back = 0.9 } = {}) {
  const { ctx, cam, t } = R; ctx.save();
  for (const p of list) { const age = t - p.t0; if (age < 0 || age > life) continue;
    for (let i = 0; i < n; i++) { const h1 = hash(i, Math.round(p.t0 * 100), 1), h2 = hash(i, Math.round(p.t0 * 100), 2), vx = -dirX * back * (0.4 + h1), vz = -dirZ * back * (0.4 + h1), vy = up * (0.5 + h2);
      const x = p.x + vx * age + (h2 - 0.5) * 0.2, z = p.z + vz * age + (h1 - 0.5) * 0.12, y = 0.03 + vy * age - 3.2 * age * age; if (y < 0) continue;
      const q = cam.project(x, y, z); if (!q.visible) continue; const a = (1 - age / life) * 0.9, r = Math.max(1, q.scale * size * (0.6 + h1) * (1 - 0.3 * age / life));
      ctx.globalAlpha = a; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, 7); ctx.fill(); ctx.globalAlpha = a * 0.4; ctx.fillStyle = '#BFD4EE'; ctx.beginPath(); ctx.arc(q.x + r * 0.3, q.y + r * 0.3, r * 1.4, 0, 7); ctx.fill(); } }
  ctx.restore();
}

/** soft rose-gold bokeh backdrop for CUs (no geometry): sky gradient from R.sky, dark soft pine/tree masses low, snow floor, light discs */
export function bokehBG(R, { sun = [0.5, 0.25], cold = 0, floor = 0.78, discs = 14, seed = 5, trees = true } = {}) {
  const { ctx, W, H, sky } = R, k = (c) => (cold ? mixc(c, '#7C93A8', cold * 0.75) : c);
  const g = ctx.createLinearGradient(0, 0, 0, H * floor); g.addColorStop(0, k(sky.top)); g.addColorStop(0.55, k(sky.mid)); g.addColorStop(1, k(sky.hor)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const sg = ctx.createRadialGradient(W * sun[0], H * sun[1], 0, W * sun[0], H * sun[1], W * 0.8); sg.addColorStop(0, rgbaH(sky.key, 0.7)); sg.addColorStop(1, rgbaH(sky.key, 0)); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
  if (trees) { ctx.save(); ctx.filter = `blur(${Math.round(W * 0.018)}px)`; ctx.fillStyle = k('#4D4A7A'); for (let i = 0; i < 9; i++) { const x = (i / 8) * W * 1.1 - W * 0.05, h = H * (0.1 + 0.12 * hash(seed, i)); ctx.beginPath(); ctx.moveTo(x - W * 0.08, H * floor); ctx.lineTo(x, H * floor - h); ctx.lineTo(x + W * 0.08, H * floor); ctx.fill(); } ctx.restore(); }
  const sn = ctx.createLinearGradient(0, H * floor, 0, H); sn.addColorStop(0, k(mixc(sky.snowLit, sky.hor, 0.35))); sn.addColorStop(1, k(sky.snowShade)); ctx.fillStyle = sn; ctx.fillRect(0, H * floor, W, H);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = `blur(${Math.round(W * 0.01)}px)`; for (let i = 0; i < discs; i++) { const x = hash(seed, i, 1) * W, y = hash(seed, i, 2) * H * floor, r = W * (0.025 + 0.04 * hash(seed, i, 3)); ctx.fillStyle = rgbaH(sky.key, 0.1 + 0.12 * hash(seed, i, 4)); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.restore();
}
/** cold flashback stills (2-frame memory flashes): kind 'crack' | 'hand' | 'water' */
export function memoryFlash(R, kind, a = 1) {
  const { ctx, W, H, t } = R; ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9FB4CC'); g.addColorStop(1, '#3E546E'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (kind === 'crack') { ctx.strokeStyle = '#E8F2FC'; ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { let x = W * 0.5, y = H * 0.55, ang = hash(i, 1) * 6.28; ctx.lineWidth = 3 - (i % 3); ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 6; k++) { ang += (hash(i, k, 2) - 0.5) * 1.1; x += Math.cos(ang) * W * 0.12; y += Math.sin(ang) * W * 0.12; ctx.lineTo(x, y); } ctx.stroke(); } }
  if (kind === 'hand') { ctx.fillStyle = '#1F5F6B'; ctx.beginPath(); ctx.roundRect(W * 0.1, H * 0.5, W * 0.45, H * 0.14, 30); ctx.fill(); ctx.fillStyle = '#2E7480'; ctx.beginPath(); ctx.ellipse(W * 0.62, H * 0.56, W * 0.12, W * 0.09, 0.1, 0, 7); ctx.fill(); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.roundRect(W * 0.68 + i * 6, H * 0.5 + i * W * 0.04, W * 0.2, W * 0.035, 12); ctx.fill(); } }
  if (kind === 'water') { ctx.fillStyle = '#080B16'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(160,190,230,0.5)'; ctx.lineWidth = 2; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.ellipse(W / 2, H * 0.5, W * 0.1 * i, W * 0.04 * i, 0, 0, 7); ctx.stroke(); } }
  ctx.restore();
}

/** darker/cooler (or warm) plane BEHIND the actors for value separation: call after the backdrop, before R.actor/flush */
export function coolBehind(R, { col = 'rgba(34,46,104,0.4)' } = {}) { const { ctx, W, H } = R; ctx.save(); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }

/** soft dark pool behind Biscuit (the shadow under the porch) so his tan body separates from the wall/snow */
export function dogShade(R, x, y, z, r = 0.75, a = 0.8) { const p = R.cam.project(x, y, z); if (!p.visible) return; const c = R.ctx; c.save(); const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.scale * r); g.addColorStop(0, `rgba(22,14,28,${a})`); g.addColorStop(0.7, `rgba(22,14,28,${a * 0.8})`); g.addColorStop(1, 'rgba(22,14,28,0)'); c.fillStyle = g; c.fillRect(0, 0, R.W, R.H); c.restore(); }
