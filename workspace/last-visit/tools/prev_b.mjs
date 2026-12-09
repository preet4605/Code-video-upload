#!/usr/bin/env node
// Builder B quick preview: node tools/prev_b.mjs S31 0,30,60,100 [--cols 4] [--W 540] -> scratchpad png strip (renders those local frames in-process)
import fs from 'node:fs';
import { createCanvas } from '../lib/canvas.mjs';
import { createCompositor } from '../lib/compositor.mjs';
import { TABLE, shotFile } from '../shots/index.mjs';
const a = process.argv.slice(2); const get = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const id = a[0], W = +get('--W', 360), H = Math.round(W * 16 / 9), cols = +get('--cols', 5);
const row = TABLE.find((r) => r.id === id), mod = await import(shotFile(id)); const shot = { meta: { ...row, start: row.start_frame, end: row.end_frame, frames: row.frames, ...(mod.meta || {}) }, render: mod.render }; const all = [shot];
const frames = (a[1] && !a[1].startsWith('--') ? a[1] : '0').split(',').map(Number).map((f) => Math.min(f, shot.meta.frames - 1));
const comp = createCompositor({ shots: all, W: 540, H: 960, draft: true });
const rows = Math.ceil(frames.length / cols), sheet = createCanvas(cols * W, rows * H), sx = sheet.getContext('2d');
const t0 = Date.now();
frames.forEach((f, i) => { const r = comp.renderFrame(shot, f); sx.drawImage(r.canvas, (i % cols) * W, Math.floor(i / cols) * H, W, H); sx.fillStyle = 'rgba(0,0,0,.6)'; sx.fillRect((i % cols) * W, Math.floor(i / cols) * H, 70, 14); sx.fillStyle = '#fff'; sx.font = '11px sans-serif'; sx.fillText(`${id} f${f}`, (i % cols) * W + 3, Math.floor(i / cols) * H + 11); });
const out = get('--out', `/tmp/claude-0/s/927632603014/scratchpad/prev_${id}.png`); fs.writeFileSync(out, sheet.toBuffer('image/png')); console.log(out, ((Date.now() - t0) / 1000 / frames.length).toFixed(2), 's/frame');
