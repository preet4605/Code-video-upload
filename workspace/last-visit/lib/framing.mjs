/**
 * framing.mjs — solve a kit2 camera key from the DESIRED subject size and screen position (9:16 phone rule).
 *
 *   frameSubject({ at:[x,0,z], heightM:1.82, heightFrac:0.62, screenX:0.5, screenY:0.55, anchor:'center', lens:50,
 *                  azimuthDeg:200, camHeight:0.9, roll:0 })  ->  { pos, target, lens, roll }
 *
 * Use it in meta.camera3d.keys so every shot starts from the framing the AGENTS phone rules ask for:
 *   wide  : main subject height >= 45 % of the frame (gate 40 %)      MS : >= 70 % (gate 60 %), body cut at thigh/waist
 *   MCU/CU: head+shoulders fill it (gate 85 %), body runs off the bottom
 * Keep the camera LOW for fights (camHeight ~0.5-1.1 m) so the horizon sits in the upper third and wet asphalt does not eat the frame.
 *
 *  at          world position of the subject's FEET (y = ground / lift)
 *  heightM     real height of the subject (m) - the head top is at at.y + heightM
 *  heightFrac  fraction of the FRAME HEIGHT the subject (feet -> head top) should span on screen (may exceed 1: then the body is cropped;
 *              for a CU pass heightM = the visible part, e.g. head+shoulders = 0.75 and set `from` to the shoulder line)
 *  from        metres above `at` where the framed part starts (0 = feet). With from=1.05 & heightM=0.8 you frame the head+shoulders only.
 *  screenX/Y   where the framed part's anchor lands (0..1 of W/H); anchor 'center' (default) | 'head' | 'feet' | metres-above-at number
 *  lens        mm (the distance is solved) - OR - distance (m, horizontal) with lens:null (the lens is solved)
 *  azimuthDeg  direction FROM the subject TO the camera in the XZ plane, 0 = +x, 90 = +z (std camera side), 180 = -x, 270 = -z
 *  camHeight   camera y (m); pitch follows from the anchor placement
 *  roll        dutch angle (deg)
 */
import { makeCamera, vfovFromLens, lensFromVfov } from './kit2/camera3d.mjs';

const RAD = Math.PI / 180;

export function frameSubject({ at, heightM = 1.8, heightFrac = 0.6, from = 0, screenX = 0.5, screenY = 0.55, anchor = 'center', lens = 35, distance = null,
  azimuthDeg = 90, camHeight = 0.9, roll = 0, W = 540, H = 960 } = {}) {
  const base = [at[0], at[1] + from, at[2]];
  const aY = anchor === 'head' ? heightM : anchor === 'feet' ? 0 : typeof anchor === 'number' ? anchor : heightM / 2;
  const az = azimuthDeg * RAD, dirH = [Math.cos(az), Math.sin(az)];
  const aPt = [base[0], base[1] + aY, base[2]];
  let useLens = lens, dist = distance;
  if (distance != null && lens == null) {
    // solve lens: span (heightM) = heightFrac of the frame at depth ~ distance
    const vf = 2 * Math.atan((heightM / (heightFrac * 2 * distance)));
    useLens = lensFromVfov(vf);
  }
  const vf = vfovFromLens(useLens);
  if (dist == null) dist = heightM / (heightFrac * 2 * Math.tan(vf / 2));
  const pos = [aPt[0] + dirH[0] * dist, camHeight, aPt[2] + dirH[1] * dist];
  // initial aim: at the anchor, then refine so the anchor lands on (screenX, screenY) and the span hits heightFrac exactly
  let target = [...aPt];
  for (let it = 0; it < 8; it++) {
    const cam = makeCamera({ pos, target, lens: useLens, roll, W, H });
    const p = cam.project(aPt[0], aPt[1], aPt[2]);
    const dx = p.x - screenX * W, dy = p.y - screenY * H;
    if (Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3) break;
    const s = p.scale; // px per metre at that depth
    target = [target[0] + (cam.right[0] * dx) / s - (cam.up[0] * dy) / s, target[1] + (cam.right[1] * dx) / s - (cam.up[1] * dy) / s, target[2] + (cam.right[2] * dx) / s - (cam.up[2] * dy) / s];
  }
  return { pos, target, lens: useLens, roll };
}

/** What fraction of the frame height does a span (feet..head) cover through this camera? (for tests / debugging) */
export function spanFrac(cam, at, heightM, from = 0) {
  const a = cam.project(at[0], at[1] + from, at[2]), b = cam.project(at[0], at[1] + from + heightM, at[2]);
  return Math.abs(a.y - b.y) / cam.H;
}

/** Push/pull helper: same framing at heightFrac * k (k 1.1 = 10 % push). Returns a new key. */
export function pushed(opts, k) { return frameSubject({ ...opts, heightFrac: opts.heightFrac * k }); }
