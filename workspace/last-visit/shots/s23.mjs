// S23 - CU insert, top-down 30 deg: a plate of chocolate-chip pancakes slides across the oilcloth: MOM pushes it to the BOY (the biggest stack goes to him first), he slides it to LILY, she slides it back; they trade twice and laugh. Butter melts. Hands are drawn paper hands that wrap the plate rim.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack, kitchenItems } from '../sets/interior.mjs';
import { step, lerp, paperHand, SKIN, fgBlob } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'insert' }], hour: () => 8.05, noSubject: true };
const path = withHandheld(keyPath([{ t: 0, pos: [0.0, 1.9, 0.4], target: [0.0, 0.76, -0.55], lens: 40 }, { t: 1.33, pos: [0.0, 1.82, 0.3], target: [0.0, 0.76, -0.55], lens: 40, ease: 'inOut' }]), { amp: 0.002 });
const PTS = [[0.2, -0.88, 'mom'], [0.2, -0.4, 'boy'], [-0.22, -0.4, 'lily'], [0.2, -0.4, 'boy'], [-0.22, -0.4, 'lily']];
const KEYS = [0.12, 0.42, 0.62, 0.9, 1.1]; // arrival times
function plateAt(t) { let i = 0; while (i < KEYS.length - 1 && t > KEYS[i + 1] - 0.2) i++; const a = PTS[i], b = PTS[Math.min(i + 1, PTS.length - 1)], u = i < KEYS.length - 1 ? step(t, KEYS[i + 1] - 0.3, KEYS[i + 1]) : 0; return { x: lerp(a[0], b[0], u), z: lerp(a[1], b[1], u), from: a[2], to: b[2], u, i }; }
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.6, -0.4] });
  const t = R.t, pl = plateAt(t);
  kitchenBack(R, { lamp: 1 });
  kitchenItems(R, { tableX: 0.2, tableZ: -0.5, tw: 1.5, td: 0.9, chairs: [], onTable: [(R2, tx, ty, tz) => { const { ctx, cam } = R2; const c = cam.project(pl.x, ty + 0.012, pl.z); if (!c.visible) return; const s = c.scale, sq = 0.5;
    ctx.fillStyle = 'rgba(60,40,30,0.28)'; ctx.beginPath(); ctx.ellipse(c.x + s * 0.02, c.y + s * 0.02, s * 0.16, s * 0.16 * sq, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(c.x, c.y, s * 0.15, s * 0.15 * sq, 0, 0, 7); ctx.fillStyle = '#F6EEDD'; ctx.fill(); ctx.strokeStyle = '#B9AE98'; ctx.lineWidth = 1.5; ctx.stroke();
    const big = pl.from === 'mom' || pl.to === 'boy' ? 5 : 4; for (let k = 0; k < big; k++) { const yy = c.y - s * (0.012 + k * 0.016); ctx.beginPath(); ctx.ellipse(c.x, yy, s * 0.12, s * 0.12 * sq, 0, 0, 7); ctx.fillStyle = k % 2 ? '#D9A55A' : '#CF9A4C'; ctx.fill(); ctx.strokeStyle = '#A87732'; ctx.lineWidth = 1.2; ctx.stroke(); }
    const ty0 = c.y - s * (0.012 + big * 0.016); ctx.fillStyle = '#4A2A1A'; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.arc(c.x + s * (-0.07 + 0.023 * k), ty0 + s * 0.01 * Math.sin(k * 2.3), s * 0.007, 0, 7); ctx.fill(); }
    const bw = s * 0.045 * (1 - 0.6 * step(t, 0.2, 1.3)); ctx.fillStyle = '#FFE48A'; ctx.beginPath(); ctx.ellipse(c.x, ty0, bw, bw * 0.55, 0, 0, 7); ctx.fill(); }] });
  R.flush();
  // hands: the sender pushes from behind the plate, the receiver's hand arrives to fan its fingers on the rim
  const pa = R.cam.project(pl.x, 0.78, pl.z), pb = R.cam.project(PTS[Math.min(pl.i + 1, 4)][0], 0.78, PTS[Math.min(pl.i + 1, 4)][1]);
  let dx = pb.x - pa.x, dy = pb.y - pa.y; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl; const ang = Math.atan2(dx, -dy);
  const tx = PTS[Math.min(pl.i + 1, 4)], who = (n) => SKIN[n];
  if (pl.u > 0.02 && pl.u < 0.98) { const wb = 0.2; paperHand(R, [pl.x - (tx[0] - PTS[pl.i][0]) * 0.0 - Math.sign(tx[0] - PTS[pl.i][0]) * wb, 0.8, pl.z - Math.sign(tx[1] - PTS[pl.i][1]) * wb], { ang, skin: who(PTS[pl.i][2]), size: 0.055, curl: 1 }); }
  paperHand(R, [tx[0] + (tx[0] === pl.x ? 0.2 : 0.2), 0.8, tx[1] + 0.1], { ang: -1.2, skin: who(tx[2]), size: 0.055, curl: 0.6 });
  fgBlob(R, (c, W, H) => { c.fillStyle = '#E9E3D6'; c.beginPath(); c.ellipse(W * 0.06, H * 0.95, W * 0.2, H * 0.07, 0, 0, 7); c.fill(); c.fillStyle = '#C9C2B2'; c.beginPath(); c.ellipse(W * 0.06, H * 0.9, W * 0.12, H * 0.025, 0, 0, 7); c.fill(); }, 8); // sugar bowl
}
