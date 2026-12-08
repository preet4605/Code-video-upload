// S03 - "the Visit": down the empty main street, cut-paper title THE VISIT assembles in the sky: "the" f122, "VISIT" slams in on f132 (spring settle); sun-flare wipe out f155-158.
import { keyPath, withSpring, withHandheld } from '../lib/kit2/camera3d.mjs';
import { streetScene } from '../sets/town.mjs';
import { snowfall, plane, paper, glowAt } from '../lib/world.mjs';
import { settle, clamp } from '../lib/acting.mjs';
import { FONT_STACK } from '../lib/canvas.mjs';
export const meta = { framing: [{ f0: 0, type: 'geo' }], noSubject: true };
const base = keyPath([{ t: 0, pos: [0, 1.5, 12], target: [0, 3.6, -30], lens: 30 }, { t: 1.67, pos: [0, 1.5, 4.5], target: [0, 3.6, -30], lens: 30, ease: 'out' }]);
const path = withHandheld(withSpring(base, { duration: 6 }), { amp: 0.006, rotDeg: 0.1 });
function letters(R, text, x, y, z, size, t0, tint) {
  const { ctx } = R; const k = settle(R.gf / 30, t0, { freq: 3.4, zeta: 0.4 }); if (R.gf / 30 < t0) return;
  const drop = (1 - k) * 2.2, a = clamp((R.gf / 30 - t0) / 0.08);
  plane(R, x, y + drop, z, (c) => {
    c.globalAlpha = a; c.font = `bold ${size}px ${FONT_STACK}`; c.textAlign = 'center'; c.scale(1, -1); // plane v is up; text needs flipping
    // warm paper letters with amber rim: draw rough layered offsets
    c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,179,71,0.9)'; c.lineWidth = size * 0.1; c.strokeText(text, 0, 0);
    c.fillStyle = 'rgba(40,30,70,0.35)'; c.fillText(text, size * 0.03, size * 0.05);
    c.fillStyle = tint; c.fillText(text, 0, 0); c.globalAlpha = 1;
  });
}
export function render(R) {
  R.useCam(path);
  streetScene(R, { lit: 0.75 });
  const T0 = 122 / 30, T1 = 132 / 30; // global-time cues for the word onsets
  letters(R, 'the', -4.6, 11.4, -26, 1.7, T0 - 0.0, '#F7D9A8');
  letters(R, 'VISIT', 0.6, 9.6, -26, 4.2, T1, '#FFC27A');
  if (R.gf >= 132 && R.gf < 150) glowAt(R, 0.5, 11, -25, 14 - (R.gf - 132) * 0.4, '#FFB347', 0.5 * (1 - (R.gf - 132) / 18));
  snowfall(R, { n: 80, speed: 0.5, depth: [1.5, 20], seed: 6 });
  if (R.gf >= 155) { const u = (R.gf - 155) / 3; R.ctx.fillStyle = `rgba(255,220,160,${Math.min(1, u) * 0.9})`; R.ctx.fillRect(0, 0, R.W, R.H); } // sun-flare wipe out
}
