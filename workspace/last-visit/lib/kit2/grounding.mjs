/**
 * grounding.mjs — makes 2D cards sit on a 3D ground: contact shadows, cast shadows from key lights, puddle reflections.
 * All functions draw onto a W x H screen ctx using positions from camera3d (placeCard / groundBasis). Deterministic.
 */
import { getCanvas, clamp01, lerp, rgba } from './util.mjs';
import { groundBasis } from './camera3d.mjs';

/** Soft contact shadow ellipse on the ground under a foot. Scales with character height (heightM) and raises with `lift` (jumps). */
export function contactShadow(ctx, cam, pos, { radius = 0.55, heightM = 1.78, opacity = 0.75, lift = 0, aspect = 1.0, color = '0,0,0' } = {}) {
  const lf = clamp01(1 - lift / 2.0);
  const r = radius * (heightM / 1.78) * (1 + lift * 0.5);
  const gb = groundBasis(cam, pos[0], pos[2], r, r * aspect, pos[1]);
  if (!gb.visible) return;
  ctx.save(); ctx.transform(...gb.m);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(${color},${opacity * lf})`); g.addColorStop(0.45, `rgba(${color},${opacity * lf * 0.6})`); g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
  // tight dark core right under the soles
  const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.42);
  g2.addColorStop(0, `rgba(${color},${Math.min(1, opacity * lf * 0.8)})`); g2.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, 0.42, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/**
 * Cast shadow of a character layer onto the ground, thrown away from a key light.
 * layer: canvas holding ONLY that character drawn at card placement (so layer coords = screen coords).
 * card: result of placeCard. lightDir: world-space direction the light travels (e.g. [0.4,-1,-0.3]) — shadow falls along its xz part.
 * length: shadow length as a multiple of height. Returns nothing; draws a flattened, blurred, tinted silhouette.
 */
export function castShadow(ctx, cam, layer, card, { lightDir = [0.4, -1, 0.2], length = 0.9, opacity = 0.5, blur = 4, heightM = 1.78 } = {}) {
  if (!card.visible) return;
  const ld = lightDir, k = (length * heightM) / Math.max(0.3, -ld[1]);
  const base = cam.project(card.pos[0], card.pos[1], card.pos[2]);
  const top = cam.project(card.pos[0] + ld[0] * k * 0.25 / heightM * heightM, card.pos[1], card.pos[2] + ld[2] * k * 0.25 / heightM * heightM);
  // screen vector of the shadow per px of sprite height: the shadow of a point h metres up lands h*(ld.xz/-ld.y) away on the ground
  const gx = ld[0] / Math.max(0.2, -ld[1]), gz = ld[2] / Math.max(0.2, -ld[1]);
  const gp = cam.project(card.pos[0] + gx * heightM * length, card.pos[1], card.pos[2] + gz * heightM * length);
  const vx = (gp.x - base.x) / card.px, vy = (gp.y - base.y) / card.px;
  const W = cam.W, H = cam.H;
  const t = getCanvas('ground_cast', W, H);
  t.ctx.drawImage(layer, 0, 0);
  t.ctx.globalCompositeOperation = 'source-in'; t.ctx.fillStyle = '#000'; t.ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = opacity;
  if (blur > 0.5) ctx.filter = `blur(${blur}px)`;
  const fx = base.x, fy = base.y;
  // sprite pixel (px,py) -> (px - (py-fy)*vx, fy - (py-fy)*vy). py above the foot is negative.
  ctx.transform(1, 0, -vx, -vy, fy * vx, fy + fy * vy);
  ctx.drawImage(t.canvas, 0, 0);
  ctx.restore();
}

/** Ripple strips: horizontally displaced slices of the mirrored layer. */
function mirrorRipple(dst, src, footY, { t, amp, freq, stretch, maxDrop, strip = Math.max(4, Math.round(maxDrop / 34)), x0 = 0, x1 = src.width, footDst = footY }) {
  const W = x1 - x0;
  for (let dy = 0; dy < maxDrop; dy += strip) {
    const sy = footY - dy / stretch - strip / stretch;
    if (sy < 0) break;
    const off = Math.sin(dy * freq + t * 4.2) * amp * (0.4 + dy / maxDrop) + Math.sin(dy * freq * 2.3 - t * 2.9) * amp * 0.4;
    dst.drawImage(src, x0, sy, W, strip / stretch + 0.5, x0 + off, footDst + dy, W, strip + 0.5);
  }
}

/**
 * Wet-ground reflection of a character layer. Mirrors the layer about the foot line, distorts it with ripples,
 * fades with distance below the feet and by a fresnel factor from the camera's grazing angle, and clips to puddles
 * (strong) plus a faint all-over wet sheen.
 * opts: { footY (screen y of the ground contact; use card.y), puddles: [screen polys from set.render().puddles], t,
 *   strength=0.8, wet=0.16, ripple=1, fade (px; default 0.6*sprite height), spriteH (px), tint:[r,g,b,a] }
 */
export function reflectLayer(ctx, cam, layer, { footY, puddles = [], t = 0, strength = 0.8, wet = 0.16, ripple = 1, spriteH = 400, tint = null, splashes = [], stretch = 0.92, xRange = null } = {}) {
  const W = cam.W, H = cam.H;
  // fresnel from the camera's pitch over the ground: grazing view => strong reflection
  const down = Math.max(0.05, -cam.fwd[1] + 0.12);
  const fresnel = clamp01(Math.pow(1 - Math.min(1, down * 1.6), 2.2) * 0.75 + 0.25);
  const maxDrop = Math.min(spriteH * 0.85, H - footY);
  if (maxDrop < 8) return;
  const m = getCanvas('ground_refl', W, H);
  // snapshot the strip source once, small (canvas drawImage copies its source per call: strips from a full frame cost ~1 ms each)
  const rx0 = xRange ? Math.max(0, xRange[0] | 0) : 0, rx1 = xRange ? Math.min(W, xRange[1] | 0) : W;
  const srcH = Math.min(footY, Math.ceil(maxDrop / stretch) + 8), sy0 = Math.max(0, Math.floor(footY - srcH));
  const SRC = getCanvas('ground_refl_src', Math.ceil((rx1 - rx0) / 32) * 32, Math.ceil((footY - sy0) / 32) * 32);
  SRC.ctx.drawImage(layer, rx0, sy0, rx1 - rx0, footY - sy0, 0, 0, rx1 - rx0, footY - sy0);
  const sub = { width: rx1 - rx0, height: footY - sy0 };
  m.ctx.save(); m.ctx.translate(rx0, 0);
  mirrorRipple(m.ctx, SRC.canvas, footY - sy0, { t, amp: 2.2 * ripple * (spriteH / 420), freq: 0.17, stretch, maxDrop, x0: 0, x1: rx1 - rx0, footDst: footY });
  m.ctx.restore();
  const c = m.ctx;
  // fade with depth below the feet
  c.globalCompositeOperation = 'destination-in';
  const g = c.createLinearGradient(0, footY, 0, footY + maxDrop);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, footY, W, maxDrop);
  c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, footY);
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = tint ? `rgba(${tint[0]},${tint[1]},${tint[2]},${tint[3] ?? 0.25})` : 'rgba(20,40,80,0.22)';
  c.fillRect(0, 0, W, H);
  // composite: faint everywhere (wet asphalt), strong inside puddles
  ctx.save();
  ctx.globalAlpha = wet * fresnel * strength;
  ctx.drawImage(m.canvas, 0, 0);
  ctx.restore();
  if (puddles.length) {
    ctx.save();
    ctx.beginPath();
    for (const pd of puddles) { const pts = pd.pts || pd; if (pts.length < 3) continue; ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.closePath(); }
    ctx.clip();
    ctx.globalAlpha = strength * (0.55 + 0.45 * fresnel);
    ctx.drawImage(m.canvas, 0, 0);
    ctx.restore();
  }
  for (const s of splashes) splashRing(ctx, cam, s, t);
}

/**
 * Splash rings where a foot lands: s = {t0 (sec), x, z, r (m, final radius), dur=0.7, y=0}. Concentric ellipse rings in
 * ground perspective plus a few flicked droplets. Draw on top of the ground, under the character.
 */
export function splashRing(ctx, cam, s, t) {
  const dur = s.dur ?? 0.7, u = (t - s.t0) / dur;
  if (u < 0 || u > 1) return;
  const gb = groundBasis(cam, s.x, s.z, 1, 1, s.y ?? 0);
  if (!gb.visible) return;
  ctx.save(); ctx.transform(...gb.m);
  for (let k = 0; k < 3; k++) {
    const uu = u - k * 0.12; if (uu <= 0) continue;
    const r = s.r * (1 - Math.pow(1 - uu, 2.2));
    ctx.strokeStyle = `rgba(210,230,255,${0.65 * (1 - uu) * (1 - k * 0.25)})`;
    ctx.lineWidth = 0.05 * (1 - uu) + 0.008;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  // droplets
  const p = cam.project(s.x, s.y ?? 0, s.z);
  ctx.save(); ctx.fillStyle = `rgba(220,235,255,${0.7 * (1 - u)})`;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.7 * i, sp = (0.5 + (i % 3) * 0.3) * s.r * p.scale;
    const x = p.x + Math.cos(a) * sp * u, y = p.y - Math.sin(u * Math.PI) * sp * 0.9 + Math.abs(Math.sin(a)) * sp * 0.2 * u;
    ctx.beginPath(); ctx.arc(x, y, Math.max(0.7, p.scale * 0.012), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
