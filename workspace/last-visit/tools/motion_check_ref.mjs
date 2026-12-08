/**
 * motion_check — AGENTS 'real motion' gate. node films/root-access/ep02v4/tools/motion_check.mjs [S10 S19-S22 | all] [--subject]
 * Per shot (draft, 270x480): first->mid and mid->last mean abs diff >= 6.0 and longest identical run <= 1.0 s unless meta.quiet/vacuum/holdOk.
 * Uses cached draft PNGs when present (render through the real pipeline first), else renders in-process.
 * --subject: ALSO measures the SUBJECT layer only (env.markSubject / env.layer('subject') pixels): coverage of the frame and frame-to-frame
 *   change inside the subject mask, so rain/grain/HUD/captions cannot make a still character pass. FAIL if the subject moves < 0.6 mean-diff
 *   over any 1 s window (unless exempt) or covers < 1.5 % of the frame (shots that declare meta.noSubject: true skip it).
 * --subject ALSO runs two per-character gates (each character renders to its own 'subject:<id>' layer via characterItem/env.markSubject(canvas,id)):
 *   SIZE   meta.framing = [{ f0, type:'wide'|'ms'|'cu'|'geo'|'insert', main:'<id>' }] per cut. The MAIN subject's own bbox height (median over the cut)
 *          must be >= 40 % of H for a wide, 28 % for an establishing 'geo' wide, 60 % for an MS, 85 % for a CU ('insert' = macro/detail/pov: not gated).
 *          No meta.framing -> the union-subject height is only reported ('size n/a').
 *   ACTING every character on screen (>= 0.4 % of the frame) must change its OWN pose inside any 1 s window (windows never span a hard cut):
 *          the character bbox crop is normalised to 16x32 (soft IoU) so camera push / pan / zoom, rain, grade and HUD do not count; the window's max pose diff must
 *          reach ACT_T (0.10 = 1 - soft-IoU; a still breathing camera-pushed character measures ~0.05-0.07). Exempt: meta.holdOk / quiet / vacuum ranges, meta.actHold = { '<id>': [[f0,f1]] } (scripted freezes), meta.actExempt = ['<id>'].
 */
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage } from '../../../../skill/film-studio/engine/lib/canvas.mjs';
import { setup } from './_common.mjs';
import { analyseRun } from '../gait.mjs';

export async function main(dir, registry, argv) {
  const { comp, draftDir } = await setup(dir, registry);
  const subj = argv.includes('--subject');
  const spec = argv.filter((a) => !a.startsWith('--')).join(',') || 'all';
  const selected = registry.selectShots(spec === 'all' ? 'all' : spec);
  const CW = 270, CH = 480, THRESH = 6.0, IDENT = 0.35, MAXS = 1.0;
  const small = createCanvas(CW, CH), sctx = small.getContext('2d');
  const diff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / ((a.length / 4) * 3); };
  async function grab(shot, f) {
    const k = Math.floor(f / 2), p = path.join(draftDir, shot.meta.id, String(k).padStart(4, '0') + '.png');
    sctx.clearRect(0, 0, CW, CH);
    if (fs.existsSync(p)) sctx.drawImage(await loadImage(p), 0, 0, CW, CH); else sctx.drawImage(comp.renderFrame(shot, Math.min(shot.meta.frames - 1, k * 2)).canvas, 0, 0, CW, CH);
    return new Uint8ClampedArray(sctx.getImageData(0, 0, CW, CH).data);
  }
  function grabSubject(shot, f) { // always in-process (the subject layer is not in the PNGs)
    comp.shared.layers.delete('subject');
    comp.renderFrame(shot, f);
    const e = comp.shared.layers.get('subject');
    sctx.clearRect(0, 0, CW, CH);
    if (e) sctx.drawImage(e.canvas, 0, 0, CW, CH);
    return new Uint8ClampedArray(sctx.getImageData(0, 0, CW, CH).data);
  }
  const SIZE_GATE = { wide: 0.40, geo: 0.28, ms: 0.60, cu: 0.85 }; // insert/macro/pov: not gated
  const ACT_T = 0.10, ACT_WIN = 30, ACT_MINCUT = 20;
  const GW = 16, GH = 32, dsm = createCanvas(GW, GH), dctx = dsm.getContext('2d', { willReadFrequently: true });
  const descDiff = (A, B) => { let inter = 0, uni = 0; for (let i = 0; i < A.length; i++) { const a = A[i] / 255, b = B[i] / 255; inter += Math.min(a, b); uni += Math.max(a, b); } return uni ? 1 - inter / uni : 0; }; // 1 - soft IoU of the normalised silhouettes (alpha coverage)
  /** per-character own-pixel measurements for the sample just rendered: bbox height (fraction of H), area, 24x48 normalised pose descriptor */
  function grabChars(shot, f) {
    const gf = String(shot.meta.start + f), ids = {}; let ux0 = 1e9, uy0 = 1e9, ux1 = -1, uy1 = -1;
    for (const [name, e] of comp.shared.layers) {
      if (!name.startsWith('subject:') || e.key !== gf) continue;
      sctx.clearRect(0, 0, CW, CH); sctx.drawImage(e.canvas, 0, 0, CW, CH);
      const d = sctx.getImageData(0, 0, CW, CH).data; let x0 = CW, y0 = CH, x1 = -1, y1 = -1, cnt = 0;
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (d[(y * CW + x) * 4 + 3] > 128) { cnt++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (cnt < 12) continue;
      ux0 = Math.min(ux0, x0); uy0 = Math.min(uy0, y0); ux1 = Math.max(ux1, x1); uy1 = Math.max(uy1, y1);
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1, o = new Uint8ClampedArray(GW * GH); // box-filtered alpha coverage of the bbox crop (aliasing-free, scale-invariant)
      for (let gy = 0; gy < GH; gy++) { const ya = y0 + Math.floor(gy * bh / GH), yb = Math.max(ya + 1, y0 + Math.floor((gy + 1) * bh / GH)); for (let gx = 0; gx < GW; gx++) { const xa = x0 + Math.floor(gx * bw / GW), xb = Math.max(xa + 1, x0 + Math.floor((gx + 1) * bw / GW)); let sA = 0, nA = 0; for (let yy = ya; yy < yb; yy++) for (let xx = xa; xx < xb; xx++) { sA += d[(yy * CW + xx) * 4 + 3]; nA++; } o[gy * GW + gx] = sA / nA; } }
      const mk = new Uint8Array(CW * CH); for (let q = 0; q < CW * CH; q++) mk[q] = d[q * 4 + 3] > 128 ? 1 : 0;
      ids[name.slice(8)] = { h: bh / CH, area: cnt / (CW * CH), bbox: [x0, y0, x1, y1], desc: o, mask: mk };
    }
    return { ids, union: { h: uy1 >= 0 ? (uy1 - uy0 + 1) / CH : 0 } };
  }
  let fails = 0;
  for (const shot of selected) {
    const m = shot.meta, n = m.frames, imgs = [], idx = [];
    for (let f = 0; f < n; f += 2) { imgs.push(await grab(shot, f)); idx.push(f); }
    const d1 = diff(imgs[0], imgs[Math.floor(imgs.length / 2)]), d2 = diff(imgs[Math.floor(imgs.length / 2)], imgs[imgs.length - 1]);
    const exempt = (f) => (m.blackFrom != null && f >= m.blackFrom) || [...(m.quiet || []), ...(m.vacuum || []), ...(m.holdOk || [])].some(([a, b]) => f >= a && f <= b);
    let run = 0, worst = 0, worstAt = 0;
    for (let i = 1; i < imgs.length; i++) { if (diff(imgs[i - 1], imgs[i]) < IDENT && !exempt(idx[i])) { run++; if (run > worst) { worst = run; worstAt = idx[i]; } } else run = 0; }
    const staticS = (worst * 2) / 30;
    let pass = (n < 12 || (d1 >= THRESH && d2 >= THRESH)) && staticS <= MAXS;
    let extra = '';
    if (subj && !m.noSubject) {
      const step = 2, a0 = [], cov = [];
      const per = []; // per-sample: { f, ids:{id:{bbox,h,area,desc}}, union:{h} }
      for (let f = 0; f < n; f += step) {
        const px = grabSubject(shot, f);
        let c = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 128) c++;
        cov.push(c / (CW * CH)); a0.push(px);
        per.push({ f, ...grabChars(shot, f) });
      }
      const meanCov = cov.reduce((a, b) => a + b, 0) / cov.length;
      let moved = 0, pairs = 0;
      for (let i = 1; i < a0.length; i++) { let s = 0, k = 0; for (let j = 0; j < a0[i].length; j += 4) { if (a0[i][j + 3] > 128 || a0[i - 1][j + 3] > 128) { s += Math.abs(a0[i][j] - a0[i - 1][j]) + Math.abs(a0[i][j + 1] - a0[i - 1][j + 1]) + Math.abs(a0[i][j + 2] - a0[i - 1][j + 2]) + Math.abs(a0[i][j + 3] - a0[i - 1][j + 3]); k++; } } moved += k ? s / (k * 4) : 0; pairs++; }
      moved /= Math.max(1, pairs);
      const sp = meanCov >= 0.015 && moved >= 0.6;
      if (!sp) pass = false;
      extra = ` | subject cover ${(meanCov * 100).toFixed(1)}% move ${moved.toFixed(2)} ${sp ? 'ok' : 'FAIL'}`;
      // ── SIZE gate ──
      const cuts = (m.framing && m.framing.length ? m.framing : null);
      const sizeOut = [];
      if (cuts) {
        for (let ci = 0; ci < cuts.length; ci++) {
          const c0 = cuts[ci], f0 = c0.f0 ?? 0, f1 = c0.f1 ?? (cuts[ci + 1] ? cuts[ci + 1].f0 - 1 : n - 1);
          const gate = SIZE_GATE[c0.type];
          const hs = per.filter((p) => p.f >= f0 + 2 && p.f <= f1 - 1).map((p) => (c0.main ? (p.ids[c0.main] ? p.ids[c0.main].h : 0) : p.union.h)).sort((a, b) => a - b);
          const med = hs.length ? hs[Math.floor(hs.length / 2)] : 0;
          if (gate == null) { sizeOut.push(`${c0.type}:${c0.main || '*'} ${(med * 100).toFixed(0)}% n/a`); continue; }
          const ok = med >= gate; if (!ok) pass = false;
          sizeOut.push(`${c0.type}:${c0.main || '*'} ${(med * 100).toFixed(0)}%/${(gate * 100) | 0} ${ok ? 'ok' : 'FAIL'}`);
        }
      } else {
        const hs = per.map((p) => p.union.h).sort((a, b) => a - b); sizeOut.push(`union ${(hs[Math.floor(hs.length / 2)] * 100).toFixed(0)}% (no meta.framing: size n/a)`);
      }
      extra += `\n        size   ${sizeOut.join(' | ')}`;
      // ── VALUE-SEPARATION gate ── mean luma (sRGB 0..1, as composited incl. grade) of the MAIN subject's own pixels and of its rim band (outer 2 px) vs a ring of
      //    background just outside its mask (3..11 px out, other characters excluded). contrast = max(|body - ring|, |rim - ring|). FAIL < SEP_T (calibrated: S16 Val MS reads well, S12 c2 grunts dissolve).
      const SEP_T = Number(process.env.SEP_T || 0.18), sepOut = [];
      const lumA = (px, i) => (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
      const dil = (mk, r) => { const t = new Uint8Array(CW * CH), o = new Uint8Array(CW * CH); // separable square dilation (fast)
        for (let y = 0; y < CH; y++) { let last = -1e9; for (let x = 0; x < CW; x++) { if (mk[y * CW + x]) last = x; if (x - last <= r) t[y * CW + x] = 1; } last = 1e9; for (let x = CW - 1; x >= 0; x--) { if (mk[y * CW + x]) last = x; if (last - x <= r) t[y * CW + x] = 1; } }
        for (let x = 0; x < CW; x++) { let last = -1e9; for (let y = 0; y < CH; y++) { if (t[y * CW + x]) last = y; if (y - last <= r) o[y * CW + x] = 1; } last = 1e9; for (let y = CH - 1; y >= 0; y--) { if (t[y * CW + x]) last = y; if (last - y <= r) o[y * CW + x] = 1; } }
        return o; };
      const ero = (mk, r) => { const inv = new Uint8Array(CW * CH); for (let q = 0; q < inv.length; q++) inv[q] = mk[q] ? 0 : 1; const dd = dil(inv, r); const o = new Uint8Array(CW * CH); for (let q = 0; q < o.length; q++) o[q] = mk[q] && !dd[q] ? 1 : 0; return o; };
      if (cuts) for (let ci = 0; ci < cuts.length; ci++) {
        const c0 = cuts[ci]; if (!c0.main) continue;
        const f0 = c0.f0 ?? 0, f1 = c0.f1 ?? (cuts[ci + 1] ? cuts[ci + 1].f0 - 1 : n - 1);
        const smp = per.filter((p) => p.f >= f0 + 2 && p.f <= f1 - 1 && p.ids[c0.main]); if (!smp.length) continue;
        const take = [smp[0], smp[Math.floor(smp.length / 2)], smp[smp.length - 1]].filter((v, i, a) => a.indexOf(v) === i), vals = [];
        for (const p of take) {
          const e = p.ids[c0.main], px = imgs[Math.floor(p.f / 2)], others = new Uint8Array(CW * CH);
          for (const [oid, oe] of Object.entries(p.ids)) if (oid !== c0.main) for (let q = 0; q < others.length; q++) if (oe.mask[q]) others[q] = 1;
          const d3 = dil(e.mask, 3), d11 = dil(e.mask, 11);
          let sb = 0, nb = 0, sr = 0, nr = 0, sg = 0, ng = 0; const er = ero(e.mask, 2);
          for (let q = 0; q < e.mask.length; q++) { const L = lumA(px, q * 4); if (e.mask[q]) { sb += L; nb++; if (!er[q]) { sr += L; nr++; } } else if (d11[q] && !d3[q] && !others[q]) { sg += L; ng++; } }
          if (nb && ng > 20) { const body = sb / nb, ring = sg / ng, rim = nr ? sr / nr : body; vals.push({ body, rim, ring, c: Math.max(Math.abs(body - ring), Math.abs(rim - ring)) }); }
        }
        if (!vals.length) { sepOut.push(`cut${ci} ${c0.main} n/a`); continue; }
        const mv = (k) => vals.reduce((a, v) => a + v[k], 0) / vals.length, cmin = Math.min(...vals.map((v) => v.c)), cmean = vals.reduce((a, v) => a + v.c, 0) / vals.length;
        const ok = cmean >= SEP_T; if (!ok) pass = false;
        sepOut.push(`cut${ci} ${c0.main} body ${mv('body').toFixed(2)} rim ${mv('rim').toFixed(2)} bg ${mv('ring').toFixed(2)} contrast ${cmean.toFixed(2)} (min ${cmin.toFixed(2)})/${SEP_T} ${ok ? 'ok' : 'FAIL'}`);
      }
      extra += `\n        separation ${sepOut.join(' | ') || 'n/a'}`;
      // ── LOCOMOTION gate (squat check): meta.locomotion = [{ id, skel, samples: () => [{ J, spd }] }] ──
      if (m.locomotion) {
        const lo = [];
        for (const L of m.locomotion) {
          const r = analyseRun(L.skel || 'grunt', L.samples());
          if (r.skipped) { lo.push(`${L.id} n/a (${r.n} running frames < 1 stride)`); continue; }
          const ok = r.fails.length === 0; if (!ok) pass = false;
          lo.push(`${L.id} hip ${r.hipRatio.toFixed(2)}/0.92 | knee min ${r.minFlex.map((v) => v.toFixed(0)).join('/')} deg (<25) | straight ${(r.straightPct * 100).toFixed(0)} % (>=35) | foot spread ${r.spreadN ? `max ${r.maxSpread.toFixed(2)}x hip, ${(r.spreadBadPct * 100).toFixed(0)} % over 1.4x (<=15 %)` : 'n/a (profile view)'} | flight ${(r.flightPct * 100).toFixed(0)} % ${r.fastN >= 4 ? `of fast frames ${(r.fastFlightPct * 100).toFixed(0)} %` : '(speed < 4 m/s: n/a)'} ${ok ? 'ok' : 'FAIL: ' + r.fails.join('; ')}`);
        }
        extra += `\n        locomotion ${lo.join(' || ')}`;
      }
      // ── ACTING gate ──
      const cutStarts = (m.cuts && m.cuts.length ? m.cuts : [0]), actOut = [];
      const ids = [...new Set(per.flatMap((p) => Object.keys(p.ids)))].sort();
      const hold = (id, f) => exempt(f) || ((m.actHold && m.actHold[id]) || []).some(([a, b]) => f >= a && f <= b) || (m.actExempt || []).includes(id);
      if (process.env.ACT_DEBUG) for (const id of ids) { if (process.env.ACT_DEBUG !== '1' && process.env.ACT_DEBUG !== id) continue; const q = per.filter((p) => p.ids[id]); console.log(`  [dbg ${id}] area ${q.map((p) => (p.ids[id].area * 100).toFixed(1)).join(',')}`); console.log(`  [dbg ${id}] d-vs-prev ${q.map((p, i) => (i ? descDiff(q[i - 1].ids[id].desc, p.ids[id].desc).toFixed(3) : '-')).join(' ')}`); console.log(`  [dbg ${id}] d-vs-first ${q.map((p) => descDiff(q[0].ids[id].desc, p.ids[id].desc).toFixed(3)).join(' ')}`); }
      for (const id of ids) {
        let worst = 1, worstAt = -1, windows = 0, best = 0;
        for (let ci = 0; ci < cutStarts.length; ci++) {
          const a = cutStarts[ci], b = (cutStarts[ci + 1] ?? n) - 1;
          const L = Math.min(ACT_WIN, b - a + 1);
          if (L < ACT_MINCUT) continue;
          const seg = per.filter((p) => p.f >= a && p.f <= b && p.ids[id] && p.ids[id].area >= 0.004);
          for (let i = 0; i < seg.length; i++) {
            const win = seg.filter((p) => p.f >= seg[i].f && p.f < seg[i].f + L);
            if (win.length < 0.8 * (L / step) || seg[i].f + L - 1 > b + 1) continue;
            if (win.some((p) => hold(id, p.f))) continue;
            let d = 0; for (let x = 0; x < win.length; x++) for (let y = x + 1; y < win.length; y++) d = Math.max(d, descDiff(win[x].ids[id].desc, win[y].ids[id].desc));
            windows++; best = Math.max(best, d);
            if (d < worst) { worst = d; worstAt = seg[i].f; }
          }
        }
        if (!windows) { actOut.push(`${id} n/a`); continue; }
        const ok = worst >= ACT_T; if (!ok) pass = false;
        actOut.push(`${id} ${worst.toFixed(3)}${ok ? '' : ` FAIL @f${worstAt}`}`);
      }
      extra += `\n        acting (min 1s pose change, gate ${ACT_T}) ${actOut.join(' | ') || 'no characters'}`;
    }
    if (!pass) fails++;
    console.log(`${pass ? 'PASS' : 'FAIL'} ${m.id} (${String(n).padStart(3)}f) first-mid ${d1.toFixed(2).padStart(6)} mid-last ${d2.toFixed(2).padStart(6)} longest-static ${staticS.toFixed(2)}s${worst ? ` @f${worstAt}` : ''}${extra}`);
  }
  console.log(`\n${selected.length} shots: ${selected.length - fails} PASS, ${fails} FAIL`);
  if (fails) process.exitCode = 1;
}
