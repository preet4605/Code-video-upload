/**
 * rig.mjs - view-aware 3D-skeleton paper-doll renderer (no outlines: fill + 1px darker paper edge).
 * Joints live in 3D (x = character's left, y up, z forward, metres), are yawed by `yaw` (0 = facing camera, 90 = facing screen-right,
 * 180 = back to camera) and projected orthographically, so walks/runs/turns are correct from ANY view (profile, 3/4, toward, away).
 * drawRig(ctx, spec, pose, {s, ox, oy}) draws one character with its feet at (ox,oy) screen px; s = px per metre.
 * pose fields (all optional, radians unless noted): yaw(deg), lean, sideLean, twist, bob, crouch(m),
 *   legL/legR: {a (thigh fwd swing), b (abduct), k (knee flex), f (foot pitch)}, armL/armR: {a (fwd), b (abduct), e (elbow flex), w(forearm twist)},
 *   hand:{L:'open'|'fist'|'point'|'hold'|'flat'|'mitten', R}, headYaw, headPitch, headRoll, face:{brow, mouth, blink(0..1), look:[x,y], blush, tear, expr}, sec:{flapL,flapR,scarf,braid,bun,tail}
 */
import { Path2D } from './canvas.mjs';
export const D2R = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export function hex2rgb(c) { if (Array.isArray(c)) return c; if (c[0] === 'r') { const m = c.match(/[\d.]+/g); return [+m[0], +m[1], +m[2]]; } let s = c.replace('#', ''); if (s.length === 3) s = s.split('').map((x) => x + x).join(''); const n = parseInt(s, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
export function shade(c, k) { const [r, g, b] = hex2rgb(c); return `rgb(${clamp(r * k, 0, 255) | 0},${clamp(g * k, 0, 255) | 0},${clamp(b * k, 0, 255) | 0})`; }
export function mixc(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return `rgb(${(A[0] + (B[0] - A[0]) * t) | 0},${(A[1] + (B[1] - A[1]) * t) | 0},${(A[2] + (B[2] - A[2]) * t) | 0})`; }
const rgbaS = (c, a) => { const [r, g, b] = hex2rgb(c); return `rgba(${r},${g},${b},${a})`; };

// ── tiny 3D helpers ──
function rotX(v, a) { const c = Math.cos(a), s = Math.sin(a); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; } // + = pitches +y toward +z (forward)
function rotZ(v, a) { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; }
function rotY(v, a) { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** limb direction: down vector rotated: forward swing a (about x), abduction b (outward, sign = side), then hinge e (knee/elbow) bends toward +z (legs bend back = negative handled by caller) */
function limbDir(a, b, side) { let v = [0, -1, 0]; v = rotX(v, -a); v = rotZ(v, b * side); return v; }

export function solveSkeleton(spec, pose) {
  const H = spec.h, P = spec.prop;
  const yaw = (pose.yaw || 0) * D2R;
  const lean = pose.lean || 0, side = pose.sideLean || 0, twist = pose.twist || 0;
  const crouch = pose.crouch || 0;
  const hipY0 = P.ankle + P.legLen;
  const legs = {};
  for (const sd of [-1, 1]) { // -1 = right, +1 = left
    const L = sd > 0 ? pose.legL || {} : pose.legR || {};
    legs[sd] = { a: L.a || 0, b: L.b ?? 0.04, k: L.k || 0, f: L.f || 0, lift: L.lift || 0 };
  }
  // pelvis height: planted-foot rule (lowest ankle sits on ground), then crouch/bob. Knees fold with crouch.
  const hipX = P.hipHalf;
  const ankleY = (L) => { const th = P.legLen * 0.5, sh = P.legLen * 0.5; const a = L.a, k = L.k; return -(th * Math.cos(a) * Math.cos(L.b) + sh * Math.cos(a - k) * Math.cos(L.b)); };
  const drops = [ankleY(legs[1]), ankleY(legs[-1])];
  const lowest = Math.min(...drops.map((d, i) => d + (i ? legs[-1].lift : legs[1].lift)));
  const hipY = pose.pelvisY != null ? pose.pelvisY + (pose.bob || 0) : P.ankle - lowest + (pose.bob || 0) - crouch + (pose.air || 0);
  const pelvis = [pose.px || 0, hipY, 0];
  // torso frame
  const T = (v, yl = 1) => { let w = rotX(v, lean * 1); w = rotZ(w, -side); w = rotY(w, twist * yl); return w; };
  const shC = add(pelvis, T([0, P.torso, 0]));
  const out = { yaw, pelvis, shC, legs: {}, arms: {}, T };
  for (const sd of [-1, 1]) {
    const L = legs[sd];
    const hip = add(pelvis, rotY([sd * hipX, 0, 0], twist * -0.35));
    const d1 = limbDir(L.a, L.b, sd), d2 = limbDir(L.a - L.k, L.b, sd);
    const knee = add(hip, d1.map((c) => c * P.legLen * 0.5));
    const ank = add(knee, d2.map((c) => c * P.legLen * 0.5)); ank[1] += L.lift;
    const fp = (L.a - L.k) + (L.f || 0);
    const toe = add(ank, [0, -P.ankle * 0.6 + Math.sin(fp * 0.0 + (L.f || 0)) * 0.02, P.footLen]); toe[1] = Math.max(ank[1] - P.ankle + 0.005, ank[1] - P.ankle * 0.9 + (L.f || 0) * P.footLen);
    const heel = add(ank, [0, -P.ankle * 0.9, -P.footLen * 0.28]);
    out.legs[sd] = { hip, knee, ank, toe, heel, L };
  }
  for (const sd of [-1, 1]) {
    const A = sd > 0 ? pose.armL || {} : pose.armR || {};
    const a = A.a || 0, b = A.b ?? 0.12, e = A.e || 0;
    const sh = add(pelvis, T([sd * P.shHalf, P.torso - 0.02 * H, 0], 1));
    const ua = P.upperArm, fa = P.foreArm;
    let el, wr;
    if (A.ik) { // two-bone IK to a target in character space (origin = feet, +y up, +z forward, +x left)
      let v = [A.ik[0] - sh[0], A.ik[1] - sh[1], A.ik[2] - sh[2]]; let D = Math.hypot(...v) || 1e-3; const Dm = Math.min(D, ua + fa - 1e-3), dn = v.map((c) => c / D);
      const ca = Math.max(-1, Math.min(1, (ua * ua + Dm * Dm - fa * fa) / (2 * ua * Dm))), al = Math.acos(ca);
      let pole = A.pole || [sd * 0.55, -1, -0.35]; const pd = pole[0] * dn[0] + pole[1] * dn[1] + pole[2] * dn[2]; let pp = [pole[0] - dn[0] * pd, pole[1] - dn[1] * pd, pole[2] - dn[2] * pd]; const pl = Math.hypot(...pp) || 1; pp = pp.map((c) => c / pl);
      el = [sh[0] + dn[0] * ua * Math.cos(al) + pp[0] * ua * Math.sin(al), sh[1] + dn[1] * ua * Math.cos(al) + pp[1] * ua * Math.sin(al), sh[2] + dn[2] * ua * Math.cos(al) + pp[2] * ua * Math.sin(al)];
      wr = [sh[0] + dn[0] * Dm, sh[1] + dn[1] * Dm, sh[2] + dn[2] * Dm];
    } else {
    const d1 = limbDir(a, b, sd);
    // forearm hinges forward (elbow flex) in the plane of the upper arm
    let d2 = [0, -1, 0]; d2 = rotX(d2, -(a + e)); d2 = rotZ(d2, (b * 0.6 + (A.w || 0)) * sd);
    el = add(sh, d1.map((c) => c * ua)); wr = add(el, d2.map((c) => c * fa)); }
    out.arms[sd] = { sh, el, wr, A };
  }
  // head
  const neckBase = add(pelvis, T([0, P.torso + 0.015 * H, 0]));
  const hp = pose.headPitch || 0, hr = pose.headRoll || 0;
  const hv = rotX([0, 1, 0], hp * 1);
  const headC = add(neckBase, [hv[0] * (P.neck + P.headH * 0.5), hv[1] * (P.neck + P.headH * 0.5), hv[2] * (P.neck + P.headH * 0.5)]);
  out.neckBase = neckBase; out.headC = headC; out.headYaw = (pose.headYaw || 0); out.headRoll = hr; out.headPitch = hp;
  return out;
}

// screen mapping
function mkProj(yaw, s, ox, oy) {
  const c = Math.cos(yaw), sn = Math.sin(yaw);
  return (p) => ({ x: ox + (p[0] * c + p[2] * sn) * s, y: oy - p[1] * s, z: p[2] * c - p[0] * sn });
}

function capsule(ctx, a, b, r0, r1) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
  ctx.beginPath();
  ctx.moveTo(a.x + nx * r0, a.y + ny * r0);
  ctx.lineTo(b.x + nx * r1, b.y + ny * r1);
  ctx.arc(b.x, b.y, r1, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true);
  ctx.lineTo(a.x - nx * r0, a.y - ny * r0);
  ctx.arc(a.x, a.y, r0, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true);
  ctx.closePath();
}
function paint(ctx, fill, s, edgeK = 0.7) {
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = shade(typeof fill === 'string' && fill[0] === '#' ? fill : '#808080', edgeK); ctx.lineWidth = Math.max(0.8, s * 0.004); ctx.lineJoin = 'round'; ctx.stroke();
}
export function paintEdge(ctx, fill, s, edge) { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = edge || shade('#808080', 0.7); ctx.lineWidth = Math.max(0.8, s * 0.004); ctx.lineJoin = 'round'; ctx.stroke(); }

function smoothPoly(ctx, pts, close = true) {
  ctx.beginPath(); ctx.moveTo((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
  for (let i = 1; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; ctx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2); }
  if (close) ctx.closePath();
}

export function drawRig(ctx, spec, pose, { s, ox, oy, light = null } = {}) {
  const sk = solveSkeleton(spec, pose), P = spec.prop, C = spec.col;
  const pr = mkProj(sk.yaw, s, ox, oy);
  const items = [];
  const ew = Math.max(0.9, s * 0.0045);
  // ───── legs ─────
  const legOrder = [-1, 1].map((sd) => ({ sd, z: pr(sk.legs[sd].hip).z + pr(sk.legs[sd].ank).z }));
  legOrder.sort((a, b) => a.z - b.z);
  const rl = P.legR, drawLeg = (sd) => {
    const L = sk.legs[sd], h = pr(L.hip), k = pr(L.knee), a = pr(L.ank), t = pr(L.toe), he = pr(L.heel);
    ctx.save();
    capsule(ctx, h, k, rl * 1.12 * s, rl * 0.92 * s); paintEdge(ctx, C.pants, s, shade(C.pants, 0.72)); ctx.fillStyle = 'rgba(0,0,0,0)';
    capsule(ctx, k, a, rl * 0.92 * s, rl * 0.7 * s); paintEdge(ctx, C.pants, s, shade(C.pants, 0.72));
    // boot: ankle -> toe, rounded
    const fw = rl * 0.95 * s;
    ctx.beginPath();
    const bx = a.x, by = a.y; const tx = t.x, ty = t.y;
    const ang = Math.atan2(ty - by, tx - bx), len = Math.hypot(tx - bx, ty - by);
    const bootH = P.ankle * s * 1.05;
    ctx.save(); ctx.translate(bx, by); 
    // draw boot as a blob from heel to toe at ground
    const hx = he.x - bx, hy = he.y - by, tx2 = tx - bx, ty2 = ty - by;
    ctx.moveTo(-fw * 0.55, -fw * 0.1);
    ctx.lineTo(hx - fw * 0.35, hy);
    ctx.quadraticCurveTo(hx, hy + fw * 0.25, hx * 0.6 + tx2 * 0.4, Math.max(hy, ty2) + fw * 0.2);
    ctx.quadraticCurveTo(tx2 + fw * 0.7, ty2 + fw * 0.1, tx2 + fw * 0.45, ty2 - fw * 0.35);
    ctx.quadraticCurveTo(tx2 * 0.5, -fw * 0.5, fw * 0.5, -fw * 0.2);
    ctx.closePath();
    ctx.fillStyle = C.boots; ctx.fill(); ctx.strokeStyle = shade(C.boots, 0.7); ctx.lineWidth = ew; ctx.stroke();
    // boot reads: dark sole band + lighter toe cap + folded cuff at the ankle
    ctx.save(); ctx.clip(); ctx.fillStyle = shade(C.boots, 0.45); ctx.fillRect(Math.min(hx, tx2) - fw, Math.max(hy, ty2) - fw * 0.1, Math.abs(tx2 - hx) + fw * 3, fw * 0.6);
    ctx.fillStyle = shade(C.boots, 1.35); ctx.beginPath(); ctx.ellipse(tx2 - fw * 0.1, ty2 - fw * 0.18, fw * 0.55, fw * 0.32, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = shade(C.boots, 1.2); ctx.beginPath(); ctx.roundRect(-fw * 0.7, -fw * 0.95, fw * 1.4, fw * 0.5, fw * 0.15); ctx.fill(); ctx.strokeStyle = shade(C.boots, 0.6); ctx.lineWidth = ew; ctx.stroke();
    ctx.restore();
    ctx.restore();
  };
  for (const o of legOrder) drawLeg(o.sd);
  // ───── torso (levels) ─────
  const torsoDraw = () => {
    const lv = spec.torso, n = lv.length, pts = [];
    const cenAt = (y) => { const w = sk.T([0, y, 0], y / P.torso); return add(sk.pelvis, w); };
    const L = [], R = [];
    for (const l of lv) {
      const c = cenAt(l.y), yl = sk.yaw + (pose.twist || 0) * clamp(l.y / P.torso, 0, 1.2);
      const cz = l.zc || 0, cs = Math.cos(yl), sn = Math.sin(yl);
      const hw = Math.sqrt((l.wx * cs) ** 2 + (l.wz * sn) ** 2);
      const cc = pr(add(c, [0, 0, 0])); cc.x += cz * sn * s;
      const sway = (l.sway || 0) * (pose.skirtSway || 0);
      L.push({ x: cc.x - hw * s + sway * s, y: cc.y }); R.push({ x: cc.x + hw * s + sway * s, y: cc.y });
    }
    const ring = [...L, ...R.reverse()];
    return ring;
  };
  const ring = torsoDraw();
  const drawTorso = () => {
    ctx.save(); smoothPoly(ctx, ring); paintEdge(ctx, C.cloth, s, shade(C.cloth, 0.72));
    // front detail hook (zip, apron, cardigan edge) only when facing the camera side
    if (spec.torsoDetail) spec.torsoDetail(ctx, { sk, pr, s, ring, pose, C, spec, facing: Math.cos(sk.yaw), side: Math.sin(sk.yaw) });
    ctx.restore();
  };
  // ───── arms ─────
  const ra = P.armR;
  const drawArm = (sd) => {
    const A = sk.arms[sd], sh = pr(A.sh), el = pr(A.el), wr = pr(A.wr);
    ctx.save();
    capsule(ctx, sh, el, ra * 1.15 * s, ra * 1.0 * s); paintEdge(ctx, C.sleeve, s, shade(C.sleeve, 0.72));
    capsule(ctx, el, wr, ra * 1.0 * s, ra * 0.82 * s); paintEdge(ctx, spec.foreSkin ? C.skin : C.sleeve, s, shade(spec.foreSkin ? C.skin : C.sleeve, 0.72));
    if (C.cuff) { const k = 0.82; const cx = wr.x + (el.x - wr.x) * 0.1, cy = wr.y + (el.y - wr.y) * 0.1; ctx.beginPath(); ctx.arc(cx, cy, ra * 0.9 * s, 0, 7); ctx.fillStyle = C.cuff; ctx.fill(); }
    drawHand(ctx, spec, pose, sd, A, wr, el, s);
    ctx.restore();
  };
  const armZ = (sd) => pr(sk.arms[sd].el).z;
  const armsSorted = [-1, 1].sort((a, b) => armZ(a) - armZ(b));
  // order: far arm, torso, near arm
  const frontCut = 0;
  for (const sd of armsSorted) if (armZ(sd) < frontCut) drawArm(sd);
  drawTorso();
  if (spec.drawNeckWear) spec.drawNeckWear(ctx, { sk, pr, s, pose, C, spec, phase: 'back' });
  for (const sd of armsSorted) if (armZ(sd) >= frontCut) drawArm(sd);
  // ───── head ─────
  drawHead(ctx, spec, pose, sk, pr, s);
  if (spec.drawNeckWear) spec.drawNeckWear(ctx, { sk, pr, s, pose, C, spec, phase: 'front' });
  return { sk, pr };
}

function drawHand(ctx, spec, pose, sd, A, wr, el, s) {
  const C = spec.col, g = (sd > 0 ? (pose.hand || {}).L : (pose.hand || {}).R) || 'open';
  const hr = spec.prop.handR * s;
  const dx = wr.x - el.x, dy = wr.y - el.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  const col = C.glove || C.skin, hx = wr.x + ux * hr * 0.9, hy = wr.y + uy * hr * 0.9;
  ctx.beginPath(); ctx.ellipse(hx, hy, hr * 0.95, hr * (g === 'fist' ? 0.9 : 1.1), Math.atan2(uy, ux) + Math.PI / 2, 0, 7); paintEdge(ctx, col, s, shade(col, 0.72));
  const finger = (ang, len, w) => { const fx = hx + Math.cos(ang) * hr * 0.5, fy = hy + Math.sin(ang) * hr * 0.5; capsule(ctx, { x: fx, y: fy }, { x: hx + Math.cos(ang) * (hr * 0.5 + len), y: hy + Math.sin(ang) * (hr * 0.5 + len) }, w, w * 0.85); paintEdge(ctx, col, s, shade(col, 0.72)); };
  const base = Math.atan2(uy, ux);
  if (g === 'open' || g === 'flat') for (let i = -1.5; i <= 1.5; i++) finger(base + i * 0.28, hr * (g === 'flat' ? 1.0 : 0.8), hr * 0.27);
  else if (g === 'point') { finger(base, hr * 1.5, hr * 0.26); finger(base + 0.9, hr * 0.5, hr * 0.27); finger(base + 1.2, hr * 0.5, hr * 0.27); finger(base - 0.9, hr * 0.5, hr * 0.27); }
  else if (g === 'mitten') { ctx.beginPath(); ctx.ellipse(hx + ux * hr * 0.45, hy + uy * hr * 0.45, hr * 1.05, hr * 1.3, base + Math.PI / 2, 0, 7); paintEdge(ctx, col, s, shade(col, 0.72)); const tt = base + (sd > 0 ? -1 : 1) * 1.05; ctx.beginPath(); ctx.ellipse(hx + Math.cos(tt) * hr * 0.85, hy + Math.sin(tt) * hr * 0.85, hr * 0.42, hr * 0.62, tt + Math.PI / 2, 0, 7); paintEdge(ctx, col, s, shade(col, 0.72)); ctx.beginPath(); ctx.moveTo(wr.x, wr.y); ctx.lineTo(wr.x, wr.y); } // mitten: one bulb + thumb sleeve, no fingers
  else if (g === 'hold') { for (let i = -1.5; i <= 1.5; i++) finger(base + i * 0.42 + 0.0, hr * 0.7, hr * 0.28); } // fingers wrap around the prop
  else { for (let i = -1.5; i <= 1.5; i++) { const fx = hx + Math.cos(base + i * 0.5) * hr * 0.6, fy = hy + Math.sin(base + i * 0.5) * hr * 0.6; ctx.beginPath(); ctx.arc(fx, fy, hr * 0.3, 0, 7); paintEdge(ctx, col, s, shade(col, 0.72)); } }
  // thumb
  const th = base + (sd > 0 ? -1 : 1) * 1.25; if (g !== 'mitten') capsule(ctx, { x: hx + Math.cos(th) * hr * 0.4, y: hy + Math.sin(th) * hr * 0.4 }, { x: hx + Math.cos(th - (sd > 0 ? -0.35 : 0.35)) * hr * 1.3, y: hy + Math.sin(th - (sd > 0 ? -0.35 : 0.35)) * hr * 1.3 }, hr * 0.3, hr * 0.26); paintEdge(ctx, col, s, shade(col, 0.72));
  A.handPos = { x: hx, y: hy, ux, uy, hr };
}

// ───── head ─────
export const MOUTH = ['closed', 'smallO', 'bigO', 'smile', 'grin', 'frown', 'tremble', 'whimper'];
function drawHead(ctx, spec, pose, sk, pr, s) {
  const P = spec.prop, C = spec.col, F = pose.face || {};
  const hc = pr(sk.headC);
  const yawH = sk.yaw + (sk.headYaw || 0) * D2R;
  const cs = Math.cos(yawH), sn = Math.sin(yawH);
  const rx = P.headH * P.headW * 0.5 * s, ry = P.headH * 0.5 * s;
  ctx.save();
  ctx.translate(hc.x, hc.y); ctx.rotate(sk.headRoll || 0);
  const back = cs < -0.15;
  const g = { ctx, rx, ry, cs, sn, s, C, spec, pose, sec: pose.sec || {}, back, yawH };
  if (spec.drawHairBack) spec.drawHairBack(g);
  // neck stub (drawn before head in screen space of its own)
  ctx.save(); ctx.rotate(-(sk.headRoll || 0)); ctx.translate(-hc.x, -hc.y);
  const nb = pr(sk.neckBase); ctx.beginPath(); ctx.ellipse((nb.x + hc.x) / 2, (nb.y + hc.y) / 2 + ry * 0.4, rx * 0.34, ry * 0.8, 0, 0, 7); ctx.fillStyle = C.skinShade || shade(C.skin, 0.85); ctx.fill(); ctx.restore();
  // head shape (slightly wider at cheeks) - skin
  { const J = (spec.face && spec.face.jaw) ?? 0.86, k = 0.58, gr = ctx.createLinearGradient(0, -ry, 0, ry); gr.addColorStop(0, shade(C.skin, 1.05)); gr.addColorStop(1, shade(C.skin, 0.93));
    ctx.beginPath(); ctx.moveTo(-rx, 0); ctx.bezierCurveTo(-rx, -ry * k, -rx * 0.55, -ry, 0, -ry); ctx.bezierCurveTo(rx * 0.55, -ry, rx, -ry * k, rx, 0); ctx.bezierCurveTo(rx, ry * 0.62, rx * J * 0.6, ry, 0, ry); ctx.bezierCurveTo(-rx * J * 0.6, ry, -rx, ry * 0.62, -rx, 0); ctx.closePath(); paintEdge(ctx, gr, s, shade(C.skin, 0.8)); }
  // ears: visible in profile/3-4
  const earX = sn * rx * 0.0;
  for (const sd of [-1, 1]) { const ex = (sd * rx * 0.98) * Math.abs(cs) + 0, vis = (sd * sn) > -0.5 || Math.abs(cs) < 0.9; if (!vis && Math.abs(sn) > 0.5) continue; const px = sd * rx * 0.97 * Math.abs(cs) + (sd * sn > 0 ? 0 : 0); if (Math.abs(sn) > 0.35 && sd * sn < 0) continue; ctx.beginPath(); ctx.ellipse(sd > 0 && sn > 0.35 ? -rx * 0.05 : px, ry * 0.05, rx * 0.14, ry * 0.2, 0, 0, 7); ctx.fillStyle = C.skin; ctx.fill(); ctx.strokeStyle = shade(C.skin, 0.8); ctx.lineWidth = Math.max(0.8, s * 0.004); ctx.stroke(); }
  if (!back && !spec.faceless) drawFace(g, F);
  if (spec.drawHairFront) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, rx * 1.01, ry * 1.01, 0, 0, 7); ctx.clip(); spec.drawHairFront(g); ctx.restore(); }
  if (spec.drawHat) spec.drawHat(g);
  ctx.restore();
}

export function drawFace(g, F) {
  // Cut-paper face: no black outlines. Big eyes with two highlights, thick tapered eyebrows (the main acting channel), blush that follows emotion, a
  // continuous mouth (F.smile -1..1, F.open 0..1) or one of the named shapes, optional lashes (spec.face.lash), tooth gap (spec.face.gap), tears.
  const { ctx, rx, ry, cs, sn, s, C, spec } = g;
  const E = spec.face || {};
  const fx = sn * rx * 0.62, fy = ((F.pitchY) || 0) * ry + (g.pose.headPitch || 0) * ry * 0.7 + ry * (E.eyeY ?? 0.08);
  const wsq = Math.max(0.12, Math.abs(cs)); // horizontal squash of features
  const eyeSep = rx * (E.sep ?? 0.42) * wsq, er = rx * (E.eye ?? 0.2);
  const blink = F.blink || 0, look = F.look || [0, 0];
  const profile = Math.abs(sn) > 0.8;
  const eyes = profile ? [sn > 0 ? 1 : -1] : [-1, 1];
  const lidDark = shade(C.skinShade || C.skin, 0.55), lidDroop = F.lid || 0, wide = 1 + (F.wide || 0) * 0.28;
  const brC = E.brow || C.hair;
  const eyeCenters = [];
  for (const sd of eyes) {
    const ex = profile ? (sn > 0 ? 1 : -1) * rx * 0.55 : fx + sd * eyeSep, ey = fy - ry * 0.02;
    const w = er * (profile ? 0.72 : wsq * 0.3 + 0.7), hFull = er * 1.22 * wide, h = hFull * (1 - 0.92 * blink);
    eyeCenters.push([ex, ey, w, hFull, sd]);
    if (blink > 0.7) { ctx.beginPath(); ctx.moveTo(ex - w, ey); ctx.quadraticCurveTo(ex, ey + er * 0.5, ex + w, ey); ctx.strokeStyle = lidDark; ctx.lineWidth = Math.max(1.2, s * 0.0075); ctx.lineCap = 'round'; ctx.stroke(); continue; }
    // sclera
    ctx.beginPath(); ctx.ellipse(ex, ey, w, h, 0, 0, 7); ctx.fillStyle = '#FFF9F0'; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, w, h, 0, 0, 7); ctx.clip();
    const px = ex + look[0] * w * 0.42, py = ey + look[1] * h * 0.38 + h * 0.05, ir = w * 0.74 * (1 - (F.pupil || 0) * 0.0);
    const ig = ctx.createRadialGradient(px, py - ir * 0.3, ir * 0.1, px, py, ir); ig.addColorStop(0, shade(E.iris || '#3a2418', 1.9)); ig.addColorStop(0.7, E.iris || '#3a2418'); ig.addColorStop(1, shade(E.iris || '#3a2418', 0.65));
    ctx.beginPath(); ctx.ellipse(px, py, ir, Math.min(h * 1.05, ir * 1.12), 0, 0, 7); ctx.fillStyle = ig; ctx.fill();
    ctx.beginPath(); ctx.ellipse(px, py, ir * (0.46 - (F.pupil || 0) * 0.16), Math.min(h, ir * 1.1) * (0.5 - (F.pupil || 0) * 0.15), 0, 0, 7); ctx.fillStyle = '#1d110c'; ctx.fill();
    // eyelid shadow band under the lid
    const lg = ctx.createLinearGradient(0, ey - h, 0, ey - h * 0.2); lg.addColorStop(0, 'rgba(60,30,25,0.35)'); lg.addColorStop(1, 'rgba(60,30,25,0)'); ctx.fillStyle = lg; ctx.fillRect(ex - w, ey - h, w * 2, h * 0.8);
    ctx.restore();
    // two highlights
    ctx.beginPath(); ctx.arc(px - w * 0.26, py - h * 0.34, Math.max(1, w * 0.23), 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.arc(px + w * 0.24, py + h * 0.3, Math.max(0.7, w * 0.11), 0, 7); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
    // upper lid: a thick crescent (droops with F.lid), dark warm brown, lash flick for E.lash
    const lidY = ey - h * (1 - lidDroop * 0.75);
    ctx.beginPath(); ctx.moveTo(ex - w * 1.04, ey - h * 0.1 + lidDroop * h * 0.3); ctx.quadraticCurveTo(ex, lidY - h * 0.42, ex + w * 1.04, ey - h * 0.1 + lidDroop * h * 0.3); ctx.quadraticCurveTo(ex, lidY + h * (0.02 + lidDroop * 0.1), ex - w * 1.04, ey - h * 0.1 + lidDroop * h * 0.3); ctx.closePath(); ctx.fillStyle = lidDark; ctx.fill();
    if (lidDroop > 0.05) { ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, w, h, 0, 0, 7); ctx.clip(); ctx.fillStyle = shade(C.skin, 0.96); ctx.fillRect(ex - w, ey - h, w * 2, (lidY - (ey - h)) + h * 0.15); ctx.restore(); }
    if (E.lash) { const o = profile ? 1 : sd; ctx.strokeStyle = lidDark; ctx.lineWidth = Math.max(1, s * 0.006); ctx.lineCap = 'round'; for (const k of [0, 1, 2]) { ctx.beginPath(); ctx.moveTo(ex + o * w * (0.95 + k * 0.03), ey - h * (0.25 - k * 0.2)); ctx.lineTo(ex + o * w * (1.28 + k * 0.05), ey - h * (0.55 - k * 0.28)); ctx.stroke(); } }
  }
  // eyebrows: tapered filled paper strips; F.brow >0 worry (inner end up), <0 angry; F.browUp raises both
  for (const [ex, ey, w, h, sd] of eyeCenters) {
    const br = F.brow || 0, inner = profile ? 1 : (sd < 0 ? 1 : -1), outer = -inner;
    const lift = (F.browUp || 0) * er * 0.7 + (blink > 0.7 ? er * 0.1 : 0), by = ey - h - er * 0.62 - lift, bw = w * 1.25, th = Math.max(1.4, s * (E.browW ?? 0.008) * 1.25) * (E.browK || 1.0);
    const xo = ex + outer * bw, xi = ex + inner * bw * 0.95, yo = by + br * er * 0.45, yi = by - br * er * 1.05 - (F.angry || 0) * -er * 0.8, ym = by - er * 0.16;
    ctx.beginPath(); ctx.moveTo(xo, yo); ctx.quadraticCurveTo(ex, ym - th * 0.9, xi, yi); ctx.quadraticCurveTo(ex, ym + th * 0.5, xo, yo + th * 0.35); ctx.closePath(); ctx.fillStyle = brC; ctx.fill();
    ctx.strokeStyle = brC; ctx.lineWidth = th * 0.6; ctx.lineJoin = 'round'; ctx.stroke();
  }
  // cheeks: soft radial blush
  const bl = (F.blush ?? 0.35);
  if (bl > 0.01 && !profile) for (const sd of [-1, 1]) { const cx = fx + sd * eyeSep * 1.3, cy = fy + er * 2.45, rr = er * 1.25 * Math.max(0.5, wsq); const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, `rgba(238,104,110,${Math.min(0.75, bl * 0.62)})`); gr.addColorStop(1, 'rgba(238,104,110,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(cx, cy, rr, rr * 0.7, 0, 0, 7); ctx.fill(); }
  // nose
  const nx = fx + sn * rx * 0.28, ny = fy + Math.min(er * 1.75, ry * 0.3);
  if (profile) { ctx.beginPath(); ctx.ellipse((sn > 0 ? 1 : -1) * rx * 1.0, ny, rx * 0.13, rx * 0.11, 0, 0, 7); ctx.fillStyle = C.skin; ctx.fill(); ctx.strokeStyle = shade(C.skin, 0.8); ctx.lineWidth = Math.max(0.8, s * 0.004); ctx.stroke(); }
  else { ctx.beginPath(); ctx.ellipse(nx, ny, rx * 0.1 * wsq + 0.7, rx * 0.07, 0, 0, 7); ctx.fillStyle = shade(C.skin, 0.8); ctx.fill(); ctx.beginPath(); ctx.ellipse(nx - rx * 0.02, ny - rx * 0.025, rx * 0.04 * wsq + 0.4, rx * 0.025, 0, 0, 7); ctx.fillStyle = 'rgba(255,240,225,0.55)'; ctx.fill(); }
  // mouth: continuous smile/open parameters
  const M = F.mouth, named = { closed: [0.05, 0, 1], smile: [0.65, 0, 1], grin: [1, 0.62, 1.2], smallO: [-0.05, 0.55, 0.36], bigO: [-0.1, 1, 0.62], frown: [-0.7, 0, 1], tremble: [-0.25, 0.1, 1], whimper: [-0.75, 0.45, 0.95], laugh: [1, 1, 1.15] };
  const nm = Array.isArray(M) ? (M[2] < 0.5 ? M[0] : M[1]) : M, nv = named[nm] || named.closed;
  const sm = F.smile ?? nv[0], op = F.open ?? nv[1], wd = F.mouthW ?? nv[2];
  const mx = profile ? (sn > 0 ? 1 : -1) * rx * 0.55 : fx + sn * rx * 0.25, my = fy + Math.min(er * 3.55, ry * 0.6), mw = rx * 0.27 * (profile ? 0.5 : wsq * 0.5 + 0.5) * wd;
  const lip = '#A8454E', inside = '#6E1E2C';
  const cy0 = my - sm * er * 0.55, ymid = cy0 + Math.max(0, sm) * er * 1.25 - Math.min(0, sm) * er * 0.9;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (nm === 'tremble') { ctx.strokeStyle = lip; ctx.lineWidth = Math.max(1.3, s * 0.007); ctx.beginPath(); ctx.moveTo(mx - mw, my); for (let i = 1; i <= 6; i++) ctx.lineTo(mx - mw + (2 * mw * i) / 6, my + (i % 2 ? 1 : -1) * er * 0.22); ctx.stroke(); }
  else if (op > 0.04) {
    const dn = op * er * 2.1 * (nm === 'smallO' || nm === 'bigO' ? 1 : 1), lowY = ymid + dn;
    ctx.beginPath(); ctx.moveTo(mx - mw, cy0); ctx.quadraticCurveTo(mx, ymid - (nm === 'bigO' || nm === 'smallO' ? er * 0.5 : 0), mx + mw, cy0); ctx.quadraticCurveTo(mx + mw * 0.9, lowY + er * 0.4, mx, lowY + er * 0.45); ctx.quadraticCurveTo(mx - mw * 0.9, lowY + er * 0.4, mx - mw, cy0); ctx.closePath(); ctx.fillStyle = inside; ctx.fill();
    ctx.save(); ctx.clip(); if (sm > 0.35 || nm === 'grin' || nm === 'laugh') { ctx.fillStyle = '#FFF7EC'; ctx.fillRect(mx - mw * 1.1, cy0 - er * 0.5, mw * 2.2, (ymid - cy0) + er * 0.5 + dn * 0.28); if (E.gap) { ctx.fillStyle = inside; ctx.fillRect(mx - mw * 0.08 + sn * mw * 0.35, cy0 - er * 0.5, mw * 0.2, dn * 0.55 + er * 0.9); } }
    ctx.fillStyle = '#D8667A'; ctx.beginPath(); ctx.ellipse(mx, lowY + er * 0.25, mw * 0.5, er * 0.45, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.strokeStyle = lip; ctx.lineWidth = Math.max(1.2, s * 0.0058); ctx.beginPath(); ctx.moveTo(mx - mw, cy0); ctx.quadraticCurveTo(mx, ymid - (nm === 'bigO' || nm === 'smallO' ? er * 0.5 : 0), mx + mw, cy0); ctx.quadraticCurveTo(mx + mw * 0.9, lowY + er * 0.4, mx, lowY + er * 0.45); ctx.quadraticCurveTo(mx - mw * 0.9, lowY + er * 0.4, mx - mw, cy0); ctx.stroke();
  } else { ctx.strokeStyle = lip; ctx.lineWidth = Math.max(1.3, s * 0.0068); ctx.beginPath(); ctx.moveTo(mx - mw, cy0); ctx.quadraticCurveTo(mx, ymid, mx + mw, cy0); ctx.stroke(); if (sm > 0.3 && !profile) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(mx + sd * (mw + er * 0.1), cy0 - er * 0.1, er * 0.2, sd > 0 ? -1.2 : Math.PI - 0.2, sd > 0 ? 0.2 : Math.PI + 1.2); ctx.stroke(); } }
  if (F.tear) { const tt = F.tear; for (const sd of [-1, 1]) { const tx = fx + sd * eyeSep * 1.05, ty = fy + er * 1.2 + tt * er * 5; ctx.beginPath(); ctx.ellipse(tx, ty, er * 0.3, er * 0.5, 0, 0, 7); ctx.fillStyle = 'rgba(190,225,255,0.92)'; ctx.fill(); ctx.beginPath(); ctx.arc(tx - er * 0.08, ty - er * 0.15, er * 0.1, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); } }
}

/** back of the head: mid-dark hair with a lighter highlight, crown swirl strands, ears at the sides and a nape line (never a flat black disk). col = hair mid colour. */
export function drawBackHead(ctx, { rx, ry, s, col, skin, hi = null }) {
  const ear = shade(skin, 0.95); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * rx * 0.98, ry * 0.08, rx * 0.13, ry * 0.2, 0, 0, 7); paintEdge(ctx, ear, s, shade(skin, 0.75)); }
  const g = ctx.createRadialGradient(-rx * 0.3, -ry * 0.45, rx * 0.1, 0, 0, rx * 1.15); g.addColorStop(0, hi || shade(col, 1.55)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, 0.72));
  ctx.beginPath(); ctx.ellipse(0, -ry * 0.05, rx * 1.0, ry * 0.98, 0, 0, 7); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -ry * 0.05, rx * 1.0, ry * 0.98, 0, 0, 7); ctx.clip(); ctx.strokeStyle = shade(col, 0.6); ctx.lineWidth = Math.max(1, s * 0.005); ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * rx * 0.05, -ry * 0.55); ctx.quadraticCurveTo(i * rx * 0.3, -ry * 0.1, i * rx * 0.34, ry * 0.7); ctx.stroke(); }
  ctx.strokeStyle = shade(col, 1.7); ctx.globalAlpha = 0.6; ctx.lineWidth = Math.max(1.4, s * 0.008); ctx.beginPath(); ctx.arc(-rx * 0.1, -ry * 0.1, rx * 0.72, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke();
  ctx.globalAlpha = 1; ctx.fillStyle = shade(skin, 0.9); ctx.beginPath(); ctx.ellipse(0, ry * 0.98, rx * 0.5, ry * 0.12, 0, 0, 7); ctx.fill(); ctx.restore(); // nape skin
}
