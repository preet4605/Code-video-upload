// S26 - CU the BOY on the bass impact (local f0): hit-stop 3 frames, then a 6% push. His eyes go wide, pupils shrink, a blink, he looks at Lily: the wrongly-solved puzzle clicks.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack } from '../sets/interior.mjs';
import { bgFocus } from '../lib/world.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, lerp, fidget, fgBlob } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'boy' }], hour: () => 8.15, holdOk: [[0, 3]], actHold: { boy: [[0, 9]] } };
const path = withHandheld(keyPath([{ t: 0.1, pos: [0.3, 1.24, -0.2], target: [0.3, 1.2, -1.7], lens: 85 }, { t: 1.3, pos: [0.3, 1.24, -0.38], target: [0.3, 1.2, -1.7], lens: 85, ease: 'out' }]), { amp: 0.002 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.8, -0.3] });
  kitchenBack(R, { lamp: 1 }); bgFocus(R, { blur: 5, dim: 0.45, tint: '#FFF3DC' });
  const f = R.f, tt0 = f < 3 ? 0 : R.t; // hit-stop on the impact
  R.actor('boy', () => { const tt = tt0, w = step(tt, 0.1, 0.25), look = step(tt, 0.5, 0.75), bl = bump(tt, 0.38, 0.06);
    return { ...fidget(tt, 3, { arms: false, k: 0.6 }), at: [0.3, 0, -1.7], worldYaw: lerp(-4, -14, look), ...P.standArms(), headYaw: lerp(0, 18, look) + 4 * Math.sin(tt * 3), sideLean: 0.08 * Math.sin(tt * 2.6), lean: 0.04 * bump(tt, 0.6, 0.2), bob: 0.01 * bump(tt, 0.95, 0.15), face: { mouth: 'smallO', open: 0.5 * w, brow: 0.9, browUp: 1, wide: w, pupil: 1 - 0.55 * w, blink: bl, look: [0.9 * look, 0] } }; });
  R.flush();
  fgBlob(R, (c, W, H) => { c.fillStyle = '#E8DCC6'; c.beginPath(); c.ellipse(W * 0.05, H * 0.9, W * 0.18, H * 0.1, 0.2, 0, 7); c.fill(); c.strokeStyle = '#B9AE98'; c.lineWidth = 8; c.stroke(); }, 9);
  const { ctx, W, H } = R; const g = ctx.createRadialGradient(W * 0.85, H * 0.3, 0, W * 0.85, H * 0.3, W * 0.7); g.addColorStop(0, 'rgba(255,214,130,0.28)'); g.addColorStop(1, 'rgba(255,214,130,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); // window gold rim
}
