// S19 - the BOY'S FALSE MEMORY: cold desaturated blue, grain, vignette. A small red-coated figure (Lily) walks across Mirror Pond in falling snow; the ice spiders into cracks and she drops on "gir gayi" (f1210-1217 = local 59-66). On f1212-1213 (local 61-62) the falling coat flickers TEAL: it is the BOY'S parka (the rewatch clue). Slow push-in 15% with a 2-frame stutter at the fall.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { pondBack, pondFront } from '../sets/pond.mjs';
import { snowfall } from '../lib/world.mjs';
import { CHARS } from '../assets/index.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, lerp, pathWalker, fidget } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'wide', main: 'lily' }], hour: () => 7.2, actHold: { lily: [[59, 80]] }, holdOk: [[59, 62]] };
const path = withHandheld(keyPath([{ t: 0, pos: [0.5, 0.9, 1.7], target: [0.1, 0.6, -2.2], lens: 30 }, { t: 1.95, pos: [0.4, 0.85, 1.25], target: [0.1, 0.6, -2.2], lens: 36 }, { t: 2.07, pos: [0.4, 0.85, 1.25], target: [0.1, 0.6, -2.2], lens: 36 }, { t: 2.7, pos: [0.35, 0.8, 0.95], target: [0.1, 0.55, -2.2], lens: 44, ease: 'out' }]), { amp: 0.004 });
const walk = pathWalker(CHARS.lily, [[0.95, -0.2], [0.15, -1.55]], { t0: 0, speed: 0.75, kind: 'walk' });
const FALL = 1.97, FX = 0.15, FZ = -1.55;
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.2, -0.5] });
  const t = R.t, f = R.f;
  pondBack(R, { cold: 1 });
  snowfall(R, { n: 130, speed: 0.55, depth: [0.8, 10], seed: 6 });
  const k = step(t, FALL - 0.2, FALL + 0.2);
  R.item([FX, 0, FZ], () => { // spider cracks + black hole in the ice
    const { ctx, cam } = R; if (k <= 0) return; ctx.save(); ctx.strokeStyle = 'rgba(235,245,255,0.85)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 11; i++) { const a = i * 0.57 + 0.3; let px = FX, pz = FZ; ctx.beginPath(); const p0 = cam.project(px, 0.01, pz); ctx.moveTo(p0.x, p0.y); for (let j = 1; j <= 3; j++) { px += Math.cos(a + 0.25 * Math.sin(i * j)) * 0.38 * k; pz += Math.sin(a + 0.25 * Math.sin(i * j)) * 0.38 * k; const p = cam.project(px, 0.01, pz); ctx.lineTo(p.x, p.y); } ctx.stroke(); }
    const hole = step(t, FALL, FALL + 0.12); ctx.fillStyle = 'rgba(8,14,34,0.92)'; ctx.beginPath(); for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI * 2, r = 0.34 * hole * (1 + 0.15 * Math.sin(i * 3)); const p = cam.project(FX + Math.cos(a) * r, 0.01, FZ + Math.sin(a) * r); if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); } ctx.fill(); ctx.restore(); });
  const st = (tt) => { const w = walk(tt), fall = step(tt, FALL, FALL + 0.3); const base = tt < FALL ? w : { ...w, at: [FX, 0, FZ] };
    return { ...base, ...(tt >= FALL ? { ...P.standArms(), armL: { a: 2.3 + 0.4 * Math.sin(tt * 30), b: 0.3, e: 0.3 }, armR: { a: 2.2 - 0.4 * Math.sin(tt * 30), b: 0.3, e: 0.3 }, hand: { L: 'open', R: 'open' }, lean: -0.5 * fall, sinkClip: tt > FALL + 0.08 ? 1.2 * (1 - step(tt, FALL + 0.08, FALL + 0.5)) : undefined, face: { mouth: 'bigO', open: 1, brow: 0.9, wide: 1 } } : { headYaw: -25 + 10 * Math.sin(tt * 1.5), sideLean: 0.03 * Math.sin(tt * 3), face: { mouth: 'smile', smile: 0.5, brow: 0.2 } }), noShadow: false }; };
  R.actor(f === 61 || f === 62 ? 'boy' : 'lily', st);
  R.flush();
  pondFront(R, { reeds: 10, reedX: 1.0, reedSide: 1, reedZ: 0.4 });
  snowfall(R, { n: 24, speed: 0.9, depth: [0.5, 2], seed: 7, size: 0.012, alpha: 0.75 });
}
