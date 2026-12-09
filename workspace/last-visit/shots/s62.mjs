// S62 - INSERT (recap) "Mirrors,": the hall mirror under its floral sheet, wind-lifted for a few frames: the glass behind shows an empty hall; thin amber truth-outline on the cloth. Hall lamp.
import { keyPath, withHandheld, smooth, bump, step } from './_helpers_c.mjs';
import { hallBack, MIRROR } from '../sets/interior.mjs';
import { glowAt, rectOn } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'insert' }], noSubject: true, hour: () => 7.8 };
const path = withHandheld(keyPath([{ t: 0, pos: [-0.9, 1.36, -3.7], target: [0.93, 1.3, -3.15], lens: 30 }, { t: 0.77, pos: [-0.85, 1.36, -3.55], target: [0.93, 1.3, -3.15], lens: 30, ease: 'out' }]), { amp: 0.003 });
export function render(R) {
  R.useCam(path); const f = R.f;
  const lift = bump(f, 9, 6), cover = 1 - 0.7 * lift;
  hallBack(R, { sheet: cover, strip: lift, sheetT: R.t });
  // amber truth outline on the cloth (thin, pulsing)
  const a = 0.35 + 0.35 * lift; const { ctx } = R; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,179,71,${a})`; ctx.lineWidth = Math.max(1.5, R.W * 0.006); ctx.beginPath(); const P = [[0.93, MIRROR.y1 + 0.08, -MIRROR.z1 - 0.05], [0.93, MIRROR.y1 + 0.08, -MIRROR.z0 + 0.05], [0.93, MIRROR.y1 + 0.08 - (MIRROR.y1 - MIRROR.y0 + 0.15) * cover, -MIRROR.z0 + 0.05], [0.93, MIRROR.y1 + 0.08 - (MIRROR.y1 - MIRROR.y0 + 0.15) * cover, -MIRROR.z1 - 0.05]]; let on = false; for (const p of P) { const q = R.cam.project(p[0], p[1], p[2]); if (!q.visible) continue; if (!on) { ctx.moveTo(q.x, q.y); on = true; } else ctx.lineTo(q.x, q.y); } ctx.closePath(); ctx.stroke(); ctx.restore();
  glowAt(R, 0, 2.3, -3.2, 1.8, '#FFC878', 0.35);
}
