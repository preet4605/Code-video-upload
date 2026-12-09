/**
 * town.mjs - exterior sets: VILLAGE (hill town stepping up a slope, tin roofs, chimneys with smoke, clock tower, the red-door house), STREET (lane between boxes
 * of houses, fences, lamp posts), HOUSE-EXTERIOR (red door, porch with lattice skirt + the dark gap under it, steps, yard). Paper planes + exact boxes; light = sky clock.
 *   villageScene(R,o)  o:{lit(i)->0..1, smokeFrom, clockHour, pineFg:{x,y,z}}
 *   streetScene(R,o)   o:{title, sheetWindows}
 *   houseExtScene(R,o) o:{doorOpen 0..1, lamp 0..1}  -> returns anchors {door:[x,0,z], porchFront:z,...}
 */
import { sunDisc, plane, paper, P, groundSnow, pine, bareTree, houseFace, box, quad, rectOn, smoke, glowAt, fence, snowfall, groundBlob, groundEllipse, horizonY, rgbaH } from '../lib/world.mjs';
import { drawSky } from '../lib/sky.mjs';
import { shade, mixc } from '../lib/rig.mjs';
import { hash, mulberry32 } from '../lib/kit2/util.mjs';

const WALLS = ['#C9A27A', '#B98C6A', '#D4B48A', '#9FB0A0', '#C4906E', '#A89AB0'], ROOFS = ['#7B8794', '#8B7A72', '#6F7F8F', '#7A6F7A'];
const haze = (R, z) => Math.min(0.75, Math.max(0, (-z - 20) / 120));

export const HOUSE = { x: 3.4, z: -20, y: -0.6 }; // red-door house in the village scene (our house)
export function villageScene(R, o = {}) {
  const { ctx, cam, W, H, sky } = R, hy = horizonY(cam);
  drawSky(ctx, W, H, hy, sky, cam, { seed: 5 });
  if (o.sun) sunDisc(R, o.sun === true ? {} : o.sun);
  const hz = (c, z) => mixc(c, mixc(sky.hor, sky.mid, 0.3), haze(R, z));
  // far hills
  plane(R, 0, -2, -150, (c) => { paper(c, [[-300, 0], [-300, 30], [-200, 55], [-120, 38], [-40, 66], [60, 44], [150, 70], [300, 36], [300, 0]], hz('#8A78B4', -150), { shadow: 0, edge: false }); });
  plane(R, 0, -1, -100, (c) => { paper(c, [[-220, 0], [-220, 20], [-150, 34], [-80, 22], [-10, 38], [70, 26], [140, 40], [220, 18], [220, 0]], hz('#7A74B4', -100), { shadow: 0, edge: false }); });
  // white church spire in the distance
  plane(R, -40, 12, -90, (c) => { paper(c, [[-2, 0], [2, 0], [2, 8], [0, 15], [-2, 8]], hz('#EEF2F8', -90), { shadow: 0, lw: 0.1 }); });
  groundSnow(R, { y: -1.0, zNear: 8, zFar: -70, lit: sky.snowLit, shd: sky.snowShade, far: mixc(sky.snowLit, sky.hor, 0.4), drifts: 18, seed: 3, area: [-14, 14, -16, 6] });
  // the slope: stepping rows of houses (back rows are higher, smaller on screen)
  const rows = [[-50, 14], [-44, 11], [-38, 8], [-32, 5.2], [-27, 3.0], [-22, 1.0], [-17, -0.8]];
  plane(R, 0, -3, -56, (c) => { paper(c, [[-120, 0], [-120, 9], [-40, 16], [0, 21], [60, 27], [120, 32], [120, 0]], hz(sky.snowShade, -56), { shadow: 0, edge: false }); });
  rows.forEach(([z, y], ri) => {
    const rnd = mulberry32(100 + ri), n = 7 - Math.floor(ri / 2); const lit = o.lit || (() => 0.6);
    // snow terrace under this row
    plane(R, 0, y - 0.2, z, (c) => { paper(c, [[-70, 0], [70, 0], [70, 1.6], [-70, 1.6]], hz(sky.snowLit, z), { shadow: 0.06, edge: false }); });
    for (let i = 0; i < n; i++) {
      const x = -34 + (68 * (i + rnd() * 0.6)) / n, w = 3.2 + rnd() * 2.2, h = 2.2 + rnd() * 1.2, seed = ri * 20 + i;
      const isOurs = false; const cx = x;
      plane(R, cx, y, z + (isOurs ? 0 : 0), (c) => houseFace(c, w, h, { wall: hz(WALLS[seed % 6], z), roof: hz(ROOFS[seed % 4], z), snow: hz('#EEF5FB', z), door: isOurs ? '#C23A34' : null, lamp: '#FFD9A0', glow: lit(seed) > 0.5 ? 1 : 0, windows: 2, chimney: true, seed }));
      if (o.smokeFrom != null && R.t > o.smokeFrom + (seed % 7) * 0.12) smoke(R, cx + w * 0.24, y + h + 0.5, z, { h: 3.5, w: 0.5, lean: 1.6, alpha: 0.5, n: 6, rise: 0.35, col: '#EDEFF6' });
    }
  });
  // OUR house: bigger, red door, porch, warm lamp (planted for S36)
  plane(R, HOUSE.x, HOUSE.y, HOUSE.z, (c) => { houseFace(c, 6.0, 3.6, { wall: '#C99A72', roof: '#7B8794', snow: '#EEF5FB', door: '#D0302C', lamp: '#FFD9A0', glow: (o.lit ? o.lit(99) : 1) > 0.5 ? 1 : 0.4, windows: 3, chimney: true }); paper(c, [[-1.0, 0], [1.0, 0], [1.0, 0.35], [-1.0, 0.35]], '#9A724A', { shadow: 0.03 }); });
  // clock tower (the day clock): stopped at 06:00 for now
  plane(R, -9, 7.5, -41, (c) => { paper(c, [[-1.5, 0], [1.5, 0], [1.5, 7], [0, 10.5], [-1.5, 7]], hz('#B9A184', -41), { shadow: 0.05 }); c.beginPath(); c.arc(0, 5.2, 1.0, 0, 7); c.fillStyle = hz('#F6EEDC', -41); c.fill(); c.strokeStyle = '#4A3A30'; c.lineWidth = 0.1; c.stroke(); c.beginPath(); c.moveTo(0, 5.2); c.lineTo(0, 6.0); c.moveTo(0, 5.2); c.lineTo(-0.75, 5.2); c.stroke(); });
  // pines (mid) and the pond edge hint (left): dark band
  for (let i = 0; i < 6; i++) pine(R, -26 + i * 4.8 + hash(2, i) * 2, 0.2 + i * 0.05, -30 - hash(3, i) * 6, 6 + hash(4, i) * 3, { seed: i + 1, col: hz('#2D4F63', -32), snow: hz('#EEF5FB', -32), haze: haze(R, -32) });
}
export function villageFg(R, o = {}) { // snow-laden pine bough top-left, soft foreground
  const p = o.pine || { x: -3.2, y: 6.0, z: 0.5 };
  plane(R, p.x, p.y, p.z, (c) => { c.globalAlpha = 0.92; for (let i = 0; i < 5; i++) { const y = -i * 0.28; paper(c, [[-0.2, y], [2.6 - i * 0.3, y - 0.35 + i * 0.05], [2.4 - i * 0.3, y - 0.2], [-0.2, y - 0.1]], '#2F5A63', { shadow: 0.02, lw: 0.01 }); c.fillStyle = '#EEF5FB'; c.beginPath(); c.moveTo(0, y); c.lineTo(2.0 - i * 0.3, y - 0.22); c.lineTo(1.9 - i * 0.3, y - 0.12); c.lineTo(0, y - 0.04); c.fill(); } c.globalAlpha = 1; });
}

// ───── street ─────
export function houseBox(R, x, z, w, h, d, { wall = '#C9A27A', roof = '#7B8794', facing = 1, win = 3, lit = 1, door = false, seed = 1, snow = '#EEF5FB' } = {}) {
  // box with street-facing side (facing: +1 faces +x, -1 faces -x)
  const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, hz = z;
  box(R, x, 0, z, w, h, d, { front: wall, side: shade(wall, 0.82), top: wall }, {});
  // street-side wall detail: windows + door
  const sx = facing > 0 ? x0 : x1; // face toward street
  const O = [sx, 0, 0]; const U = facing > 0 ? [0, 0, -1] : [0, 0, 1];
  // roof: ridge along z, two slanted quads + snow
  const rh = 0.9, rx0 = x0 - 0.25, rx1 = x1 + 0.25, rz1 = z1 + 0.15, rz0 = z0 - 0.15, rxm = x;
  quad(R, [[rx0, h, rz1], [rxm, h + rh, rz1], [rxm, h + rh, rz0], [rx0, h, rz0]], roof, { edge: shade(roof, 0.7) });
  quad(R, [[rxm, h + rh, rz1], [rx1, h, rz1], [rx1, h, rz0], [rxm, h + rh, rz0]], shade(roof, 0.88), { edge: shade(roof, 0.7) });
  quad(R, [[rx0 - 0.05, h + 0.04, rz1], [rxm, h + rh + 0.06, rz1], [rxm, h + rh + 0.06, rz0], [rx0 - 0.05, h + 0.04, rz0]].map((p, i) => i < 2 ? [p[0], p[1] - 0.15, p[2]] : p), '#EEF5FB');
  // gable end (front, toward camera) triangle
  quad(R, [[x0, h, z1], [x1, h, z1], [x, h + rh, z1]], shade(wall, 1.02), { edge: shade(wall, 0.7) });
  for (let i = 0; i < win; i++) { const u = -(z1 - 0.7 - i * ((d - 1.2) / Math.max(1, win - 1))); if (door && i === 0) continue; const cu = facing > 0 ? -(z0 + 0.6 + i * ((d - 1.2) / Math.max(1, win - 1))) : (z0 + 0.6 + i * ((d - 1.2) / Math.max(1, win - 1))); const uu = facing > 0 ? cu : cu; rectOn(R, [sx + 0.01 * -facing, 0, 0], facing > 0 ? [0, 0, -1] : [0, 0, 1], [0, 1, 0], facing > 0 ? -(z0 + 0.6 + i * ((d - 1.2) / Math.max(1, win - 1))) - 0.3 : (z0 + 0.6 + i * ((d - 1.2) / Math.max(1, win - 1))) - 0.3, 1.2, facing > 0 ? -(z0 + 0.6 + i * ((d - 1.2) / Math.max(1, win - 1))) + 0.3 : (z0 + 0.6 + i * ((d - 1.2) / Math.max(1, win - 1))) + 0.3, 1.9, mixc('#7a8fa8', '#FFD9A0', lit), { edge: shade(wall, 0.6), lw: Math.max(0.8, R.W * 0.002) }); }
}
export function streetScene(R, o = {}) {
  const { ctx, cam, W, H, sky } = R, hy = horizonY(cam);
  drawSky(ctx, W, H, hy, sky, cam, { seed: 7 });
  if (o.sun) sunDisc(R, o.sun === true ? {} : o.sun);
  const hz = (c, z) => mixc(c, mixc(sky.hor, sky.mid, 0.3), haze(R, z));
  plane(R, 0, 0, -120, (c) => { paper(c, [[-250, 0], [-250, 22], [-140, 36], [-40, 24], [60, 44], [170, 28], [250, 34], [250, 0]], hz('#7A74B4', -120), { shadow: 0, edge: false }); });
  groundSnow(R, { y: 0, zNear: 60, zFar: -110, lit: sky.snowLit, shd: sky.snowShade, drifts: 30, seed: 8, area: [-9, 9, -50, 6], glints: 50 });
  // ruts
  for (const dx of [-0.9, 0.9]) { const a = cam.project(dx, 0.01, 6), b = cam.project(dx, 0.01, -60); ctx.strokeStyle = rgbaH(sky.snowShade, 0.55); ctx.lineWidth = Math.max(1, a.scale * 0.1); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  // houses left and right (far first)
  for (let i = 7; i >= 0; i--) { const z = -3 - i * 7.5; for (const sd of [-1, 1]) { const seed = i * 2 + (sd > 0 ? 1 : 0), w = 4.4 + hash(1, seed) * 1.6, h = 2.8 + hash(2, seed) * 0.8; houseBox(R, sd * (4.6 + hash(3, seed)), z - hash(4, seed) * 2, w, h, 5.2, { wall: hz(WALLS[seed % 6], z), roof: hz(ROOFS[seed % 4], z), facing: -sd, win: 3, lit: (o.lit ?? 0.6) > hash(5, seed) ? 1 : 0, seed, snow: hz('#EEF5FB', z) }); } }
  // fences + lamp posts near
  for (const sd of [-1, 1]) fence(R, sd * 3.0 - 0.0, sd * 3.0 + 0.001, -1, { h: 0.9 });
  const fx = (sd) => { for (let z = 4; z > -40; z -= 1.1) plane(R, sd * 2.8, 0, z, (c) => { paper(c, [[-0.05, 0], [0.05, 0], [0.05, 0.95], [0, 1.02], [-0.05, 0.95]], '#8A6A52', { shadow: 0.015, lw: 0.008 }); c.fillStyle = '#EEF5FB'; c.fillRect(-0.06, 0.93, 0.12, 0.06); }); };
  fx(-1); fx(1);
  bareTree(R, -3.4, 0, -14, 5.5, 5, hz('#3A3550', -14));
}

// ───── house exterior (the red door house, seen from the yard) ─────
export const HX = { x: 0, wallZ: -4.2, porchZ: -2.6, doorX: 0.0 };
export function houseExtScene(R, o = {}) {
  const { ctx, cam, W, H, sky } = R, hy = horizonY(cam), hz = (c, z) => mixc(c, mixc(sky.hor, sky.mid, 0.3), haze(R, z));
  drawSky(ctx, W, H, hy, sky, cam, { seed: 9, glow: o.glow ?? 1 });
  if (o.sun) sunDisc(R, o.sun === true ? {} : o.sun);
  plane(R, 0, 0, -120, (c) => { paper(c, [[-250, 0], [-250, 26], [-120, 40], [-30, 30], [70, 50], [160, 32], [250, 40], [250, 0]], hz('#7A74B4', -120), { shadow: 0, edge: false }); });
  // roofline of neighbours / row of village houses behind
  for (let i = 0; i < 9; i++) plane(R, -22 + i * 6 + hash(2, i) * 2, 0, -40, (c) => houseFace(c, 4 + hash(3, i) * 2, 2.6, { wall: hz(WALLS[i % 6], -40), roof: hz(ROOFS[i % 4], -40), snow: hz('#EEF5FB', -40), door: null, glow: o.lamp ?? 0.8, chimney: true, windows: 2, seed: i }));
  for (let i = 0; i < 6; i++) pine(R, -20 + i * 8 + hash(1, i) * 3, 0, -26 - hash(2, i) * 6, 7 + hash(3, i) * 3, { seed: i + 4, col: hz('#2D4F63', -28), snow: hz('#EEF5FB', -28), haze: haze(R, -28) });
  groundSnow(R, { y: 0, zNear: 10, zFar: -100, lit: sky.snowLit, shd: sky.snowShade, drifts: 34, seed: 12, area: [-12, 12, -26, 6], glints: 60, far: mixc(sky.snowLit, sky.hor, 0.4) });
  // the house: wall, roof, door, windows; porch in front with lattice skirt (the dark gap under it)
  const wz = HX.wallZ, wl = -3.2, wr = 3.2, wh = 2.9;
  plane(R, 0, 0, wz, (c) => {
    paper(c, [[wl, 0], [wr, 0], [wr, wh], [wl, wh]], hz('#C99A72', wz), { shadow: 0.0, lw: 0.02 });
    paper(c, [[wl - 0.4, wh], [wr + 0.4, wh], [wr - 0.3, wh + 1.5], [wl + 0.3, wh + 1.5]], hz('#7B8794', wz), { shadow: 0.08 });
    c.fillStyle = '#EEF5FB'; c.beginPath(); c.moveTo(wl - 0.5, wh - 0.02); c.quadraticCurveTo(0, wh + 1.9, wr + 0.5, wh - 0.02); c.lineTo(wr - 0.3, wh + 1.5); c.lineTo(wl + 0.3, wh + 1.5); c.closePath(); c.fill();
    paper(c, [[1.9, wh + 0.6], [2.5, wh + 0.6], [2.5, wh + 2.3], [1.9, wh + 2.3]], '#8C5A48', { shadow: 0.04 }); c.fillStyle = '#EEF5FB'; c.fillRect(1.85, wh + 2.25, 0.7, 0.12);
    for (const wx of [-2.0, 2.0]) { paper(c, [[wx - 0.5, 1.2], [wx + 0.5, 1.2], [wx + 0.5, 2.2], [wx - 0.5, 2.2]], mixc('#7a8fa8', '#FFD9A0', o.lamp ?? 0.8), { shadow: 0, lw: 0.02 }); c.strokeStyle = '#6A4A38'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(wx, 1.2); c.lineTo(wx, 2.2); c.moveTo(wx - 0.5, 1.7); c.lineTo(wx + 0.5, 1.7); c.stroke(); }
    // door frame + interior glow when open
    const open = o.doorOpen ?? 0; paper(c, [[-0.55, 0], [0.55, 0], [0.55, 2.2], [-0.55, 2.2]], open > 0 ? mixc('#6A3A2A', '#FFB35C', open) : '#B3322E', { shadow: 0, lw: 0.03 });
    if (open > 0) { c.fillStyle = `rgba(255,179,92,${0.9 * open})`; c.fillRect(-0.5, 0, 1.0, 2.15); c.fillStyle = '#7A2622'; c.beginPath(); c.moveTo(-0.55, 0); c.lineTo(-0.55 - 0.45 * open, 0.1); c.lineTo(-0.55 - 0.45 * open, 2.3); c.lineTo(-0.55, 2.2); c.fill(); }
  });
  const pz = HX.porchZ;
  box(R, 0, 0, pz, 4.6, 0.55, 1.8, { front: hz('#B88C5C', pz), top: hz('#D9B88A', pz), side: hz('#9A724A', pz) });
  // lattice skirt (dark gap) in front of the porch
  rectOn(R, [0, 0, pz + 0.91], [1, 0, 0], [0, 1, 0], -2.1, 0.02, 2.1, 0.5, '#2A2438', {});
  for (let i = -10; i <= 10; i++) rectOn(R, [0, 0, pz + 0.92], [1, 0, 0], [0, 1, 0], i * 0.2 - 0.012, 0.02, i * 0.2 + 0.012, 0.5, '#9A724A', {});
  for (let j = 0; j < 3; j++) rectOn(R, [0, 0, pz + 0.92], [1, 0, 0], [0, 1, 0], -2.3, 0.1 + j * 0.15, 2.3, 0.115 + j * 0.15, '#9A724A', {});
  for (const dx of [-2.3, 2.3]) box(R, dx, 0, pz + 0.85, 0.1, 2.4, 0.1, { front: '#8A6A52' });
  // steps
  box(R, 0, 0, pz + 1.3, 1.4, 0.2, 0.5, { front: '#CBB48E', top: '#E6D3B0' }); box(R, 0, 0, pz + 1.7, 1.4, 0.1, 0.5, { front: '#CBB48E', top: '#E6D3B0' });
  if ((o.lamp ?? 0.8) > 0) glowAt(R, 0, 1.2, wz + 0.4, 2.4, '#FFB35C', 0.35 * (o.doorOpen ?? 0));
  return { door: [0, 0.55, pz - 0.3], doorStep: [0, 0, pz + 1.6], under: [0, 0, pz + 0.9] };
}
