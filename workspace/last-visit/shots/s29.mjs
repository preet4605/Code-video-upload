// S29 - INSERT top-down: his hands snatch a newspaper off the table; for 4 frames (local f5-8 = f1704-1708) the page lifts to the lens and we read "THIN ICE, MIRROR POND" and a small school photo of a boy in an ear-flap hat; his thumb covers it; he folds the paper and stuffs it under a cushion. Outside those frames the paper shows its back page only.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack, kitchenItems } from '../sets/interior.mjs';
import { quad, box } from '../lib/world.mjs';
import { FONT_STACK } from '../lib/canvas.mjs';
import { step, bump, lerp, paperHand, SKIN, fgBlob } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'insert' }], hour: () => 9.2, noSubject: true };
const path = withHandheld(keyPath([{ t: 0, pos: [0.1, 1.55, 0.5], target: [0.1, 0.76, -0.55], lens: 45 }, { t: 1.33, pos: [0.15, 1.5, 0.4], target: [0.15, 0.76, -0.55], lens: 45, ease: 'inOut' }]), { amp: 0.002 });
const REVEAL = [5 / 30, 9 / 30];
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.6, -0.4] });
  const t = R.t, f = R.f, reveal = f >= 5 && f <= 8, stuff = step(t, 0.75, 1.15), snatch = step(t, 0.0, 0.16);
  kitchenBack(R, { lamp: 1 });
  let px = lerp(0.12, 0.2, snatch) + 0.38 * stuff, pz = lerp(-0.55, -0.45, snatch) - 0.35 * stuff;
  kitchenItems(R, { tableX: 0.2, tableZ: -0.5, tw: 1.5, td: 0.9, chairs: [], onTable: [(R2, tx, ty, tz) => {
    box(R2, 0.78, ty + 0.0, -0.92, 0.5, 0.1, 0.3, { front: '#7C8EA6', top: '#8EA0B8', side: '#6A7C92' }); // the cushion at the table end
    if (reveal) return; const k = 1 - 0.55 * stuff, w = 0.17 * k, d = 0.24 * k, y = ty + 0.004 + 0.07 * bump(t, 0.3, 0.3);
    quad(R2, [[px - w, y, pz - d], [px + w, y, pz - d], [px + w, y, pz + d], [px - w, y, pz + d]], '#E9E1CF', { edge: '#8A8272' });
    for (let i = 0; i < 7; i++) quad(R2, [[px - w + 0.02, y + 0.001, pz - d + 0.04 + i * (2 * d - 0.08) / 7], [px + w - 0.02, y + 0.001, pz - d + 0.04 + i * (2 * d - 0.08) / 7], [px + w - 0.02, y + 0.001, pz - d + 0.04 + i * (2 * d - 0.08) / 7 + 0.012], [px - w + 0.02, y + 0.001, pz - d + 0.04 + i * (2 * d - 0.08) / 7 + 0.012]], 'rgba(70,64,56,0.5)');
    box(R2, 0.78, ty + 0.1, -0.92, 0.5, 0.06, 0.3, { front: '#7C8EA6', top: '#8EA0B8', side: '#6A7C92' }); }] });
  R.flush();
  const { ctx, W, H } = R, SK = SKIN.boy;
  if (reveal) { // the page lifted to the lens, front page
    const k = W / 540; ctx.save(); ctx.translate(W * 0.5, H * 0.42); ctx.rotate(-0.05); const pw = W * 0.74, ph = H * 0.52;
    ctx.fillStyle = 'rgba(30,20,20,0.35)'; ctx.fillRect(-pw / 2 + 8 * k, -ph / 2 + 10 * k, pw, ph); ctx.fillStyle = '#EFE8D6'; ctx.fillRect(-pw / 2, -ph / 2, pw, ph); ctx.strokeStyle = '#8A8272'; ctx.lineWidth = 2 * k; ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);
    ctx.fillStyle = '#1C1A18'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${34 * k}px ${FONT_STACK}`; ctx.fillText('THE VALLEY NEWS', 0, -ph * 0.42); ctx.fillRect(-pw * 0.46, -ph * 0.36, pw * 0.92, 3 * k);
    ctx.font = `900 ${50 * k}px ${FONT_STACK}`; ctx.fillText('THIN ICE,', 0, -ph * 0.24); ctx.fillText('MIRROR POND', 0, -ph * 0.1);
    const fx = -pw * 0.3, fy = ph * 0.2, fs = pw * 0.3; ctx.fillStyle = '#C9C4B6'; ctx.fillRect(fx - fs / 2, fy - fs / 2, fs, fs); // the school photo, b/w
    ctx.fillStyle = '#8E8A80'; ctx.beginPath(); ctx.arc(fx, fy + fs * 0.05, fs * 0.28, 0, 7); ctx.fill(); ctx.fillStyle = '#5E5B54'; ctx.beginPath(); ctx.moveTo(fx - fs * 0.3, fy - fs * 0.05); ctx.quadraticCurveTo(fx, fy - fs * 0.5, fx + fs * 0.3, fy - fs * 0.05); ctx.lineTo(fx + fs * 0.3, fy + fs * 0.02); ctx.lineTo(fx - fs * 0.3, fy + fs * 0.02); ctx.fill(); ctx.fillRect(fx - fs * 0.38, fy - fs * 0.08, fs * 0.12, fs * 0.3); ctx.fillRect(fx + fs * 0.26, fy - fs * 0.08, fs * 0.12, fs * 0.3); // ear-flap hat
    ctx.strokeStyle = '#8E8A80'; ctx.lineWidth = 2 * k; ctx.strokeRect(fx - fs / 2, fy - fs / 2, fs, fs);
    ctx.fillStyle = '#3A3630'; for (let i = 0; i < 7; i++) ctx.fillRect(-pw * 0.1, ph * 0.04 + i * ph * 0.07, pw * 0.52, 4 * k); ctx.restore();
  }
  const th = step(t, 0.28, 0.4) * (1 - step(t, 0.6, 0.75)); // thumb covers the photo
  paperHand(R, [px - 0.2, 0.8, pz + 0.12], { ang: 0.9, skin: SK, size: 0.05, curl: 1 }); paperHand(R, [px + 0.2, 0.8, pz + 0.12], { ang: -0.9, skin: SK, size: 0.05, curl: 1 });
  if (th > 0.02 && !reveal) { ctx.save(); ctx.globalAlpha = th; ctx.fillStyle = SK; ctx.strokeStyle = '#B98A68'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(W * 0.35, H * 0.52, W * 0.07, W * 0.11, 0.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  fgBlob(R, (c, W2, H2) => { c.fillStyle = '#E9E3D6'; c.beginPath(); c.roundRect(W2 * 0.0, H2 * 0.86, W2 * 0.2, H2 * 0.14, 14); c.fill(); c.strokeStyle = '#B9AE98'; c.lineWidth = 6; c.stroke(); }, 8); // mug
}
