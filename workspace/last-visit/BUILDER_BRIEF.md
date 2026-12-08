# BUILDER BRIEF - The Last Visit (9:16, 4663 frames, 30 fps, 85 shots)
Plan: preprod/ (DESIGN, shots.json, captions.json). Audio is fixed (workspace/downloads/DgUPWomo4HP/audio_exact.m4a); never touch it.

## Build a shot
1. Copy shots/s10.mjs to shots/sNN.mjs. Export `meta` ({framing, hour}) and `render(R)`. Without a file, shots/index.mjs uses the stub card.
2. Per shot: R.useCam(path) (kit2 camera3d: keyPath/orbitPath/withSpring/withHandheld), R.setLight, a set (sets/pond|town|interior), then R.actor(id, t=>pose, opts) and R.flush(). World: x right, y up, camera at +z looking -z.
3. Actors: assets/{boy,lily,mom,dad,visitor,extras}.mjs (CHARS). Pose keys: at, worldYaw, armL/armR ({a,b,e} or {ikWorld,pole}), hand {L,R}: open|fist|point|hold|flat, face {mouth,brow,blush,tear,blink,look}, headYaw/Pitch/Roll, visit 0..1, dissolve 0..1, hidden. Helpers in lib/poses.mjs and lib/acting.mjs (step, bump, settle, smooth). Chips: lib/chips.mjs. Boy has reflects:false.
4. Render: `node render.mjs --shots S13-S20 --draft --workers 3`; `--force` to ignore cache; `--assemble` and `--verify` for the whole reel. Sheet: `node tools/sheet.mjs S13-S20 --fps 2 --cols 10 --tile 160 --out <png>` then OPEN it.
## Rules
Each owner builds only their range; one lock per shot (renders/draft/<ID>.lock). No cross-repo imports. Workers <= 3, ffmpeg in `timeout 300`. No commits. Captions burn automatically from captions.json.
## Review loop
Render, open sheet at phone size, list failures per shot (small subjects, floating props, mannequin acting, no camera move), fix, repeat. tools/motion_check.mjs is NOT written yet (reference: tools/motion_check_ref.mjs).
