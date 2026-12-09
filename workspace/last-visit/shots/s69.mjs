// S69 - THE REVEAL. letterbox in on "आज" (f3649), push 15%, ember glow breathes on "मेरा" (f3662), lens punch + 3f hit-stop + ember burst on "Visit" (f3680 = local 31). Snowflakes pass THROUGH his shoulder.
import { framed, pond, pondFg, step, smooth, snowfall, sunSky, glowPx, emberMotes, jointPx, lbCurve, lensPunch, lensWarp, hitStopT, bump, settle, hash , liveActors } from './_helpers_c.mjs';
import * as P from '../lib/poses.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'boy' }], hour: () => 17.1, letterbox: lbCurve(0, 14, 999, 1000) };
const AT = [0.0, 0, -1.7];
const path = framed({ at: AT, heightM: 0.75, from: 0.85, heightFrac: 0.8, lens: 85, azimuthDeg: 90, camHeight: 1.3, screenX: 0.5, screenY: 0.5 }, { at: AT, heightM: 0.75, from: 0.85, heightFrac: 0.95, lens: 100, azimuthDeg: 90, camHeight: 1.31, screenX: 0.5, screenY: 0.5 }, { dur: 1.55, ease: 'inOut' });
export function render(R) {
  liveActors(R);
  const t = hitStopT(R.t, 31, 3), f = R.f; R.t = t;
  R.useCam(path); R.setLight({ L: [0.2, -0.9], rimA: 1 }); sunSky(R, 3, 90);
  pond(R, {}); snowfall(R, { n: 50, depth: [0.5, 10], seed: 2 });
  const breathe = f < 13 ? 0.6 : f < 31 ? 0.75 + 0.25 * bump(t, 0.47, 0.35) : 1, inh = step(t, 0.25, 0.8), burst = bump(t, 1.12, 0.5);
  const lp = lensPunch(R.f / 30, [{ t: 31 / 30, dur: 0.3, amp: 0.9 }], { maxBarrel: 0.3, maxZoom: 0.13 });
  R.actor('boy', () => ({ at: AT, worldYaw: 0, ...P.standArms(), headPitch: 0.12 * (1 - inh) - 0.1 * step(t, 0.9, 1.3), headYaw: 3 * Math.sin(t * 1.3), bob: 0.006 * inh, visit: breathe, face: { mouth: 'smile', brow: 0.25, blush: 0.3, look: [0, -0.3 * step(t, 0.8, 1.2)], blink: undefined }, noShadow: true, alpha: 1 }));
  R.flush();
  const h = jointPx(R.lastActor, 'head'), W = R.W, H = R.H;
  glowPx(R, W * 0.5, H * 0.38, W * 0.7, '#FFB347', 0.18 + 0.25 * breathe + 0.5 * burst);
  emberMotes(R, { x: W * 0.15, y: H * 0.55, w: W * 0.7, h: H * 0.3 }, { k: 0.5 + 0.5 * breathe + burst, n: 44, rise: 0.3, seed: 3 });
  if (burst > 0) emberMotes(R, [{ x: W * 0.2, y: H * 0.72 }, { x: W * 0.8, y: H * 0.72 }], { k: burst, n: 60, rise: 0.5, seed: 12, size: 1.5, spread: 2 });
  // snowflakes passing through the shoulder: amber-white flakes drawn over his body, fading
  const { ctx } = R; ctx.save(); for (let i = 0; i < 16; i++) { const x = W * (0.05 + 0.9 * hash(i, 4)), y = (((hash(i, 5) * H * 1.5 - t * H * 0.18) % H) + H) % H; if (y < H * 0.68) continue; ctx.globalAlpha = 0.65; ctx.fillStyle = '#FFE6B8'; ctx.beginPath(); ctx.arc(x, y, W * 0.006 * (0.6 + hash(i, 6)), 0, 7); ctx.fill(); } ctx.restore();
  lensWarp(R, lp.e, { barrelK: 0.3, zoomK: 0.13 });
}
