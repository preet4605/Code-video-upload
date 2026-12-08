// quick turntable sheet: node tools/showcase.mjs boy [out.png]
import fs from 'node:fs';
import { createCanvas } from '../lib/canvas.mjs';
import { makeCamera } from '../lib/kit2/camera3d.mjs';
import { drawActor } from '../lib/actor.mjs';
import { walkPose } from '../lib/gait.mjs';
import { CHARS } from '../assets/index.mjs';
const id = process.argv[2] || 'boy', out = process.argv[3] || `/tmp/claude-0/s/927632603014/scratchpad/show_${id}.png`;
const W = 270, H = 480, cols = 8, rows = 2;
const sheet = createCanvas(W * cols, H * rows), sc = sheet.getContext('2d');
const cells = [['stand', 0], ['stand', 35], ['stand', 90], ['stand', 180], ['walk', 90], ['walk', 0], ['run', 90], ['run', 20], ['walk', 45], ['walk', 180], ['run', 160], ['stand', -90], ['wave', 20], ['hold', 40], ['grin', 0], ['cry', 20]];
cells.forEach(([m, yaw], i) => {
  const c = createCanvas(W, H), ctx = c.getContext('2d');
  ctx.fillStyle = '#DCE8F5'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#EAF3FB'; ctx.fillRect(0, H * 0.7, W, H * 0.3);
  const cam = makeCamera({ pos: [0, 0.8, 2.9 * (CHARS[id].h / 1.5)], target: [0, 0.72 * CHARS[id].h / 1.5, 0], lens: 35, W, H });
  const R = { ctx, cam, W, H, t: 1.1 + i * 0.07, light: { L: [-0.7, -0.5], key: '#FFE0B0', rim: '#FFD08A', shadow: '#2a3a7a' } };
  const fn = (t) => { let p = { at: [0, 0, 0], yaw };
    if (m === 'walk') p = { ...p, ...walkPose(CHARS[id], t * 1.3, 1.2, 'walk') };
    if (m === 'run') p = { ...p, ...walkPose(CHARS[id], t * 2.4, 3.2, 'run') };
    if (m === 'wave') p.armL = { a: 2.6, b: 0.4, e: 0.4 }, p.hand = { L: 'open' };
    if (m === 'hold') p.armR = { a: 0.9, b: 0.1, e: 1.3 }, p.hand = { R: 'hold' };
    if (m === 'grin') p.face = { mouth: 'grin', brow: 0 };
    if (m === 'cry') p.face = { mouth: 'whimper', brow: 1, tear: (t * 3) % 1, blush: 0.8 };
    return p; };
    drawActor(R, id, fn);
  sc.drawImage(c, (i % cols) * W, Math.floor(i / cols) * H);
  sc.fillStyle = '#000'; sc.font = '14px sans-serif'; sc.fillText(`${m} ${yaw}`, (i % cols) * W + 6, Math.floor(i / cols) * H + 16);
});
fs.writeFileSync(out, sheet.toBuffer('image/png')); console.log(out);
