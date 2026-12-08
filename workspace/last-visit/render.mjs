#!/usr/bin/env node
/**
 * render.mjs - lean pipeline for "The Last Visit" (9:16, 155.433 s, 30 fps, 4663 frames).
 *   node render.mjs --shots S01-S20 --draft [--workers 2] [--force]     render shot segments (draft = 540x960, every other frame, doubled to 30 fps)
 *   node render.mjs --all --draft --assemble                            render everything missing + assemble (concat -c copy) + mux the EXACT audio
 *   node render.mjs --assemble [--draft]                                 only assemble + mux
 *   node render.mjs --verify [--draft]                                   table, captions, fonts, segments, final durations
 * Cache: per shot, key = sha1(import-graph of the compositor + the shot's own import-graph + its shots.json row + captions.json + resolution) in renders/<mode>/<ID>/.key
 * Lock: renders/<mode>/<ID>.lock (pid) so two agents never render the same shot. Output: renders/<mode>/segments/<ID>.mp4 -> last_visit_<mode>.mp4
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { fork, execFileSync } from 'node:child_process';
import { loadShots, selectShots, validateTable, TOTAL_FRAMES, FPS, TABLE } from './shots/index.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), SELF = fileURLToPath(import.meta.url);
const AUDIO = path.resolve(HERE, '..', 'downloads', 'DgUPWomo4HP', 'audio_exact.m4a');
const RENDERS = path.join(HERE, 'renders');
const CHUNK = 12;
export const dims = (draft) => (draft ? { W: 540, H: 960, step: 2 } : { W: 1080, H: 1920, step: 1 });

const args = (() => { const a = { shots: null, draft: false, workers: 2, force: false, assemble: false, verify: false, worker: false, mux: true }; const v = process.argv.slice(2);
  for (let i = 0; i < v.length; i++) { const k = v[i]; if (k === '--shots') a.shots = v[++i]; else if (k === '--all') a.shots = 'all'; else if (k === '--draft') a.draft = true; else if (k === '--workers') a.workers = Math.min(3, Math.max(1, +v[++i])); else if (k === '--force') a.force = true; else if (k === '--assemble') a.assemble = true; else if (k === '--verify') a.verify = true; else if (k === '--worker') a.worker = true; else throw new Error('unknown arg ' + k); } return a; })();

// ───── import-graph hash ─────
const depCache = new Map();
function graph(file, seen = new Set()) {
  if (seen.has(file) || !fs.existsSync(file)) return seen; seen.add(file);
  const src = fs.readFileSync(file, 'utf8'), re = /(?:from\s+|import\s*\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g; let m;
  while ((m = re.exec(src))) graph(path.resolve(path.dirname(file), m[1]), seen);
  return seen;
}
const sha = (files, extra = '') => { const h = crypto.createHash('sha1'); for (const f of [...files].sort()) { h.update(path.relative(HERE, f)); h.update(fs.readFileSync(f)); } h.update(extra); return h.digest('hex'); };

const ffmpeg = (a) => execFileSync('timeout', ['300', 'ffmpeg', '-hide_banner', '-loglevel', 'error', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });
const probe = (file) => { const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets,width,height', '-show_entries', 'format=duration', '-of', 'json', file], { encoding: 'utf8' })); return { packets: +j.streams[0].nb_read_packets, w: j.streams[0].width, h: j.streams[0].height, duration: +j.format.duration }; };

async function main() {
  const all = await loadShots();
  if (args.worker) return worker(all);
  const tab = validateTable();
  if (!tab.ok) { console.error('SHOT TABLE ERRORS\n' + tab.errs.join('\n')); process.exit(1); }
  const { W, H, step } = dims(args.draft), mode = args.draft ? 'draft' : 'full', base = path.join(RENDERS, mode), segDir = path.join(base, 'segments');
  fs.mkdirSync(segDir, { recursive: true });
  if (args.verify) return verify(all, base, mode);
  const capHash = sha([path.join(HERE, 'preprod', 'captions.json')]);
  const compFiles = graph(path.join(HERE, 'lib', 'compositor.mjs'));
  const keyOf = (s) => { const files = new Set(compFiles); if (s.file) graph(s.file, files); else graph(path.join(HERE, 'lib', 'stub.mjs'), files); return sha(files, JSON.stringify(TABLE.find((r) => r.id === s.meta.id)) + capHash + `${W}x${H}` + (s.file ? '' : 'stub')); };
  const encode = (s, d, seg) => encodeSeg(s, d, seg, step);
  const locks = [];
  const unlock = () => locks.forEach((l) => fs.rmSync(l, { force: true }));
  process.on('exit', unlock); process.on('SIGINT', () => process.exit(130));
  try {
    if (args.shots) {
      const sel = selectShots(all, args.shots), todo = [];
      for (const s of sel) {
        const id = s.meta.id, d = path.join(base, id), n = Math.ceil(s.meta.frames / step), key = keyOf(s), kf = path.join(d, '.key'), seg = path.join(segDir, id + '.mp4');
        const have = fs.existsSync(d) ? fs.readdirSync(d).filter((x) => x.endsWith('.png')).length : 0;
        const cached = !args.force && have === n && fs.existsSync(kf) && fs.readFileSync(kf, 'utf8') === key;
        if (cached && fs.existsSync(seg)) { continue; }
        const lock = path.join(base, id + '.lock');
        if (fs.existsSync(lock)) { const pid = +fs.readFileSync(lock, 'utf8'); let alive = true; try { process.kill(pid, 0); } catch { alive = false; } if (alive && pid !== process.pid) throw new Error(`${id} is being rendered by pid ${pid}`); }
        fs.writeFileSync(lock, String(process.pid)); locks.push(lock);
        if (cached) { encode(s, d, seg); console.log(`${id}: cached, segment re-encoded`); continue; }
        fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); fs.rmSync(seg, { force: true });
        todo.push({ s, d, n, key, kf, seg, left: Math.ceil(n / CHUNK), t0: Date.now() });
      }
      console.log(`${sel.length} selected, ${todo.length} to render @${W}x${H}${args.draft ? ' (every 2nd frame doubled)' : ''}, ${args.workers} worker(s)`);
      if (todo.length) await renderAll(todo, W, H, step);
    }
  } finally { unlock(); }
  if (args.assemble) assemble(all, base, mode);
}

function encodeSeg(s, d, seg, step) { const n = s.meta.frames; ffmpeg(['-y', '-framerate', String(FPS / step), '-start_number', '0', '-i', path.join(d, '%04d.png'), '-vf', `fps=${FPS}`, '-frames:v', String(n), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', args.draft ? '21' : '16', '-pix_fmt', 'yuv420p', '-bf', '0', '-g', '30', '-keyint_min', '30', '-sc_threshold', '0', '-video_track_timescale', '30000', '-an', seg]); const p = probe(seg); if (p.packets !== n) throw new Error(`${s.meta.id}: segment ${p.packets} frames, expected ${n}`); }
function renderAll(todo, W, H, step) {
  const queue = []; for (const t of todo) for (let k0 = 0; k0 < t.n; k0 += CHUNK) queue.push({ t, k0, k1: Math.min(t.n, k0 + CHUNK) });
  const t0 = Date.now(); let frames = 0;
  return new Promise((resolve, reject) => {
    const nw = Math.min(args.workers, queue.length), ws = []; let active = 0, failed = false;
    const fail = (e) => { if (!failed) { failed = true; ws.forEach((w) => w.kill()); reject(e); } };
    const next = (w) => { const q = queue.shift(); if (!q) { w.send({ type: 'exit' }); return; } active++; w.cur = q; w.send({ type: 'render', id: q.t.s.meta.id, k0: q.k0, k1: q.k1, draft: args.draft, dir: q.t.d }); };
    for (let i = 0; i < nw; i++) {
      const w = fork(SELF, ['--worker', ...(args.draft ? ['--draft'] : [])], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'] }); ws.push(w);
      w.on('message', (m) => {
        if (m.type === 'ready') return next(w);
        if (m.type === 'done') { active--; const t = w.cur.t; frames += m.k1 - m.k0;
          if (--t.left === 0) { try { const { s, d, seg, key, kf } = t; encodeSeg(s, d, seg, step); fs.writeFileSync(kf, key); console.log(`${s.meta.id}: ${t.n} frames in ${((Date.now() - t.t0) / 1000).toFixed(1)}s`); } catch (e) { fail(e); } }
          next(w); }
      });
      w.on('exit', (code) => { if (code) fail(new Error('worker exited ' + code)); if (!failed && !queue.length && active === 0 && ws.every((x) => x.exitCode !== null)) { console.log(`render wall ${((Date.now() - t0) / 1000).toFixed(1)}s, ${frames} frames rendered, ${((Date.now() - t0) / 1000 / Math.max(1, frames)).toFixed(3)} s/frame wall (${args.workers} workers)`); resolve(); } });
      w.on('error', fail);
    }
  });
}

async function worker(all) {
  const { createCompositor } = await import('./lib/compositor.mjs'); const comps = new Map();
  process.on('message', (task) => {
    if (task.type === 'exit') process.exit(0);
    const { W, H, step } = dims(task.draft); if (!comps.has(task.draft)) comps.set(task.draft, createCompositor({ shots: all, W, H, draft: task.draft }));
    const comp = comps.get(task.draft), shot = all.find((s) => s.meta.id === task.id);
    for (let k = task.k0; k < task.k1; k++) { const f = Math.min(shot.meta.frames - 1, k * step); const r = comp.renderFrame(shot, f); fs.writeFileSync(path.join(task.dir, String(k).padStart(4, '0') + '.png'), r.canvas.toBuffer('image/png')); }
    process.send({ type: 'done', k0: task.k0, k1: task.k1 });
  });
  process.send({ type: 'ready' });
}

function assemble(all, base, mode) {
  const segDir = path.join(base, 'segments'), missing = all.filter((s) => !fs.existsSync(path.join(segDir, s.meta.id + '.mp4'))).map((s) => s.meta.id);
  if (missing.length) throw new Error('cannot assemble: missing segments ' + missing.join(','));
  let frames = 0, list = [];
  for (const s of all) { const f = path.join(segDir, s.meta.id + '.mp4'), p = probe(f); if (p.packets !== s.meta.frames) throw new Error(`${s.meta.id}: ${p.packets} frames, expected ${s.meta.frames}`); frames += p.packets; list.push(`file '${f}'`); }
  if (frames !== TOTAL_FRAMES) throw new Error(`segments sum ${frames} != ${TOTAL_FRAMES}`);
  const lf = path.join(base, 'concat.txt'); fs.writeFileSync(lf, list.join('\n') + '\n');
  const silent = path.join(base, `last_visit_${mode}_silent.mp4`), out = path.join(base, `last_visit_${mode}.mp4`);
  ffmpeg(['-y', '-f', 'concat', '-safe', '0', '-i', lf, '-c', 'copy', '-an', silent]);          // segments: concat stream copy only
  ffmpeg(['-y', '-i', silent, '-i', AUDIO, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'copy', out]); // exact audio: -c:a copy, never re-encoded
  console.log('ASSEMBLED', out); verifyFinal(out);
}
function verifyFinal(out) {
  const v = probe(out), a = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=duration,codec_name,sample_rate', '-of', 'json', out], { encoding: 'utf8' })).streams[0];
  const ref = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=duration,codec_name,sample_rate', '-of', 'json', AUDIO], { encoding: 'utf8' })).streams[0];
  const md5 = (f, sel) => execFileSync('bash', ['-c', `timeout 300 ffmpeg -v error -i '${f}' -map ${sel} -c copy -f md5 -`], { encoding: 'utf8' }).trim();
  const same = md5(out, '0:a:0') === md5(AUDIO, '0:a:0');
  console.log(`  video ${v.packets} frames ${v.w}x${v.h} (${(v.packets / FPS).toFixed(3)} s) | audio ${a.codec_name} ${(+a.duration).toFixed(3)} s (source ${(+ref.duration).toFixed(3)} s) | audio stream byte-identical to audio_exact.m4a: ${same} | picture - audio = ${(v.packets / FPS - +a.duration).toFixed(3)} s`);
  return { v, a, same };
}
function verify(all, base, mode) {
  const tab = validateTable(); console.log(`table: ${tab.shots} shots, ${tab.frames} frames ${tab.ok ? 'OK' : 'ERR ' + tab.errs.join(';')}`);
  console.log('audio exists:', fs.existsSync(AUDIO), '| fonts:', fs.existsSync(path.join(HERE, 'fonts', 'NotoSansDevanagari-Bold.ttf')));
  const caps = JSON.parse(fs.readFileSync(path.join(HERE, 'preprod', 'captions.json'), 'utf8')); let ov = 0; for (let i = 1; i < caps.length; i++) if (caps[i].f0 < caps[i - 1].f1) ov++; console.log(`captions: ${caps.length}, overlaps ${ov}`);
  const built = all.filter((s) => !s.meta.stub).map((s) => s.meta.id); console.log(`built shots: ${built.length} (${built.join(' ')}) stubs: ${all.length - built.length}`);
  const have = all.filter((s) => fs.existsSync(path.join(base, 'segments', s.meta.id + '.mp4'))).length; console.log(`segments present (${mode}): ${have}/${all.length}`);
  const out = path.join(base, `last_visit_${mode}.mp4`); if (fs.existsSync(out)) verifyFinal(out);
}
main().catch((e) => { console.error(e.message || e); process.exit(1); });
