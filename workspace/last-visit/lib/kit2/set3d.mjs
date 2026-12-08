/**
 * set3d.mjs — procedural 3D street/alley set drawn through camera3d. Hand-painted anime look.
 *
 * METHOD (see README "Perspective texture problem"): every surface is real geometry projected per frame and filled as
 * flat-shaded / gradient polygons (walls, windows, ledges, kerbs, ground strips, marks, puddles are all polygons, so
 * perspective is exact and edges are crisp). Only things that need pixels (sign lettering) are textures, mapped with
 * subdivided perspective-correct quads (camera3d.drawCard3D). No browser, no WebGL, no cache needed: it is a pure
 * function of (spec, camera, time) so it works for ANY moving camera (a plate cache keyed on camera state would miss
 * every frame on a moving shot). ~10-25 ms/frame at 540x960.
 */
import { createCanvas, getCanvas, hash, mulberry32, clamp, clamp01, lerp, mix, rgb, css, rgba, v3, smoothstep } from './util.mjs';
import { drawCard3D, groundBasis } from './camera3d.mjs';

const mixc = (a, b, t) => mix(a, b, clamp01(t));
const hexOf = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;

/** Neon sign texture: glowing outline text on a dark panel. Cached by caller. */
export function makeNeonTexture({ text, color = '#00E5FF', w = 512, h = 128, bg = 'rgba(6,9,18,0.94)', font = 'bold 64px "Noto Sans", "Noto Sans Devanagari", sans-serif', border = true, sub = null }) {
  const c = createCanvas(w, h), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (border) { g.strokeStyle = color; g.lineWidth = 5; g.shadowColor = color; g.shadowBlur = 14; g.strokeRect(8, 8, w - 16, h - 16); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = String(text).split('\n');
  let size = Math.min(+(/(\d+)px/.exec(font)?.[1] || 64), (h - 30) / lines.length / 1.1);
  const setF = () => { g.font = font.replace(/\d+px/, Math.round(size) + 'px'); };
  setF();
  while (size > 10 && lines.some((l) => g.measureText(l).width > w - 44)) { size -= 2; setF(); }
  const lh = size * 1.12, y0 = (sub ? h * 0.42 : h / 2) - ((lines.length - 1) * lh) / 2;
  lines.forEach((l, i) => {
    const y = y0 + i * lh;
    g.shadowColor = color; g.shadowBlur = 22; g.fillStyle = color; g.fillText(l, w / 2, y);
    g.shadowBlur = 6; g.fillStyle = '#ffffff'; g.globalAlpha = 0.85; g.fillText(l, w / 2, y); g.globalAlpha = 1;
  });
  if (sub) { g.shadowBlur = 8; g.shadowColor = color; g.fillStyle = color; g.font = `bold ${Math.round(size * 0.42)}px "Noto Sans", sans-serif`; g.fillText(sub, w / 2, h * 0.8); }
  return c;
}

const ALLEY_PALETTE = {
  skyTop: '#02030a', skyMid: '#060a16', skyLow: '#1a1028', skyGlow: '#4a1a48',
  fog: '#070b16', fogDensity: 0.016,
  asphalt: '#0b0f18', asphaltWet: '#131a2a', kerb: '#2a3242', sidewalk: '#151b29',
  wallA: '#1c2236', wallB: '#2a1c2e', wallC: '#142230', wallD: '#2c2224',
  trim: '#46506e', shutter: '#3d4659', lane: '#c9b86a',
  winLit: ['#ffc066', '#8ef2ff', '#ff7bb3', '#ffe39a'], winDark: '#0d1424',
  steel: '#59647a', rust: '#6b3a2a',
};

/**
 * makeStreetSet(spec) -> set. spec fields (all optional, sensible defaults for a night alley):
 *  seed, halfWidth (m), zNear, zFar, palette overrides,
 *  signs:[{side:'L'|'R', z, y, w, h, text, color, mode:'flat'|'blade', depthM, sub}],
 *  lamps:[{pos:[x,y,z], color, intensity, spreadDeg, shaft:true, pool:true, flicker}],
 *  props:[{type:'pole'|'pipe'|'cable'|'ramp'|'dumpster'|'crate', ...}],
 *  puddles:[{x,z,rx,rz}], grate:{x,z,w,l}, lanes:true, rain:{count,speed,wind,len}.
 */
export function makeStreetSet(spec = {}) {
  const P = { ...ALLEY_PALETTE, ...(spec.palette || {}) };
  const seed = spec.seed ?? 11;
  const hw = spec.halfWidth ?? 4.2;
  const zNear = spec.zNear ?? 14, zFar = spec.zFar ?? -44;
  const rnd = mulberry32(seed * 7919);
  const fogC = rgb(P.fog);

  // ── buildings (per side, contiguous along z) ──
  const buildings = [];
  for (const side of [-1, 1]) {
    let z = zNear + 4;
    let i = 0;
    while (z > zFar - 6) {
      const len = 5 + rnd() * 5;
      const base = [P.wallA, P.wallB, P.wallC, P.wallD][(rnd() * 4) | 0];
      const hgt = 11 + rnd() * 7;
      const floors = Math.floor(hgt / 3.1);
      const b = { side, z0: z, z1: z - len, h: hgt, base: rgb(base), floors, wins: [], shop: null, i: i++ };
      const cols = Math.max(2, Math.round(len / 1.6));
      for (let fl = 1; fl < floors; fl++) {
        for (let c = 0; c < cols; c++) {
          const r = rnd(), jw = 0.12 + rnd() * 0.2, jh = rnd() * 0.5;
          const u0 = (c + jw) / cols, u1 = (c + 1 - jw * (0.6 + rnd() * 0.8)) / cols;
          if (rnd() < 0.08) continue; // missing / bricked-up window
          b.wins.push({ u0, u1, v0: fl * 3.1 + 0.5 + jh * 0.3, v1: fl * 3.1 + 1.7 + jh, lit: r < 0.3 ? 1 : 0, col: (rnd() * 4) | 0, ph: rnd() * 100, flick: rnd() < 0.1, type: ['plain', 'bars', 'shutter', 'curtain', 'plain'][(rnd() * 5) | 0] });
        }
      }
      // ground-floor shopfront
      const kind = rnd();
      b.shop = { u0: 0.12, u1: 0.88, kind: kind < 0.45 ? 'shutter' : kind < 0.8 ? 'window' : 'door', col: (rnd() * 4) | 0, awning: rnd() < 0.5 };
      buildings.push(b);
      z -= len + (rnd() < 0.35 ? 0.35 : 0); // narrow gaps/pilasters
    }
  }

  const signsExtra = [];
  const signs = (spec.signs || []).map((s, i) => ({ mode: 'flat', depthM: 1.4, ...s, _tex: s.tex || makeNeonTexture({ text: s.text, color: s.color || '#00E5FF', w: s.texW || 512, h: s.texH || Math.round((s.texW || 512) * (s.h / s.w)), sub: s.sub }) }));
  const lamps = (spec.lamps || []).map((l) => ({ intensity: 1, spreadDeg: 28, shaft: true, pool: true, flicker: 0, ...l }));

  // ── dense clutter: flat wall detail, signage, AC units, laundry, pipes (seeded; spec.signTexts to localise) ──
  const texts = spec.signTexts || [
    { t: 'MODS 24H', c: '#FF3B8A' }, { t: 'REPAIR', c: '#FF5FA8' }, { t: 'CHAI\n24\u00d77', c: '#FFB347' }, { t: '\u091a\u093e\u092f', c: '#FFAE42' },
    { t: '\u0915\u091f-\u096a\n24H', c: '#00E5FF' }, { t: 'NOODLE', c: '#7CFF9B' }, { t: 'SIM / DATA', c: '#8EF2FF' }, { t: 'PAWN', c: '#FFD34D' }, { t: 'FIX', c: '#FF7A45' },
  ];
  const texCache = new Map();
  const tex = (t, c, w, h) => { const k = t + c + w; let v = texCache.get(k); if (!v) { v = makeNeonTexture({ text: t, color: c, w, h }); texCache.set(k, v); } return v; };
  const rd = mulberry32(seed * 131 + 7);
  const decor = [];
  for (const b of buildings) {
    const lz = b.z0 - b.z1;
    b.flat = [];
    for (let k = 0, n = 2 + ((rd() * 3) | 0); k < n; k++) b.flat.push({ kind: 'stain', z: b.z0 - rd() * lz, y: 3 + rd() * (b.h - 4), len: 2 + rd() * 5, w: 0.25 + rd() * 0.7 });
    for (let k = 0; k < 4; k++) b.flat.push({ kind: 'poster', z: b.z0 - (0.1 + rd() * 0.8) * lz, y: 0.9 + rd() * 1.2, w: 0.5 + rd() * 0.5, h: 0.7 + rd() * 0.6, col: [[150, 50, 60], [50, 90, 130], [160, 140, 60], [90, 60, 130]][(rd() * 4) | 0] });
    const seams = Math.floor(lz / 1.3);
    for (let k = 1; k < seams; k++) b.flat.push({ kind: 'seam', z: b.z0 - (k / seams) * lz + (rd() - 0.5) * 0.3, y0: rd() * 2, y1: 4 + rd() * (b.h - 4) });
    for (let k = 0, n = 1 + ((rd() * 3) | 0); k < n; k++) {
      const fl = 1 + ((rd() * Math.max(1, b.floors - 2)) | 0);
      decor.push({ kind: 'ac', side: b.side, z: b.z0 - (0.1 + rd() * 0.8) * lz, y: fl * 3.1 + 0.2, w: 0.8, h: 0.55, d: 0.45 });
    }
    if (rd() < 0.7) decor.push({ kind: 'pipe', side: b.side, z: b.z0 - (0.05 + rd() * 0.9) * lz, h: b.h, r: 0.07 });
    if (rd() < 0.35) decor.push({ kind: 'laundry', side: b.side, z: b.z0 - rd() * lz, y: 4.5 + rd() * 3, n: 4 + ((rd() * 3) | 0), seed: (rd() * 1e6) | 0 });
    for (let k = 0, n = 1 + ((rd() * 2) | 0); k < n; k++) { // blade signs of every kind, stacked at different heights/depths
      const T = texts[(rd() * texts.length) | 0];
      const w = 0.7 + rd() * 0.5, h = T.t.includes('\n') ? 0.8 : 0.45;
      signsExtra.push({ minor: true, side: b.side > 0 ? 'R' : 'L', z: b.z0 - (0.1 + rd() * 0.8) * lz, y: 2.9 + rd() * 5.5, w, h, text: T.t, color: T.c, mode: 'blade', _tex: tex(T.t, T.c, 256, Math.round(256 * h / w)), flicker: rd() < 0.25 ? 0.08 : 0 });
    }
    for (let k = 0; k < 2; k++) { // flat small signs on the wall
      const T = texts[(rd() * texts.length) | 0];
      b.flat.push({ kind: 'sign', z: b.z0 - (0.15 + rd() * 0.7) * lz, y: 2.9 + rd() * (b.h - 4), w: 0.9, h: 0.4 + (T.t.includes('\n') ? 0.3 : 0), tex: tex(T.t, T.c, 256, T.t.includes('\n') ? 200 : 110) });
    }
  }
  const crossCables = [];
  for (let k = 0; k < 9; k++) crossCables.push({ type: 'cable', a: [-hw + 0.05, 4 + rd() * 5, zNear - 8 - rd() * (zNear - zFar - 16)], b: [hw - 0.05, 4 + rd() * 5, 0], sag: 0.4 + rd() * 0.8, r: 0.02 });
  crossCables.forEach((c) => { c.b[2] = c.a[2] + (rd() - 0.5) * 3; });
  signs.push(...signsExtra);
  const props = [...(spec.props || []), ...crossCables];
  const puddles = spec.puddles || [];

  // rain lattice
  const RC = spec.rain?.count ?? 900;
  const rainSeed = hash(seed, 99);
  const drops = [];
  for (let i = 0; i < RC; i++) drops.push({ x: hash(rainSeed, i, 1) * 36, z: hash(rainSeed, i, 2) * 36, y0: hash(rainSeed, i, 3) * 11, v: 11 + hash(rainSeed, i, 4) * 5, k: hash(rainSeed, i, 5) });

  const set = { palette: P, halfWidth: hw, zNear, zFar, buildings, signs, lamps, puddles, props, spec };

  const fog = (col, depth) => { const f = 1 - Math.exp(-P.fogDensity * Math.max(depth, 0)); return mixc(col, fogC, f * 0.85); };
  const fogCss = (col, depth, k = 1) => hexOf(mixc(col, fogC, (1 - Math.exp(-P.fogDensity * Math.max(depth, 0))) * 0.85 * k));
  set.fog = fog;

  function poly(ctx, pts, fill, stroke) {
    if (pts.length < 3) return;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  const minDepth = (pts) => pts.reduce((m, p) => Math.min(m, p.depth), 1e9);
  const quadW = (cam, a, b, c, d) => cam.projectPoly([a, b, c, d]);

  // ───────── sky + skyline ─────────
  function drawSky(ctx, cam, t) {
    const { W, H } = cam;
    const hor = cam.project(cam.pos[0] + cam.fwd[0] * 200, cam.pos[1], cam.pos[2] + cam.fwd[2] * 200).y; // horizon
    const g = ctx.createLinearGradient(0, 0, 0, H);
    const hy = clamp01(hor / H);
    g.addColorStop(0, P.skyTop);
    g.addColorStop(clamp(hy * 0.55, 0.01, 0.98), P.skyMid);
    g.addColorStop(clamp(hy, 0.02, 0.99), P.skyLow);
    g.addColorStop(1, P.skyMid);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // glow at the end of the alley
    const end = cam.project(0, 4, zFar - 8);
    if (end.visible) {
      const r = end.scale * 14;
      const rg = ctx.createRadialGradient(end.x, end.y, 0, end.x, end.y, r);
      rg.addColorStop(0, rgba(P.skyGlow, 0.65)); rg.addColorStop(1, rgba(P.skyGlow, 0));
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    }
    // distant towers (silhouettes with window dots) across the end of the street
    const rr = mulberry32(seed + 5);
    for (let i = 0; i < 16; i++) {
      const x0 = -26 + i * 3.4 + rr() * 1.4, w = 2.4 + rr() * 2.8, h = 20 + rr() * 34;
      const z = zFar - 14 - rr() * 18;
      const q = quadW(cam, [x0, 0, z], [x0 + w, 0, z], [x0 + w, h, z], [x0, h, z]);
      const d = q.length ? minDepth(q) : 1;
      poly(ctx, q, fogCss(mixc('#101830', '#1a1230', rr()), d * 0.75));
      // windows
      for (let k = 0; k < 14; k++) {
        const wx = x0 + 0.3 + rr() * (w - 0.6), wy = 2 + rr() * (h - 3);
        const p = cam.project(wx, wy, z);
        if (p.visible && rr() < 0.55) {
          ctx.fillStyle = rgba(rr() < 0.5 ? '#ffb86a' : '#7fe6ff', 0.35 + 0.3 * rr());
          ctx.fillRect(p.x, p.y, Math.max(1, p.scale * 0.35), Math.max(1, p.scale * 0.5));
        }
      }
    }
  }

  // ───────── facades ─────────
  function drawFacade(ctx, cam, b, t) {
    const x = b.side * hw;
    const q = quadW(cam, [x, 0, b.z0], [x, 0, b.z1], [x, b.h, b.z1], [x, b.h, b.z0]);
    if (q.length < 3) return;
    const dmin = minDepth(q);
    const dc = cam.project(x, b.h * 0.3, (b.z0 + b.z1) / 2).depth;
    if (dc < -1 && dmin < cam.near) return;
    // painted wall: vertical gradient, darker toward top and toward the far end
    const pb = cam.project(x, 0, (b.z0 + b.z1) / 2), pt = cam.project(x, b.h, (b.z0 + b.z1) / 2);
    const lowCol = mixc(b.base, [40, 46, 70], 0.12), topCol = mixc(b.base, [2, 3, 8], 0.7);
    const dd = Math.max(dc, 0.1);
    const g = ctx.createLinearGradient(pb.x, pb.y, pt.x, pt.y + (pt.y === pb.y ? 1 : 0));
    g.addColorStop(0, fogCss(lowCol, dd)); g.addColorStop(1, fogCss(topCol, dd));
    poly(ctx, q, g);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(q[0].x, q[0].y); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i].x, q[i].y); ctx.closePath(); ctx.clip();
    // floor ledges (light lip + dark underside) give strong depth cues
    for (let fl = 1; fl <= b.floors; fl++) {
      const y = fl * 3.1 - 0.05;
      const lp = quadW(cam, [x, y, b.z0], [x, y, b.z1], [x - b.side * 0.0, y + 0.18, b.z1], [x, y + 0.18, b.z0]);
      poly(ctx, lp, fogCss(mixc(b.base, [120, 130, 170], 0.3), dd));
    }
    // windows
    const lz = b.z0 - b.z1;
    for (const w of b.wins) {
      const za = b.z0 - w.u0 * lz, zb = b.z0 - w.u1 * lz;
      const wq = quadW(cam, [x, w.v0, za], [x, w.v0, zb], [x, w.v1, zb], [x, w.v1, za]);
      if (wq.length < 3) continue;
      const wd = minDepth(wq);
      let col;
      if (w.lit) {
        let k = 1; if (w.flick) k = 0.55 + 0.45 * hash(seed, Math.floor(t * 12) + w.ph * 7);
        col = mixc(rgb(P.winLit[w.col]), [10, 14, 26], 1 - k * 0.85);
        poly(ctx, wq, fogCss(col, wd, 0.8));
        // inner dark mullion cross
        ctx.strokeStyle = fogCss([20, 20, 30], wd); ctx.lineWidth = Math.max(0.6, wq[0].scale * 0.04);
        const mid = (a, c) => ({ x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 });
        if (wq.length === 4) { const m1 = mid(wq[0], wq[1]), m2 = mid(wq[3], wq[2]); ctx.beginPath(); ctx.moveTo(m1.x, m1.y); ctx.lineTo(m2.x, m2.y); ctx.stroke(); }
      } else {
        const gw = ctx.createLinearGradient(wq[0].x, wq[0].y, wq[wq.length > 3 ? 3 : 2].x, wq[wq.length > 3 ? 3 : 2].y);
        gw.addColorStop(0, fogCss([40, 58, 90], wd)); gw.addColorStop(1, fogCss(rgb(P.winDark), wd));
        poly(ctx, wq, gw);
      }
      // sill
      const sill = quadW(cam, [x, w.v0 - 0.12, za + 0.08], [x, w.v0 - 0.12, zb - 0.08], [x, w.v0, zb - 0.08], [x, w.v0, za + 0.08]);
      poly(ctx, sill, fogCss([90, 100, 130], wd));
      if (w.type === 'bars' || w.type === 'shutter') {
        ctx.strokeStyle = fogCss(w.type === 'bars' ? [10, 12, 18] : [70, 80, 100], wd); ctx.lineWidth = Math.max(0.6, wq[0].scale * 0.035);
        const n = w.type === 'bars' ? 4 : 7;
        for (let k = 1; k < n; k++) {
          const u = k / n, zz = lerp(za, zb, u), a1 = cam.project(x, w.v0, zz), a2 = cam.project(x, w.v1, zz);
          if (w.type === 'bars') { ctx.beginPath(); ctx.moveTo(a1.x, a1.y); ctx.lineTo(a2.x, a2.y); ctx.stroke(); }
          else { const yy = lerp(w.v0, w.v1, u), b1 = cam.project(x, yy, za), b2 = cam.project(x, yy, zb); ctx.beginPath(); ctx.moveTo(b1.x, b1.y); ctx.lineTo(b2.x, b2.y); ctx.stroke(); }
        }
      } else if (w.type === 'curtain' && w.lit) {
        const cq = quadW(cam, [x, w.v0, za], [x, w.v0, lerp(za, zb, 0.4)], [x, w.v1, lerp(za, zb, 0.4)], [x, w.v1, za]);
        poly(ctx, cq, fogCss([130, 50, 70], wd, 0.8));
      }
    }
    // flat wall detail: stains, seams, posters, small neon plates
    for (const f of b.flat) {
      const zc = f.z, dd2 = Math.max(0.1, cam.project(x, 2, zc).depth);
      if (f.kind === 'stain') {
        const sq = quadW(cam, [x, f.y, zc + f.w / 2], [x, f.y, zc - f.w / 2], [x, f.y - f.len, zc - f.w * 0.3], [x, f.y - f.len, zc + f.w * 0.3]);
        if (sq.length >= 3) {
          const p0 = cam.project(x, f.y, zc), p1 = cam.project(x, f.y - f.len, zc);
          const sg = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y + 0.01); sg.addColorStop(0, 'rgba(0,0,0,0.38)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
          poly(ctx, sq, sg);
        }
      } else if (f.kind === 'seam') {
        const a1 = cam.project(x, f.y0, f.z), a2 = cam.project(x, f.y1, f.z);
        if (a1.visible && a2.visible) { ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = Math.max(0.5, a1.scale * 0.025); ctx.beginPath(); ctx.moveTo(a1.x, a1.y); ctx.lineTo(a2.x, a2.y); ctx.stroke(); }
      } else if (f.kind === 'poster') {
        const pq = quadW(cam, [x, f.y + f.h, zc + f.w / 2], [x, f.y + f.h, zc - f.w / 2], [x, f.y, zc - f.w / 2], [x, f.y, zc + f.w / 2]);
        poly(ctx, pq, fogCss(f.col, dd2, 0.9));
      } else if (f.kind === 'sign') {
        drawCard3D(ctx, cam, f.tex, [[x - b.side * 0.07, f.y + f.h / 2, zc + f.w / 2], [x - b.side * 0.07, f.y + f.h / 2, zc - f.w / 2], [x - b.side * 0.07, f.y - f.h / 2, zc - f.w / 2], [x - b.side * 0.07, f.y - f.h / 2, zc + f.w / 2]], { nu: 6, nv: 2, alpha: 0.9 });
      }
    }
    // shopfront
    const s = b.shop, sa = b.z0 - s.u0 * lz, sb = b.z0 - s.u1 * lz;
    const sq = quadW(cam, [x, 0, sa], [x, 0, sb], [x, 2.7, sb], [x, 2.7, sa]);
    if (sq.length >= 3) {
      const sd = minDepth(sq);
      if (s.kind === 'shutter') {
        poly(ctx, sq, fogCss(rgb(P.shutter), sd));
        ctx.strokeStyle = fogCss([20, 26, 40], sd); ctx.lineWidth = Math.max(0.5, sq[0].scale * 0.03);
        for (let k = 1; k < 14; k++) { const y = (k / 14) * 2.7; const a = cam.project(x, y, sa), c = cam.project(x, y, sb); if (a.visible && c.visible) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke(); } }
      } else if (s.kind === 'window') {
        poly(ctx, sq, fogCss([14, 18, 28], sd));
        const wq = quadW(cam, [x, 0.5, sa + 0.25], [x, 0.5, sb - 0.25], [x, 2.3, sb - 0.25], [x, 2.3, sa + 0.25]);
        poly(ctx, wq, fogCss(mixc(rgb(P.winLit[s.col]), [10, 10, 20], 0.35), sd));
      } else {
        poly(ctx, sq, fogCss([22, 24, 34], sd));
        const dz = (sa - sb) * 0.3, mz = (sa + sb) / 2;
        const dq = quadW(cam, [x, 0, mz + dz / 2], [x, 0, mz - dz / 2], [x, 2.2, mz - dz / 2], [x, 2.2, mz + dz / 2]);
        poly(ctx, dq, fogCss(mixc(rgb(P.winLit[s.col]), [8, 8, 14], 0.55), sd));
      }
      if (s.awning) {
        const aw = quadW(cam, [x, 2.75, sa], [x, 2.75, sb], [x - b.side * 0.9, 2.45, sb], [x - b.side * 0.9, 2.45, sa]);
        poly(ctx, aw, fogCss(mixc(b.base, [150, 60, 70], 0.45), sd));
      }
    }
    for (const sh of spec.shops || []) {
      if ((sh.side === 'L' ? -1 : 1) !== b.side || sh.z > b.z0 || sh.z < b.z1) continue;
      const za = sh.z + sh.w / 2, zb = sh.z - sh.w / 2;
      const oq = quadW(cam, [x, 0, za], [x, 0, zb], [x, 2.6, zb], [x, 2.6, za]);
      if (oq.length >= 3) {
        const od = minDepth(oq), p0 = cam.project(x, 0, sh.z), p1 = cam.project(x, 2.6, sh.z);
        const og = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y + 0.01); og.addColorStop(0, hexOf(mixc(rgb(sh.color || '#ffb060'), fogC, 0.1))); og.addColorStop(1, hexOf(mixc(rgb(sh.color || '#ffb060'), [20, 10, 10], 0.65)));
        poly(ctx, oq, og);
        poly(ctx, quadW(cam, [x, 0, za - 0.1], [x, 0, zb + 0.1], [x, 1.0, zb + 0.1], [x, 1.0, za - 0.1]), fogCss([30, 18, 14], od)); // counter / benches
        for (let k = 0; k < 5; k++) poly(ctx, quadW(cam, [x, 1.1 + (k % 2) * 0.45, za - 0.2 - k * (sh.w / 6)], [x, 1.1 + (k % 2) * 0.45, za - 0.5 - k * (sh.w / 6)], [x, 1.45 + (k % 2) * 0.45, za - 0.5 - k * (sh.w / 6)], [x, 1.45 + (k % 2) * 0.45, za - 0.2 - k * (sh.w / 6)]), fogCss([25, 14, 12], od)); // gadgets on shelves
        poly(ctx, quadW(cam, [x, 2.6, za + 0.15], [x, 2.6, zb - 0.15], [x, 2.15, zb - 0.15], [x, 2.15, za + 0.15]), fogCss([70, 74, 88], od)); // half-rolled shutter
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const gl = cam.project(x, 1.3, sh.z), R = sh.w * 1.8 * gl.scale, rg2 = ctx.createRadialGradient(gl.x, gl.y, 0, gl.x, gl.y, R);
        rg2.addColorStop(0, rgba(sh.color || '#ffb060', 0.35)); rg2.addColorStop(1, rgba(sh.color || '#ffb060', 0)); ctx.fillStyle = rg2; ctx.fillRect(gl.x - R, gl.y - R, R * 2, R * 2); ctx.restore();
      }
    }
    // base shadow line
    const bs = quadW(cam, [x, 0, b.z0], [x, 0, b.z1], [x, 0.5, b.z1], [x, 0.5, b.z0]);
    const g2 = ctx.createLinearGradient(pb.x, pb.y, pb.x, cam.project(x, 0.5, (b.z0 + b.z1) / 2).y);
    g2.addColorStop(0, 'rgba(0,0,0,0.5)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
    poly(ctx, bs, g2);
    ctx.restore();
    // painted light pools on the wall from signs/lamps
    ctx.save();
    ctx.beginPath(); ctx.moveTo(q[0].x, q[0].y); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i].x, q[i].y); ctx.closePath(); ctx.clip();
    ctx.globalCompositeOperation = 'screen';
    const lights = [...signs.filter((s) => !s.minor).map((s) => ({ x: s.side === 'L' ? -hw : hw, y: s.y, z: s.z, c: s.color || '#00E5FF', r: 2.6, a: 0.34 })), ...lamps.filter((l) => l.pool).map((l) => ({ x: l.pos[0], y: l.pos[1], z: l.pos[2], c: l.color, r: 3.2, a: 0.2 * l.intensity }))];
    for (const L of lights) {
      if (L.z > b.z0 + 3 || L.z < b.z1 - 3) continue;
      const lp = cam.project(b.side * hw, L.y, L.z);
      if (!lp.visible) continue;
      const rr = L.r * lp.scale;
      const rg = ctx.createRadialGradient(lp.x, lp.y, 0, lp.x, lp.y, rr);
      rg.addColorStop(0, rgba(L.c, L.a * (1 - Math.min(1, dd / 60)))); rg.addColorStop(1, rgba(L.c, 0));
      ctx.fillStyle = rg; ctx.fillRect(lp.x - rr, lp.y - rr, rr * 2, rr * 2);
    }
    ctx.restore();
  }

  // ───────── ground ─────────
  function drawGround(ctx, cam, t) {
    const { W, H } = cam;
    const walkW = 1.25, kerbH = 0.16;
    const asp = rgb(P.asphalt), aspW = rgb(P.asphaltWet);
    // road strips (denser near the camera)
    const zs = [];
    for (let z = zNear; z > zFar; z -= z > cam.pos[2] - 12 ? 0.9 : 2.4) zs.push(z);
    zs.push(zFar);
    for (let i = 0; i < zs.length - 1; i++) {
      const za = zs[i], zb = zs[i + 1];
      const q = quadW(cam, [-hw, 0, za], [hw, 0, za], [hw, 0, zb], [-hw, 0, zb]);
      if (q.length < 3) continue;
      const d = (minDepth(q) + Math.max(...q.map((p) => p.depth))) / 2;
      const k = 0.5 + 0.5 * Math.sin(i * 1.7 + seed) * 0.5;
      poly(ctx, q, fogCss(mixc(asp, aspW, 0.35 + 0.25 * k), d), null);
    }
    // wet sheen: broad lighter band along the road centre fading with distance
    const c0 = cam.project(0, 0, cam.pos[2] - 3), c1 = cam.project(0, 0, zFar);
    if (c0.visible) {
      const g = ctx.createLinearGradient(0, c1.y, 0, Math.min(H, c0.y + 200));
      g.addColorStop(0, 'rgba(120,150,200,0.0)'); g.addColorStop(0.5, 'rgba(70,95,150,0.05)'); g.addColorStop(1, 'rgba(60,80,130,0.02)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    // sidewalks + kerbs
    for (const side of [-1, 1]) {
      const xo = side * hw, xi = side * (hw - walkW);
      for (let i = 0; i < zs.length - 1; i++) {
        const za = zs[i], zb = zs[i + 1];
        const top = quadW(cam, [xo, kerbH, za], [xi, kerbH, za], [xi, kerbH, zb], [xo, kerbH, zb]);
        const face = quadW(cam, [xi, 0, za], [xi, kerbH, za], [xi, kerbH, zb], [xi, 0, zb]);
        if (top.length < 3) continue;
        const d = minDepth(top);
        poly(ctx, top, fogCss(mixc(rgb(P.sidewalk), [50, 60, 90], 0.15 * ((i & 1))), d));
        if (face.length >= 3) poly(ctx, face, fogCss(mixc(rgb(P.kerb), [0, 0, 0], 0.2), d));
      }
      // kerb highlight line
      const a = cam.projectPoly([[xi, kerbH + 0.01, zNear], [xi, kerbH + 0.01, zFar]]);
      if (a.length === 2) { ctx.strokeStyle = 'rgba(150,170,220,0.22)'; ctx.lineWidth = Math.max(1, a[0].scale * 0.03); ctx.beginPath(); ctx.moveTo(a[0].x, a[0].y); ctx.lineTo(a[1].x, a[1].y); ctx.stroke(); }
    }
    // lane marks: dashed centre line + edge lines
    if (spec.lanes !== false) {
      ctx.save();
      for (let z = zNear; z > zFar; z -= 3.0) {
        const q = quadW(cam, [-0.09, 0.005, z], [0.09, 0.005, z], [0.09, 0.005, z - 1.5], [-0.09, 0.005, z - 1.5]);
        if (q.length >= 3) poly(ctx, q, fogCss(mixc(rgb(P.lane), [30, 30, 40], 0.45), minDepth(q)));
      }
      for (const sx of [-1, 1]) {
        const q = quadW(cam, [sx * (hw - walkW - 0.35) - 0.05, 0.005, zNear], [sx * (hw - walkW - 0.35) + 0.05, 0.005, zNear], [sx * (hw - walkW - 0.35) + 0.05, 0.005, zFar], [sx * (hw - walkW - 0.35) - 0.05, 0.005, zFar]);
        if (q.length >= 3) { ctx.globalAlpha = 0.5; poly(ctx, q, 'rgb(150,150,140)'); ctx.globalAlpha = 1; }
      }
      ctx.restore();
    }
    // drain grate
    if (spec.grate) {
      const gt = spec.grate;
      const q = quadW(cam, [gt.x - gt.w / 2, 0.006, gt.z + gt.l / 2], [gt.x + gt.w / 2, 0.006, gt.z + gt.l / 2], [gt.x + gt.w / 2, 0.006, gt.z - gt.l / 2], [gt.x - gt.w / 2, 0.006, gt.z - gt.l / 2]);
      if (q.length >= 3) {
        const d = minDepth(q);
        poly(ctx, q, fogCss([4, 6, 10], d));
        ctx.strokeStyle = fogCss([90, 110, 150], d); ctx.lineWidth = Math.max(0.7, q[0].scale * 0.03);
        for (let k = 0; k <= 8; k++) {
          const x = gt.x - gt.w / 2 + (k / 8) * gt.w;
          const a = cam.project(x, 0.01, gt.z + gt.l / 2), b = cam.project(x, 0.01, gt.z - gt.l / 2);
          if (a.visible && b.visible) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        const f1 = quadW(cam, [gt.x - gt.w / 2 - 0.05, 0.007, gt.z + gt.l / 2 + 0.05], [gt.x + gt.w / 2 + 0.05, 0.007, gt.z + gt.l / 2 + 0.05], [gt.x + gt.w / 2 + 0.05, 0.007, gt.z + gt.l / 2], [gt.x - gt.w / 2 - 0.05, 0.007, gt.z + gt.l / 2]);
        poly(ctx, f1, fogCss([80, 90, 120], d));
      }
    }
  }

  /** Screen polygons of all puddles (for reflections/ripples). */
  function puddlePolys(cam) {
    return puddles.map((p) => {
      const pts = [];
      for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; const wob = 1 + 0.12 * Math.sin(a * 3 + p.x * 3.1) + 0.08 * Math.sin(a * 5 + p.z); pts.push([p.x + Math.cos(a) * p.rx * wob, 0.01, p.z + Math.sin(a) * p.rz * wob]); }
      return { p, pts: cam.projectPoly(pts) };
    });
  }
  set.puddlePolys = puddlePolys;

  function emissivePoints() {
    const out = [];
    for (const s of signs) if (!s.minor) out.push({ pos: [s.side === 'L' ? -hw + 0.1 : hw - 0.1, s.y, s.z], color: s.color || '#00E5FF', r: Math.max(s.w, s.h) * 0.5, intensity: 1 });
    for (const l of lamps) out.push({ pos: l.pos, color: l.color, r: 0.35, intensity: l.intensity });
    for (const p of props) if (p.type === 'ramp' && p.lights) for (const L of p.lights) out.push({ pos: L, color: '#ff3b1a', r: 0.2, intensity: 0.8 });
    return out;
  }
  /** Projected emissive points (signs, lamps, ramp lights) -> bokeh / flare sources. */
  set.lightPoints = (cam, t = 0) => emissivePoints().map((e) => { const p = cam.project(e.pos[0], e.pos[1], e.pos[2]); return { x: p.x, y: p.y, depth: p.depth, visible: p.visible, color: e.color, r: e.r * p.scale, intensity: e.intensity, coc: cam.focus ? Math.abs(1 / cam.focus - 1 / Math.max(p.depth, 0.2)) * (cam.aperture ?? 0.05) * cam.f : 0 }; }).filter((p) => p.visible);

  function drawGroundPaint(ctx, cam, t) {
    const { W, H } = cam;
    // puddles: sky/neon mirror gradient
    ctx.save();
    for (const { p, pts } of puddlePolys(cam)) {
      if (pts.length < 3) continue;
      const cpt = cam.project(p.x, 0, p.z);
      const d = cpt.depth;
      const g = ctx.createLinearGradient(0, cpt.y - p.rz * cpt.scale, 0, cpt.y + p.rz * cpt.scale);
      g.addColorStop(0, fogCss([60, 90, 150], d)); g.addColorStop(0.5, fogCss([30, 50, 90], d)); g.addColorStop(1, fogCss([90, 50, 120], d));
      ctx.globalAlpha = 0.85; poly(ctx, pts, g); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(190,220,255,0.22)'; ctx.lineWidth = Math.max(0.8, cpt.scale * 0.015); ctx.stroke();
      // mirror the set's neon into the puddle (clipped to the puddle): signs as coloured slabs, lamps as hot glows
      ctx.save(); ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.closePath(); ctx.clip();
      ctx.globalCompositeOperation = 'screen';
      for (const sg of signs) {
        const wx = (sg.side === 'L' ? -1 : 1) * (sg.mode === 'blade' ? hw - sg.w * 0.5 : hw);
        const m = cam.project(wx, -sg.y, sg.z); if (!m.visible) continue;
        const wd = (sg.mode === 'blade' ? sg.w : Math.min(sg.w, 1.6)) * m.scale, hh = sg.h * m.scale * 1.2;
        const ripple = Math.sin(t * 2.4 + sg.z * 3) * wd * 0.05;
        ctx.fillStyle = rgba(sg.color || '#00E5FF', sg.minor ? 0.5 : 0.8); ctx.fillRect(m.x - wd / 2 + ripple, m.y - hh / 2, wd, hh);
        const rg = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, wd); rg.addColorStop(0, rgba(sg.color || '#00E5FF', 0.5)); rg.addColorStop(1, rgba(sg.color || '#00E5FF', 0)); ctx.fillStyle = rg; ctx.fillRect(m.x - wd, m.y - wd, wd * 2, wd * 2);
      }
      for (const l of lamps) { const m = cam.project(l.pos[0], -l.pos[1], l.pos[2]); if (!m.visible) continue; const R = 0.9 * m.scale, rg = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, R); rg.addColorStop(0, rgba(l.color, 0.9)); rg.addColorStop(1, rgba(l.color, 0)); ctx.fillStyle = rg; ctx.fillRect(m.x - R, m.y - R * 2, R * 2, R * 4); }
      ctx.restore();
    }
    ctx.restore();
    // neon reflections streaking down the wet road (clipped to the road polygon)
    const road = quadW(cam, [-hw, 0, zNear], [hw, 0, zNear], [hw, 0, zFar], [-hw, 0, zFar]);
    ctx.save();
    if (road.length >= 3) { ctx.beginPath(); ctx.moveTo(road[0].x, road[0].y); for (let i = 1; i < road.length; i++) ctx.lineTo(road[i].x, road[i].y); ctx.closePath(); ctx.clip(); }
    ctx.globalCompositeOperation = 'screen';
    for (const e of emissivePoints()) {
      const gp = cam.project(e.pos[0] * 0.8, 0, e.pos[2]), mp = cam.project(e.pos[0] * 0.8, -e.pos[1] * 0.55, e.pos[2]);
      if (!gp.visible || !mp.visible) continue;
      const wdt = Math.max(e.r, 0.5) * gp.scale * 0.7;
      const g = ctx.createLinearGradient(0, gp.y, 0, mp.y);
      g.addColorStop(0, rgba(e.color, 0.38 * e.intensity)); g.addColorStop(0.6, rgba(e.color, 0.12 * e.intensity)); g.addColorStop(1, rgba(e.color, 0));
      ctx.fillStyle = g;
      const segs = 30;
      for (let i = 0; i < segs; i++) {
        const y0 = lerp(gp.y, mp.y, i / segs), y1 = lerp(gp.y, mp.y, (i + 0.8) / segs);
        const wob = Math.sin(i * 1.9 + t * 2.2 + e.pos[2]) * wdt * 0.12;
        const wi = wdt * (1 - i / segs * 0.35);
        ctx.fillRect(gp.x - wi / 2 + wob, Math.min(y0, y1), wi, Math.abs(y1 - y0));
      }
    }
    // light pools from lamps
    for (const l of lamps) {
      if (!l.pool) continue;
      const gb = groundBasis(cam, l.pos[0], l.pos[2], 3.2, 3.2);
      if (!gb.visible) continue;
      ctx.save(); ctx.transform(...gb.m);
      const f = l.flicker ? 1 - l.flicker * (0.5 + 0.5 * Math.sin(t * 31 + l.pos[2])) : 1;
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      rg.addColorStop(0, rgba(l.color, 0.38 * l.intensity * f)); rg.addColorStop(0.5, rgba(l.color, 0.1 * l.intensity * f)); rg.addColorStop(1, rgba(l.color, 0));
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    // sign glow pools on road/pavement
    for (const s of signs) {
      if (s.minor) continue;
      const gb = groundBasis(cam, (s.side === 'L' ? -1 : 1) * (hw - 1.8), s.z, 3.0, 3.6);
      if (!gb.visible) continue;
      ctx.save(); ctx.transform(...gb.m);
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      rg.addColorStop(0, rgba(s.color || '#00E5FF', 0.34)); rg.addColorStop(1, rgba(s.color || '#00E5FF', 0));
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }

  // ───────── signs ─────────
  function drawSigns(ctx, cam, t) {
    const items = [];
    for (const s of signs) {
      const x = (s.side === 'L' ? -1 : 1) * hw;
      let corners;
      if (s.mode === 'flat') {
        const xi = x - (s.side === 'L' ? -1 : 1) * 0.06;
        corners = [[xi, s.y + s.h / 2, s.z + s.w / 2], [xi, s.y + s.h / 2, s.z - s.w / 2], [xi, s.y - s.h / 2, s.z - s.w / 2], [xi, s.y - s.h / 2, s.z + s.w / 2]];
      } else { // blade: perpendicular to the wall, text faces +z (toward camera)
        const xi = x - (s.side === 'L' ? -1 : 1) * s.w;
        const xo = x - (s.side === 'L' ? -1 : 1) * 0.08;
        const lo = s.side === 'L' ? [xo, xi] : [xi, xo];
        corners = [[lo[0], s.y + s.h / 2, s.z], [lo[1], s.y + s.h / 2, s.z], [lo[1], s.y - s.h / 2, s.z], [lo[0], s.y - s.h / 2, s.z]];
        if (s.side === 'L') corners = [[xo, s.y + s.h / 2, s.z], [xi, s.y + s.h / 2, s.z], [xi, s.y - s.h / 2, s.z], [xo, s.y - s.h / 2, s.z]];
      }
      const c = cam.project(x, s.y, s.z);
      items.push({ depth: c.depth, s, corners });
    }
    return items;
  }
  function renderSign(ctx, cam, it, t) {
    const { s, corners } = it;
    const pts = cam.projectPoly(corners);
    if (pts.length < 3) return;
    const flick = s.flicker ? (hash(seed, Math.floor(t * 18), 3) < s.flicker ? 0.55 : 1) : 1;
    // glow halo
    const cen = cam.project(...corners[0].map((v, i) => (v + corners[2][i]) / 2));
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const R = Math.max(s.w, s.h) * 1.6 * cen.scale;
    const rg = ctx.createRadialGradient(cen.x, cen.y, 0, cen.x, cen.y, R);
    rg.addColorStop(0, rgba(s.color || '#00E5FF', 0.45 * flick)); rg.addColorStop(1, rgba(s.color || '#00E5FF', 0));
    ctx.fillStyle = rg; ctx.fillRect(cen.x - R, cen.y - R, R * 2, R * 2);
    ctx.restore();
    // frame back panel then texture
    ctx.save();
    ctx.globalAlpha = flick;
    drawCard3D(ctx, cam, s._tex, corners, { nu: 12, nv: 3 });
    ctx.restore();
  }

  // ───────── props ─────────
  function projLine(cam, a, b) {
    const pa = cam.toCam(...a), pb = cam.toCam(...b);
    let A = pa, B = pb;
    if (A[2] <= cam.near && B[2] <= cam.near) return null;
    if (A[2] <= cam.near) { const t = (cam.near - A[2]) / (B[2] - A[2]); A = [lerp(A[0], B[0], t), lerp(A[1], B[1], t), cam.near]; }
    if (B[2] <= cam.near) { const t = (cam.near - B[2]) / (A[2] - B[2]); B = [lerp(B[0], A[0], t), lerp(B[1], A[1], t), cam.near]; }
    const pr = (q) => { const s = cam.f / q[2]; return { x: cam.W / 2 + q[0] * s, y: cam.H / 2 - q[1] * s, depth: q[2], scale: s }; };
    return [pr(A), pr(B)];
  }
  /** Tapered 3D cylinder drawn as a screen quad with a highlight stripe. */
  function drawTube(ctx, cam, a, b, r, color, { hi = 0.35, fogK = 1, cap = false } = {}) {
    const L = projLine(cam, a, b);
    if (!L) return;
    const [p, q] = L;
    const w0 = r * 2 * p.scale, w1 = r * 2 * q.scale;
    const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const d = (p.depth + q.depth) / 2;
    const base = rgb(color);
    const g = ctx.createLinearGradient(p.x + nx * w0 / 2, p.y + ny * w0 / 2, p.x - nx * w0 / 2, p.y - ny * w0 / 2);
    g.addColorStop(0, fogCss(mixc(base, [200, 220, 255], hi), d)); g.addColorStop(0.35, fogCss(base, d)); g.addColorStop(1, fogCss(mixc(base, [0, 0, 0], 0.6), d));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(p.x + nx * w0 / 2, p.y + ny * w0 / 2); ctx.lineTo(q.x + nx * w1 / 2, q.y + ny * w1 / 2);
    ctx.lineTo(q.x - nx * w1 / 2, q.y - ny * w1 / 2); ctx.lineTo(p.x - nx * w0 / 2, p.y - ny * w0 / 2); ctx.closePath(); ctx.fill();
    if (cap) { ctx.beginPath(); ctx.ellipse(q.x, q.y, w1 / 2, w1 / 2 * 0.55, Math.atan2(dy, dx) + Math.PI / 2, 0, Math.PI * 2); ctx.fill(); }
  }
  set.drawTube = drawTube;

  function drawProp(ctx, cam, p, t) {
    if (p.type === 'pole') {
      const [x, , z] = p.pos, h = p.h ?? 6;
      drawTube(ctx, cam, [x, 0, z], [x, h, z], p.r ?? 0.1, p.color || '#2c3447');
      if (p.arm) drawTube(ctx, cam, [x, h - 0.2, z], [x + p.arm, h - 0.1, z], 0.05, p.color || '#2c3447');
      if (p.lamp) {
        const lp = cam.project(x + (p.arm || 0), h - 0.15, z);
        if (lp.visible) {
          ctx.save(); ctx.globalCompositeOperation = 'screen';
          const R = 1.1 * lp.scale, rg = ctx.createRadialGradient(lp.x, lp.y, 0, lp.x, lp.y, R);
          rg.addColorStop(0, rgba(p.lamp, 0.95)); rg.addColorStop(0.15, rgba(p.lamp, 0.55)); rg.addColorStop(1, rgba(p.lamp, 0));
          ctx.fillStyle = rg; ctx.fillRect(lp.x - R, lp.y - R, R * 2, R * 2); ctx.restore();
        }
      }
    } else if (p.type === 'pipe') {
      drawTube(ctx, cam, p.a, p.b, p.r ?? 0.12, p.color || '#4a566b');
      // flange clamps
      const n = Math.floor(v3.len(v3.sub(p.b, p.a)) / (p.clampEvery || 3));
      for (let i = 1; i <= n; i++) { const u = i / (n + 1), m = v3.lerp(p.a, p.b, u); const d = v3.norm(v3.sub(p.b, p.a)); drawTube(ctx, cam, v3.add(m, v3.mul(d, -0.06)), v3.add(m, v3.mul(d, 0.06)), (p.r ?? 0.12) * 1.25, '#2b3344'); }
    } else if (p.type === 'cable') {
      const { a, b, sag = 0.8 } = p;
      ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = fogCss([8, 10, 18], cam.project(...v3.lerp(a, b, 0.5)).depth); 
      let prev = null;
      const N = 18;
      for (let i = 0; i <= N; i++) {
        const u = i / N, m = v3.lerp(a, b, u); m[1] -= sag * 4 * u * (1 - u);
        const q = cam.project(m[0], m[1], m[2]);
        if (!q.visible) { prev = null; continue; }
        ctx.lineWidth = Math.max(0.8, (p.r ?? 0.025) * 2 * q.scale);
        if (prev) { ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        prev = q;
      }
      ctx.restore();
    } else if (p.type === 'ramp') {
      const { z0, z1, h, x0 = -3, x1 = 3 } = p; // incline from z0 (ground) to z1 (top, y=h)
      const top = quadW(cam, [x0, 0.02, z0], [x1, 0.02, z0], [x1, h, z1], [x0, h, z1]);
      const dm = top.length ? minDepth(top) : 1;
      if (top.length >= 3) {
        poly(ctx, top, fogCss([62, 72, 92], dm));
        ctx.save(); ctx.beginPath(); ctx.moveTo(top[0].x, top[0].y); for (let i = 1; i < top.length; i++) ctx.lineTo(top[i].x, top[i].y); ctx.closePath(); ctx.clip();
        const nst = 9;
        for (let i = 0; i < nst; i++) { // warning chevrons / stripes across the ramp
          const u0 = i / nst, u1 = (i + 0.35) / nst;
          const za = lerp(z0, z1, u0), zb = lerp(z0, z1, u1), ya = lerp(0.02, h, u0), yb = lerp(0.02, h, u1);
          poly(ctx, quadW(cam, [x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb]), fogCss(i % 2 ? [190, 40, 30] : [210, 210, 215], dm, 1));
        }
        ctx.restore();
      }
      const side = (xs) => quadW(cam, [xs, 0, z0], [xs, h, z1], [xs, h, z1 - 0.01], [xs, 0, z0 - 0.01]);
      const sd = (xs) => poly(ctx, quadW(cam, [xs, 0, z0], [xs, 0, z1], [xs, h, z1], [xs, 0.02, z0]), fogCss([30, 36, 50], dm));
      sd(x0); sd(x1);
      for (const L of p.lights || []) { const q = cam.project(...L); if (q.visible) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const R = 0.6 * q.scale, rg = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, R); rg.addColorStop(0, 'rgba(255,70,40,0.95)'); rg.addColorStop(1, 'rgba(255,40,20,0)'); ctx.fillStyle = rg; ctx.fillRect(q.x - R, q.y - R, R * 2, R * 2); ctx.restore(); } }
    } else if (p.type === 'box') { // dumpster / crate
      const [x, , z] = p.pos, [w, h, d] = p.size;
      const c = p.color || '#2f3b4d';
      const front = quadW(cam, [x - w / 2, 0, z + d / 2], [x + w / 2, 0, z + d / 2], [x + w / 2, h, z + d / 2], [x - w / 2, h, z + d / 2]);
      const topq = quadW(cam, [x - w / 2, h, z + d / 2], [x + w / 2, h, z + d / 2], [x + w / 2, h, z - d / 2], [x - w / 2, h, z - d / 2]);
      const sideq = cam.pos[0] > x ? quadW(cam, [x + w / 2, 0, z + d / 2], [x + w / 2, 0, z - d / 2], [x + w / 2, h, z - d / 2], [x + w / 2, h, z + d / 2]) : quadW(cam, [x - w / 2, 0, z + d / 2], [x - w / 2, 0, z - d / 2], [x - w / 2, h, z - d / 2], [x - w / 2, h, z + d / 2]);
      const dd = front.length ? minDepth(front) : 5;
      poly(ctx, sideq, fogCss(mixc(rgb(c), [0, 0, 0], 0.45), dd)); poly(ctx, front, fogCss(rgb(c), dd)); poly(ctx, topq, fogCss(mixc(rgb(c), [150, 180, 230], 0.3), dd));
    }
  }
  const propDepth = (cam, p) => {
    const ref = p.pos || (p.a ? v3.lerp(p.a, p.b, 0.5) : [p.x0 != null ? ((p.x0 + (p.x1 ?? p.x0)) / 2) : 0, 0, p.z0 != null ? ((p.z0 + (p.z1 ?? p.z0)) / 2) : 0]); // ramp: depth of its CENTRE (was x=0, which drew it over characters)
    return cam.project(ref[0], ref[1] ?? 0, ref[2]).depth;
  };

  // ───────── rain (3D particles, world-locked) ─────────
  function drawRain(ctx, cam, t, dmin, dmax, { vis } = {}) {
    const R = spec.rain || {};
    const wind = R.wind ?? 1.2, len = R.len ?? 0.55, aper = cam.aperture ?? 0.05;
    const cx = cam.pos[0] + cam.fwd[0] * 11, cz = cam.pos[2] + cam.fwd[2] * 11;
    ctx.save(); ctx.lineCap = 'round';
    const lampsP = lamps.map((l) => cam.project(l.pos[0], l.pos[1], l.pos[2]));
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      const wx = cx + ((((d.x - cx) % 36) + 54) % 36 - 18), wz = cz + ((((d.z - cz) % 36) + 54) % 36 - 18);
      const s = (d.y0 + t * d.v) % 11, y = 11 - s; // falls from 11 m to 0
      const x = wx + wind * (s / d.v) * -0.5; // slant: drift with fall progress
      const head = cam.project(x, y, wz);
      if (!head.visible || head.depth < dmin || head.depth >= dmax) continue;
      if (head.x < -80 || head.x > cam.W + 80 || head.y < -80 || head.y > cam.H + 80) continue;
      const tail = cam.project(x - wind / d.v * len * 0.5 * 2, y + len * (0.6 + d.k * 0.7), wz);
      const coc = Math.abs(1 / cam.focus - 1 / head.depth) * aper * cam.f;
      const fogA = Math.exp(-0.05 * head.depth);
      let a = (0.1 + 0.26 * d.k) * fogA * (head.depth < 1.5 ? 0.5 : 1);
      a *= 1 / (1 + coc * 0.18);
      const wdt = Math.max(0.7, 0.012 * head.scale + coc * 0.45);
      let col = [170, 195, 230], boost = 0;
      for (let k = 0; k < lampsP.length; k++) { const lp = lampsP[k]; if (!lp.visible) continue; const dd = Math.hypot(head.x - lp.x, head.y - lp.y) / (lp.scale * 2.6); boost += Math.exp(-dd * dd) * lamps[k].intensity; }
      if (boost > 0.05) { col = mixc(col, rgb(lamps[0].color), clamp01(boost * 0.6)); a *= 1 + boost * 2; }
      ctx.strokeStyle = `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},${clamp01(a)})`;
      ctx.lineWidth = wdt;
      ctx.beginPath(); ctx.moveTo(head.x, head.y); ctx.lineTo(tail.x, tail.y); ctx.stroke();
      // splash ring in perspective when the drop has just landed
      if (i % 3 === 0 && s / d.v < 0.2 && head.depth < 22) {
        const tau = s / d.v;
        const gb = groundBasis(cam, x, wz, 0.05 + tau * 0.9, (0.05 + tau * 0.9));
        ctx.save(); ctx.transform(...gb.m);
        ctx.strokeStyle = `rgba(200,225,255,${0.55 * (1 - tau / 0.2) * fogA})`; ctx.lineWidth = 0.14 * (1 - tau * 2);
        ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    }
    ctx.restore();
  }

  // ───────── volumetric light shafts ─────────
  function drawShafts(ctx, cam, t) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const l of lamps) {
      if (!l.shaft) continue;
      const apex = cam.project(l.pos[0], l.pos[1], l.pos[2]);
      const r = Math.tan((l.spreadDeg * Math.PI) / 180) * l.pos[1];
      const foot = [];
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; foot.push(cam.project(l.pos[0] + Math.cos(a) * r, 0, l.pos[2] + Math.sin(a) * r)); }
      const pts = foot.filter((p) => p.visible);
      if (!apex.visible || pts.length < 3) continue;
      // convex hull of apex + foot
      const all = [apex, ...pts].map((p) => [p.x, p.y]);
      all.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
      const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lo = []; for (const p of all) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      const up = []; for (let i = all.length - 1; i >= 0; i--) { const p = all[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
      const hull = lo.slice(0, -1).concat(up.slice(0, -1));
      const fc = cam.project(l.pos[0], 0, l.pos[2]);
      const g = ctx.createLinearGradient(apex.x, apex.y, fc.x, fc.y);
      const f = l.flicker ? 1 - l.flicker * (0.5 + 0.5 * Math.sin(t * 31 + l.pos[2])) : 1;
      g.addColorStop(0, rgba(l.color, 0.15 * l.intensity * f)); g.addColorStop(1, rgba(l.color, 0.02 * l.intensity * f));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(hull[0][0], hull[0][1]); for (let i = 1; i < hull.length; i++) ctx.lineTo(hull[i][0], hull[i][1]); ctx.closePath(); ctx.fill();
      // rain-in-beam streaks: brighter rain lines inside the cone
      ctx.save(); ctx.clip();
      ctx.lineWidth = Math.max(0.8, apex.scale * 0.015);
      for (let i = 0; i < 26; i++) {
        const u = hash(seed, i, 41 + (l.pos[2] | 0)), x = lerp(Math.min(...hull.map((p) => p[0])), Math.max(...hull.map((p) => p[0])), u);
        const y0 = lerp(apex.y, fc.y, (hash(seed, i, 7) + t * 1.4 * (0.7 + hash(seed, i, 9))) % 1);
        ctx.strokeStyle = rgba(l.color, 0.22 * l.intensity * f);
        ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x - 2, y0 + apex.scale * 0.5); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawDecor(ctx, cam, d, t) {
    const x = d.side * hw, sd = -d.side; // sd = direction into the alley
    if (d.kind === 'ac') {
      const xi = x + sd * d.d, za = d.z + d.w / 2, zb = d.z - d.w / 2, y0 = d.y, y1 = d.y + d.h;
      const near = cam.pos[2] > d.z ? za : zb;
      poly(ctx, quadW(cam, [x, y0, near], [xi, y0, near], [xi, y1, near], [x, y1, near]), fogCss([55, 62, 76], cam.project(x, y0, d.z).depth));
      poly(ctx, quadW(cam, [x, y1, za], [x, y1, zb], [xi, y1, zb], [xi, y1, za]), fogCss([95, 105, 125], cam.project(x, y0, d.z).depth));
      const f = quadW(cam, [xi, y0, za], [xi, y0, zb], [xi, y1, zb], [xi, y1, za]);
      const dep = f.length ? minDepth(f) : 5;
      poly(ctx, f, fogCss([78, 86, 102], dep));
      const c0 = cam.project(xi, (y0 + y1) / 2, d.z), rr = d.h * 0.36 * c0.scale;
      if (c0.visible) { ctx.save(); ctx.fillStyle = fogCss([14, 16, 22], dep); ctx.translate(c0.x, c0.y); ctx.scale(Math.abs(cam.right[0] * 0.2) + 0.35, 1); ctx.beginPath(); ctx.arc(0, 0, rr, 0, 7); ctx.fill(); ctx.strokeStyle = fogCss([100, 110, 130], dep); ctx.lineWidth = Math.max(0.6, rr * 0.12); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(0, 0, rr * (0.35 + k * 0.3), 0, 7); ctx.stroke(); } ctx.restore(); }
      const dr = cam.project(xi, y0, d.z); if (dr.visible) { ctx.fillStyle = 'rgba(160,190,230,0.5)'; ctx.fillRect(dr.x, dr.y, Math.max(1, dr.scale * 0.02), dr.scale * (0.4 + 0.3 * Math.sin(t * 5 + d.z))); }
    } else if (d.kind === 'pipe') {
      drawTube(ctx, cam, [x + sd * 0.12, 0, d.z], [x + sd * 0.12, d.h, d.z], d.r, '#3b4558');
    } else if (d.kind === 'laundry') {
      const a = [x + sd * 0.1, d.y, d.z], b2 = [-x - sd * 0.1, d.y + 0.5, d.z + (hash(d.seed, 1) - 0.5) * 3];
      drawProp(ctx, cam, { type: 'cable', a, b: b2, sag: 0.7, r: 0.015 }, t);
      const cols = [[170, 60, 70], [60, 110, 160], [190, 170, 80], [210, 210, 220], [90, 60, 140]];
      for (let k = 0; k < d.n; k++) {
        const u = (k + 0.7) / (d.n + 0.4), m = v3.lerp(a, b2, u); m[1] -= 0.7 * 4 * u * (1 - u);
        const sw = Math.sin(t * 1.6 + k + d.seed) * 0.08, w = 0.36, h = 0.55 + hash(d.seed, k) * 0.35;
        const q = quadW(cam, [m[0], m[1], m[2] - w / 2 + sw], [m[0], m[1], m[2] + w / 2 + sw], [m[0], m[1] - h, m[2] + w / 2 + sw * 2], [m[0], m[1] - h, m[2] - w / 2 + sw * 2]);
        if (q.length >= 3) poly(ctx, q, fogCss(cols[(k + d.seed) % 5], minDepth(q), 0.8));
      }
    }
  }
  const decorDepth = (cam, d) => cam.project(d.side * hw, d.y ?? 2, d.z).depth;

  /** Blur-by-depth helper for occluders: draws `fn` to a layer and composites with gaussian blur. */
  function drawBlurred(ctx, cam, coc, fn, alpha = 1) {
    if (coc < 0.8) { fn(ctx); return; }
    const L = getCanvas('set3d_occ', cam.W, cam.H);
    fn(L.ctx);
    ctx.save(); ctx.filter = `blur(${(coc * 0.5).toFixed(1)}px)`; ctx.globalAlpha = alpha; ctx.drawImage(L.canvas, 0, 0); ctx.restore();
  }

  /**
   * Render the whole set + injected items (characters etc.) back-to-front.
   * opts.items: [{depth, draw(ctx)}] (depth = camera-space distance); opts.occluders: [{a,b,r,color,type:'pipe'|'pole'}]
   * Returns { puddles (screen polys), lights (projected emissive points) } for grounding / director.
   */
  set.render = function render(ctx, cam, t, opts = {}) {
    const items = [];
    drawSky(ctx, cam, t);
    const bs = buildings.map((b) => ({ b, d: cam.project(b.side * hw, 0, (b.z0 + b.z1) / 2).depth })).sort((x, y) => y.d - x.d);
    const T0 = performance.now(); const tm = (n) => { if (process.env.SETPROF) console.log(n, (performance.now() - T0).toFixed(0)); };
    for (const { b } of bs) drawFacade(ctx, cam, b, t);
    tm('facades');
    drawGround(ctx, cam, t);
    tm('ground');
    drawGroundPaint(ctx, cam, t);
    tm('groundpaint');
    for (const it of drawSigns(ctx, cam, t)) items.push({ depth: it.depth + 0.01, draw: (c) => renderSign(c, cam, it, t) });
    for (const p of props) items.push({ depth: propDepth(cam, p), draw: (c) => drawProp(c, cam, p, t) });
    for (const d of decor) { const dd = decorDepth(cam, d); if (dd > cam.near && dd < 60) items.push({ depth: dd + 0.02, draw: (c) => drawDecor(c, cam, d, t) }); }
    for (const it of opts.items || []) items.push(it);
    // rain in three depth slices so characters sit inside the weather
    const slices = [[0.3, 4.5, 3.2], [4.5, 11, 8], [11, 90, 30]];
    for (const [a, b, dd] of slices) items.push({ depth: dd, draw: (c) => drawRain(c, cam, t, a, b) });
    items.push({ depth: 12, draw: (c) => drawShafts(c, cam, t) });
    for (const o of opts.occluders || []) {
      const dm = cam.project(...v3.lerp(o.a, o.b, 0.5)).depth;
      const coc = Math.abs(1 / cam.focus - 1 / Math.max(dm, 0.2)) * (cam.aperture ?? 0.05) * cam.f * (o.blur ?? 1);
      items.push({ depth: dm, draw: (c) => drawBlurred(c, cam, coc, (cc) => { if (o.type === 'cable') drawProp(cc, cam, { ...o }, t); else drawTube(cc, cam, o.a, o.b, o.r ?? 0.1, o.color || '#2a3244', { cap: true }); }, 1) });
    }
    items.sort((x, y) => y.depth - x.depth);
    tm('items-built');
    for (const it of items) { const a = performance.now(); it.draw(ctx); if (process.env.SETPROF) console.log('  item', it.depth.toFixed(1), (performance.now() - a).toFixed(0)); }
    return { puddles: puddlePolys(cam), lights: set.lightPoints(cam, t) };
  };
  return set;
}

/** Ready-made night alley with Val's shop on the left, MODS neon on the right, a Warden ramp at the far end. */
export function alleyPreset({ seed = 11 } = {}) {
  return makeStreetSet({
    seed, halfWidth: 2.7, zNear: 12, zFar: -34,
    signs: [
      { side: 'L', z: -1.3, y: 3.6, w: 1.6, h: 1.15, text: "VAL'S\nRECOVERY & LOGIC", color: '#00E5FF', mode: 'blade', texW: 512, texH: 376, flicker: 0.03 },
      { side: 'R', z: -2.6, y: 4.6, w: 1.4, h: 0.9, text: 'MODS 24H', color: '#FF3B8A', mode: 'blade', texW: 400, texH: 256, flicker: 0.06 },
      { side: 'L', z: -6.5, y: 5.6, w: 1.2, h: 1.1, text: '\u0915\u091f-\u096a\nREPAIR', color: '#FFB347', mode: 'blade', texW: 320, texH: 290 },
      { side: 'R', z: -8.5, y: 3.8, w: 2.6, h: 0.8, text: 'CHAI 24\u00d77  \u091a\u093e\u092f', color: '#7CFF9B', mode: 'flat', texW: 512, texH: 160 },
    ],
    shops: [{ side: 'L', z: 0.1, w: 2.4, color: '#ffa04a' }, { side: 'R', z: -4.5, w: 1.8, color: '#7ad8ff' }],
    lamps: [
      { pos: [-2.1, 5.8, -1.0], color: '#ffb060', intensity: 0.8, spreadDeg: 26, flicker: 0.1 },
      { pos: [2.2, 5.6, -6.5], color: '#ff5fa8', intensity: 0.7, spreadDeg: 26 },
      { pos: [-2.1, 5.8, -12], color: '#8ad8ff', intensity: 0.6, spreadDeg: 26 },
    ],
    props: [
      { type: 'pole', pos: [-2.4, 0, -1.0], h: 6.0, arm: 0.3, lamp: '#ffd8a0' },
      { type: 'pole', pos: [2.45, 0, -6.5], h: 5.8, lamp: '#ff9fc8' },
      { type: 'pole', pos: [-2.4, 0, -12], h: 6.0, lamp: '#cfe9ff' },
      { type: 'pipe', a: [2.6, 5.0, 12], b: [2.6, 5.0, -34], r: 0.12, color: '#566179' },
      { type: 'pipe', a: [-2.6, 3.3, 12], b: [-2.6, 3.3, -34], r: 0.09, color: '#4a566b' },
      { type: 'cable', a: [-2.4, 5.9, -1.0], b: [2.45, 5.7, -6.5], sag: 0.9 },
      { type: 'cable', a: [-2.4, 5.8, -1.0], b: [2.45, 5.6, -6.5], sag: 1.2 },
      { type: 'cable', a: [2.45, 5.7, -6.5], b: [-2.4, 5.9, -12], sag: 1.0 },
      { type: 'box', pos: [1.9, 0, -3.4], size: [1.0, 1.1, 0.9], color: '#243a3a' },
      { type: 'box', pos: [-1.9, 0, -7.0], size: [0.9, 0.8, 0.9], color: '#3a2c24' },
      { type: 'box', pos: [1.95, 0, -9.8], size: [0.8, 0.5, 0.8], color: '#2a2a3a' },
      { type: 'ramp', z0: -24, z1: -31, h: 1.4, x0: -2.4, x1: 2.4, lights: [[-2.4, 1.6, -31], [2.4, 1.6, -31]] },
    ],
    puddles: [
      { x: -0.5, z: 1.3, rx: 1.1, rz: 0.7 }, { x: 0.7, z: -1.9, rx: 1.0, rz: 0.6 }, { x: -0.6, z: -4.5, rx: 1.0, rz: 0.7 }, { x: 0.3, z: 3.4, rx: 1.2, rz: 0.8 }, { x: 0.2, z: -8, rx: 1.0, rz: 0.6 },
    ],
    grate: { x: 0.9, z: -0.1, w: 0.8, l: 0.55 },
    rain: { count: 950, wind: 1.2 },
  });
}
