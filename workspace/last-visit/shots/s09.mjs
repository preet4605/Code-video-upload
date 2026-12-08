// S09 - ground-level glide over fresh snow beside a boot: each print forms with a sparkle, goes glassy, steams and shrinks to nothing in ~0.5 s; clean snow closes behind.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { groundSnow, plane, snowfall } from '../lib/world.mjs';
import { drawSky } from '../lib/sky.mjs';
import { horizonY } from '../lib/world.mjs';
import { footprints, walkPrints } from '../lib/footprints.mjs';
import { pathWalker } from '../lib/acting.mjs';
import { CHARS } from '../assets/index.mjs';
import * as P from '../lib/poses.mjs';
export const meta = { framing: [{ f0: 0, type: 'insert' }], hour: () => 7.0, noSubject: false };
const V = 0.95, pts = [[-3.4, -0.55], [3.8, -0.55]];
const prints = walkPrints([[-3.4, -0.55], [3.8, -0.55]].map(([x, z]) => [x, z]), { t0: 0, speed: V, who: 'visitor', step: 0.62 }).map((p) => ({ ...p, yaw: 90 }));
const path = withHandheld(keyPath([{ t: 0, pos: [-2.4, 0.16, 0.5], target: [-1.6, 0.2, -0.55], lens: 30, roll: 1 }, { t: 2.4, pos: [0.9, 0.16, 0.5], target: [1.6, 0.2, -0.55], lens: 30, roll: -1 }]), { amp: 0.004 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.9, -0.2], minUp: 0.1 });
  const { ctx, W, H, cam } = R, hy = horizonY(cam);
  drawSky(ctx, W, H, hy, R.sky, cam, { seed: 3 });
  groundSnow(R, { y: 0, zNear: 6, zFar: -90, lit: R.sky.snowLit, shd: R.sky.snowShade, drifts: 28, seed: 21, area: [-8, 8, -30, 3], glints: 160 });
  footprints(R, prints, { y: 0 });
  const w = pathWalker(CHARS.visitor, pts, { t0: 0, speed: V, kind: 'walk', start: 90 });
  R.actor('visitor', (t) => ({ ...w(t), visit: 1 }));
  R.flush();
  // dry grass tufts, foreground blur
  for (let i = 0; i < 9; i++) { const x = -3 + i * 0.85, p = cam.project(x, 0, 0.1 + (i % 3) * 0.15); if (!p.visible) continue; ctx.strokeStyle = 'rgba(150,120,80,0.8)'; ctx.lineWidth = Math.max(1.5, p.scale * 0.02); for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(p.x + k * 3, p.y); ctx.quadraticCurveTo(p.x + k * 6 + 4, p.y - p.scale * 0.18, p.x + (k - 2) * 12 + 8 * Math.sin(R.t * 2 + i), p.y - p.scale * (0.35 + 0.05 * k)); ctx.stroke(); } }
  snowfall(R, { n: 40, depth: [0.5, 6], seed: 4 });
}
