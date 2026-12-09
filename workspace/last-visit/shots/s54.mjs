// S54 - present, warm gold again: POV crane down 70 cm with a spring settle; the camera IS the boy: it kneels and tilts down to the ice (glass: depth, a cloud of bubbles, the sky mirrored). Lily's mittened hands rest on her knees in the corner. Frost on the ice, bottom.
import { keyPath, withHandheld, withSpring } from '../lib/kit2/camera3d.mjs';
import { groundEllipse, snowfall } from '../lib/world.mjs';
import { pondScene, mirrorActor, bloom, step, smooth, withBlur } from './_helpers_b.mjs';
import { hash } from '../lib/kit2/util.mjs';
import * as P from '../lib/poses.mjs';
export const meta = { framing: [{ f0: 0, type: 'insert' }], hour: () => 16.78, noSubject: false };
const base = keyPath([{ t: 0, pos: [0.0, 1.45, 12.9], target: [0.0, 0.7, 9.5], lens: 35 }, { t: 1.5, pos: [0.0, 0.75, 12.6], target: [0.15, 0.0, 11.3], lens: 55, ease: 'inOut' }]);
const path = withHandheld(withSpring(base, { duration: 2, freq: 2.6, zeta: 0.5 }), { amp: 0.003 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.1, -0.5], minUp: 0.2 }); const { ctx, cam, W, H, t } = R;
  pondScene(R, { bank: false });
  // glass depth: bubble cloud under the ice (world-locked), darker toward the camera
  ctx.save(); for (let i = 0; i < 60; i++) { const x = (hash(5, i) - 0.5) * 3.4 + 0.2, z = 9.8 + hash(6, i) * 2.6, q = cam.project(x, 0, z); if (!q.visible) continue; const r = q.scale * (0.012 + 0.03 * hash(7, i)); ctx.strokeStyle = `rgba(230,244,255,${0.25 + 0.3 * hash(8, i)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(q.x, q.y + q.scale * 0.02, r, r * 0.55, 0, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill(); } ctx.restore();
  const crouch = step(t, 0.0, 1.0);
  const L = (tt) => ({ at: [0.45, 0, 11.45], worldYaw: 20, ...P.standArms(), legL: { a: 1.35, k: 2.4, b: 0.15 }, legR: { a: 1.35, k: 2.4, b: 0.15 }, pelvisY: 0.2, lean: 0.35, headPitch: 0.35, armL: { ikWorld: [0.32, 0.42, 11.8], pole: [0, -1, 0.2] }, armR: { ikWorld: [0.6, 0.42, 11.8], pole: [0, -1, 0.2] }, hand: { L: 'hold', R: 'hold' }, face: { mouth: 'tremble', brow: 0.8, tear: 0.4 } });
  mirrorActor(R, 'lily', L, { lag: 0, alpha: 0.55 });
  R.actor('lily', L); R.flush();
  // frost along the bottom of the frame
  ctx.save(); const g = ctx.createLinearGradient(0, H * 0.85, 0, H); g.addColorStop(0, 'rgba(235,245,255,0)'); g.addColorStop(1, 'rgba(235,245,255,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.85, W, H * 0.15); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 40; i++) { const x = hash(2, i) * W, y = H * (0.9 + 0.1 * hash(3, i)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (hash(4, i) - 0.5) * 40, y - 12 - hash(5, i) * 20); ctx.stroke(); } ctx.restore();
  bloom(R, { x: 0.5, y: 0.3, r: 1.0, a: 0.25 });
}
