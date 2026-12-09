// S27 - MCU LILY across the table, chocolate-smeared cheek, laughing, backlit: a warm gold halo flares around her on "Visit" (local f27, bass at f1586 = local f24) with dust motes. It reads as "the Visit glow" (it is the window: the misdirect; at S68 it moves to the Boy).
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack } from '../sets/interior.mjs';
import { glowAt, bgFocus } from '../lib/world.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, lerp, fidget, fgBlob } from './_helpers_a.mjs';
import { hash } from '../lib/kit2/util.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'lily' }], hour: () => 8.2 };
const path = withHandheld(keyPath([{ t: 0, pos: [0.3, 0.98, -0.5], target: [0.3, 0.98, -1.9], lens: 100 }, { t: 1.57, pos: [0.3, 0.98, -0.7], target: [0.3, 0.98, -1.9], lens: 100, ease: 'inOut' }]), { amp: 0.002 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.6, -0.15] });
  const t = R.t, fl = bump(t, 1.0, 0.45), halo = 0.35 + 0.65 * step(t, 0.75, 0.95) + 0.4 * fl;
  kitchenBack(R, { lamp: 1 }); bgFocus(R, { blur: 5, dim: 0.1 });
  glowAt(R, 0.3, 1.2, -2.2, 1.0 + 0.5 * fl, '#FFD27A', 0.8 * halo); glowAt(R, 0.3, 1.2, -2.1, 0.55, '#FFF0C0', 0.6 * halo);
  const chew = t < 0.7 ? 0.5 + 0.5 * Math.sin(t * 16) : 0;
  R.actor('lily', (tt) => ({ ...fidget(tt, 3, { arms: false, k: 1.0 }), at: [0.3, 0, -1.95], worldYaw: 0, ...P.standArms({ a: 0.1 }), armL: tt > 1.05 && tt < 1.45 ? { a: 1.5, b: -0.1, e: 2.2 } : { a: 0.1, b: 0.1, e: 0.2 }, hand: { L: 'flat' }, headPitch: -0.12 * step(tt, 0.7, 0.9), headRoll: 0.08 * Math.sin(tt * 6), sideLean: 0.08 * Math.sin(tt * 3.2), bob: 0.01 * Math.abs(Math.sin(tt * 9)) * step(tt, 0.7, 0.9), visit: 0.12 * halo, face: tt < 0.7 ? { mouth: 'grin', smile: 0.7, open: 0.15 + 0.35 * chew, brow: 0.5, blush: 0.8 } : { mouth: 'laugh', smile: 1, open: 0.6 + 0.3 * Math.sin(tt * 16), brow: 0.7, blush: 0.9, look: [0, 0.4] } }));
  R.flush();
  const { ctx, W, H } = R; for (let i = 0; i < 26; i++) { const x = (hash(1, i) * 1.2 - 0.1 + 0.03 * Math.sin(t * 1.5 + i)) * W, y = ((hash(2, i) + t * 0.05 * (0.5 + hash(3, i))) % 1) * H; ctx.fillStyle = `rgba(255,226,150,${0.25 + 0.5 * hash(4, i) * halo})`; ctx.beginPath(); ctx.arc(x, y, 2 + 3 * hash(5, i), 0, 7); ctx.fill(); } // dust motes
  fgBlob(R, (c, W2, H2) => { c.strokeStyle = '#EFE6D4'; c.lineWidth = 12; c.beginPath(); c.ellipse(W2 * 0.92, H2 * 0.95, W2 * 0.22, H2 * 0.07, 0, 0, 7); c.stroke(); }, 9);
}
