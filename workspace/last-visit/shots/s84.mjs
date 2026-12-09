// S84 - WIDE crane + focus pull: Lily walks away across the snowfield toward the lit village leaving one line of tiny star prints (glowing faintly) from the pond to the lit windows; small look back; crane up 30%; rack to the foreground print at local f63-76. 18:00 blue dusk.
import { keyPath, withHandheld, withSpring, snowfall, glowAt, step, smooth, hash, rgbaH, withBlur, emberMotes } from './_helpers_c.mjs';
import { groundSnow, plane, paper, pine, horizonY } from '../lib/world.mjs';
import { drawSky } from '../lib/sky.mjs';
import { footprints, walkPrints } from '../lib/footprints.mjs';
import { pathWalker } from '../lib/acting.mjs';
import { villageScene } from '../sets/town.mjs';
import { CHARS } from '../assets/index.mjs';
// S84 deliberate: Lily is small on purpose, the footprints are the subject (meta.framing geo)
export const meta = { framing: [{ f0: 0, type: 'geo', main: '*' }], hour: (t) => 18.1 + 0.2 * t / 2.7 };
const V = 0.55, PTS = [[0.6, -2.0], [1.4, -9], [0.2, -18], [1.2, -30]];
const prints = walkPrints(PTS, { t0: 0, speed: V, who: 'lily', step: 0.3 });
const path = withHandheld(keyPath([{ t: 0, pos: [-0.2, 0.35, 1.3], target: [0.9, 0.9, -8], lens: 28 }, { t: 2.67, pos: [-0.9, 1.9, 3.6], target: [0.9, 0.7, -12], lens: 28, ease: 'inOut' }]), { amp: 0.004 });
const walk = pathWalker(CHARS.lily, PTS, { t0: 0, speed: V, kind: 'walk', start: 0 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.1, -0.9], rimA: 0.5, keyA: 0.05, shadowA: 0.25 }); R.sky = { ...R.sky, el: -8 };
  const { ctx, W, H, cam, t } = R, f = R.f, rk = step(f, 63, 76), back = step(f, 20, 40) * (1 - step(f, 40, 52));
  const bg = () => {
    villageScene(R, { lit: () => 0.9 });
    groundSnow(R, { y: 0, zNear: 4, zFar: -60, lit: R.sky.snowLit, shd: R.sky.snowShade, far: R.sky.snowShade, drifts: 24, seed: 41, area: [-12, 12, -40, 3], glints: 70 });
  };
  // everything behind the foreground print is blurred when focus racks to it
  withBlur(R, 3 * rk, () => { bg(); const all = prints.map((p) => ({ ...p, t0: p.t0 - 0 })); footprints(R, all, { y: 0, now: 99 }); const lit = prints.slice(0); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const p of lit) { const q = cam.project(p.x, 0.01, p.z); if (!q.visible) continue; const a = 0.16 + 0.1 * Math.sin(t * 2 + p.z); ctx.fillStyle = `rgba(255,190,110,${a})`; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.scale * 0.1, q.scale * 0.04, 0, 0, 7); ctx.fill(); } ctx.restore();
    R.actor('lily', (tt) => { const w = walk(tt); return { ...w, worldYaw: w.worldYaw + 55 * back * (w.moving ? 1 : 0) * 0 + 0, headYaw: 70 * back, face: { mouth: 'closed', brow: 0.5, blush: 0.5 } }; }, { ice: undefined }); R.flush(); });
  snowfall(R, { n: 50, depth: [0.5, 14], seed: 131, alpha: 0.6 });
  // foreground tuft + the foreground star print (sharp as focus lands)
  const sp = cam.project(0.25, 0.01, 0.7);
  ctx.save(); ctx.filter = `blur(${(3.5 * W / 540 * (1 - rk)).toFixed(1)}px)`;
  footprints(R, [{ x: 0.25, z: 0.7, t0: -99, who: 'lily', foot: 'L', yaw: 180 }], { y: 0, now: 99 });
  ctx.fillStyle = 'rgba(255,200,130,0.12)'; if (sp.visible) { ctx.beginPath(); ctx.ellipse(sp.x, sp.y, sp.scale * 0.22, sp.scale * 0.1, 0, 0, 7); ctx.fill(); }
  for (let i = 0; i < 9; i++) { const x = -0.9 + i * 0.22, p = cam.project(x, 0, 1.0 + (i % 3) * 0.1); if (!p.visible) continue; ctx.strokeStyle = 'rgba(160,130,90,0.85)'; ctx.lineWidth = Math.max(1.5, p.scale * 0.012); for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(p.x + k * 3, p.y); ctx.quadraticCurveTo(p.x + k * 6, p.y - p.scale * 0.15, p.x + (k - 2) * 10 + 5 * Math.sin(t * 2 + i), p.y - p.scale * (0.28 + 0.05 * k)); ctx.stroke(); } }
  ctx.filter = 'none'; ctx.restore();
  // first stars
  ctx.save(); ctx.fillStyle = '#FFF4DC'; for (let i = 0; i < 14; i++) { const a = 0.4 + 0.5 * Math.sin(t * 2 + i); ctx.globalAlpha = a * Math.min(1, f / 40); ctx.fillRect(W * hash(i, 3), H * 0.18 * hash(i, 4) + 4, 2, 2); } ctx.restore();
}
