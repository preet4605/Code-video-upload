// pose sheet: node tools/poses.mjs <char> pose1,pose2,... -> scratchpad png (expressions via face names)
import fs from 'node:fs';
import { createCanvas } from '../lib/canvas.mjs';
import { makeCamera } from '../lib/kit2/camera3d.mjs';
import { drawActor } from '../lib/actor.mjs';
import { CHARS } from '../assets/index.mjs';
import * as P from '../lib/poses.mjs';
const id = process.argv[2] || 'boy', names = (process.argv[3] || 'stand,sit,hug,up,cup,face').split(','), yaw = +(process.argv[4] || 20), W = 270, H = 480;
const sheet = createCanvas(W * names.length, H), sc = sheet.getContext('2d'); const sp = CHARS[id];
names.forEach((n, i) => {
  const c = createCanvas(W, H), ctx = c.getContext('2d'); ctx.fillStyle = '#E8D5B8'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#B07C52'; ctx.fillRect(0, H * 0.75, W, H * 0.25);
  const cam = makeCamera({ pos: [0, 0.7 * sp.h / 1.5 + 0.2, 3.0 * sp.h / 1.5], target: [0, 0.65 * sp.h / 1.5, 0], lens: 35, W, H });
  const R = { ctx, cam, W, H, t: 1.0, light: { L: [-0.7, -0.5], key: '#FFE0B0', rim: '#FFD08A', shadow: '#2a3a7a' }, sky: {} };
  const poses = { stand: () => P.standArms(), sit: () => ({ ...P.sit(sp), ...P.handsOnTable() }), hug: () => P.hugWaist(), up: () => P.armUp('L'), cup: () => P.holdCup('R'), face: () => P.toFace('R'), wipe: () => P.wipeAt('R', 1), cupup: () => P.holdCup('R', 1) };
  const st = poses[n] ? poses[n]() : { face: P.F[n] };
  drawActor(R, id, () => ({ at: [0, 0, 0], yaw, ...st, face: P.F[n] || P.F.smile }));
  sc.drawImage(c, i * W, 0); sc.fillStyle = '#000'; sc.fillText(n, i * W + 5, 12);
});
const out = `/tmp/claude-0/s/927632603014/scratchpad/poses_${id}.png`; fs.writeFileSync(out, sheet.toBuffer('image/png')); console.log(out);
