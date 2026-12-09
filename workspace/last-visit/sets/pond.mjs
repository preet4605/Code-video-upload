/**
 * pond.mjs - the MIRROR POND (hero set): frozen pond as a reflection plane, snow bank + bare trees + pines, hills, village lights on the far slope, memorial
 * (stake, jar candle, flowers, mustard scarf), frost-bent reeds. Layered paper planes -> true parallax. The ice is a reflection plane (scenery drawn mirrored,
 * actors with spec.reflects !== false mirrored by actor.mjs when opts.ice is set; the BOY has no reflection).
 *   pondBack(R, o)   sky, hills, slope, bank, trees, ice + reflection, memorial        o: {cold, flame, memorial, scarf, trail}
 *   pondFront(R, o)  foreground reeds / bank lip (call after R.flush())
 * World: ice y=0 for z > -9; bank edge z=-9; far shore beyond. Camera sits at +z looking toward -z. Memorial at (-2.4, 0.12, -9.8).
 */
import { sunDisc, plane, paper, P, groundSnow, groundEllipse, pine, bareTree, glowAt, smoke, snowfall, deckle, horizonY, rgbaH } from '../lib/world.mjs';
import { drawSky } from '../lib/sky.mjs';
import { shade, mixc } from '../lib/rig.mjs';
import { hash, mulberry32 } from '../lib/kit2/util.mjs';

export const ICE_EDGE_Z = -3.8, MEMORIAL = [-1.0, 0.12, -4.5];
const hill = (seed, w, h, rough) => { const rnd = mulberry32(seed), pts = [[-w / 2, 0]]; const n = 18; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([-w / 2 + u * w, h * (0.45 + 0.35 * Math.sin(u * 5 + seed) + 0.2 * Math.sin(u * 13 + seed * 2) + rough * (rnd() - 0.5))]); } pts.push([w / 2, 0]); return pts; };
const HILLS = [hill(3, 400, 34, 0.15), hill(8, 300, 20, 0.2)];
const SLOPE = (() => { const rnd = mulberry32(5), houses = []; for (let i = 0; i < 26; i++) houses.push({ x: -60 + rnd() * 120, y: 0.6 + rnd() * 6.5, w: 1.6 + rnd() * 1.6, h: 1.0 + rnd() * 0.9, lit: rnd() }); return houses; })();

function scenery(R, o, mirror) {
  const S = R.sky, haze = (z) => Math.min(0.8, Math.max(0, (-z - 12) / 110));
  const cold = o.cold || 0, col = (c, z) => mixc(mixc(c, '#7C93A8', cold * 0.7), mixc(S.hor, S.mid, 0.35), haze(z));
  // far hills (two layers) + village slope with lit windows
  plane(R, 0, 0, -140, (ctx) => { paper(ctx, HILLS[0], col('#8A78B4', -140), { shadow: 0, edge: false }); });
  plane(R, 30, 0, -95, (ctx) => { paper(ctx, HILLS[1], col('#7A74B4', -95), { shadow: 0, edge: false }); });
  plane(R, 18, 0, -52, (ctx) => {
    paper(ctx, [[-90, 0], [-70, 2.5], [-30, 5], [10, 8], [55, 10], [90, 12], [90, 0]], col('#6C74B0', -52), { shadow: 0, edge: false });
    for (const h of SLOPE) { const lit = h.lit > (o.cold ? 1.1 : 0.55 - (R.hour - 6) * 0.1); paper(ctx, [[h.x - h.w / 2, h.y], [h.x + h.w / 2, h.y], [h.x + h.w / 2, h.y + h.h], [h.x, h.y + h.h + 0.8], [h.x - h.w / 2, h.y + h.h]], col('#6A6498', -52), { shadow: 0, edge: false }); ctx.fillStyle = col('#F2F4FA', -52); ctx.beginPath(); ctx.moveTo(h.x - h.w / 2 - 0.2, h.y + h.h); ctx.lineTo(h.x, h.y + h.h + 0.9); ctx.lineTo(h.x + h.w / 2 + 0.2, h.y + h.h); ctx.lineTo(h.x, h.y + h.h + 0.55); ctx.fill(); if (lit) { ctx.fillStyle = '#FFC878'; ctx.fillRect(h.x - 0.3, h.y + h.h * 0.35, 0.6, 0.55); } }
  });
  // pines + bare trees on the far bank
  for (let i = 0; i < 9; i++) { const x = -38 + i * 8.5 + hash(1, i) * 4, z = -16 - hash(2, i) * 14; pine(R, x, 0.1, z, 7 + hash(3, i) * 5, { seed: i + 2, col: col('#2D4F63', z), snow: col('#E8F0FA', z), haze: haze(z) }); }
  bareTree(R, -5, 0.12, -7, 4.6, 4, col('#38314E', -9)); bareTree(R, 3.6, 0.12, -6.5, 3.8, 6, col('#38314E', -8)); bareTree(R, 0.4, 0.12, -10, 5.4, 9, col('#38314E', -12));
  // memorial
  if (o.memorial !== false) memorial(R, o, mirror);
}
function memorial(R, o, mirror) {
  const [mx, my, mz] = MEMORIAL, t = R.t, sw = Math.sin(t * 2.2) * 0.04 + Math.sin(t * 5.1) * 0.015;
  plane(R, mx, my, mz, (ctx) => {
    // wooden stake
    paper(ctx, [[-0.045, 0], [0.045, 0], [0.04, 1.05], [0, 1.12], [-0.04, 1.05]], '#8A6446', { shadow: 0.015, lw: 0.006 });
    // mustard scarf tied around the stake, tails fluttering
    const wob = (k) => sw * k;
    ctx.save(); ctx.fillStyle = '#E3A21A'; ctx.strokeStyle = '#B47D10'; ctx.lineWidth = 0.006;
    ctx.beginPath(); ctx.ellipse(0, 0.78, 0.075, 0.035, 0, 0, 7); ctx.fill(); ctx.stroke();
    for (const [dx, len, k] of [[0.02, 0.5, 1], [-0.03, 0.4, -0.8]]) { ctx.beginPath(); ctx.moveTo(dx - 0.03, 0.77); ctx.bezierCurveTo(dx - 0.03 + wob(len), 0.62, dx + 0.05 + wob(len * 2) * k, 0.5, dx + wob(len * 3) * k + 0.06 * k, 0.77 - len); ctx.lineTo(dx + 0.05 + wob(len * 3) * k + 0.06 * k, 0.77 - len); ctx.bezierCurveTo(dx + 0.07 + wob(len * 2) * k, 0.5, dx + 0.03 + wob(len), 0.62, dx + 0.03, 0.77); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
    // jar-candle at the foot
    const jx = 0.2, jh = 0.22;
    paper(ctx, [[jx - 0.07, 0], [jx + 0.07, 0], [jx + 0.065, jh], [jx - 0.065, jh]], 'rgba(200,225,240,0.55)', { shadow: 0.01, lw: 0.006 });
    ctx.fillStyle = '#F4E8D0'; ctx.fillRect(jx - 0.04, 0.0, 0.08, 0.08);
    // dried flowers
    ctx.strokeStyle = '#7A6A58'; ctx.lineWidth = 0.008; for (let i = 0; i < 5; i++) { const x0 = -0.2 + i * 0.05; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.quadraticCurveTo(x0 - 0.05, 0.14, x0 - 0.09 + i * 0.03, 0.26); ctx.stroke(); ctx.fillStyle = ['#C8706A', '#D9A86A', '#B2788E', '#E0C07A', '#C8706A'][i]; ctx.beginPath(); ctx.arc(x0 - 0.09 + i * 0.03, 0.27, 0.022, 0, 7); ctx.fill(); }
    // flame (o.flame 0..1; leans then dies)
    const fl = o.flame ?? 1;
    if (fl > 0.02) { ctx.save(); ctx.translate(jx, 0.1 + jh * 0.2); ctx.rotate(0.35 * (1 - fl) + Math.sin(t * 18) * 0.05 * fl); const s = 0.5 + fl * 0.5; ctx.scale(s, fl); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(0.05, 0.06, 0, 0.17); ctx.quadraticCurveTo(-0.05, 0.06, 0, 0); ctx.fillStyle = '#FFB347'; ctx.fill(); ctx.beginPath(); ctx.moveTo(0, 0.01); ctx.quadraticCurveTo(0.025, 0.05, 0, 0.1); ctx.quadraticCurveTo(-0.025, 0.05, 0, 0.01); ctx.fillStyle = '#FFF0B0'; ctx.fill(); ctx.restore(); }
  });
  if (!mirror) {
    const fl = o.flame ?? 1; if (fl > 0.02) glowAt(R, mx + 0.2, my + 0.3, mz + 0.02, 1.1 * (0.5 + fl * 0.6), '#FFB347', 0.8 * fl);
    if (o.smoke) smoke(R, mx + 0.2, my + 0.3, mz + 0.02, { h: 1.6, t0: o.smoke, w: 0.09, lean: 0.4, alpha: 0.5, col: '#D8DCE8', n: 6, rise: 0.5 });
  }
}

export function pondBack(R, o = {}) {
  const { ctx, cam, W, H, sky } = R, hy = horizonY(cam);
  const cold = o.cold || 0; if (cold) R.flash = cold;
  drawSky(ctx, W, H, hy, sky, cam, { seed: 2 });
  if (o.sun) sunDisc(R, o.sun === true ? {} : o.sun);
  scenery(R, o, false);
  // snow bank (slightly raised) beyond the ice edge
  groundSnow(R, { y: 0.12, zNear: ICE_EDGE_Z, zFar: -90, lit: sky.snowLit, shd: sky.snowShade, far: mixc(sky.snowLit, sky.hor, 0.5), drifts: 22, seed: 11, area: [-30, 30, -60, ICE_EDGE_Z], glints: 60 });
  // bank lip shadow
  const lip = cam.projectPoly([[-60, 0, ICE_EDGE_Z], [60, 0, ICE_EDGE_Z], [60, 0.12, ICE_EDGE_Z], [-60, 0.12, ICE_EDGE_Z]]); if (lip.length > 2) { ctx.beginPath(); ctx.moveTo(lip[0].x, lip[0].y); lip.forEach((p) => ctx.lineTo(p.x, p.y)); ctx.closePath(); ctx.fillStyle = rgbaH(sky.snowShade, 0.9); ctx.fill(); }
  // ice: mirror of the sky + deep water
  const ice = cam.projectPoly([[-80, 0, ICE_EDGE_Z], [80, 0, ICE_EDGE_Z], [80, 0, 14], [-80, 0, 14]]);
  if (ice.length > 2) {
    const top = Math.min(...ice.map((p) => p.y)), bot = Math.min(H, Math.max(...ice.map((p) => p.y)));
    ctx.save(); ctx.beginPath(); ctx.moveTo(ice[0].x, ice[0].y); ice.forEach((p) => ctx.lineTo(p.x, p.y)); ctx.closePath(); ctx.clip();
    const g = ctx.createLinearGradient(0, top, 0, bot + 1); g.addColorStop(0, mixc(sky.hor, '#ffffff', 0.08)); g.addColorStop(0.18, sky.mid); g.addColorStop(0.6, mixc(sky.top, '#5B6FA6', 0.55)); g.addColorStop(1, mixc('#3a4a86', sky.top, 0.4));
    ctx.fillStyle = g; ctx.fillRect(0, top, W, bot - top + 2);
    // reflected scenery
    R.mirror = true; ctx.globalAlpha = 0.5; scenery(R, { ...o, memorial: o.memorial }, true); ctx.globalAlpha = 1; R.mirror = false;
    // sheen streaks + hairline cracks (world-locked)
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const z = ICE_EDGE_Z + 0.5 + hash(9, i) * 14, x = (hash(7, i) - 0.5) * 16, p = cam.project(x, 0, z); if (!p.visible) continue; const l = p.scale * (0.8 + hash(5, i) * 2.2), a = 0.08 + 0.1 * Math.sin(R.t * 0.8 + i); ctx.fillStyle = `rgba(255,236,220,${Math.max(0, a)})`; ctx.fillRect(p.x - l / 2, p.y, l, Math.max(1, p.scale * 0.01)); }
    ctx.globalCompositeOperation = 'source-over';
    // dark-ice glass depth near camera
    const gd = ctx.createLinearGradient(0, bot - (bot - top) * 0.35, 0, bot); gd.addColorStop(0, 'rgba(20,30,70,0)'); gd.addColorStop(1, 'rgba(20,30,70,0.35)'); ctx.fillStyle = gd; ctx.fillRect(0, top, W, bot - top + 2);
    ctx.restore();
  }
}
/** foreground frost-bent reeds (soft: two offset passes), call near the end */
export function pondFront(R, o = {}) {
  const { cam, ctx } = R, side = o.reedSide ?? -1, z = o.reedZ ?? -1.2;
  for (let i = 0; i < (o.reeds ?? 14); i++) {
    const x = (o.reedX ?? -1.6) + side * hash(4, i) * 1.3 + (i % 3) * 0.1 * side * -1, h = 1.3 + hash(5, i) * 1.1, bend = (hash(6, i) - 0.3) * 0.7, sway = Math.sin(R.t * 1.3 + i) * 0.03;
    for (const [dx, a] of [[0, 0.75], [0.012, 0.35]]) plane(R, x + dx, 0, z + (i % 4) * 0.12, (c) => { c.globalAlpha = a; c.strokeStyle = shade('#7A6E58', 0.9 + 0.2 * hash(8, i)); c.lineWidth = 0.011; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(bend * 0.25 + sway, h * 0.6, bend + sway * 2, h); c.stroke(); c.strokeStyle = '#EEF5FB'; c.lineWidth = 0.006; c.beginPath(); c.moveTo(bend * 0.6 + sway, h * 0.78); c.quadraticCurveTo(bend * 0.8 + sway, h * 0.9, bend + sway * 2, h); c.stroke(); c.globalAlpha = 1; });
  }
}

/** miniature Mirror Pond painted inside a window wipe (S10): q = {x,y,r(px radius),scale}. Sky band, far shore + village lights, ice with reflection, memorial stake with a candle, falling snow. */
export function windowPond(ctx, q, t = 0) {
  const r = q.r, x0 = q.x - r, y0 = q.y - r, hz = q.y - r * 0.1;
  const g = ctx.createLinearGradient(0, y0, 0, hz); g.addColorStop(0, '#6A7CB8'); g.addColorStop(0.6, '#E8928A'); g.addColorStop(1, '#FFC7A0'); ctx.fillStyle = g; ctx.fillRect(x0, y0, r * 2, hz - y0);
  ctx.fillStyle = '#7A74B4'; ctx.beginPath(); ctx.moveTo(x0, hz); ctx.lineTo(x0, hz - r * 0.22); ctx.quadraticCurveTo(q.x - r * 0.3, hz - r * 0.42, q.x + r * 0.1, hz - r * 0.2); ctx.quadraticCurveTo(q.x + r * 0.6, hz - r * 0.38, x0 + r * 2, hz - r * 0.15); ctx.lineTo(x0 + r * 2, hz); ctx.fill();
  for (let i = 0; i < 7; i++) { ctx.fillStyle = '#FFC878'; ctx.fillRect(q.x - r * 0.8 + i * r * 0.25, hz - r * 0.12 - (i % 3) * r * 0.05, r * 0.05, r * 0.05); }
  const ig = ctx.createLinearGradient(0, hz, 0, q.y + r); ig.addColorStop(0, '#F4B6A0'); ig.addColorStop(0.5, '#8F8CC4'); ig.addColorStop(1, '#5B6FA6'); ctx.fillStyle = ig; ctx.fillRect(x0, hz, r * 2, q.y + r - hz);
  ctx.fillStyle = '#2D4F63'; for (const [dx, h] of [[-0.55, 0.5], [-0.35, 0.35], [0.6, 0.45]]) { ctx.beginPath(); ctx.moveTo(q.x + dx * r - r * 0.1, hz); ctx.lineTo(q.x + dx * r, hz - r * h); ctx.lineTo(q.x + dx * r + r * 0.1, hz); ctx.fill(); ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(q.x + dx * r - r * 0.1, hz); ctx.lineTo(q.x + dx * r, hz + r * h * 0.8); ctx.lineTo(q.x + dx * r + r * 0.1, hz); ctx.fill(); ctx.globalAlpha = 1; }
  // memorial stake, scarf, candle glow
  const mx = q.x - r * 0.15, my = hz + r * 0.02; ctx.fillStyle = '#6A4A38'; ctx.fillRect(mx - r * 0.015, my - r * 0.3, r * 0.03, r * 0.3); ctx.fillStyle = '#E3A21A'; ctx.fillRect(mx - r * 0.05, my - r * 0.24, r * 0.1, r * 0.04); ctx.fillRect(mx + r * 0.02, my - r * 0.22, r * 0.03, r * 0.12);
  const gl = ctx.createRadialGradient(mx + r * 0.08, my - r * 0.03, 0, mx + r * 0.08, my - r * 0.03, r * 0.22); gl.addColorStop(0, 'rgba(255,190,90,0.95)'); gl.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = gl; ctx.fillRect(mx - r * 0.2, my - r * 0.3, r * 0.6, r * 0.5);
  ctx.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { ctx.globalAlpha = 0.8; ctx.fillRect(x0 + ((i * 53 + t * 40) % (r * 2)), y0 + ((i * 37 + t * 70) % (r * 2)), 2, 2); } ctx.globalAlpha = 1;
}
