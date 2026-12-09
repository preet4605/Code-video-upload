// S82 - WIDE vanish (LB3 f4324-4396): the sun slips below the roofs; the pair stand in silhouette in the hug; the last sliver goes at local f57 (f4381); the boy's silhouette lifts into embers from the shoulders up and drifts away; Lily's arms close on air; soft 6f white bloom, no impact. Slow pull-back 10%.
import { framed, pond, pondFg, step, smooth, snowfall, sunSky, hugStates, emberMotes, lbCurve, glowPx, PZ, silhouetteHeld, dissolveHeld, bodyBox, bloom, bump, hash } from './_helpers_c.mjs';
export const meta = { framing: [{ f0: 0, type: 'wide', main: 'lily' }], hour: (t) => 17.26 + 0.36 * smooth(t / 2.4), letterbox: lbCurve(0, 8, 999, 1000) };
const C = [0, 0, PZ];
const path = framed({ at: C, heightM: 1.3, from: 0, heightFrac: 0.48, lens: 35, azimuthDeg: 104, camHeight: 0.45, screenX: 0.5, screenY: 0.7 }, { at: C, heightM: 1.3, from: 0, heightFrac: 0.44, lens: 35, azimuthDeg: 104, camHeight: 0.47, screenX: 0.5, screenY: 0.7 }, { dur: 2.4, ease: 'inOut' });
const D = { d: 0 };
export function render(R) {
  const f = R.f, V = step(f, 57, 82);          // vanish progress after the last sliver
  R.useCam(path); R.setLight({ L: [0, -1], rimA: 1, keyA: 0, shadowA: 0.15 });
  sunSky(R, 1.4 - 2.6 * smooth(f / 62), 102); pond(R, {}); snowfall(R, { n: 40, depth: [1, 14], seed: 111 });
  const gone = V >= 0.995, arms = step(f, 66, 84);
  D.d = V; D.origin = (o) => o.pr(o.sk.neckBase); D.radius = (o, s) => s * 0.45; D.bbox = (o, s) => bodyBox(o, s, 1.3); D.aspect = 1; D.spread = 0.9; D.cell = 0.012;
  const hug = hugStates({ u: (t) => 1 - 0.55 * smooth((f - 66) / 14), shake: (t) => Math.sin(t * 20) * 0.5, boyVisit: () => 1 });
  const held = (c, o, s) => { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(52,30,78,0.88)'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); dissolveHeld(D)(c, o, s); };
  const lilyS = (t) => { const s = hug.lily(t); return f > 64 ? { ...s, armL: { a: 0.95 + 0.3 * arms, b: 0.1, e: 1.0 }, armR: { a: 0.95 + 0.3 * arms, b: 0.1, e: 1.0 }, lean: s.lean * (1 - arms) + 0.05, headPitch: 0.3 - 0.45 * arms } : s; };
  if (!gone) R.actor('boy', hug.boy, { held });
  R.actor('lily', lilyS, { ice: 0, held: (c) => { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(52,30,78,0.88)'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); } });
  R.flush();
  // embers drifting up and away on the wind from where the boy was
  const bx = R.W * 0.44, by = R.H * 0.55;
  if (V > 0) { const src = D.pts && D.pts.length ? D.pts : [{ x: bx, y: by }]; emberMotes(R, src, { k: Math.min(1, V * 1.4) * (gone ? 0.9 : 1), n: 110, rise: 0.55, seed: 21, size: 1.6, spread: 2.5, t0: 57 / 30 }); }
  else emberMotes(R, [{ x: bx, y: R.H * 0.5 }], { k: 0.5, n: 20, rise: 0.2, seed: 22 });
  // soft white bloom over 6 frames
  bloom(R, f >= 57 && f < 63 ? Math.sin(((f - 57) / 6) * Math.PI) * 0.45 : 0);
  pondFg(R, { reeds: 7, reedX: -1.0, reedSide: -1, reedZ: -0.6 });
  const { ctx, W, H } = R; ctx.save(); ctx.strokeStyle = '#2c2148'; ctx.lineWidth = W * 0.014; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(W * 0.55, -4); ctx.quadraticCurveTo(W * 0.78, H * 0.05, W * 1.02, H * 0.08); ctx.stroke(); ctx.strokeStyle = '#F4F8FF'; ctx.lineWidth = W * 0.006; ctx.beginPath(); ctx.moveTo(W * 0.6, 2); ctx.quadraticCurveTo(W * 0.78, H * 0.035, W * 0.98, H * 0.062); ctx.stroke(); ctx.restore();
}
