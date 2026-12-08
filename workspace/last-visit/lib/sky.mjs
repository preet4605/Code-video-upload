/**
 * sky.mjs - the sky arc / story clock. The light IS the clock: skyAt(hour) gives gradient stops, sun elevation/azimuth, colours of key, rim,
 * shadow and ambient; clockAt(globalFrame) maps the story to hours (DESIGN section 3); sunDirWorld(hour) feeds shading, shadow length/direction.
 * World: sun azimuth sweeps east(+x) -> behind the scene(-z) -> west(-x); the camera looks toward -z so the light is mostly a backlit rim.
 */
import { hex2rgb } from './rig.mjs';
const lerp = (a, b, t) => a + (b - a) * t;
const mixHex = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return '#' + [0, 1, 2].map((i) => Math.round(lerp(A[i], B[i], t)).toString(16).padStart(2, '0')).join(''); };
// hour, top, mid, horizon, sunEl(deg), key, rim, shadow, snowLit, snowShade, phase tint
const K = [
  [5.4, '#2A2F66', '#6E5590', '#F28B6B', -6, '#FFC7A0', '#FFB38A', '#3E4C9A', '#C9D9F0', '#7A8FC4', 'dawn'],
  [6.0, '#3A3F7A', '#A8648C', '#F6A07A', -2, '#FFC7A0', '#FFB88C', '#4455A0', '#DCE6F6', '#7F94C8', 'dawn'],
  [6.5, '#5A6BA8', '#E8928A', '#FFC7A0', 0, '#FFD6A8', '#FFC07A', '#5468AA', '#EAEFF8', '#8FA8D6', 'dawn'],
  [6.92, '#6C8CC4', '#F3B590', '#FFD08A', 3, '#FFE0A8', '#FFC26B', '#5F7DB8', '#F4F0EA', '#93B2DC', 'gold'],
  [7.75, '#7FB2E0', '#BFDDF0', '#F6EAD6', 20, '#FFF0D2', '#FFE0A8', '#6F96CC', '#F6FAFE', '#9CC0E4', 'none'],
  [9.0, '#79B5E8', '#C4E0F4', '#F2F4F4', 35, '#FFF6E4', '#FFF0D0', '#7BA2D6', '#F8FCFF', '#A4C6EA', 'none'],
  [12.0, '#6FB0EA', '#CFE6F8', '#EEF6FC', 56, '#FFFFFF', '#FFFFFF', '#7FA6DA', '#FAFDFF', '#A8CAEC', 'none'],
  [15.0, '#8FB6DC', '#F2DDB8', '#F8D9A0', 28, '#FFE2B0', '#FFD08A', '#7A8CC0', '#F8F0E4', '#98B0D8', 'gold'],
  [16.0, '#9AA8D0', '#F2B24C', '#F6C46A', 17, '#FFD27A', '#F2B24C', '#6F7CB8', '#F8E8CC', '#93A4D2', 'gold'],
  [16.7, '#7C86C0', '#E58A6A', '#F4B6A0', 8, '#FFB890', '#F29070', '#6A70B4', '#F6DCD0', '#8A94CC', 'rose'],
  [17.25, '#5A3A86', '#C23B6B', '#F2884E', 0.5, '#FF8A5A', '#FF9A4A', '#5A4A98', '#E8C0D0', '#7A6CB0', 'rose'],
  [18.0, '#4B2A6B', '#7A3A7C', '#E0608A', -6, '#C06A9A', '#FFB347', '#3A3A82', '#B8A8D0', '#5A5AA0', 'violet'],
  [18.6, '#223A66', '#3A3F78', '#5A5090', -12, '#7080B8', '#FFB347', '#2A3A78', '#7E90BC', '#3E5090', 'violet'],
  [20.0, '#14213D', '#1C2E56', '#2A3E6C', -30, '#6A86C0', '#FFB347', '#1C2A58', '#5A70A0', '#2E4070', 'night'],
];
export function skyAt(h) {
  let i = 0; while (i < K.length - 2 && K[i + 1][0] < h) i++;
  const a = K[i], b = K[i + 1], u = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0])));
  const m = (j) => mixHex(a[j], b[j], u);
  const el = lerp(a[4], b[4], u);
  // azimuth: 6h east -> 18h west
  const az = Math.max(0, Math.min(180, ((h - 6) / 12) * 180));
  return { hour: h, top: m(1), mid: m(2), hor: m(3), el, az, key: m(5), rim: m(6), shadow: m(7), snowLit: m(8), snowShade: m(9), phase: u < 0.5 ? a[10] : b[10], sunUp: el > -1 };
}
/** direction TOWARD the sun in world coords */
export function sunDirWorld(sky) {
  const el = Math.max(sky.el, 1) * Math.PI / 180, az = sky.az * Math.PI / 180;
  return [Math.cos(el) * Math.cos(az), Math.sin(el), -Math.cos(el) * Math.sin(az) * 0.9 - 0.15];
}
/** screen-space unit vector from subject toward the light (for shadeLayer), given a camera */
export function lightScreenDir(cam, sky, minUp = 0.25) {
  const d = sunDirWorld(sky); const r = cam.right, u = cam.up;
  let lx = d[0] * r[0] + d[1] * r[1] + d[2] * r[2], ly = -(d[0] * u[0] + d[1] * u[1] + d[2] * u[2]);
  ly = Math.min(ly, -minUp); const n = Math.hypot(lx, ly) || 1; return [lx / n, ly / n];
}
/** shadow ground direction (unit xz) and length per metre of height for cast shadows */
export function shadowOf(sky) { const d = sunDirWorld(sky); const el = Math.max(sky.el, 3) * Math.PI / 180; return { dir: [-d[0], -d[2]], len: Math.min(8, 1 / Math.tan(el)) }; }

// story clock: global frame -> hour (DESIGN section 3). Piecewise linear keys; shots may override with their own hour(t).
export const CLOCK = [[0, 5.45], [57, 6.05], [107, 6.45], [157, 6.92], [204, 6.95], [254, 7.2], [1050, 7.7], [1232, 7.8], [1609, 8.4], [1699, 9.0], [2027, 12.0], [2063, 14.6], [2330, 15.9], [2575, 16.5], [2789, 16.7], [3698, 17.1], [3905, 17.15], [4381, 17.27], [4396, 17.6], [4529, 18.1], [4663, 19.6]];
export function clockAt(gf) { let i = 0; while (i < CLOCK.length - 2 && CLOCK[i + 1][0] < gf) i++; const a = CLOCK[i], b = CLOCK[i + 1]; return lerp(a[1], b[1], Math.max(0, Math.min(1, (gf - a[0]) / (b[0] - a[0])))); }

/** paint the sky above the horizon line: gradient + sun disc/glow + a few paper-airbrush cloud bands. */
export function drawSky(ctx, W, H, horizonY, sky, cam = null, { clouds = 3, seed = 3, sunScreen = null, glow = 1 } = {}) {
  const hy = Math.min(H, Math.max(0, horizonY));
  const g = ctx.createLinearGradient(0, 0, 0, Math.max(hy, 1)); g.addColorStop(0, sky.top); g.addColorStop(0.55, sky.mid); g.addColorStop(1, sky.hor);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, hy + 1);
  if (hy < H) { ctx.fillStyle = sky.hor; ctx.fillRect(0, hy, W, 2); }
  // luminous horizon band (the hook): a wide soft glow in the horizon colour
  const bh = Math.min(H * 0.3, hy), gb = ctx.createLinearGradient(0, hy - bh, 0, hy); gb.addColorStop(0, sky.hor + '00'); gb.addColorStop(1, sky.hor + 'FF'); ctx.fillStyle = gb; ctx.fillRect(0, hy - bh, W, bh);
  // sun position on screen from the camera
  let sp = sunScreen;
  if (!sp && cam) { const d = sunDirWorld(sky); const p = cam.project(cam.pos[0] + d[0] * 400, cam.pos[1] + d[1] * 400, cam.pos[2] + d[2] * 400); if (p.visible) sp = { x: p.x, y: p.y }; }
  if (sp && sky.el > -4) {
    const r = W * 0.5 * glow; const gl = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, r);
    gl.addColorStop(0, sky.key + 'EE'); gl.addColorStop(0.15, sky.key + '88'); gl.addColorStop(1, sky.key + '00'); ctx.fillStyle = gl; ctx.fillRect(0, 0, W, hy + 2);
    if (sky.el > -1) { ctx.beginPath(); ctx.arc(sp.x, sp.y, W * 0.035, 0, 7); ctx.fillStyle = '#FFF4D8'; ctx.fill(); }
  }
  // airbrushed cloud bands (flat paper strips)
  for (let i = 0; i < clouds; i++) {
    const yy = hy * (0.25 + 0.2 * i) + ((seed * 37 + i * 91) % 40), xx = ((seed * 131 + i * 177) % W);
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.ellipse(xx, yy, W * 0.5, H * 0.012, 0, 0, 7); ctx.fill();
  }
}
