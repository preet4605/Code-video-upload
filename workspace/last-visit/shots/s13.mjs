// S13 - side-track along the main street at dawn: five lit windows, a different family covers a mirror with a white sheet in each (one every 0.3 s); the last, red-door house shows Mom's back and shawl with a sheet in her arms. Fence slats rush past in the foreground (parallax 1.8x).
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { plane, paper, groundSnow, houseFace, pine, snowfall, horizonY, smoke } from '../lib/world.mjs';
import { drawSky } from '../lib/sky.mjs';
import { mixc, shade } from '../lib/rig.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, fidget } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'geo' }], noSubject: true, hour: () => 7.55, actExempt: ['mom'] };
const X0 = 1.0, DX = 2.1, Z = -4.0, LAMPS = ['#FFB45C', '#FFE08A', '#FFC9A0', '#FFD27A', '#FFAA66', '#FFD9A0'];
const WALL = ['#C9A27A', '#B98C6A', '#D4B48A', '#9FB0A0', '#C4906E', '#C99A72'], ROOF = ['#7B8794', '#8B7A72', '#6F7F8F', '#7A6F7A', '#7B8794', '#7B8794'];
const path = withHandheld(keyPath([{ t: 0, pos: [-0.2, 1.5, 3.2], target: [2.5, 1.35, -4], lens: 28 }, { t: 1.53, pos: [10.4, 1.5, 3.2], target: [13.0, 1.35, -4], lens: 28 }]), { amp: 0.005 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.8, -0.3] });
  const { ctx, cam, W, H, sky, t } = R, hy = horizonY(cam);
  drawSky(ctx, W, H, hy, sky, cam, { seed: 3 });
  plane(R, 6, 0, -60, (c) => { paper(c, [[-90, 0], [-60, 9], [-20, 5], [10, 14], [50, 8], [90, 12], [90, 0]], mixc('#7A74B4', sky.hor, 0.4), { shadow: 0, edge: false }); });
  for (let i = 0; i < 7; i++) pine(R, -4 + i * 4.6, 0, -14, 6, { seed: i + 2, col: mixc('#2D4F63', sky.hor, 0.35), snow: '#EEF5FB', haze: 0.3 });
  groundSnow(R, { y: 0, zNear: 60, zFar: -60, lit: sky.snowLit, shd: sky.snowShade, drifts: 20, seed: 8, area: [-6, 18, -12, 6], glints: 30 });
  for (let i = 5; i >= 0; i--) {
    const xc = X0 + i * DX, ours = i === 5, g = 0.9 + 0.15 * Math.sin(i);
    plane(R, xc, 0, Z, (c) => {
      houseFace(c, 1.95, 2.3, { wall: WALL[i], roof: ROOF[i], windows: 0, door: ours ? '#C23A34' : null, lamp: LAMPS[i], seed: i + 1, chimney: i % 2 === 0 });
      // lit window with a mirror pane inside; the sheet drops over it at t_i
      const wx = ours ? 0.55 : 0, wy = 1.1, ww = 0.95, wh = 1.1, ti = (xc + 0.2) / 6.93 - 0.32, cov = step(t, ti, ti + 0.22) * (ours ? 0.0 : 1);
      paper(c, [[wx - ww / 2, wy - wh / 2], [wx + ww / 2, wy - wh / 2], [wx + ww / 2, wy + wh / 2], [wx - ww / 2, wy + wh / 2]], LAMPS[i], { shadow: 0.02, lw: 0.018 });
      c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(wx - ww * 0.32, wy - wh * 0.38, ww * 0.64, wh * 0.76); // the mirror
      if (cov > 0) { const bot = wy + wh * 0.5 - cov * wh * 0.95, wave = Math.sin(t * 14 + i) * 0.02; c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(wx - ww * 0.46, wy + wh * 0.5); c.lineTo(wx - ww * 0.46, bot + wave); c.quadraticCurveTo(wx, bot - 0.06 + wave * 2, wx + ww * 0.46, bot - wave); c.lineTo(wx + ww * 0.46, wy + wh * 0.5); c.closePath(); c.fill(); c.strokeStyle = 'rgba(90,80,110,0.8)'; c.lineWidth = 0.02; c.stroke();
        c.fillStyle = '#EDBB96'; c.beginPath(); c.arc(wx + ww * 0.42, bot + 0.03, 0.045, 0, 7); c.fill(); }
      c.strokeStyle = '#6A4A38'; c.lineWidth = 0.035; c.strokeRect(wx - ww / 2, wy - wh / 2, ww, wh); c.beginPath(); c.moveTo(wx, wy - wh / 2); c.lineTo(wx, wy + wh / 2); c.stroke();
      if (i === 2) { c.fillStyle = '#D98A3A'; c.beginPath(); c.ellipse(wx - 0.25, wy - 0.38, 0.1, 0.07, 0, 0, 7); c.fill(); } // the cat on the sill, leaving
    });
    smoke(R, xc + 0.5, 2.9, Z, { h: 1.6, w: 0.2, alpha: 0.4, n: 4, rise: 0.4, lean: 0.5 });
  }
  // Mom, back to us at the red-door window, a white sheet bundled in her arms
  R.actor('mom', (tt) => ({ ...fidget(tt, 4, { arms: false, k: 1.2 }), at: [X0 + 5 * DX + 0.55, 0, Z + 0.35], worldYaw: 180, scale: 0.9, ...P.standArms(), armL: { a: 1.0, b: -0.05, e: 1.2 }, armR: { a: 1.0, b: -0.05, e: 1.2 }, hand: { L: 'hold', R: 'hold' }, face: { mouth: 'closed', brow: 0.5 }, sideLean: 0.05 * Math.sin(tt * 5) }));
  R.flush();
  for (let x = -2; x <= 16; x += 0.36) plane(R, x, 0, 1.4, (c) => { paper(c, [[-0.05, 0], [0.05, 0], [0.05, 1.0], [0, 1.08], [-0.05, 1.0]], '#8A6A52', { shadow: 0.015, lw: 0.008 }); c.fillStyle = '#EEF5FB'; c.fillRect(-0.06, 0.98, 0.12, 0.06); });
  snowfall(R, { n: 40, speed: 0.6, depth: [0.8, 6], seed: 4 });
}
