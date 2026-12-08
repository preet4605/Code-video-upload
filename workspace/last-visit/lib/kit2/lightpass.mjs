/**
 * lightpass.mjs — shades a character drawn on an offscreen layer using only its alpha mask: cel tones, rim, glints, spill.
 * Works on any flat sprite; the assets are not edited. Layer = canvas holding ONE character (or a group).
 *
 * lights = {
 *   key:  { dir:[x,y] (screen-space vector pointing TOWARD the light, e.g. [-0.6,-0.8]), color, intensity },
 *   rim:  { dir:[x,y] (toward the backlight), color, intensity },
 *   ambient: colour of the shadow tone (e.g. '#101830')
 * }
 */
import { getCanvas, clamp01, rgb, rgba, hash } from './util.mjs';
import { groundBasis } from './camera3d.mjs';

const norm2 = (d) => { const l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l]; };

/** bbox of non-transparent pixels (sampled; fast enough per frame). Returns {x0,y0,x1,y1,w,h} or null. */
export function maskBBox(layer, step = 4) {
  const W = layer.width, H = layer.height;
  const d = layer.getContext('2d').getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y += step) {
    const row = y * W * 4;
    for (let x = 0; x < W; x += step) if (d[row + x * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return null;
  return { x0: Math.max(0, x0 - step), y0: Math.max(0, y0 - step), x1: Math.min(W, x1 + step), y1: Math.min(H, y1 + step), w: x1 - x0 + step, h: y1 - y0 + step };
}

/** Mask canvas: alpha of layer as solid white (pooled). */
function alphaMask(layer, key) {
  const W = layer.width, H = layer.height;
  const m = getCanvas(key, W, H);
  m.ctx.drawImage(layer, 0, 0);
  m.ctx.globalCompositeOperation = 'source-in';
  m.ctx.fillStyle = '#fff'; m.ctx.fillRect(0, 0, W, H);
  m.ctx.globalCompositeOperation = 'source-over';
  return m;
}
/** band = A minus A shifted by (dx,dy). Pixels of the mask that the shifted copy no longer covers = the edge facing AWAY from the shift direction. */
function bandMask(A, key, dx, dy, soft = 0) {
  const W = A.canvas.width, H = A.canvas.height;
  const b = getCanvas(key, W, H);
  b.ctx.drawImage(A.canvas, 0, 0);
  b.ctx.globalCompositeOperation = 'destination-out';
  b.ctx.drawImage(A.canvas, dx, dy);
  b.ctx.globalCompositeOperation = 'source-over';
  if (soft > 0) { // light smoothing so cel edges are not jagged; keep crisp
    const s = getCanvas(key + '_s', W, H);
    s.ctx.filter = `blur(${soft}px)`; s.ctx.drawImage(b.canvas, 0, 0); s.ctx.filter = 'none';
    return s;
  }
  return b;
}
function tinted(band, key, color, alpha = 1) {
  const W = band.canvas.width, H = band.canvas.height;
  const t = getCanvas(key, W, H);
  t.ctx.drawImage(band.canvas, 0, 0);
  t.ctx.globalCompositeOperation = 'source-in';
  t.ctx.fillStyle = rgba(color, alpha); t.ctx.fillRect(0, 0, W, H);
  t.ctx.globalCompositeOperation = 'source-over';
  return t;
}

/**
 * shadeCharacter(layer, lights, opts) — in place on `layer`.
 * opts: { bbox (from maskBBox; computed if absent), cel: {tones:2|3, width:0.16 (fraction of sprite width), strength:0.5},
 *   rimWidth: 0.025, rimStrength, glints: false|{threshold:150, strength:0.9, density}, gradient: 0.25 (top-light vertical falloff),
 *   seed, t }
 * Order: shadow tones (multiply) -> top/bottom gradient (multiply) -> key kiss (screen) -> rim (screen) -> glints -> clip to mask.
 */
function shadeInner(layer, lights, opts = {}) {
  const W = layer.width, H = layer.height;
  const bb = opts.bbox || maskBBox(layer);
  if (!bb) return;
  const ctx = layer.getContext('2d');
  const A = alphaMask(layer, 'lp_A');
  const key = lights.key ? { ...lights.key, dir: norm2(lights.key.dir) } : null;
  const rim = lights.rim ? { ...lights.rim, dir: norm2(lights.rim.dir) } : null;
  const unit = Math.max(bb.w, 40);
  const cel = { tones: 2, width: 0.17, strength: 0.5, ...(opts.cel || {}) };
  ctx.save();
  // 1. cel shadow side(s)
  if (key && cel.strength > 0) {
    const d1 = unit * cel.width;
    const amb = lights.ambient || '#0a1022';
    // band direction: shifting TOWARD the light leaves the far (shadow) edge uncovered
    const b1 = bandMask(A, 'lp_b1', key.dir[0] * d1, key.dir[1] * d1, 0);
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(tinted(b1, 'lp_t1', mixAmb(amb, 0.0, cel.strength * (0.7 + 0.3 * (key.intensity ?? 1)))).canvas, 0, 0);
    if (cel.tones >= 3) {
      const b2 = bandMask(A, 'lp_b2', key.dir[0] * d1 * 2.1, key.dir[1] * d1 * 2.1, 0);
      // core shadow is the band of the far shift but only where it overlaps the first band's far end -> darker accent
      ctx.drawImage(tinted(b2, 'lp_t2', mixAmb(amb, 0.0, cel.strength * 0.55)).canvas, 0, 0);
    }
  }
  // 2. soft vertical gradient: heads/shoulders catch light, legs fall into the ground shade (multiply, subtle)
  if ((opts.gradient ?? 0.25) > 0) {
    const g = ctx.createLinearGradient(0, bb.y0, 0, bb.y1);
    const k = opts.gradient ?? 0.25;
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,1)');
    g.addColorStop(1, `rgb(${255 * (1 - k)},${255 * (1 - k * 0.9)},${255 * (1 - k * 0.7)})`);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(bb.x0, bb.y0, bb.x1 - bb.x0, bb.y1 - bb.y0);
  }
  // 3. key kiss: very thin coloured highlight on the lit edge (absolute px, never scaled by the sprite/bbox width)
  const px = (opts.pxUnit ?? W / 540);
  if (key && (key.intensity ?? 1) > 0.05) {
    const w = Math.max(1, (opts.kissPx ?? 1.1) * px);
    const kb = bandMask(A, 'lp_kb', -key.dir[0] * w, -key.dir[1] * w, 0);
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(tinted(kb, 'lp_kt', key.color || '#ffe0a0', 0.4 * (key.intensity ?? 1)).canvas, 0, 0);
  }
  // 4. rim light: THIN (about 1.6 px at 540 wide) coloured light, lit side only, fading out along the edge toward the shadow side
  if (rim && (rim.intensity ?? 1) > 0.02) {
    const w = Math.max(1.2, (opts.rimPx ?? 1.7) * px);
    const rb = bandMask(A, 'lp_rb', -rim.dir[0] * w, -rim.dir[1] * w, 0);
    const rt = tinted(rb, 'lp_rt', rim.color || '#00E5FF', clamp01(0.85 * (rim.intensity ?? 1) * (opts.rimStrength ?? 1)));
    const cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2, hx = (bb.x1 - bb.x0) / 2, hy = (bb.y1 - bb.y0) / 2;
    const ext = Math.abs(rim.dir[0]) * hx + Math.abs(rim.dir[1]) * hy; // half-extent along the light direction
    const fd = ctx2fade(rt, cx, cy, rim.dir, ext);
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(fd.canvas, 0, 0);
  }
  ctx.restore();
  // 5. glints: key-facing thin edge pixels that are already bright (armour plates / metal)
  if (opts.glints) glints(layer, bb, key, opts.glints, opts.seed || 1, opts.t || 0);
  // 6. clip everything to the original silhouette (blend modes can leak alpha at edges)
  ctx.save(); ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(A.canvas, 0, 0); ctx.restore();
}
function ctx2fade(t, cx, cy, d, ext) { // keep the lit-side half of the band, fade to nothing at the sprite centre line
  const W = t.canvas.width, H = t.canvas.height;
  const f = getCanvas('lp_rf', W, H);
  f.ctx.drawImage(t.canvas, 0, 0);
  f.ctx.globalCompositeOperation = 'destination-in';
  const g = f.ctx.createLinearGradient(cx - d[0] * ext * 0.2, cy - d[1] * ext * 0.2, cx + d[0] * ext, cy + d[1] * ext);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.55, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  f.ctx.fillStyle = g; f.ctx.fillRect(0, 0, W, H);
  f.ctx.globalCompositeOperation = 'source-over';
  return f;
}
const mixAmb = (amb, _z, strength) => { // multiply colour: white -> ambient by strength
  const a = rgb(amb);
  const k = clamp01(strength);
  return [255 + (a[0] * 0.55 + 70 - 255) * k, 255 + (a[1] * 0.6 + 80 - 255) * k, 255 + (a[2] * 0.8 + 130 - 255) * k];
};

function glints(layer, bb, key, g, seed, t) {
  const ctx = layer.getContext('2d');
  const thr = g.threshold ?? 120, str = g.strength ?? 0.9;
  const dir = key ? key.dir : [-0.5, -0.8];
  const A = alphaMask(layer, 'lp_gA');
  const edge = bandMask(A, 'lp_gb', -dir[0] * 3, -dir[1] * 3, 0);
  const w = bb.x1 - bb.x0, h = bb.y1 - bb.y0;
  const ed = edge.ctx.getImageData(bb.x0, bb.y0, w, h).data;
  const ld = ctx.getImageData(bb.x0, bb.y0, w, h);
  const d = ld.data;
  const sparkle = getCanvas('lp_gs', layer.width, layer.height);
  const sd = sparkle.ctx; sd.fillStyle = '#fff';
  const density = g.density ?? 0.5;
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const i = (y * w + x) * 4;
      if (ed[i + 3] < 120) continue;
      const lum = d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15;
      if (lum < thr) continue;
      if (hash(seed, x >> 2, y >> 2) > density) continue;
      const tw = 0.6 + 0.4 * Math.sin(t * 6 + (x + y) * 0.2);
      sd.globalAlpha = clamp01(str * tw); sd.fillRect(bb.x0 + x - 1, bb.y0 + y - 1, 3, 3);
    }
  }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.drawImage(sparkle.canvas, 0, 0); ctx.restore();
}

/**
 * Emissive spill from a glowing source (aura, spark, sign) onto a character layer: radial falloff, restricted to the
 * mask, plus a wrap-light band on the edge facing the source.
 * sources: [{x,y (screen px), r (px), color, intensity, flicker (0..1)}]
 */
function spillInner(layer, sources, { bbox = null, wrap = true, t = 0 } = {}) {
  const ctx = layer.getContext('2d');
  const W = layer.width, H = layer.height;
  const A = alphaMask(layer, 'lp_sA');
  const S = getCanvas('lp_sS', W, H);
  const c = S.ctx;
  c.globalCompositeOperation = 'lighter';
  for (const s of sources) {
    const f = 1 - (s.flicker || 0) * (0.5 + 0.5 * Math.sin(t * 23 + s.x * 0.1));
    const g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
    const I = (s.intensity ?? 1) * f;
    g.addColorStop(0, rgba(s.color, 0.85 * I)); g.addColorStop(0.35, rgba(s.color, 0.4 * I)); g.addColorStop(1, rgba(s.color, 0));
    c.fillStyle = g; c.fillRect(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
  }
  c.globalCompositeOperation = 'destination-in'; c.drawImage(A.canvas, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.drawImage(S.canvas, 0, 0);
  if (wrap) {
    for (const s of sources) {
      const cx = bbox ? (bbox.x0 + bbox.x1) / 2 : W / 2, cy = bbox ? (bbox.y0 + bbox.y1) / 2 : H / 2;
      const dx = s.x - cx, dy = s.y - cy, l = Math.hypot(dx, dy) || 1;
      const w = 4 * (bbox ? bbox.w / 200 : 1);
      const wb = bandMask(A, 'lp_sw', -(dx / l) * w, -(dy / l) * w, 1);
      const near = clamp01(1 - Math.hypot(dx, dy) / (s.r * 2.2));
      ctx.globalAlpha = clamp01(near * (s.intensity ?? 1));
      ctx.drawImage(tinted(wb, 'lp_swt', s.color, 0.9).canvas, 0, 0);
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; // napi-canvas can leak state across restore()
  ctx.save(); ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(A.canvas, 0, 0); ctx.restore();
}

/** Emissive light spilling onto the ground around a glowing source (aura, spark): radial pool in ground perspective. */
export function groundSpill(ctx, cam, pos, { r = 2.2, color = '#00E5FF', intensity = 1, flicker = 0, t = 0 } = {}) {
  const gb = groundBasis(cam, pos[0], pos[2], r, r, pos[1] ?? 0);
  if (!gb.visible) return;
  const f = 1 - flicker * (0.5 + 0.5 * Math.sin(t * 19 + pos[0]));
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.transform(...gb.m);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, rgba(color, 0.7 * intensity * f)); g.addColorStop(0.4, rgba(color, 0.28 * intensity * f)); g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

/** Screen-space light vector toward a world light for a card: use as lights.key.dir / rim.dir. */
export function dirToWorldLight(cam, cardPos, lightPos, heightM = 1.2) {
  const a = cam.project(cardPos[0], cardPos[1] + heightM, cardPos[2]), b = cam.project(lightPos[0], lightPos[1], lightPos[2]);
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
}

/** Convenience: a ground-contact "bounce" tint — darken+tint the lowest part of the layer with ground colour. */
export function groundBounce(layer, { color = '#1a2a48', height = 0.18, strength = 0.35, bbox = null } = {}) {
  const bb = bbox || maskBBox(layer);
  if (!bb) return;
  const ctx = layer.getContext('2d');
  ctx.save(); ctx.globalCompositeOperation = 'source-atop';
  const g = ctx.createLinearGradient(0, bb.y1 - (bb.y1 - bb.y0) * height, 0, bb.y1);
  g.addColorStop(0, rgba(color, 0)); g.addColorStop(1, rgba(color, strength));
  ctx.fillStyle = g; ctx.fillRect(bb.x0, bb.y0, bb.x1 - bb.x0, bb.y1 - bb.y0); ctx.restore();
}

/**
 * Run fn(cropCanvas, localBBox, ox, oy) on a bbox-sized crop (quantised to 64 px so pooled canvases are reused),
 * then write the crop back. Makes every mask operation ~5-10x cheaper than working on the full frame.
 */
function withCrop(layer, bbox, fn) {
  const bb = bbox || maskBBox(layer);
  if (!bb) return;
  const m = 24, q = 64;
  const x0 = Math.max(0, bb.x0 - m), y0 = Math.max(0, bb.y0 - m);
  const w = Math.min(layer.width - x0, bb.x1 - bb.x0 + 2 * m), h = Math.min(layer.height - y0, bb.y1 - bb.y0 + 2 * m);
  const cw = Math.ceil(w / q) * q, ch = Math.ceil(h / q) * q;
  const crop = getCanvas('lp_crop', cw, ch);
  crop.ctx.drawImage(layer, x0, y0, w, h, 0, 0, w, h);
  if (process.env.DBG2) { const d = crop.ctx.getImageData(0, 0, cw, ch).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; const d2 = layer.getContext('2d').getImageData(0, 0, layer.width, layer.height).data; let n2 = 0; for (let i = 3; i < d2.length; i += 4) if (d2[i] > 20) n2++; console.log('crop', n, 'layer', n2, x0, y0, w, h, cw, ch, crop.ctx.globalCompositeOperation); }
  fn(crop.canvas, { x0: bb.x0 - x0, y0: bb.y0 - y0, x1: bb.x1 - x0, y1: bb.y1 - y0, w: bb.w, h: bb.h }, x0, y0);
  const lc = layer.getContext('2d');
  lc.globalAlpha = 1; lc.globalCompositeOperation = 'destination-out'; lc.fillRect(x0, y0, w, h);
  lc.globalCompositeOperation = 'source-over'; lc.drawImage(crop.canvas, 0, 0, w, h, x0, y0, w, h);
}
/** Public: see shadeInner docs above. Works on a bbox crop for speed. */
export function shadeCharacter(layer, lights, opts = {}) {
  const pxUnit = layer.width / 540;
  withCrop(layer, opts.bbox, (cv, lb) => shadeInner(cv, lights, { pxUnit, ...opts, bbox: lb }));
}
/** Public: emissive spill onto a character layer. sources in full-frame screen px. */
export function spillOnLayer(layer, sources, opts = {}) {
  withCrop(layer, opts.bbox, (cv, lb, ox, oy) => spillInner(cv, sources.map((s) => ({ ...s, x: s.x - ox, y: s.y - oy })), { ...opts, bbox: lb }));
}

/** Analytic bbox for a placed card (no pixel scan): half-width `wFrac` of sprite height, extra headroom `top`. Returns null if off-screen. */
export function cardBBox(card, W, H, { wFrac = 0.45, top = 1.12, bottom = 0.02 } = {}) {
  const x0 = Math.max(0, Math.floor(card.x - wFrac * card.px)), x1 = Math.min(W, Math.ceil(card.x + wFrac * card.px));
  const y0 = Math.max(0, Math.floor(card.y - top * card.px)), y1 = Math.min(H, Math.ceil(card.y + bottom * card.px + 4));
  if (x1 - x0 < 4 || y1 - y0 < 4) return null;
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}
