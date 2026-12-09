// S74 - WIDE sun clock: boy and Lily in silhouette at the pond edge against the half-set sun behind the roofs; she looks at it and nods; embers lift. 17:15.
import { framed, pond, pondFg, step, smooth, snowfall, sunSky, sunDisc, rimSilhouette, emberMotes, silhouetteHeld, bump, glowPx , liveActors } from './_helpers_c.mjs';
import * as P from '../lib/poses.mjs';
export const meta = { framing: [{ f0: 0, type: 'wide', main: 'boy' }], hour: () => 17.15 };
const C = [0, 0, -2.0];
const path = framed({ at: C, heightM: 1.6, from: 0, heightFrac: 0.4, lens: 35, azimuthDeg: 90, camHeight: 0.5, screenX: 0.5, screenY: 0.66 }, { at: C, heightM: 1.6, from: 0, heightFrac: 0.44, lens: 35, azimuthDeg: 90, camHeight: 0.52, screenX: 0.5, screenY: 0.66 }, { dur: 1.7 });
export function render(R) {
  liveActors(R);
  R.useCam(path); R.setLight({ L: [0, -1], rimA: 1, keyA: 0, shadowA: 0.2 }); sunSky(R, 1.6 - 0.25 * R.t / 1.7, 90);
  pond(R, {}); sunDisc(R, { x: 0.5, y: 0.57 + 0.03 * R.t, r: 0.13, clipY: 0.62 }); snowfall(R, { n: 40, depth: [1, 14], seed: 31 });
  const nod = bump(R.t, 1.1, 0.25) + 0.0, look = step(R.t, 0.2, 0.7);
  R.actor('lily', (t) => ({ at: [0.4, 0, -1.9], worldYaw: -40, ...P.standArms(), headYaw: -20, headPitch: -0.2 * look + 0.25 * nod, visit: 0, face: { mouth: 'closed', brow: 0.3 }, armL: { a: 0.2, b: 0.1, e: 0.5 }, armR: { a: 0.2, b: 0.1, e: 0.5 } }), { ice: 0, held: rimSilhouette(1, { base: 'rgba(70,54,112,0.7)', rim: 'rgba(255,190,100,0.9)' }) });
  R.actor('boy', (t) => ({ at: [-0.4, 0, -1.9], worldYaw: 40, ...P.standArms(), headYaw: 15, visit: 1, face: { mouth: 'smile', brow: 0.3 } }), { held: rimSilhouette(1, { base: 'rgba(70,54,112,0.7)', rim: 'rgba(255,190,100,0.9)' }) });
  R.flush();
  emberMotes(R, { x: R.W * 0.2, y: R.H * 0.45, w: R.W * 0.25, h: R.H * 0.25 }, { k: 0.9, n: 34, rise: 0.25, seed: 14 });
  pondFg(R, { reeds: 7, reedX: -1.0, reedSide: -1, reedZ: -0.6 });
  // bare branch at top
  const { ctx, W, H } = R; ctx.save(); ctx.strokeStyle = '#2c2148'; ctx.lineWidth = W * 0.012; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(W * 0.62, -4); ctx.quadraticCurveTo(W * 0.78, H * 0.04, W * 1.02, H * 0.07); ctx.moveTo(W * 0.8, H * 0.03); ctx.lineTo(W * 0.92, H * 0.0); ctx.stroke(); ctx.restore();
}
