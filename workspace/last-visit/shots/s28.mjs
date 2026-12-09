// S28 - front porch, 09:00. Wide: the Boy in the doorway, Lily far off in the yard making a snow angel. On the accent (f1631 = local 22) a crash push-in to CU: he presses a mittened fist to his chest, jaw set, breath cloud; then a slow 12% pull-back as he finishes the sentence. Crisp gold sun from camera-left, long blue shadows. Porch rail at the bottom of the wide.
import { keyPath, withHandheld, withSpring } from '../lib/kit2/camera3d.mjs';
import { houseExtScene } from '../sets/town.mjs';
import { snowfall, groundBlob, quad, bgFocus } from '../lib/world.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, lerp, fidget } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'geo', main: 'boy' }, { f0: 20, type: 'cu', main: 'boy' }], cuts: [0, 20], hour: () => 9.0, holdOk: [[22, 26]], actHold: { boy: [[22, 45]] } };
const path = withHandheld(withSpring(keyPath([
  { t: 0, pos: [0.4, 1.55, 2.6], target: [0.2, 1.3, -3.2], lens: 40 }, { t: 0.5, pos: [0.38, 1.55, 2.5], target: [0.2, 1.3, -3.2], lens: 40, ease: 'in' },
  { t: 0.8, pos: [0.3, 1.95, -2.15], target: [0.18, 1.8, -3.2], lens: 85, ease: 'out' }, { t: 1.2, pos: [0.3, 1.95, -2.2], target: [0.18, 1.8, -3.2], lens: 85 },
  { t: 3.0, pos: [0.4, 2.0, -1.95], target: [0.2, 1.8, -3.2], lens: 80, ease: 'inOut' }]), { duration: 3, freq: 3, zeta: 0.55 }), { amp: 0.004 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.8, -0.4] });
  houseExtScene(R, { doorOpen: 0.35, lamp: 0.9 });
  if (R.t > 0.55) bgFocus(R, { blur: 4, dim: 0.45, tint: '#FFF3DC' });
  const t = R.t, fist = step(t, 0.65, 0.85), L0 = [0.95, -1.0];
  // the snow angel she is making (a pressed shape in the snow that grows as she flails)
  groundBlob(R, L0[0], 0.01, L0[1], 0.5, 0.35, 'rgba(110,140,200,0.35)');
  R.actor('lily', (tt) => ({ ...fidget(tt, 4, { arms: false, k: 1.2 }), at: [L0[0], 0, L0[1]], worldYaw: 10, ...P.standArms(), armL: { a: 1.2 + 1.0 * Math.sin(tt * 6), b: 0.2, e: 0.2 }, armR: { a: 1.2 - 1.0 * Math.sin(tt * 6), b: 0.2, e: 0.2 }, lean: -0.5 + 0.1 * Math.sin(tt * 6), face: { mouth: 'laugh', smile: 1, open: 0.7, brow: 0.6 }, hand: { L: 'open', R: 'open' } }));
  R.actor('boy', (tt) => ({ ...fidget(tt, 1, { arms: false, k: 0.8 }), at: [0.2, 0.55, -3.0], worldYaw: lerp(0, -8, step(tt, 1.5, 2.4)), ...P.standArms(), armR: { ikWorld: [0.22, 0.55 + 1.12 + 0.01 * Math.sin(tt * 14), -2.75], pole: [0.5, -1, 0.3] }, ...(tt < 0.6 ? { armR: { a: 0.1, b: 0.12, e: 0.25 } } : {}), hand: { R: 'fist', L: 'open' }, headYaw: 4 * Math.sin(tt * 2) - 20 * step(tt, 1.6, 2.2), headPitch: -0.06 * fist, sideLean: 0.04 * Math.sin(tt * 2.8), bob: 0.008 * bump(tt, 0.8, 0.12), face: { mouth: fist > 0.5 ? 'closed' : 'smile', smile: fist > 0.5 ? -0.1 : 0.2, brow: 0.9, angry: 0.5 * fist, look: [-0.4 * step(tt, 1.6, 2.2), 0] } }));
  R.flush();
  const { ctx, cam, W, H } = R; // breath cloud
  const bp = cam.project(0.22, 0.55 + 1.17, -2.7); if (bp.visible && t > 0.4) for (let i = 0; i < 4; i++) { const ph = ((t * 0.9 + i / 4) % 1); ctx.fillStyle = `rgba(245,250,255,${0.55 * (1 - ph)})`; ctx.beginPath(); ctx.arc(bp.x + ph * bp.scale * 0.35 - bp.scale * 0.05, bp.y - ph * bp.scale * 0.15, bp.scale * (0.02 + ph * 0.05), 0, 7); ctx.fill(); }
  snowfall(R, { n: 50, speed: 0.4, depth: [1, 8], seed: 3 });
  const wide = 1 - step(t, 0.45, 0.6) * (1 - step(t, 2.7, 3.0)); if (wide > 0.02) { ctx.save(); ctx.globalAlpha = wide * (1 - step(t, 0.45, 0.6)); ctx.fillStyle = '#7A5A42'; ctx.fillRect(0, H * 0.93, W, H * 0.025); ctx.fillStyle = '#EEF5FB'; ctx.fillRect(0, H * 0.925, W, H * 0.008); for (let i = 0; i < 9; i++) ctx.fillRect(W * (i / 8) - 5, H * 0.9, 10, H * 0.1); ctx.restore(); } // porch rail, bottom
}
