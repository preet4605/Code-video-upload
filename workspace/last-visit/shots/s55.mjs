// S55 - ice-level CU: Lily's reflection shimmers in the glass (red coat, hat); ripples from her tear ring; the reflected Lily tilts her head and blinks 4 frames AFTER the real one; on "रो" (local 50) tears fall and ring the surface, the reflection weeps too. ONLY Lily reflects. Slow push 6% + slight roll.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { groundEllipse, snowfall } from '../lib/world.mjs';
import { pondScene, mirrorActor, bloom, step, smooth, bump } from './_helpers_b.mjs';
import { coolBehind } from './_helpers_b.mjs';
import * as P from '../lib/poses.mjs';
export const meta = { framing: [{ f0: 0, type: 'mcu', main: 'lily' }], hour: () => 16.8 };
const base = keyPath([{ t: 0, pos: [0.0, 0.85, 13.4], target: [0.0, 0.05, 10.4], lens: 40, roll: -1.2 }, { t: 2.63, pos: [0.0, 0.8, 12.9], target: [0.0, 0.05, 10.4], lens: 40, roll: 0.8, ease: 'inOut' }]);
const path = withHandheld(base, { amp: 0.002 });
const L = (tt) => ({ at: [0.0, 0, 10.4], worldYaw: 4, ...P.standArms(), armL: { a: 0.9, b: 0.2, e: 1.9 }, armR: { a: 0.9, b: 0.2, e: 1.9 }, hand: { L: 'fist', R: 'fist' }, headRoll: 0.16 * step(tt, 1.0, 1.4) * (1 - step(tt, 2.0, 2.4)), headPitch: 0.1, face: { mouth: tt > 1.6 ? 'whimper' : 'tremble', brow: 0.95, tear: tt > 1.6 ? Math.min(1, (tt - 1.6) * 1.2) : 0.2, lid: 0.2, blush: 0.9, blink: (tt > 0.5 && tt < 0.66) || (tt > 2.0 && tt < 2.16) ? Math.sin((((tt - 0.5) % 1.5) / 0.16) * Math.PI) : 0 } });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.1, -0.5], minUp: 0.2 }); const { ctx, cam, t } = R;
  pondScene(R, { bank: false }); coolBehind(R, { col: 'rgba(30,40,96,0.38)' });
  // ripple rings around her feet from the tear ring; stronger after "ro" (local 50)
  const T = [0.0, 1.667]; for (const t0 of T) { const age = t - t0; if (age < 0 || age > 1.2) continue; for (let k = 0; k < 3; k++) { const a = age - k * 0.18; if (a < 0) continue; const m = groundEllipse(cam, 0.0, 0.002, 10.4, 0.25 + 0.9 * a, 0.25 + 0.9 * a); if (!m) continue; ctx.save(); ctx.setTransform(...m); ctx.strokeStyle = `rgba(255,244,230,${0.6 * (1 - a / 1.2)})`; ctx.lineWidth = 0.025 / (0.25 + 0.9 * a) * 0.5; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.stroke(); ctx.restore(); } }
  mirrorActor(R, 'lily', L, { lag: 4, alpha: 0.7, ripple: 1.6 * (bump(t, 0.7, 0.7) + step(t, 1.6, 2.2)) });
  R.actor('lily', L); R.flush();
  bloom(R, { x: 0.5, y: 0.3, r: 1.0, a: 0.25 });
}
