// S81 - CU Lily 2.9 s: a laugh breaks (local f25 = f4263), then her mouth crumples into a cry at "रो" (f4294 = local 56), both overlapping; tears, hiccup, wipe; breath fogs. Last gold on her face.
import { framed, pond, pondFg, step, smooth, snowfall, sunSky, eyePx, wetEye, tearDrop, bump, glowPx, breathPuff, jointPx, emberMotes, liveActors, duskVignette } from './_helpers_c.mjs';
import * as P from '../lib/poses.mjs';
import { CHARS } from '../assets/index.mjs';
import { bgFocus } from '../lib/world.mjs';
export const meta = { framing: [{ f0: 0, type: 'cu', main: 'lily' }], hour: () => 17.3 };
const AT = [0, 0, -1.9];
const path = framed({ at: AT, heightM: 0.62, from: 0.72, heightFrac: 0.82, lens: 85, azimuthDeg: 86, camHeight: 1.0, screenX: 0.5, screenY: 0.37 }, { at: AT, heightM: 0.62, from: 0.72, heightFrac: 0.90, lens: 85, azimuthDeg: 90, camHeight: 1.0, screenX: 0.5, screenY: 0.37 }, { dur: 2.9, ease: 'inOut' });
export function render(R) {
  liveActors(R);
  R.useCam(path); R.setLight({ L: [0.55, -0.5], keyA: 0.2 }); sunSky(R, 0.3, 92);
  pond(R, {}); bgFocus(R, { blur: 3, dim: 0.45, tint: '#FFF3DC' }); snowfall(R, { n: 40, depth: [0.5, 8], seed: 101 });
  const f = R.f, laugh = step(f, 25, 31), cry = step(f, 56, 66), hic = bump(f, 70, 3) + bump(f, 78, 3), shake = Math.sin(R.t * 26) * (laugh * (1 - cry) * 0.7 + cry * 0.5), wipe = step(f, 74, 80) * (1 - step(f, 82, 86));
  R.actor('lily', (t) => ({ at: AT, worldYaw: 4, ...P.standArms(), armR: wipe > 0.01 ? { ikWorld: [0.03, 1.0 - 0.06 * (1 - wipe), -1.75], pole: [0.8, -0.6, 0.2] } : { a: 0.2, b: 0.1, e: 0.5 }, hand: { R: 'mitten' }, headPitch: -0.06 * laugh + 0.1 * cry + 0.04 * hic, headRoll: 0.06 * Math.sin(t * 5) * laugh, bob: 0.007 * shake + 0.004 * hic, face: { mouth: cry > 0.5 ? 'whimper' : laugh > 0.3 ? 'grin' : 'smile', brow: 0.9 * cry + 0.1, browUp: 0.2 * laugh * (1 - cry), blush: 0.9, blink: laugh > 0.3 ? 0.85 : undefined, look: [0, -0.1] } }), { ice: 0 });
  R.flush();
  const a = R.lastActor; if (a) { const sp = CHARS.lily, e1 = eyePx(a, sp, 1), e2 = eyePx(a, sp, -1); wetEye(R, e1, step(f, 20, 40)); wetEye(R, e2, step(f, 20, 40)); tearDrop(R, e1, (f - 45) / 40, { side: 1 }); tearDrop(R, e2, (f - 52) / 40, { side: -1 }); tearDrop(R, e1, (f - 75) / 40, { side: 1 }); const hd = jointPx(a, 'head'); breathPuff(R, hd.x, hd.y + a.s * 0.13, (f % 30) / 30, { dirx: 0.15, size: 1.3, a: 0.45 }); if (f > 25 && f < 50) { const { ctx } = R; ctx.save(); ctx.strokeStyle = 'rgba(210,235,255,0.8)'; ctx.lineWidth = R.W * 0.004; const u = (f - 25) / 25; ctx.beginPath(); ctx.arc(hd.x + a.s * 0.26, hd.y + a.s * 0.1 - u * a.s * 0.25, R.W * 0.02, 0, 7); ctx.stroke(); ctx.restore(); } }
  glowPx(R, R.W * 0.9, R.H * 0.3, R.W * 0.5, '#FFB080', 0.2 * (1 - R.f / 86));
  pondFg(R, { reeds: 3, reedX: 1.0, reedSide: 1, reedZ: -0.6 });
}
