// S80 - CU Lily "हमेशा के लिए": nods hard, eyes squeezed shut, mitten clenching his sleeve (fg).
import { framed, pond, pondFg, step, smooth, snowfall, sunSky, eyePx, wetEye, tearDrop, bump, glowPx, breathPuff, jointPx, emberMotes, liveActors, duskVignette } from './_helpers_c.mjs';
import * as P from '../lib/poses.mjs';
import { CHARS } from '../assets/index.mjs';
import { bgFocus } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'lily' }], hour: () => 17.27 };
const AT = [0, 0, -1.9];
const path = framed({ at: AT, heightM: 0.62, from: 0.72, heightFrac: 0.84, lens: 85, azimuthDeg: 84, camHeight: 1.0, screenX: 0.5, screenY: 0.37 }, { at: AT, heightM: 0.62, from: 0.72, heightFrac: 0.87, lens: 85, azimuthDeg: 88, camHeight: 1.0, screenX: 0.5, screenY: 0.37 }, { dur: 1.0 });
export function render(R) {
  liveActors(R);
  R.useCam(path); R.setLight({ L: [0.7, -0.5] }); sunSky(R, 0.5, 92);
  pond(R, {}); bgFocus(R, { blur: 3, dim: 0.45, tint: '#FFF3DC' }); snowfall(R, { n: 40, depth: [0.5, 8], seed: 91 });
  const nod = Math.sin(R.t * 12) * (1 - step(R.t, 0.7, 1.0)) * 0.5 + 0.5;
  R.actor('lily', (t) => ({ at: AT, worldYaw: 6, ...P.standArms(), headPitch: 0.2 * (nod - 0.5) + 0.12, headYaw: 3, bob: 0.008 * (nod - 0.5), face: { mouth: 'grin', brow: 0.7, blush: 0.9, blink: 1 } }), { ice: 0 });
  R.flush();
  const { ctx, W, H } = R, ph = R.t * 12; // teal sleeve + red mitten clenching in the foreground
  ctx.save(); ctx.filter = `blur(${(2.5 * W / 540).toFixed(1)}px)`; ctx.fillStyle = '#1F5F6B'; ctx.beginPath(); ctx.roundRect(W * 0.62, H * 0.62, W * 0.5, H * 0.55, W * 0.06); ctx.fill(); ctx.fillStyle = '#7A2B3A'; const k = 1 + 0.06 * Math.sin(ph); ctx.beginPath(); ctx.ellipse(W * 0.66, H * 0.78, W * 0.13 * k, W * 0.15 * k, 0.4, 0, 7); ctx.fill(); ctx.fillStyle = '#F2E6CF'; ctx.beginPath(); ctx.ellipse(W * 0.72, H * 0.9, W * 0.09, W * 0.05, 0.4, 0, 7); ctx.fill(); ctx.filter = 'none'; ctx.restore();
  const a = R.lastActor; if (a) { const hd = jointPx(a, 'head'); breathPuff(R, hd.x, hd.y + a.s * 0.12, (R.t * 1.2) % 1, { dirx: -0.2 }); }
  emberMotes(R, { x: R.W * 0.6, y: R.H * 0.5, w: R.W * 0.4, h: R.H * 0.3 }, { k: 0.5, n: 20, rise: 0.25, seed: 3 });
  pondFg(R, { reeds: 3, reedX: -1.0, reedSide: -1, reedZ: -0.6 });
}
