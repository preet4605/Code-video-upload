// S17 - the BOY, first appearance, MCU at the frosted kitchen window: he has just drawn a smiley in the fog, turns to us on "barah" (local f5); the snow-drawn age chip "main - 12" pops at f1057 (local f7). Teal parka, mustard scarf, grey ear-flap hat kept on indoors.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack, WIN, KZ } from '../sets/interior.mjs';
import { chip } from '../lib/chips.mjs';
import * as P from '../lib/poses.mjs';
import { step, bump, fidget, lerp } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'boy' }], hour: () => 7.75 };
const path = withHandheld(keyPath([{ t: 0, pos: [0.52, 1.22, -0.55], target: [0.52, 1.2, -1.9], lens: 50 }, { t: 1.07, pos: [0.52, 1.22, -0.75], target: [0.52, 1.2, -1.9], lens: 50, ease: 'inOut' }]), { amp: 0.003 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.8, -0.3] });
  const t = R.t, SU = 0.66, SV = 0.55;
  kitchenBack(R, { fog: 0.85, wipes: [{ u: SU, v: SV, r: 0.3, fill: '#F4F8FC' }] });
  { // the smiley, drawn in the fog (fine bluish finger strokes)
    const { ctx } = R, c = R.cam.project(WIN.x0 + SU, WIN.y0 + SV, KZ + 0.02); if (c.visible) { const s = c.scale; ctx.save(); ctx.strokeStyle = 'rgba(70,100,150,0.85)'; ctx.lineWidth = Math.max(2, s * 0.022); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(c.x - s * 0.07, c.y - s * 0.05, s * 0.012, 0, 7); ctx.moveTo(c.x + s * 0.09, c.y - s * 0.05); ctx.arc(c.x + s * 0.07, c.y - s * 0.05, s * 0.012, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(c.x, c.y + s * 0.0, s * 0.11, 0.25, Math.PI - 0.25); ctx.stroke(); ctx.restore(); } }
  const turn = step(t, 0.0, 0.2);
  R.actor('boy', (tt) => ({ ...fidget(tt, 3, { arms: false, k: 1.0 }), at: [0.55, 0, -1.9], worldYaw: 140 * (1 - turn) - 6 * turn, ...P.standArms(), armR: { ikWorld: [lerp(0.38, 0.55, turn), 1.2, lerp(-2.35, -1.8, turn)], pole: [0.3, -1, 0.3] }, hand: { R: 'point', L: 'open' }, headYaw: lerp(-30, 4, turn) + 6 * Math.sin(tt * 3), headPitch: 0.06 * Math.sin(tt * 2.2), sideLean: 0.06 * Math.sin(tt * 2.9), bob: 0.006 * Math.sin(tt * 7), face: { mouth: turn > 0.5 ? 'smile' : 'closed', smile: turn > 0.5 ? 0.45 : 0.1, brow: 0.2, blush: 0.5, look: [0.1, 0] } }));
  R.flush();
  { const { ctx, W, H } = R; const g = ctx.createLinearGradient(0, 0, W * 0.16, 0); g.addColorStop(0, 'rgba(235,245,255,0.8)'); g.addColorStop(1, 'rgba(235,245,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W * 0.16, H); } // frosted-glass edge
  chip(R, 'मैं · 12', 0.5, 0.2, 1057, { hold: 20, size: 54 });
}
