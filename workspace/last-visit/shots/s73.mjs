// S73 - MCU Lily: wipes her nose with her glove (foreground), sniffs, lifts her eyes to the sky, face goes still, brave; breath on "और कहा".
import { framed, pond, pondFg, step, smooth, snowfall, sunSky, emberMotes, eyePx, wetEye, bump, glowPx, breathPuff, jointPx, liveActors, duskVignette } from './_helpers_c.mjs';
import * as P from '../lib/poses.mjs';
import { CHARS } from '../assets/index.mjs';
import { bgFocus } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'mcu', main: 'lily' }], hour: () => 17.14 };
const AT = [0, 0, -2.0];
const path = framed({ at: AT, heightM: 0.62, from: 0.72, heightFrac: 0.84, lens: 85, azimuthDeg: 86, camHeight: 1.0, screenX: 0.5, screenY: 0.37 }, { at: AT, heightM: 0.62, from: 0.72, heightFrac: 0.89, lens: 85, azimuthDeg: 90, camHeight: 1.0, screenX: 0.5, screenY: 0.37 }, { dur: 2.3 });
export function render(R) {
  liveActors(R);
  R.useCam(path); R.setLight({ L: [0.65, -0.45], keyA: 0.2 }); sunSky(R, 3, 92);
  pond(R, {}); bgFocus(R, { blur: 3, dim: 0.45, tint: '#FFF3DC' }); snowfall(R, { n: 50, depth: [0.5, 8], seed: 21 });
  const w = R.t < 1.1 ? smooth((R.t - 0.1) / 0.25) * (1 - smooth((R.t - 0.95) / 0.2)) : 0, ph = R.t * 17, sk = bump(R.t, 1.25, 0.12), up = step(R.t, 1.2, 1.7), brave = step(R.t, 1.5, 2.1), br = step(R.t, 1.95, 2.25) * (1 - step(R.t, 2.25, 2.3));
  R.actor('lily', (t) => ({ at: AT, worldYaw: -6, ...P.standArms(), armR: { a: 0.2, b: 0.1, e: 0.4 }, armL: { a: 0.2, b: 0.1, e: 0.4 }, hand: { R: 'mitten' }, headPitch: -0.02 - 0.18 * up + 0.08 * sk, headRoll: 0.05 * w, bob: 0.004 * sk, visit: 0, face: { mouth: brave > 0.5 ? 'closed' : 'tremble', brow: 0.9 - 0.7 * brave, browUp: 0.3 * brave, blush: 0.8, look: [0.1, -0.7 * up], tear: (1 - brave) * 0.6 } }), { ice: 0 });
  R.flush();
  const a = R.lastActor; if (a) { const e = eyePx(a, CHARS.lily, 1), e2 = eyePx(a, CHARS.lily, -1); wetEye(R, e, 1 - brave * 0.4); wetEye(R, e2, 1 - brave * 0.4);
    if (w > 0.02) { const dx = Math.abs(e.x - e2.x), mx = (e.x + e2.x) / 2, ny = e.y + dx * 0.62, wx = mx + dx * (0.5 * (1 - w) + 0.22 * Math.sin(ph)), wy = ny + dx * (0.5 * (1 - w) + 0.05 * Math.sin(ph * 0.5)), { ctx } = R; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#B81F33'; ctx.lineWidth = dx * 0.55; ctx.beginPath(); ctx.moveTo(R.W * 1.05, R.H * 0.95); ctx.quadraticCurveTo(R.W * 0.9, wy + dx * 1.2, wx + dx * 0.3, wy + dx * 0.25); ctx.stroke(); ctx.fillStyle = '#E2384D'; ctx.beginPath(); ctx.ellipse(wx, wy, dx * 0.38, dx * 0.32, -0.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(wx - dx * 0.36, wy - dx * 0.2, dx * 0.2, dx * 0.15, 0.6, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(80,10,25,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(wx, wy, dx * 0.38, dx * 0.32, -0.5, 0, 7); ctx.stroke(); ctx.restore(); } const hd = jointPx(a, 'head'); breathPuff(R, hd.x, hd.y + a.s * 0.1, br, { dirx: 0.1, size: 1.3 }); }
  glowPx(R, R.W * 0.8, R.H * 0.3, R.W * 0.5, '#FFB080', 0.2);
  pondFg(R, { reeds: 4, reedX: 1.0, reedSide: 1, reedZ: -0.7 });
}
