/**
 * compositor.mjs - builds the per-frame render context R, runs the shot's render(R), then applies the ONE reel grade (phase tints come from the sky clock),
 * vignette, grain, letterbox and the captions. R API (used by shots/sets):
 *   R.ctx R.W R.H R.f R.t (shot-local frame/seconds)  R.gf R.T (global)  R.hour R.sky  R.light {L,key,rim,shadow,...}
 *   R.useCam(path, {focus}) -> cam (kit2 camera3d path function of local seconds)    R.cam
 *   R.actor(id, stateFn, opts) queue a character;  R.item(depthPos, fn) queue anything;  R.flush() draw queued items far -> near
 */
import { createCanvas } from './canvas.mjs';
import { makeCamera } from './kit2/camera3d.mjs';
import { skyAt, clockAt, lightScreenDir } from './sky.mjs';
import { drawActor, drawDog } from './actor.mjs';

import { drawCaption } from './captions.mjs';
import { hash } from './kit2/util.mjs';
import { hex2rgb } from './rig.mjs';

const TINT = { dawn: ['#FF9A7A', 0.10], gold: ['#FFC070', 0.10], rose: ['#FF7A8A', 0.09], violet: ['#6A4AB0', 0.16], night: ['#1A2A6A', 0.22], none: ['#FFFFFF', 0] };
export function createCompositor({ W, H, shots, draft }) {
  const canvas = createCanvas(W, H), ctx = canvas.getContext('2d');
  const noise = []; for (let i = 0; i < 4; i++) { const c = createCanvas(128, 128), x = c.getContext('2d'), d = x.createImageData(128, 128); for (let j = 0; j < d.data.length; j += 4) { const v = (hash(i, j, 9) * 255) | 0; d.data[j] = d.data[j + 1] = d.data[j + 2] = v; d.data[j + 3] = 255; } x.putImageData(d, 0, 0); noise.push(c); }
  const noisePat = noise.map((c) => ctx.createPattern(c, 'repeat'));
  const vig = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.72); vig.addColorStop(0, 'rgba(10,16,40,0)'); vig.addColorStop(1, 'rgba(10,16,40,0.34)');
  const subjScratch = new Map(), subjCanvases = new Map();

  function renderFrame(shot, f, { capture = false, noCaptions = false } = {}) {
    const m = shot.meta, gf = m.start + f;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H);
    const R = { ctx, W, H, f, t: f / 30, gf, T: gf / 30, meta: m, items: [], draft, light: {}, noCaptions };
    R.hour = m.hour ? m.hour(R.t, gf) : clockAt(gf); R.sky = skyAt(R.hour);
    R.useCam = (path, o = {}) => { const k = path(R.t); R.cam = makeCamera({ pos: k.pos, target: k.target, lens: k.lens, roll: k.roll || 0, W, H, focus: o.focus }); R.camKey = k; R.setLight(); return R.cam; };
    R.setLight = (o = {}) => { const S = R.sky; R.light = { L: lightScreenDir(R.cam, S, o.minUp ?? 0.3), key: S.key, rim: S.rim, shadow: S.shadow, shadowA: 0.5, shadowRGB: '48,58,120', keyA: 0.14, shadowA2: 0.3, ...(m.light || {}), ...o }; };
    R.item = (pos, fn) => { const d = R.cam.project(pos[0], pos[1], pos[2]).depth; R.items.push({ d, fn }); };
    R.actor = (id, st, opts = {}) => { const s0 = st(R.t); if (s0.hidden) return; const at = s0.at || [0, 0, 0]; R.item(at, () => { const r = drawActor(R, id, st, opts); if (r) { R.lastActor = r; (R.actorLog ||= {})[id] = r; } }); };
    R.dog = (st, opts = {}) => { const s0 = st(R.t); if (s0.hidden) return; R.item(s0.at || [0, 0, 0], () => { drawDog(R, st, opts); }); };
    // R.markSubject(id, fn): run any hand-drawn character/prop code (local helpers, plane-drawn dogs) so the motion gate measures its own pixels.
    // fn draws on R.ctx (swapped to a scratch canvas while measuring); in a normal render it just runs fn().
    R.markSubject = (id, fn) => { if (!capture) return fn(); let sc = subjScratch.get(W); if (!sc) { const c = createCanvas(W, H); sc = { canvas: c, ctx: c.getContext('2d') }; subjScratch.set(W, sc); } sc.ctx.clearRect(0, 0, W, H); const main = R.ctx; R.ctx = sc.ctx; let r; try { r = fn(); } finally { R.ctx = main; } main.drawImage(sc.canvas, 0, 0); R.capture(id, sc.canvas, { x: 0, y: 0, w: W, h: H }); return r; };
    R.flush = () => { R.items.sort((a, b) => b.d - a.d); for (const it of R.items) it.fn(); R.items.length = 0; };
    if (capture) R.capture = (id, layer, bb) => { let e = subjCanvases.get(id); if (!e) { const c = createCanvas(270, 480); e = { canvas: c, ctx: c.getContext('2d'), key: -1 }; subjCanvases.set(id, e); } if (e.key !== gf) { e.ctx.clearRect(0, 0, 270, 480); e.key = gf; } e.ctx.drawImage(layer, bb.x, bb.y, bb.w, bb.h, (bb.x * 270) / W, (bb.y * 480) / H, (bb.w * 270) / W, (bb.h * 480) / H); };
    shot.render(R);
    R.flush();
    post(R, m, gf);
    return { canvas, R, subjects: subjCanvases };
  }
  function post(R, m, gf) {
    const S = R.sky, [tc, ta] = TINT[S.phase] || TINT.none;
    if (ta > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = tc; ctx.globalAlpha = ta * 2.4; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (R.flash || m.flash) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.globalAlpha = 0.55 * (R.flash ?? 1); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = '#7C93A8'; ctx.globalAlpha = 0.35; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    // base grade (identical everywhere): gentle contrast + warm highlights
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(120,140,200,0.18)'); g.addColorStop(1, 'rgba(255,220,170,0.16)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.07; ctx.fillStyle = noisePat[gf % 4]; ctx.translate(hash(gf, 1) * 128, hash(gf, 2) * 128); ctx.fillRect(-128, -128, W + 256, H + 256); ctx.restore();
    if (m.letterbox) { const lb = m.letterbox(R.t); if (lb > 0) { ctx.fillStyle = '#000'; const bh = lb * H * 0.1; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh); } }
    if (!m.noCaptions && !R.noCaptions) drawCaption(ctx, W, H, gf, { yBase: m.captionY ? m.captionY * H : null });
    if (m.fadeIn && R.t < m.fadeIn) { ctx.fillStyle = `rgba(0,0,0,${1 - R.t / m.fadeIn})`; ctx.fillRect(0, 0, W, H); }
  }
  return { canvas, ctx, renderFrame, W, H, subjCanvases };
}
