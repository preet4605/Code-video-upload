// S59 - MACRO: a tiny crisp print with a star tread; a snowflake lands in it; Lily's boot enters beside it and lands, then a second print. No second large print anywhere. Slow push 4%. Rose side-light, crystal glitter.
import { stampPrint, keyPath, withHandheld, snowfall, step, smooth, hash } from './_helpers_c.mjs';
import { groundSnow, horizonY } from '../lib/world.mjs';
import { drawSky } from '../lib/sky.mjs';
import { footprints, walkPrints } from '../lib/footprints.mjs';
import { pathWalker } from '../lib/acting.mjs';
import { CHARS } from '../assets/index.mjs';
export const meta = { framing: [{ f0: 0, type: 'insert', main: 'lily' }], hour: () => 16.78 };
const path = withHandheld(keyPath([{ t: 0, pos: [0.9, 0.55, 2.6], target: [0.15, 0.0, 0.0], lens: 150 }, { t: 1.17, pos: [0.88, 0.54, 2.5], target: [0.15, 0.0, 0.0], lens: 150 }]), { amp: 0.0015, rotDeg: 0.05 });
const walk = pathWalker(CHARS.lily, [[0.95, 0.03], [-0.5, 0.03]], { t0: 0.05, speed: 0.95, kind: 'walk', start: -90 });
const P0 = { x: 0.15, z: 0.0, t0: -9, who: 'lily', foot: 'R', yaw: -90 };
const p2 = walkPrints([[0.95, 0.03], [-0.5, 0.03]], { t0: 0.05, speed: 0.95, who: 'lily', step: 0.4 }).map((p) => ({ ...p, yaw: -90 }));
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.8, -0.3], rimA: 1 });
  const { ctx, W, H, cam, t } = R, hy = horizonY(cam);
  drawSky(ctx, W, H, hy, R.sky, cam, { seed: 3 });
  groundSnow(R, { y: 0, zNear: 3, zFar: -40, lit: R.sky.snowLit, shd: R.sky.snowShade, drifts: 14, seed: 77, area: [-2, 2, -3, 1.5], glints: 220 });
  stampPrint(R, { ...P0, L: 0.2, kind: 'lily' }); for (const p of p2) if (p.x < 0.5 && t > p.t0 + 0.08) stampPrint(R, { ...p, L: 0.2, kind: 'lily' });
  // snowflake drifting into the print
  const q = cam.project(0.15, 0.0, 0.0), u = smooth((t - 0.1) / 0.5); if (q.visible) { ctx.save(); ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.95; const fy = q.y - (1 - u) * q.scale * 0.3, fx = q.x + (1 - u) * q.scale * 0.04, r = q.scale * 0.007; for (let k = 0; k < 6; k++) { ctx.save(); ctx.translate(fx, fy); ctx.rotate(k * Math.PI / 3 + t * 2); ctx.fillRect(-r * 0.2, -r * 2.2, r * 0.4, r * 2.2); ctx.restore(); } ctx.restore(); }
  R.actor('lily', (tt) => ({ ...walk(tt), noShadow: false }), { ice: undefined }); R.flush();
  // glitter + soft foreground grains
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const x = W * hash(i, 1), y = H * (0.45 + 0.5 * hash(i, 2)), tw = 0.5 + 0.5 * Math.sin(t * (4 + hash(i, 3) * 6) + i); ctx.fillStyle = `rgba(255,235,215,${0.5 * tw})`; const r = W * 0.004 * (0.5 + tw); ctx.fillRect(x - r * 2, y - r * 0.4, r * 4, r * 0.8); ctx.fillRect(x - r * 0.4, y - r * 2, r * 0.8, r * 4); } ctx.restore();
  ctx.save(); ctx.filter = `blur(${(5 * W / 540).toFixed(1)}px)`; ctx.fillStyle = 'rgba(240,248,255,0.9)'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(W * hash(i, 7), H * (0.9 + 0.12 * hash(i, 8)), W * (0.03 + 0.04 * hash(i, 9)), 0, 7); ctx.fill(); } ctx.restore();
}
