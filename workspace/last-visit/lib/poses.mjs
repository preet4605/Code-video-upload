/**
 * poses.mjs - named body/face presets for the rig (joint angles in rad). Compose with blendPose / spread: { ...P.sit(spec), ...P.handsOnTable(), face: F.grin }.
 * Arm: a = forward swing (pi/2 horizontal, pi overhead), b = abduction outward, e = elbow flex. Leg: a thigh swing, k knee flex.
 */
export const F = { // faces
  neutral: { mouth: 'closed', brow: 0, blush: 0.3 }, smile: { mouth: 'smile', brow: 0.1, blush: 0.5 }, grin: { mouth: 'grin', brow: 0, blush: 0.6, browUp: 0.3 },
  forced: { mouth: 'smile', brow: 0.55, blush: 0.2 }, worry: { mouth: 'frown', brow: 0.9, blush: 0.2 }, fear: { mouth: 'bigO', brow: 1, browUp: 0.8, blush: 0.1 }, cry: { mouth: 'whimper', brow: 1, blush: 0.8 },
  tremble: { mouth: 'tremble', brow: 0.7, blush: 0.4 }, surprise: { mouth: 'smallO', brow: 0.3, browUp: 1 }, calm: { mouth: 'smile', brow: 0.15, blush: 0.25 }, shy: { mouth: 'smile', brow: 0.3, blush: 0.9 },
};
export const sit = (spec, seat = 0.44) => ({ legL: { a: 1.5, k: 1.45, b: 0.05 }, legR: { a: 1.5, k: 1.45, b: 0.05 }, pelvisY: seat + 0.04, lean: 0.03 });
export const standArms = (o = {}) => ({ armL: { a: o.a ?? 0.05, b: 0.1, e: 0.15 }, armR: { a: o.a ?? 0.05, b: 0.1, e: 0.15 } });
export const handsOnTable = (k = 1) => ({ armL: { a: 0.75 * k + 0.1, b: 0.12, e: 0.75 }, armR: { a: 0.75 * k + 0.1, b: 0.12, e: 0.75 }, hand: { L: 'flat', R: 'flat' } });
export const hugWaist = () => ({ armL: { a: 0.95, b: -0.1, e: 0.95, w: -0.45 }, armR: { a: 0.95, b: -0.1, e: 0.95, w: -0.45 }, hand: { L: 'fist', R: 'fist' } });
export const armUp = (side = 'L', a = 2.6) => ({ ['arm' + side]: { a, b: 0.25, e: 0.35 }, hand: { [side]: 'open' } });
export const holdCup = (side = 'R', up = 0) => ({ ['arm' + side]: { a: 0.9 + up * 0.5, b: 0.1, e: 1.5 + up * 0.35 }, hand: { [side]: 'hold' } });
export const wipeAt = (side = 'R', phase = 0) => ({ ['arm' + side]: { a: 1.55 + 0.06 * Math.sin(phase), b: 0.15 + 0.35 * Math.sin(phase * 0.5), e: 0.55 }, hand: { [side]: 'flat' } });
export const toFace = (side = 'R') => ({ ['arm' + side]: { a: 1.35, b: -0.15, e: 2.2 }, hand: { [side]: 'flat' } });
