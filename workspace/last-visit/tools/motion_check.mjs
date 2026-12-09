#!/usr/bin/env node
/**
 * motion_check - AGENTS quality gates, ported from Root-access lib_v4/tools/motion_check.mjs. node tools/motion_check.mjs S01-S30 [--quiet]
 * Renders in-process (draft 540x960, every 2nd frame, NO captions) and measures at 270x480:
 *  MOTION   first->mid and mid->last mean abs diff >= 6.0, longest identical run <= 1.0 s (exempt: meta.holdOk=[[f0,f1]] scripted holds)
 *  SIZE     meta.framing=[{f0,type:'wide'|'ms'|'cu'|'geo'|'insert',main:id}] -> the MAIN character's OWN-pixel bbox height (median over the cut) >= wide 40% | ms 60% | cu 85% | geo 28% of H
 *  ACTING   every character on screen (>=0.4% of frame) changes its OWN normalised silhouette (1 - soft-IoU, 16x32) >= 0.10 inside any 1 s window (exempt: meta.actHold={id:[[f0,f1]]}, meta.actExempt=[id], holdOk)
 *  SEPARATION  main subject luma (body or rim) vs a ring of background 3..11 px out >= 0.18
 *  LOCOMOTION  meta.locomotion=[{id, fn:(t)=>pose, t0, t1, speed}] -> hip height ratio >= 0.92, knee flex, foot spread <= 1.4x hip, foot slide
 * Characters register their layers through R.capture (lib/actor.mjs, lib/biscuit.mjs) so the gates see the characters' own pixels, never rain/grain/captions.
 */
import { createCanvas } from '../lib/canvas.mjs';
import { createCompositor } from '../lib/compositor.mjs';
import { loadShots, selectShots } from '../shots/index.mjs';
import { analyseGait } from '../lib/gait.mjs';
import { solveSkeleton } from '../lib/rig.mjs';
import { CHARS } from '../assets/index.mjs';
const argv = process.argv.slice(2), spec = argv.find((a) => !a.startsWith('--')) || 'all';
const all = await loadShots(), sel = selectShots(all, spec).filter((s) => !s.meta.stub);
const W = 540, H = 960, CW = 270, CH = 480, THRESH = 6.0, IDENT = 0.35, ACT_T = 0.10, SEP_T = 0.18, GW = 16, GH = 32;
const comp = createCompositor({ shots: all, W, H, draft: true });
const small = createCanvas(CW, CH), sctx = small.getContext('2d', { willReadFrequently: true }), dsm = createCanvas(GW, GH);
const diff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / ((a.length / 4) * 3); };
const descDiff = (A, B) => { let inter = 0, uni = 0; for (let i = 0; i < A.length; i++) { const a = A[i] / 255, b = B[i] / 255; inter += Math.min(a, b); uni += Math.max(a, b); } return uni ? 1 - inter / uni : 0; };
const SIZE_GATE = { wide: 0.40, geo: 0.28, ms: 0.60, cu: 0.85 };
const dil = (mk, r) => { const t = new Uint8Array(CW * CH), o = new Uint8Array(CW * CH);
  for (let y = 0; y < CH; y++) { let last = -1e9; for (let x = 0; x < CW; x++) { if (mk[y * CW + x]) last = x; if (x - last <= r) t[y * CW + x] = 1; } last = 1e9; for (let x = CW - 1; x >= 0; x--) { if (mk[y * CW + x]) last = x; if (last - x <= r) t[y * CW + x] = 1; } }
  for (let x = 0; x < CW; x++) { let last = -1e9; for (let y = 0; y < CH; y++) { if (t[y * CW + x]) last = y; if (y - last <= r) o[y * CW + x] = 1; } last = 1e9; for (let y = CH - 1; y >= 0; y--) { if (t[y * CW + x]) last = y; if (last - y <= r) o[y * CW + x] = 1; } } return o; };
function measure(shot, f) {
  const r = comp.renderFrame(shot, f, { capture: true, noCaptions: true });
  sctx.clearRect(0, 0, CW, CH); sctx.drawImage(r.canvas, 0, 0, CW, CH); const img = new Uint8ClampedArray(sctx.getImageData(0, 0, CW, CH).data);
  const gf = shot.meta.start + f, ids = {};
  for (const [id, e] of r.subjects) {
    if (e.key !== gf) continue; const d = e.ctx.getImageData(0, 0, CW, CH).data; let x0 = CW, y0 = CH, x1 = -1, y1 = -1, cnt = 0;
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (d[(y * CW + x) * 4 + 3] > 128) { cnt++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (cnt < 12) continue; const bw = x1 - x0 + 1, bh = y1 - y0 + 1, o = new Uint8ClampedArray(GW * GH);
    for (let gy = 0; gy < GH; gy++) { const ya = y0 + Math.floor(gy * bh / GH), yb = Math.max(ya + 1, y0 + Math.floor((gy + 1) * bh / GH)); for (let gx = 0; gx < GW; gx++) { const xa = x0 + Math.floor(gx * bw / GW), xb = Math.max(xa + 1, x0 + Math.floor((gx + 1) * bw / GW)); let sA = 0, nA = 0; for (let yy = ya; yy < yb; yy++) for (let xx = xa; xx < xb; xx++) { sA += d[(yy * CW + xx) * 4 + 3]; nA++; } o[gy * GW + gx] = sA / nA; } }
    const mk = new Uint8Array(CW * CH); for (let q = 0; q < CW * CH; q++) mk[q] = d[q * 4 + 3] > 128 ? 1 : 0;
    ids[id] = { h: bh / CH, area: cnt / (CW * CH), desc: o, mask: mk };
  }
  return { img, ids };
}
let fails = 0;
for (const shot of sel) {
  const m = shot.meta, n = m.frames, per = [];
  for (let f = 0; f < n; f += 2) per.push({ f, ...measure(shot, f) });
  const mid = Math.floor(per.length / 2), d1 = diff(per[0].img, per[mid].img), d2 = diff(per[mid].img, per[per.length - 1].img);
  const exempt = (f) => [...(m.holdOk || [])].some(([a, b]) => f >= a && f <= b);
  let run = 0, worst = 0, worstAt = 0; for (let i = 1; i < per.length; i++) { if (diff(per[i - 1].img, per[i].img) < IDENT && !exempt(per[i].f)) { run++; if (run > worst) { worst = run; worstAt = per[i].f; } } else run = 0; }
  const staticS = (worst * 2) / 30; let pass = (n < 12 || (d1 >= THRESH && d2 >= THRESH)) && staticS <= 1.0; const lines = [];
  // SIZE
  const cuts = m.framing && m.framing.length ? m.framing : null, sizeOut = [], sepOut = [];
  if (cuts) for (let ci = 0; ci < cuts.length; ci++) {
    const c0 = cuts[ci], f0 = c0.f0 ?? 0, f1 = c0.f1 ?? (cuts[ci + 1] ? cuts[ci + 1].f0 - 1 : n - 1), gate = SIZE_GATE[c0.type];
    const hs = per.filter((p) => p.f >= f0 && p.f <= f1).map((p) => (c0.main ? (p.ids[c0.main] ? p.ids[c0.main].h : 0) : Math.max(0, ...Object.values(p.ids).map((e) => e.h)))).sort((a, b) => a - b), med = hs.length ? hs[Math.floor(hs.length / 2)] : 0;
    if (gate == null || m.noSubject) sizeOut.push(`${c0.type}:${c0.main || '*'} ${(med * 100).toFixed(0)}% n/a`); else { const ok = med >= gate; if (!ok) pass = false; sizeOut.push(`${c0.type}:${c0.main || '*'} ${(med * 100).toFixed(0)}%/${gate * 100 | 0} ${ok ? 'ok' : 'FAIL'}`); }
    // SEPARATION
    if (c0.main && !m.noSubject && c0.type !== 'insert') {
      const smp = per.filter((p) => p.f >= f0 && p.f <= f1 && p.ids[c0.main]); const take = [smp[0], smp[Math.floor(smp.length / 2)], smp[smp.length - 1]].filter((v, i, a) => v && a.indexOf(v) === i), vals = [];
      for (const p of take) { const e = p.ids[c0.main], others = new Uint8Array(CW * CH); for (const [oid, oe] of Object.entries(p.ids)) if (oid !== c0.main) for (let q = 0; q < others.length; q++) if (oe.mask[q]) others[q] = 1;
        const d3 = dil(e.mask, 3), d11 = dil(e.mask, 11), d2 = dil(e.mask, 2); let sb = 0, nb = 0, sr = 0, nr = 0, sg = 0, ng = 0;
        for (let q = 0; q < e.mask.length; q++) { const L = (0.2126 * p.img[q * 4] + 0.7152 * p.img[q * 4 + 1] + 0.0722 * p.img[q * 4 + 2]) / 255; if (e.mask[q]) { sb += L; nb++; } else if (d11[q] && !d3[q] && !others[q]) { sg += L; ng++; } if (d2[q] && !e.mask[q] === false) {} }
        // rim = pixels of the mask within 2 px of its border
        const inv = new Uint8Array(CW * CH); for (let q = 0; q < inv.length; q++) inv[q] = e.mask[q] ? 0 : 1; const dd = dil(inv, 2); for (let q = 0; q < e.mask.length; q++) if (e.mask[q] && dd[q]) { sr += (0.2126 * p.img[q * 4] + 0.7152 * p.img[q * 4 + 1] + 0.0722 * p.img[q * 4 + 2]) / 255; nr++; }
        if (nb && ng > 20) { const body = sb / nb, ring = sg / ng, rim = nr ? sr / nr : body; vals.push(Math.max(Math.abs(body - ring), Math.abs(rim - ring))); if (process.env.SEPDBG) console.log('   sep dbg', m.id, c0.main, 'body', body.toFixed(2), 'rim', rim.toFixed(2), 'ring', ring.toFixed(2)); } }
      if (vals.length) { const cm = vals.reduce((a, b) => a + b, 0) / vals.length, ok = cm >= SEP_T; if (!ok) pass = false; sepOut.push(`${c0.main} ${cm.toFixed(2)}/${SEP_T} ${ok ? 'ok' : 'FAIL'}`); }
    }
  }
  lines.push(`size ${sizeOut.join(' | ') || 'n/a'}`); lines.push(`separation ${sepOut.join(' | ') || 'n/a'}`);
  // ACTING
  const actOut = [], ids = [...new Set(per.flatMap((p) => Object.keys(p.ids)))].sort(), cutStarts = (m.cuts && m.cuts.length ? m.cuts : [0]);
  const hold = (id, f) => exempt(f) || ((m.actHold && m.actHold[id]) || []).some(([a, b]) => f >= a && f <= b) || (m.actExempt || []).includes(id);
  for (const id of ids) { let w = 1, wAt = -1, wins = 0;
    for (let ci = 0; ci < cutStarts.length; ci++) { const a = cutStarts[ci], b = (cutStarts[ci + 1] ?? n) - 1, L = Math.min(30, b - a + 1); if (L < 8) continue;
      const seg = per.filter((p) => p.f >= a && p.f <= b && p.ids[id] && p.ids[id].area >= 0.004);
      for (let i = 0; i < seg.length; i++) { const win = seg.filter((p) => p.f >= seg[i].f && p.f < seg[i].f + L); if (win.length < 0.8 * (L / 2) || seg[i].f + L - 1 > b + 1) continue; if (win.some((p) => hold(id, p.f))) continue;
        let d = 0; for (let x = 0; x < win.length; x++) for (let y = x + 1; y < win.length; y++) d = Math.max(d, descDiff(win[x].ids[id].desc, win[y].ids[id].desc)); wins++; if (d < w) { w = d; wAt = seg[i].f; } } }
    if (!wins) { actOut.push(`${id} n/a`); continue; } const ok = w >= ACT_T; if (!ok) pass = false; actOut.push(`${id} ${w.toFixed(3)}${ok ? '' : ' FAIL@f' + wAt}`); }
  lines.push(`acting(>=${ACT_T}) ${actOut.join(' | ') || 'no characters'}`);
  // LOCOMOTION
  if (m.locomotion) { const lo = []; for (const Lc of m.locomotion) { const sp = CHARS[Lc.id], g = analyseGait(sp, Lc.fn, Lc.t0, Lc.t1, Lc.speed); let hipMin = 9; for (let t = Lc.t0; t <= Lc.t1; t += 1 / 30) { const st = Lc.fn(t), sk = solveSkeleton(sp, st); hipMin = Math.min(hipMin, (sk.pelvis[1] - (st.air || 0)) / (sp.prop.ankle + sp.prop.legLen)); }
      const ok = hipMin >= 0.92 && g.lateralSpreadMax <= 1.4 && g.slide <= 0.5; if (!ok) pass = false; lo.push(`${Lc.id} hip ${hipMin.toFixed(2)}/0.92 spread ${g.lateralSpreadMax.toFixed(2)}/1.4 slide ${g.slide.toFixed(2)}/0.5 ${ok ? 'ok' : 'FAIL'}`); } lines.push('locomotion ' + lo.join(' || ')); }
  if (!pass) fails++;
  console.log(`${pass ? 'PASS' : 'FAIL'} ${m.id} (${String(n).padStart(3)}f) first-mid ${d1.toFixed(1)} mid-last ${d2.toFixed(1)} longest-static ${staticS.toFixed(2)}s${worst ? ' @f' + worstAt : ''}\n      ${lines.join('\n      ')}`);
}
console.log(`\n${sel.length} shots: ${sel.length - fails} PASS, ${fails} FAIL`); if (fails) process.exitCode = 1;
