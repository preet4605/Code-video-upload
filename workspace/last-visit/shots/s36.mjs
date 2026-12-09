// S36 - the red-door house porch from snow level: step edges, lattice skirt, the dark gap beneath; dolly in until two eyes and a wet nose glint; name chip "Biscuit" pops at f2075 (local 12); tail tip twitching.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { houseExtScene } from '../sets/town.mjs';
import { snowfall, plane, paper } from '../lib/world.mjs';
import { dogFront, porchGap, nameChip, snowTufts, bloom, step, bump } from './_helpers_b.mjs';
export const meta = { framing: [{ f0: 0, type: 'wide' }], hour: () => 15.0 };
const path = withHandheld(keyPath([{ t: 0, pos: [1.4, 0.4, 4.0], target: [0.2, 0.5, -1.7], lens: 28 }, { t: 2.17, pos: [0.45, 0.28, 1.5], target: [0.05, 0.27, -1.7], lens: 28, ease: 'inOut' }]), { amp: 0.003 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [-0.6, -0.4] });
  const t = R.t; houseExtScene(R, { lamp: 0.6, glow: 1.2 });
  porchGap(R, { x0: -0.5, x1: 0.5 });
  const blink = Math.max(0, Math.sin((t - 1.0) * 14)) * (t > 1.0 && t < 1.22 ? 1 : 0);
  dogFront(R, 0.0, 0.0, -1.7, { s: 0.62, eyeOnly: 1, blink, glint: 0.7 + 0.3 * Math.sin(t * 3), lookX: 0.5 });
  // tail tip twitching at the gap edge
  const tw = Math.sin(t * 16) * (0.5 + 0.5 * bump(t, 1.4, 0.5));
  plane(R, 0.42, 0.04, -1.69, (c) => { c.rotate(0.5 + 0.35 * tw); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0.08, 0.08, 0.17, 0.12); c.lineTo(0.18, 0.09); c.quadraticCurveTo(0.09, 0.04, 0.03, -0.03); c.closePath(); c.fillStyle = '#C99A5B'; c.fill(); c.beginPath(); c.arc(0.175, 0.105, 0.032, 0, 7); c.fillStyle = '#F4ECDD'; c.fill(); });
  nameChip(R, 'Biscuit', 0.0, 0.75, -1.5, 12 / 30, { size: 0.14 });
  bloom(R, { x: 0.3, y: 0.3, r: 0.9, a: 0.25 });
  snowTufts(R); snowfall(R, { n: 35, depth: [0.6, 8], seed: 14 });
}
