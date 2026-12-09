// S15 - INSERT: hands slide a folded newspaper under a sofa cushion and smooth it. Headline in shadow, only a black-and-white photo corner shows. Rack from the paper to the cushion.
import { keyPath, withHandheld } from '../lib/kit2/camera3d.mjs';
import { kitchenBack } from '../sets/interior.mjs';
import { box, quad } from '../lib/world.mjs';
import { bgFocus } from '../lib/world.mjs';
import { step, bump, lerp, paperHand, SKIN } from './_helpers_a.mjs';
export const meta = { framing: [{ f0: 0, type: 'insert' }], hour: () => 7.75, noSubject: true };
const path = withHandheld(keyPath([{ t: 0, pos: [0.05, 1.55, 0.85], target: [0.05, 0.5, -0.5], lens: 60 }, { t: 1.33, pos: [0.05, 1.5, 0.75], target: [0.05, 0.5, -0.5], lens: 60 }]), { amp: 0.002 });
export function render(R) {
  R.useCam(path); R.setLight({ L: [0.5, -0.3] });
  const t = R.t, slide = step(t, 0.35, 0.8), lift = bump(t, 0.58, 0.3), pat = bump(t, 1.05, 0.12) * Math.abs(Math.sin(t * 22)), retreat = step(t, 1.1, 1.33);
  kitchenBack(R, { lamp: 1 }); bgFocus(R, { blur: 5, dim: 0.3 });
  R.item([0.2, 0.4, -0.5], () => {
    box(R, 0.2, 0, -0.5, 1.3, 0.42, 0.7, { front: '#7C8EA6', top: '#8EA0B8', side: '#6A7C92' }); // sofa seat
    // the paper: folded sheet on the seat, slides under the cushion
    const px = lerp(-0.3, 0.2, slide), x0 = px - 0.17, x1 = px + 0.17, z0 = -0.72, z1 = -0.32, yy = 0.431;
    quad(R, [[x0, yy, z0], [x1, yy, z0], [x1, yy, z1], [x0, yy, z1]], '#E9E1CF', { edge: '#8A8272' });
    for (let i = 0; i < 6; i++) quad(R, [[x0 + 0.02, yy + 0.001, z0 + 0.04 + i * 0.055], [x1 - 0.02, yy + 0.001, z0 + 0.04 + i * 0.055], [x1 - 0.02, yy + 0.001, z0 + 0.052 + i * 0.055], [x0 + 0.02, yy + 0.001, z0 + 0.052 + i * 0.055]], 'rgba(70,64,56,0.55)');
    quad(R, [[x1 - 0.11, yy + 0.002, z0 + 0.03], [x1 - 0.02, yy + 0.002, z0 + 0.03], [x1 - 0.02, yy + 0.002, z0 + 0.12], [x1 - 0.11, yy + 0.002, z0 + 0.12]], '#4A4640'); // photo corner
    box(R, 0.34, 0.43 + 0.1 * lift - 0.012 * pat, -0.5, 0.62, 0.13, 0.55, { front: '#C4605A', top: '#D4766E', side: '#A94E48' }); // cushion
  });
  R.flush();
  const hy = 0.5 + 0.1 * lift;
  paperHand(R, [lerp(-0.34, 0.1, slide), 0.45, -0.6], { ang: -0.5, skin: SKIN.mom, size: 0.075, curl: 1 }); // pushes the paper
  paperHand(R, [0.62 - 0.25 * retreat, hy + 0.04 - 0.02 * pat, -0.5], { ang: 1.2, skin: SKIN.mom, size: 0.075, curl: 0.6 }); // lifts, then pats the cushion
}
