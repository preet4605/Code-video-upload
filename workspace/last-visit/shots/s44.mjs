// S44 - run-back: the dolly backs ahead of the boy as he runs at us screaming her name; brush-lettered "लिली!" pops in the snow behind him on f2533 (local 17) and f2551 (local 35); he stumbles, saves himself, runs on; Lily a red speck beyond. 24-28 mm, handheld.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { streetScene } from '../sets/town.mjs';
import { footprints, walkPrints } from '../lib/footprints.mjs';
import { snowfall, plane } from '../lib/world.mjs';
import { kidRun, snowKick, bloom, snowTufts, fgBlob, step, bump, smooth, settle, BOY, LILY } from './_helpers_b.mjs';
import { gateFn } from './_helpers_b.mjs';
import { coolBehind } from './_helpers_b.mjs';
import { FONT_STACK } from '../lib/canvas.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'boy' }], hour: () => 16.25, get locomotion() { return [{ id: 'boy', fn: gateFn(run, V), t0: 0.2, t1: 1.9, speed: V }]; } };
const V = 3.6, pts = [[0.0, -3.0], [0.0, 20.0]];
const run = kidRun(BOY, pts, { t0: 0, speed: V, ramp: 0.01, startD: 0 });
const lily = kidRun(LILY, [[0.1, -10.0], [0.1, -60]], { t0: 0, speed: 3.4, ramp: 0.01 });
const boyP = walkPrints(pts, { t0: 0, speed: V, who: 'boy', step: 1.1 }).map((p) => ({ ...p, yaw: 0 }));
const bz = (t) => -3 + V * t;
const path = withHandheld((t) => { const z = bz(t); return { pos: [0.0, 0.95, z + 1.18], target: [0.0, 0.85, z], lens: 28 }; }, { amp: 0.008, rotDeg: 0.25 });
const shout = (t) => settle(t, 17 / 30, { freq: 3, zeta: 0.4 }) * 0 + bump(t, 0.6, 0.1) + bump(t, 1.17, 0.1);
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.05, -0.45], rimA: 1 });
  const t = R.t; streetScene(R, { lit: 0.75 }); coolBehind(R, { col: 'rgba(255,226,180,0.22)' });
  footprints(R, boyP, { y: 0 });
  // brush-lettered name in the snow behind him at each shout
  for (const [k, f] of [[0, 17], [1, 35]]) { if (R.f < f) continue; const age = (R.f - f) / 30, s = settle(age, 0, { freq: 3.4, zeta: 0.4 }), a = Math.max(0, 1 - Math.max(0, age - 0.5) / 0.4); if (a <= 0) continue; const z0 = bz(f / 30) - 2.4; plane(R, k ? 0.5 : -0.5, 0.05, z0, (c) => { c.globalAlpha = a; c.scale(0.9 * s, -0.9 * s); c.font = `bold 1.0px ${FONT_STACK}`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#FFB347'; c.lineWidth = 0.14; c.strokeText('लिली!', 0, 0); c.fillStyle = '#FFF1D6'; c.fillText('लिली!', 0, 0); c.globalAlpha = 1; }); }
  R.actor('lily', (tt) => ({ ...lily(tt), headYaw: 0 }));
  const stum = bump(t, 1.38, 0.2);
  R.actor('boy', (tt) => ({ ...run(tt), lean: (run(tt).lean || 0) + 0.45 * bump(tt, 1.38, 0.2), sideLean: 0.15 * bump(tt, 1.38, 0.2), face: { mouth: 'bigO', brow: 0.9, browUp: 0.7, blush: 0.4 }, headPitch: -0.12 * stum }));
  R.flush();
  snowKick(R, boyP, { dirX: 0, dirZ: 1, size: 0.07, n: 9 });
  bloom(R, { x: 0.5, y: 0.35, r: 0.8, a: 0.35 }); snowTufts(R, 0.7, 9); snowfall(R, { n: 30, depth: [0.8, 10], seed: 20 });
}
