// S58 - POV wide -> tilt down: the snowfield from the lane to the pond edge, ONE straight trail of tiny prints (Lily's) from the lane to Lily; the camera tilts down 50 deg over 1.6 s to his boots on clean snow; as he shifts weight his new print forms and MELTS in slow motion (REVEAL 2). Long rose-gold shadows; snow tufts bottom.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { streetScene } from '../sets/town.mjs';
import { footprints, walkPrints } from '../lib/footprints.mjs';
import { snowfall, quad, rgbaH } from '../lib/world.mjs';
import { intoLayer, tmpLayer, snowTufts, bloom, step, smooth, lerp, bump } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'geo' }], hour: () => 16.78, noSubject: true };
const trail = walkPrints([[0.5, -40], [0.5, 1.0]], { t0: -50, speed: 1.0, who: 'lily', step: 0.4 }).map((p) => ({ ...p, yaw: 0 }));
const tilt = (t) => smooth(Math.min(1, t / 1.6));
const path = withHandheld((t) => { const k = tilt(t); const p = [0.0, 1.42, 2.6]; return { pos: p, target: [0.0, lerp(1.2, -1.5, k), lerp(-30, 0.8, k * k * 0 + k)], lens: 30 }; }, { amp: 0.003 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.1, -0.5], minUp: 0.2 }); const { ctx, cam, W, H, t } = R;
  streetScene(R, { lit: 0.8 });
  // long rose-gold shadow of the camera-holder reaching toward the lane and Lily's
  quad(R, [[-0.3, 0.006, 2.6], [0.3, 0.006, 2.6], [0.15, 0.006, -6.0], [-0.15, 0.006, -6.0]], rgbaH(R.sky.shadow, 0.28));
  footprints(R, trail, { y: 0 });
  // his boots appear as the camera tilts down; his new print forms (slow-mo) and melts
  const slow = t < 1.6 ? t : 1.6 + (t - 1.6) * 0.6, pr = [{ x: 0.02, z: 1.55, t0: 1.9, who: 'boy', foot: 'R', yaw: 0 }];
  footprints(R, pr, { y: 0, now: slow + 0.9 * 0 + (slow > 1.9 ? 0 : 0), });
  const boots = tilt(t) > 0.45;
  if (boots) { const L = intoLayer(R, 'pov', () => { R.actor('boy', (tt) => ({ at: [0.0, 0, 1.75], worldYaw: 180, legL: { a: 0.0, k: 0 }, legR: { a: 0.0, k: 0 }, sideLean: 0.02 * Math.sin(tt * 2) + 0.03 * bump(tt, 1.9, 0.3), ...{} })); R.flush(); }); const c = L.ctx, f = cam.project(0.0, 0.34, 1.75); c.globalCompositeOperation = 'destination-out'; c.fillRect(0, 0, W, f.y); ctx.drawImage(L.canvas, 0, 0); }
  bloom(R, { x: 0.5, y: 0.3, r: 1.0, a: 0.2 }); snowTufts(R, 0.85, 6); snowfall(R, { n: 24, depth: [1, 12], seed: 25 });
}
