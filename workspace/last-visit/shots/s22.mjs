// S22 - MS at the stove: MOM flips a pancake in a high arc; steam; a chocolate-chip smiley on the top pancake of the stack. She swipes an eye with her wrist and smiles at the kids. Low 3/4, slight orbit, steam wafts across the lens.
import { orbitPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack } from '../sets/interior.mjs';
import { box } from '../lib/world.mjs';
import { smoke } from '../lib/world.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, lerp, fidget, fgBlob } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'ms', main: 'mom' }], hour: () => 8.0 };
const path = withHandheld(orbitPath({ center: [-0.6, 1.0, -1.9], radius: 2.6, height: 0.95, a0: -10, a1: 4, t0: 0, t1: 1.93, lens: 35, ease: 'inOut' }), { amp: 0.004 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.6, -0.4] });
  kitchenBack(R, { lamp: 1 });
  const t = R.t, fl = (t - 0.55) / 0.62, up = fl > 0 && fl < 1 ? Math.sin(fl * Math.PI) : 0, snap = bump(t, 0.55, 0.12), wipe = bump(t, 1.5, 0.28);
  R.item([-0.9, 0, -2.2], () => { const { ctx, cam } = R;
    box(R, -0.9, 0, -2.15, 1.0, 0.9, 0.62, { front: '#8A8F96', top: '#4A4C52', side: '#6E737A' });
    box(R, -1.75, 0, -2.15, 0.7, 0.9, 0.62, { front: '#B98C5A', top: '#D9B88A', side: '#9A724A' });
    const E = (x, y, z, rx, ry, col, ln) => { const p = cam.project(x, y, z); if (!p.visible) return; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.scale * rx, p.scale * ry, 0, 0, 7); ctx.fillStyle = col; ctx.fill(); if (ln) { ctx.strokeStyle = ln; ctx.lineWidth = Math.max(1.5, p.scale * 0.008); ctx.stroke(); } };
    E(-0.9, 0.915, -2.1, 0.19, 0.06, '#2A2C32', '#15161A'); const fy = 0.93 + 0.7 * up; E(-0.9 + 0.05 * Math.sin(fl * 3), fy, -2.1, 0.15, 0.04 + 0.03 * up, '#E2B36A', '#B27C3A'); // pancake in the arc
    const hp = cam.project(-0.62, 0.93, -2.0), hq = cam.project(-0.42, 0.93, -1.95); ctx.strokeStyle = '#1A1A1E'; ctx.lineWidth = Math.max(3, hp.scale * 0.025); ctx.beginPath(); ctx.moveTo(hp.x, hp.y); ctx.lineTo(hq.x, hq.y); ctx.stroke(); // pan handle
    E(-1.75, 0.93, -2.1, 0.17, 0.05, '#F3EADB', '#B9AE98'); for (let i = 0; i < 4; i++) E(-1.75, 0.95 + i * 0.03, -2.1, 0.14, 0.04, '#D9A55A', '#A87732'); // plate + stack
    const tp = cam.project(-1.75, 1.05, -2.1); if (tp.visible) { ctx.fillStyle = '#4A2A1A'; for (const [dx, dy, r] of [[-0.05, -0.012, 0.012], [0.05, -0.012, 0.012]]) { ctx.beginPath(); ctx.arc(tp.x + dx * tp.scale, tp.y + dy * tp.scale, r * tp.scale, 0, 7); ctx.fill(); } ctx.strokeStyle = '#4A2A1A'; ctx.lineWidth = Math.max(1.5, tp.scale * 0.008); ctx.beginPath(); ctx.arc(tp.x, tp.y - 0.015 * tp.scale, 0.05 * tp.scale, 0.3, Math.PI - 0.3); ctx.stroke(); } // choc-chip smiley
    smoke(R, -0.9, 1.0, -2.1, { h: 0.9, w: 0.12, alpha: 0.45, n: 5, rise: 0.5, lean: 0.2 }); });
  R.actor('mom', (tt) => ({ ...fidget(tt, 2, { arms: false, k: 0.9 }), at: [-0.3, 0, -1.9], worldYaw: 25, ...P.standArms(), armR: { ikWorld: [-0.62, 1.0 + 0.2 * snap, -1.95], pole: [0.5, -1, 0.2] }, hand: { R: 'hold', L: 'flat' }, ...(wipe > 0.05 ? { armL: { a: 1.4, b: -0.1, e: 2.25 } } : {}), lean: 0.05 + 0.05 * snap, sideLean: 0.06 * Math.sin(tt * 4) + 0.05 * snap, headYaw: -15 + 20 * step(tt, 1.0, 1.3) + 5 * Math.sin(tt * 3), headRoll: 0.06 * Math.sin(tt * 5), face: tt < 1.2 ? { mouth: 'smile', smile: 0.7, open: 0.2 + 0.4 * bump(tt, 1.15, 0.15), brow: 0.4, blush: 0.5 } : { mouth: 'smile', smile: 0.9, brow: 0.6, tear: 0.7 * (1 - wipe), blush: 0.6 } }));
  R.flush();
  fgBlob(R, (c, W, H) => { for (let i = 0; i < 5; i++) { const ph = (R.t * 0.55 + i / 5) % 1; c.fillStyle = `rgba(248,250,255,${0.34 * (1 - ph)})`; c.beginPath(); c.arc(W * (0.8 - ph * 0.5 + 0.05 * i), H * (0.78 - ph * 0.35), W * (0.07 + ph * 0.12), 0, 7); c.fill(); } }, 10);
}
