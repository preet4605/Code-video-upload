// S63 - INSERT (recap) "pancakes,": top-down on the pancake stack; a tear from above lands on the top one and spreads; Mom's hand trembles above. Warm window, static.
import { keyPath, withHandheld, smooth, bump, step, hash } from './_helpers_c.mjs';
import { kitchenBack, kitchenItems } from '../sets/interior.mjs';
export const meta = { framing: [{ f0: 0, type: 'insert' }], noSubject: true, hour: () => 7.8 };
const path = keyPath([{ t: 0, pos: [0.2, 2.1, -0.38], target: [0.2, 0.76, -0.5], lens: 48 }, { t: 0.9, pos: [0.2, 2.1, -0.38], target: [0.2, 0.76, -0.5], lens: 48 }]);
export function render(R) {
  R.useCam(path); const { ctx, W, H, cam, t, f } = R;
  kitchenBack(R, { lamp: 1 }); kitchenItems(R, { tableX: 0.2, tableZ: -0.5, tw: 1.5, td: 1.0, chairs: [], onTable: [] }); R.flush();
  const c = cam.project(0.2, 0.78, -0.5), s = c.scale;
  ctx.save();
  // plate shadow + plate
  ctx.fillStyle = 'rgba(30,40,90,0.25)'; ctx.beginPath(); ctx.ellipse(c.x + s * 0.03, c.y + s * 0.04, s * 0.2, s * 0.2, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#F3EADB'; ctx.strokeStyle = '#B9AB92'; ctx.lineWidth = W * 0.004; ctx.beginPath(); ctx.arc(c.x, c.y, s * 0.2, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(c.x, c.y, s * 0.15, 0, 7); ctx.stroke();
  // pancake stack (offset circles, darker toward the bottom)
  for (let i = 0; i < 5; i++) { const ox = (hash(i, 1) - 0.5) * s * 0.02, oy = -i * s * 0.006 + (hash(i, 2) - 0.5) * s * 0.01; ctx.fillStyle = ['#B9763A', '#C98846', '#D49A52', '#DDA95E', '#E2B26A'][i]; ctx.strokeStyle = '#8A5628'; ctx.lineWidth = W * 0.003; ctx.beginPath(); ctx.arc(c.x + ox, c.y + oy, s * (0.125 - i * 0.002), 0, 7); ctx.fill(); ctx.stroke(); }
  // syrup + butter
  ctx.fillStyle = 'rgba(150,70,20,0.55)'; ctx.beginPath(); ctx.ellipse(c.x, c.y - s * 0.03, s * 0.09, s * 0.075, 0.3, 0, 7); ctx.fill(); ctx.fillStyle = '#FFE59A'; ctx.beginPath(); ctx.roundRect(c.x - s * 0.03, c.y - s * 0.05, s * 0.06, s * 0.05, 3); ctx.fill();
  // tear: falls from above (scale grows toward camera), lands at f10, spreads
  const land = 10, fall = Math.min(1, f / land);
  if (f < land) { const r = s * (0.02 + 0.016 * (1 - fall)), y = c.y - s * 0.05 - (1 - fall * fall) * s * 0.9 * 0; ctx.fillStyle = 'rgba(205,232,255,0.95)'; ctx.beginPath(); ctx.ellipse(c.x + s * 0.01, c.y - s * 0.05, r * (1.5 - fall), r * (1.5 - fall) * 1.3, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(30,40,90,0.3)'; ctx.beginPath(); ctx.ellipse(c.x + s * 0.01 + s * 0.02 * (1 - fall), c.y - s * 0.05 + s * 0.03 * (1 - fall), r, r * 0.7, 0, 0, 7); ctx.fill(); }
  else { const u = Math.min(1, (f - land) / 10); ctx.fillStyle = 'rgba(255,238,200,0.55)'; ctx.beginPath(); ctx.ellipse(c.x + s * 0.01, c.y - s * 0.05, s * (0.02 + 0.05 * u), s * (0.016 + 0.04 * u), 0, 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; ctx.lineWidth = W * 0.004; ctx.beginPath(); ctx.ellipse(c.x + s * 0.01, c.y - s * 0.05, s * (0.03 + 0.08 * u), s * (0.024 + 0.065 * u), 0, 0, 7); ctx.stroke(); }
  // Mom's hand above the stack, trembling (top-down: a hand with a flour thumb and a bangle)
  const tx = Math.sin(t * 38) * s * 0.006, ty = Math.cos(t * 31) * s * 0.005, hx = c.x + s * 0.2 + tx, hy = c.y - s * 0.2 + ty;
  ctx.translate(hx, hy); ctx.rotate(-0.7); ctx.fillStyle = 'rgba(30,40,90,0.22)'; ctx.beginPath(); ctx.ellipse(s * 0.03, s * 0.05, s * 0.07, s * 0.1, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#E0A987'; ctx.strokeStyle = '#B07E60'; ctx.lineWidth = W * 0.003; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.06, s * 0.085, 0, 0, 7); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.roundRect(-s * 0.055 + i * s * 0.03, -s * 0.17, s * 0.026, s * 0.12, s * 0.013); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.roundRect(-s * 0.1, -s * 0.07, s * 0.05, s * 0.09, s * 0.02); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(-s * 0.082, -s * 0.07, s * 0.018, s * 0.013, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = '#E3C06A'; ctx.lineWidth = W * 0.008; ctx.beginPath(); ctx.ellipse(0, s * 0.09, s * 0.06, s * 0.022, 0, 0, 7); ctx.stroke(); ctx.fillStyle = '#7A3E65'; ctx.beginPath(); ctx.rect(-s * 0.07, s * 0.1, s * 0.14, s * 0.2); ctx.fill();
  ctx.restore();
}
