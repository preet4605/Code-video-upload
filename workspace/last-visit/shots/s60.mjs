// S60 - REPLAY of S33: same low tracking over snow, but with the truth. Film-rewind scrub (6 f) into the same walk: his big prints MELT instantly (amber pop) before her boot arrives; she lands on bare snow beside them and her tiny prints stay. Dolly back 12 cm. Gold afternoon light.
import { stampPrint, keyPath, withHandheld, snowfall, step, smooth, hash, emberMotes, hitStopT } from './_helpers_c.mjs';
import { groundSnow, horizonY, plane } from '../lib/world.mjs';
import { drawSky } from '../lib/sky.mjs';
import { footprints, walkPrints } from '../lib/footprints.mjs';
import { pathWalker } from '../lib/acting.mjs';
import { CHARS } from '../assets/index.mjs';
export const meta = { framing: [{ f0: 0, type: 'low', main: 'lily' }], hour: () => 15.35 };
const path = withHandheld(keyPath([{ t: 0, pos: [-1.5, 0.2, 0.9], target: [0.4, 0.3, -0.5], lens: 35 }, { t: 1.9, pos: [-1.62, 0.21, 0.95], target: [0.4, 0.3, -0.5], lens: 35 }]), { amp: 0.003 });
const PTS = [[-1.0, -0.4], [2.6, -0.4]], V = 1.0;
const boy = walkPrints(PTS, { t0: 0.2, speed: V * 1.05, who: 'boy', step: 0.55 }).map((p) => ({ ...p, yaw: 90, x: p.x - 0.06, z: p.z - 0.2 })), lil = walkPrints(PTS, { t0: 0.45, speed: V, who: 'lily', step: 0.34 }).map((p) => ({ ...p, yaw: 90, z: p.z + 0.15 }));
const walk = pathWalker(CHARS.lily, PTS.map(([x, z]) => [x, z + 0.15]), { t0: 0.3, speed: V, kind: 'walk', start: 90 });
export function render(R) {
  const f = R.f; let tt = R.t, scrub = 0;
  if (f < 6) { scrub = 1 - f / 6; tt = (6 - f) / 6 * 0.5 + 0.0; tt = 0.5 * (1 - f / 6) + 0.0; } else tt = (f - 6) / 30 + 0.12 * 0; // rewind: time runs backward 6 frames, then plays
  const T = f < 6 ? 0.6 - 0.1 * f : (f - 6) / 30 + 0.5 * 0 + 0.0; R.t = Math.max(0, T);
  R.useCam(path); R.setLight({ L: [-0.8, -0.2], rimA: 1 });
  const { ctx, W, H, cam } = R, hy = horizonY(cam);
  drawSky(ctx, W, H, hy, R.sky, cam, { seed: 3 });
  groundSnow(R, { y: 0, zNear: 6, zFar: -60, lit: R.sky.snowLit, shd: R.sky.snowShade, drifts: 28, seed: 21, area: [-8, 8, -30, 3], glints: 160 });
  const now = R.t; for (const p of boy) { const age = now - p.t0; if (age < 0) continue; if (age < 0.12) stampPrint(R, { ...p, L: 0.3, kind: 'boy', k: 1 - age / 0.12 * 0.0 }); } for (const p of lil) if (now > p.t0 + 0.05) stampPrint(R, { ...p, L: 0.2, kind: 'lily' });
  // amber pop where his print melts instantly
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const p of boy) { const age = now - p.t0; if (age < 0 || age > 0.35) continue; const q = cam.project(p.x, 0.02, p.z); if (!q.visible) continue; const a = Math.sin(Math.min(1, age / 0.35) * Math.PI); const r = q.scale * 0.22; const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); g.addColorStop(0, `rgba(255,190,90,${0.7 * a})`); g.addColorStop(1, 'rgba(255,150,40,0)'); ctx.fillStyle = g; ctx.fillRect(q.x - r, q.y - r, r * 2, r * 2); } ctx.restore();
  R.actor('lily', (t) => ({ ...walk(t), hand: undefined }), { ice: undefined }); R.flush();
  snowfall(R, { n: 30, depth: [0.4, 5], seed: 17 });
  // clumps fg
  ctx.save(); ctx.filter = `blur(${(4 * W / 540).toFixed(1)}px)`; ctx.fillStyle = 'rgba(232,240,252,0.95)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(W * hash(i, 4), H * 0.97, W * (0.08 + 0.06 * hash(i, 5)), H * 0.04, 0, 0, 7); ctx.fill(); } ctx.restore();
  // rewind scrub look: horizontal tear bars, desaturation, flicker
  if (f < 6) { const k = 1 - f / 6; ctx.save(); const img = ctx.getImageData(0, 0, W, H); ctx.restore(); ctx.save(); for (let i = 0; i < 9; i++) { const y = hash(i, f, 1) * H, h = H * (0.02 + 0.05 * hash(i, 2)), dx = (hash(i, f, 3) - 0.5) * W * 0.12 * k; ctx.drawImage(ctx.canvas, 0, y, W, h, dx, y, W, h); } ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#888'; ctx.globalAlpha = 0.6 * k; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(120,160,255,${0.12 * k})`; ctx.globalAlpha = 1; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
