/**
 * hook.mjs — the minimal integration point for an episode compositor.
 *
 * In ep02v3/lib/compositor.mjs, after `applyGrade(...)` (or instead of it) and BEFORE the smash-to-black/captions:
 *
 *   import { directorPass } from '../../kit2/hook.mjs';
 *   ...
 *   if (!inked) directorPass(ctx, W, H, { meta, frame: env.gf, seed, lights: env.kit2Lights, letterbox: env.kit2Letterbox });
 *
 * meta.phase ('cyan'|'red'|'gold'|{a,b,mix}) selects the tint; meta.director = { preset?, strength?, letterbox? } overrides per shot.
 * The director keeps one instance per preset so LUTs and grain tiles are built once.
 */
import { createDirector } from './director.mjs';
const cache = new Map();
export function getDirector(preset = 'standard', opts = {}) {
  const key = preset + JSON.stringify(opts);
  let d = cache.get(key);
  if (!d) { d = createDirector({ preset, ...opts }); cache.set(key, d); }
  return d;
}
export function directorPass(ctx, W, H, { meta = {}, frame = 0, seed = 1, lights = null, letterbox = null, preset = null } = {}) {
  const o = meta.director || {};
  const d = getDirector(preset || o.preset || 'standard');
  d.apply(ctx, W, H, { frame, seed, phase: meta.phase, lights, strength: o.strength ?? 1, letterbox: letterbox ?? o.letterbox ?? 0 });
}
