// S64 - CU DAD (boy POV): his eyes scan the boy's face feature by feature (forehead, eyes, mouth, ears) as if learning a map; jaw tight; on the hit (f3500 = local 7) his gaze LOCKS on the lens (3 f hit-stop); a tear he refuses. Slow push 6%. Coffee cup bottom-left fg.
import { framed, step, smooth, bump, glowPx, eyePx, wetEye, tearDrop, hitStopT, lerp , liveActors } from './_helpers_c.mjs';
import { kitchenBack, kitchenItems, WIN } from '../sets/interior.mjs';
import * as P from '../lib/poses.mjs';
import { CHARS } from '../assets/index.mjs';
import { withBlur } from './_helpers_c.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'dad' }], hour: () => 7.9 };
const AT = [0.3, 0, -1.2];
const path = framed({ at: AT, heightM: 0.62, from: 1.28, heightFrac: 0.95, lens: 85, azimuthDeg: 90, camHeight: 1.62, screenX: 0.5, screenY: 0.5 }, { at: AT, heightM: 0.62, from: 1.28, heightFrac: 1.0, lens: 85, azimuthDeg: 90, camHeight: 1.62, screenX: 0.5, screenY: 0.5 }, { dur: 1.17 });
const SCAN = [[0, -0.7], [-0.35, 0.05], [0.35, 0.05], [0, 0.6], [-0.7, 0.05], [0.7, 0.05]];
export function render(R) {
  liveActors(R, { k: 0.3 });
  const t = hitStopT(R.t, 7, 3), f = t * 30; R.t = t;
  R.useCam(path); R.setLight({ L: [-0.6, -0.4], keyA: 0.22 });
  withBlur(R, 5, () => { kitchenBack(R, { lamp: 1 }); R.flush(); });
  const idx = Math.min(5, f / 7 * 6), i0 = Math.floor(idx), look = f < 7 ? [lerp(SCAN[i0][0], SCAN[Math.min(5, i0 + 1)][0], smooth(idx - i0)), lerp(SCAN[i0][1], SCAN[Math.min(5, i0 + 1)][1], smooth(idx - i0))] : [0, 0.02];
  const lock = step(f, 7, 9), refuse = bump(f, 22, 8);
  R.actor('dad', (tt) => ({ at: AT, worldYaw: 0, ...P.standArms(), headYaw: look[0] * -6 * (1 - lock), headPitch: look[1] * 0.1 * (1 - lock), noShadow: true, face: { mouth: 'closed', brow: 0.6 + 0.3 * refuse, browUp: 0.2, blush: 0.15, look, open: 0 } }));
  R.flush();
  const a = R.lastActor; if (a) { const sp = CHARS.dad, e1 = eyePx(a, sp, 1), e2 = eyePx(a, sp, -1); wetEye(R, e1, step(f, 12, 22) * (1 - 0.7 * step(f, 26, 32))); wetEye(R, e2, step(f, 12, 22) * (1 - 0.7 * step(f, 26, 32))); if (f > 18 && f < 26) tearDrop(R, e1, (f - 18) / 14, { side: 1, size: 0.8 }); }
  // jaw tension: soft darker cheek crease
  const { ctx, W, H } = R;
  glowPx(R, W * 0.15, H * 0.25, W * 0.8, '#FFD9A0', 0.18);
  // coffee cup bottom-left (fg, soft)
  ctx.save(); ctx.filter = `blur(${(4 * W / 540).toFixed(1)}px)`; ctx.fillStyle = '#E8DCC6'; ctx.beginPath(); ctx.roundRect(W * 0.02, H * 0.84, W * 0.26, H * 0.2, W * 0.03); ctx.fill(); ctx.strokeStyle = '#E8DCC6'; ctx.lineWidth = W * 0.03; ctx.beginPath(); ctx.arc(W * 0.3, H * 0.92, W * 0.06, -1.2, 1.2); ctx.stroke(); ctx.fillStyle = 'rgba(80,45,25,0.9)'; ctx.beginPath(); ctx.ellipse(W * 0.15, H * 0.845, W * 0.11, H * 0.012, 0, 0, 7); ctx.fill(); ctx.restore();
}
