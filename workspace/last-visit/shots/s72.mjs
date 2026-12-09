// S72 - hands insert: fingertips dissolve into ember motes; he turns his palms; first speck on the hit (local f4), more on "ग़ायब".
import { framed, pond, pondFg, step, smooth, snowfall, sunSky, emberMotes, jointPx, dissolveHeld, bodyBox, glowPx, bump , liveActors } from './_helpers_c.mjs';
import * as P from '../lib/poses.mjs';
export const meta = { framing: [{ f0: 0, type: 'insert', main: 'boy' }], hour: () => 17.14 };
const AT = [0, 0, -1.6];
const path = framed({ at: [0, 0.8, -1.1], heightM: 0.34, from: 0, heightFrac: 0.8, lens: 85, azimuthDeg: 90, camHeight: 1.05, screenX: 0.5, screenY: 0.5 }, { at: [0, 0.8, -1.1], heightM: 0.34, from: 0, heightFrac: 0.86, lens: 85, azimuthDeg: 90, camHeight: 1.05, screenX: 0.5, screenY: 0.5 }, { dur: 1.5 });
const DL = { d: 0 }, DR = { d: 0 };
const fin = (D, side) => { D.origin = (o, s) => { const A = o.sk.arms[side].A.handPos || o.pr(o.sk.arms[side].wr); return { x: A.x + (A.ux || 0) * s * 0.07, y: A.y + (A.uy || 0) * s * 0.07 }; }; D.radius = (o, s) => s * 0.09; D.bbox = (o, s) => { const w = o.pr(o.sk.arms[side].wr); return { x: w.x - s * 0.15, y: w.y - s * 0.15, w: s * 0.3, h: s * 0.3 }; }; D.spread = 1.15; D.cell = 0.008; D.seed = side > 0 ? 4 : 9; };
export function render(R) {
  liveActors(R);
  R.useCam(path); R.setLight({ L: [0.3, -0.9], rimA: 1 }); sunSky(R, 2.5, 90);
  pond(R, {}); snowfall(R, { n: 40, depth: [0.4, 8], seed: 3 });
  const turn = smooth((R.t - 0.5) / 0.7), d = step(R.t, 0.13, 1.5);
  DL.d = d * 0.9; DR.d = Math.max(0, d - 0.15) * 0.9; fin(DL, 1); fin(DR, -1);
  const arm = (sd, th) => ({ a: 1.0, b: 0.35 * sd * 0 + 0.0, e: 1.55, w: th * 0.0 });
  const st = (t) => ({ at: AT, worldYaw: 0, ...P.standArms(), armL: { ikWorld: [0.2, 0.98 + 0.02 * Math.sin(t * 3), -1.12], pole: [0.6, -1, 0.2] }, armR: { ikWorld: [-0.2, 0.96 - 0.02 * Math.sin(t * 3), -1.12], pole: [-0.6, -1, 0.2] }, hand: { L: turn < 0.5 ? 'flat' : 'open', R: turn < 0.5 ? 'flat' : 'open' }, visit: 0.9, noShadow: true, face: { mouth: 'closed' } });
  R.actor('boy', st, { held: (c, o, s) => { dissolveHeld(DL)(c, o, s); const keepL = DL.pts; dissolveHeld(DR)(c, o, s); DL.pts = (keepL || []).concat(DR.pts || []); } });
  R.flush();
  const pts = DL.pts && DL.pts.length ? DL.pts : null, a = R.lastActor, hl = jointPx(a, 'wr', 1), hr = jointPx(a, 'wr', -1);
  if (hl) { glowPx(R, hl.x, hl.y, R.W * 0.35, '#FFB347', 0.5 * d + 0.15); glowPx(R, hr.x, hr.y, R.W * 0.35, '#FFB347', 0.5 * d + 0.15); }
  const k = R.t < 4 / 30 ? 0.05 : 0.35 + 0.65 * d;
  emberMotes(R, pts || [hl, hr].filter(Boolean), { k, n: 60, rise: 0.3, seed: 2, size: 1.3, spread: 0.7 });
  pondFg(R, { reeds: 4, reedX: 1.1, reedSide: 1, reedZ: -0.5 });
}
