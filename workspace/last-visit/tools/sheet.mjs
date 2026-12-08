#!/usr/bin/env node
// contact sheet: node tools/sheet.mjs S01-S05 [--fps 2] [--cols 6] [--tile 270] [--out path] [--full]  (reads cached draft frames in renders/draft/<ID>/NNNN.png)
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage, ROOT, FONT_STACK } from '../lib/canvas.mjs';
import { loadShots, selectShots } from '../shots/index.mjs';
const a = process.argv.slice(2); const get = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const spec = a.find((x) => !x.startsWith('--') && !/^\d/.test(x) && x !== get('--out') ) || 'S01', fps = +get('--fps', 2), cols = +get('--cols', 6), TW = +get('--tile', 270), TH = Math.round(TW * 16 / 9);
const all = await loadShots(); const sel = selectShots(all, spec); const tiles = [];
for (const s of sel) { const d = path.join(ROOT, 'renders', 'draft', s.meta.id); const step = Math.max(1, Math.round(30 / fps)); for (let f = 0; f < s.meta.frames; f += step) { const k = Math.floor(f / 2), p = path.join(d, String(k).padStart(4, '0') + '.png'); if (fs.existsSync(p)) tiles.push({ p, label: `${s.meta.id} f${f} ${((s.meta.start + f) / 30).toFixed(1)}s` }); } }
const rows = Math.ceil(tiles.length / cols), c = createCanvas(cols * TW, rows * TH), x = c.getContext('2d'); x.fillStyle = '#222'; x.fillRect(0, 0, c.width, c.height);
for (let i = 0; i < tiles.length; i++) { const im = await loadImage(tiles[i].p), cx = (i % cols) * TW, cy = Math.floor(i / cols) * TH; x.drawImage(im, cx, cy, TW, TH); x.fillStyle = 'rgba(0,0,0,0.6)'; x.fillRect(cx, cy, TW, 15); x.fillStyle = '#fff'; x.font = `11px ${FONT_STACK}`; x.fillText(tiles[i].label, cx + 3, cy + 11); }
const out = get('--out', path.join(ROOT, 'renders', 'sheets', `${spec.replace(/[^A-Za-z0-9-]/g, '_')}.png`)); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, c.toBuffer('image/png')); console.log(out, tiles.length, 'tiles');
