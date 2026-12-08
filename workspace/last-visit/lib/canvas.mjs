// canvas shim: @napi-rs/canvas + fonts (Noto Sans Devanagari Bold + Noto Sans Bold from last-visit/fonts)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '..');
const mod = createRequire(path.join(ROOT, 'package.json'))('@napi-rs/canvas');
export const { createCanvas, GlobalFonts, loadImage, Path2D } = mod;
let fontsDone = false;
export function ensureFonts() {
  if (fontsDone) return; fontsDone = true;
  GlobalFonts.registerFromPath(path.join(ROOT, 'fonts', 'NotoSansDevanagari-Bold.ttf'), 'LV Devanagari');
  GlobalFonts.registerFromPath(path.join(ROOT, 'fonts', 'NotoSans-Bold.ttf'), 'LV Latin');
}
export const FONT_STACK = '"LV Latin", "LV Devanagari", sans-serif';
ensureFonts();
