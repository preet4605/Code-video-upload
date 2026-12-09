// S85 - OUTRO (4.5 s, music only): night-blue snow, the foreground star print, the village glowing small beyond; "the" and "VISIT" are already lit, "LAST" tears itself in on the glockenspiel note (local f48 = f4577, 6 frames); ember motes drift up; locked +2% push; fade to deep blue then black f4640-4663 (local 111-134).
import { keyPath, withHandheld, snowfall, glowAt, step, smooth, settle, clamp, hash, rgbaH, emberMotes, glowPx } from './_helpers_c.mjs';
import { groundSnow, plane, paper, pine, horizonY } from '../lib/world.mjs';
import { drawSky } from '../lib/sky.mjs';
import { footprints, walkPrints } from '../lib/footprints.mjs';
import { villageScene } from '../sets/town.mjs';
import { FONT_STACK } from '../lib/canvas.mjs';
export const meta = { framing: [{ f0: 0, type: 'geo' }], noSubject: true, noCaptions: true, hour: () => 19.4 };
const path = withHandheld(keyPath([{ t: 0, pos: [0.2, 0.3, 2.4], target: [0.3, 6.2, -30], lens: 30 }, { t: 4.47, pos: [0.2, 0.3, 2.1], target: [0.3, 6.2, -30], lens: 30 }]), { amp: 0.002, rotDeg: 0.04 });
function word(R, text, x, y, z, size, a, { tear = 1, tint = '#FFC27A', rise = 0 } = {}) {
  if (a <= 0) return; const f = R.f;
  plane(R, x, y + rise, z, (c) => {
    c.save(); c.globalAlpha = a; c.font = `bold ${size}px ${FONT_STACK}`; c.textAlign = 'center'; c.scale(1, -1); const w = c.measureText(text).width;
    if (tear < 1) { // jagged paper tear reveal, left to right
      c.beginPath(); const X = -w / 2 - 0.3 + (w + 0.6) * tear; c.moveTo(-w / 2 - 1, -size * 1.3); c.lineTo(X, -size * 1.3); for (let i = 0; i <= 10; i++) c.lineTo(X + (hash(i, f, 3) - 0.5) * size * 0.35, -size * 1.3 + (size * 1.8 * i) / 10); c.lineTo(-w / 2 - 1, size * 0.5); c.closePath(); c.clip();
    }
    c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,179,71,0.95)'; c.lineWidth = size * 0.1; c.strokeText(text, 0, 0); c.fillStyle = 'rgba(20,20,60,0.4)'; c.fillText(text, size * 0.03, size * 0.05); c.fillStyle = tint; c.fillText(text, 0, 0); c.restore();
  });
}
export function render(R) {
  R.useCam(path); const { ctx, W, H, cam, f, t } = R;
  R.sky = { ...R.sky, el: -20 };
  villageScene(R, { lit: () => 1 });
  groundSnow(R, { y: 0, zNear: 4, zFar: -60, lit: R.sky.snowLit, shd: R.sky.snowShade, far: R.sky.snowShade, drifts: 22, seed: 51, area: [-12, 12, -40, 3], glints: 60 });
  // night tint over the whole scene (self-lit title stays on top)
  ctx.save(); ctx.fillStyle = 'rgba(14,26,66,0.5)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  // trail of prints receding to the lit village, faint amber glow, and the foreground print
  const pts = walkPrints([[0.5, 1.6], [0.9, -6], [0.3, -16], [1.0, -28]], { t0: -99, speed: 1, who: 'lily', step: 0.3 });
  footprints(R, [{ x: 0.3, z: 0.4, t0: -99, who: 'lily', foot: 'L', yaw: 180 }, ...pts], { y: 0, now: 99 });
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const p of pts) { const q = cam.project(p.x, 0.01, p.z); if (!q.visible) continue; ctx.fillStyle = `rgba(255,190,110,${0.13 + 0.08 * Math.sin(t * 2 + p.z)})`; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.scale * 0.1, q.scale * 0.04, 0, 0, 7); ctx.fill(); } ctx.restore();
  // title: "the" + "VISIT" lit from the start (settled), LAST tears in on f48
  const lit = 0.9 + 0.1 * Math.sin(t * 2.2), T = clamp((f - 48) / 6);
  glowAt(R, 0.6, 10.5, -25, 14, '#FFB347', 0.22 * lit * (0.6 + 0.4 * T));
  word(R, 'the', -4.6, 14.9, -26, 1.7, 1, { tint: '#F7D9A8' });
  word(R, 'LAST', 0.6, 11.6, -26, 3.4, f >= 48 ? 1 : 0, { tear: T, tint: '#FFD48A', rise: (1 - smooth(T)) * 0.3 });
  word(R, 'VISIT', 0.6, 6.7, -26, 4.2, 1);
  if (f >= 48 && f < 60) glowAt(R, 0.6, 10.8, -25, 11 - (f - 48) * 0.5, '#FFB347', 0.5 * (1 - (f - 48) / 12));
  emberMotes(R, { x: W * 0.1, y: H * 0.45, w: W * 0.8, h: H * 0.3 }, { k: 0.55, n: 34, rise: 0.22, seed: 61 });
  snowfall(R, { n: 60, speed: 0.4, depth: [0.8, 14], seed: 141, alpha: 0.7 });
  snowfall(R, { n: 18, depth: [0.3, 1.6], seed: 142, size: 0.012, alpha: 0.6 });
  const fade = step(f, 111, 134); if (fade > 0) { ctx.fillStyle = `rgba(3,6,20,${fade})`; ctx.fillRect(0, 0, W, H); }
}
