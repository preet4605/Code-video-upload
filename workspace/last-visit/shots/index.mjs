// shots/index.mjs - the shot table: shots.json (85 shots, exact frames) + per-shot module shots/sNN.mjs (render(R), optional meta extras). Missing module -> STUB card.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../lib/canvas.mjs';
import { stubRender } from '../lib/stub.mjs';
export const FPS = 30, TOTAL_FRAMES = 4663;
export const TABLE = JSON.parse(fs.readFileSync(path.join(ROOT, 'preprod', 'shots.json'), 'utf8')).shots;
export const shotFile = (id) => path.join(ROOT, 'shots', `${id.toLowerCase()}.mjs`);
export async function loadShots() {
  const out = [];
  for (const row of TABLE) {
    const f = shotFile(row.id), has = fs.existsSync(f);
    let mod = null; if (has) mod = await import(f);
    const meta = { ...row, start: row.start_frame, end: row.end_frame, frames: row.frames, stub: !has, ...(mod?.meta || {}) };
    out.push({ meta, file: has ? f : null, render: has ? mod.render : (R) => stubRender(R, meta) });
  }
  return out;
}
export function selectShots(all, spec) {
  if (!spec || spec === 'all') return all;
  const ids = new Set(); const num = (s) => parseInt(s.replace(/\D/g, ''), 10);
  for (const part of spec.split(',')) { const m = part.match(/^S?(\d+)-S?(\d+)$/i); if (m) for (let i = +m[1]; i <= +m[2]; i++) ids.add('S' + String(i).padStart(2, '0')); else ids.add('S' + String(num(part)).padStart(2, '0')); }
  return all.filter((s) => ids.has(s.meta.id));
}
export function validateTable() {
  let prev = 0, errs = [];
  for (const r of TABLE) { if (r.start_frame !== prev) errs.push(`${r.id}: starts ${r.start_frame}, expected ${prev}`); if (r.end_frame - r.start_frame !== r.frames) errs.push(`${r.id}: frames mismatch`); prev = r.end_frame; }
  if (prev !== TOTAL_FRAMES) errs.push(`total ${prev} != ${TOTAL_FRAMES}`);
  return { ok: !errs.length, errs, shots: TABLE.length, frames: prev };
}
