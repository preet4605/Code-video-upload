// S83 - MS: Lily alone at the edge; embers fade overhead; she wipes her tears, lowers her arms, turns and walks away; camera dollies back 5% with her. Blue hour, violet sky, last warm embers.
import { framed, pond, pondFg, step, smooth, snowfall, sunSky, emberMotes, eyePx, wetEye, bump, glowPx, jointPx , liveActors } from './_helpers_c.mjs';
import { pathWalker, blendPose as bp } from '../lib/acting.mjs';
import * as P from '../lib/poses.mjs';
import { CHARS } from '../assets/index.mjs';
import { bgFocus } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'lily' }], hour: (t) => 17.62 + 0.15 * t / 1.77 };
const AT = [0, 0, -1.9];
const path = framed({ at: AT, heightM: 1.3, from: 0, heightFrac: 0.66, lens: 40, azimuthDeg: 90, camHeight: 0.8, screenX: 0.5, screenY: 0.58 }, { at: AT, heightM: 1.3, from: 0, heightFrac: 0.62, lens: 40, azimuthDeg: 92, camHeight: 0.82, screenX: 0.52, screenY: 0.58 }, { dur: 1.77, ease: 'inOut' });
const walk = pathWalker(CHARS.lily, [[0, -1.9], [0.5, -2.3], [1.6, -3.1]], { t0: 1.15, speed: 0.55, kind: 'walk', start: 8, ramp: 0.3, idle: () => ({}) });
export function render(R) {
  liveActors(R);
  R.useCam(path); R.setLight({ L: [0.3, -0.9], rimA: 0.7, keyA: 0.05 }); R.sky = { ...R.sky, el: -8 };
  pond(R, {}); bgFocus(R, { blur: 2, dim: 0.35, tint: '#FFF3DC' }); snowfall(R, { n: 40, depth: [1, 12], seed: 121 });
  const wipe = step(R.t, 0.3, 0.55) * (1 - step(R.t, 0.85, 1.05)), ph = R.t * 16, look = bump(R.t, 0.15, 0.3);
  R.actor('lily', (t) => { const w = walk(t), moving = t > 1.15; const idle = { ...P.standArms(), armL: { a: 0.2, b: 0.1, e: 0.4 }, armR: wipe > 0.02 ? { ikWorld: [0.02 + 0.07 * Math.sin(ph) * wipe, 0.98, -1.74], pole: [0.8, -0.6, 0.2] } : { a: 0.15, b: 0.1, e: 0.3 }, hand: { R: 'mitten' }, headPitch: -0.25 * look + 0.1 * smooth(t / 1.0), face: { mouth: 'tremble', brow: 0.9, blush: 0.8, look: [0, -0.5 * look], tear: 0.5 * (1 - wipe) } };
    return moving ? { ...w, face: { mouth: 'closed', brow: 0.6, blush: 0.6, look: [0.3, 0] }, visit: 0 } : { ...idle, at: AT, worldYaw: 8 + 25 * smooth((t - 0.9) / 0.35), visit: 0 }; }, { ice: 0 });
  R.flush();
  const a = R.lastActor; if (a && R.t < 1.1) { for (const sd of [-1, 1]) wetEye(R, eyePx(a, CHARS.lily, sd), 0.9 * (1 - wipe)); }
  emberMotes(R, { x: R.W * 0.25, y: R.H * 0.25, w: R.W * 0.5, h: R.H * 0.25 }, { k: 1 - R.t / 1.77, n: 30, rise: 0.12, seed: 33 });
  pondFg(R, { reeds: 8, reedX: -1.0, reedSide: -1, reedZ: -0.6 });
}
