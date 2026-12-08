# BUILD_PLAN.md: "The Last Visit"

155.43 s, 30 fps, 4,663 frames, 85 shots (mean 1.83 s). Build classes in `shots.json` (`build_class`): **A** (52 shots) = standard: existing rig poses + a finished set + kit2 camera; **B** (29) = needs one special effect, prop interaction or two-body contact; **C** (4: S15, S24, S62, S63) = bespoke compositing or multi-element inserts. Cloud renders shot segments only; the episode is assembled locally with `-c copy` and the exact audio is muxed with `-c:v copy` (AGENTS.md section 2). The audio files are never touched.

## 1. Build order

**Step 0. Gate and proof of timing (1 session, main workspace).**
- Re-run the pre-production gate on `shots.json` (frame totals = 4,663, no gap/overlap, subject sizes, cut-on-gap/hit table).
- Build the **animatic**: 85 stub cards (flat colours + shot id + caption cards from `captions.json`) at the exact frame ranges, muxed with the unchanged audio, 270x480, 15 fps, `timeout 300`. Check by eye and ear that every cut sits on the planned word gap or hit. This is the only render done before assets exist, and it is small.
- Verify the Devanagari font (risk R1) and add it to the repo.

**Step 1. Shared systems (2 sessions, can run in parallel worktrees).**
- 1a: paper-craft shading + edge boil + `Kaagaz-Barf` grade phases (`dawn`, `gold`, `rose`, `violet`, `night`, `flash`); sky-arc/clock driver + HUD sun-arc; caption renderer.
- 1b: snow footprint height-field with per-character behaviour and **melt**; ember/Visit-light FX (rim, motes, dissolve); `reflectLayer` with a per-layer include flag (Lily reflects, Boy does not).

**Step 2. Characters (3 sessions; Antigravity and OpenCode alternate per AGENTS.md section 6).**
- 2a: BOY + LILY (hero rigs, 8 mouth shapes, expression set, walk/run for child12 and child7, hug, hand-hold, crouch, nose wipe, flip, throw-sheet, push/fall for flashbacks).
- 2b: MOM + DAD + BISCUIT (kitchen/porch acting sets; dog: sit, trot, whimper, head track, nose snuffle).
- 2c: VISITOR icon + 4 extras templates + props (newspaper, TV, plug, plate, mug, pancakes, memorial stake, sign, clock tower).
- Gate for each: 135 px thumbnail silhouette test, curvy/masculine/kid proportion checks, held props wrapped by fingers, no duplicate props.

**Step 3. Sets (3 sessions).**
- 3a: MIRROR POND (7 setups + flashback 3 setups; the hero set; ice reflection).
- 3b: KITCHEN (6 setups) + HALL + LIVING ROOM.
- 3c: VILLAGE + LANE + STREET + HOUSE-EXTERIOR + SNOW macro; sky arc wiring per section.

**Step 4. Shot builds by section (frames from SHOTLIST; one owner per range, never two agents on the same shot).**
- A rules S01-S16 (f0-1050), B morning S17-S27 (to f1609), C day S28-S39 (to f2330), D chase S40-S49 (to f2777), E pond S50-S66 (to f3698), F goodbye S67-S84 (to f4529), G outro S85.
- Only one main-workspace step at a time; renders, contact sheets and wavs are made there. Cloud workflow for the full segment renders (`tools/cloud-render/push_ep01.sh` pattern; workflow edits via the Lead and the GitHub connector, not the phone token).

**Step 5. Review loop (AGENTS.md section 5).** 2 fps contact sheets across the whole film, motion check (subject pixels, not global), per-shot score against section 3, fix, re-render only changed shots, local concat. Budget 3 full loops. Spare steps: keep 2+.

**Step 6. Mux and outro check.** Assemble segments (`-c copy`), mux the exact audio, verify duration 155.43 s, A/V drift 0, hit-frames (S26 f1523, S49 f2730, S50 f2777, S69 f3649, S82 f4381, S85 f4529) by frame extraction.

## 2. Hardest shots (build first, prototype before the rest)

| shots | frames | why hard | proof to build |
|---|---|---|---|
| S20 mirror strip | hall track, f1232+, 6-8 f strip | the key clue: mirror shows only Lily while the Boy stands behind her; must be readable but unnoticed | frame-by-frame preview at 4x |
| S52-S53 true memory | flashback, cold | roles reversed (Lily on the ice, the Boy falls); emotional centre; slow-mo with speedRamp | animatic with rig pose sheet |
| S54-S56 ice level | ice-level + dolly-zoom | reflection of Lily but not the Boy; his boots have no reflection | reflectLayer include-flag test |
| S58-S60 footprints | melt + rewind replay | print forms, glints, melts in ~0.5 s; the replay runs it backwards as ghost amber | footprint melt prototype |
| S67-S69 reveal | LB1 f3649-3710 | lens punch, Visit glow transfers to the Boy | glow transfer + lensPunch |
| S72 hands dissolve, S82 vanish (hug in silhouette) | LB2/LB3 | two-body hug contact with weight; fingertips then the whole body dissolve to embers on the last sliver of sun (f4381) | ember dissolve + hug pose |
| S42-S44 chase (S44 run-back, subject runs at camera) | run | gait gate (`analyseRun`), kid proportions, foreshortened run toward camera | run cycle test, 3/4 and profile |
| S15, S24, S62, S63 (class C) | inserts | newspaper headline + boy photo in 4 frames; flashback cuts; pancake insert | readability at phone size |

## 3. Asset list (new)

1. Rigs: BOY, LILY, MOM, DAD, BISCUIT, VISITOR, 4 extras (adult m/f, child, elder). Expression and gesture sets per DESIGN section 2.
2. FX: footprint field + melt + ghost replay; ember motes + rim + dissolve; breath fog; snow (3 layers); steam; ripple rings; cloth (sheets, scarf tail, hat flaps, braids).
3. Reflection plane with layer include flag; mirror strip for the hall.
4. Sets: Mirror Pond (7 + 3), kitchen (6), hall, living room, village, lane, house exterior with porch, snow macro; sky-arc driver.
5. Props and inserts: newspaper, TV, plug, plates, mug, pancakes, clock tower, sign "Mirror Pond", memorial stake with mustard scarf, candle.
6. Graphics: cut-paper title S85, name chips (first appearances: Lily at S18, Mom, Dad, Biscuit), HUD sun arc, captions, letterbox.
7. Tools reused: kit2, kit, lib_v4 per DESIGN section 5; `motion_check.mjs`, `score_check` is not needed (no new music; the track is the supplied narration).

## 4. Estimate (builder sessions, one session = one focused agent run of a few hours)

| block | sessions |
|---|---|
| Step 0 gate + animatic | 1 |
| Step 1 shared systems | 2 |
| Step 2 characters | 3 |
| Step 3 sets | 3 |
| Step 4 shot builds (85 shots, ~7 shots per session average; class C and hard shots count double) | 12 |
| Step 5 review loops (3) + fixes | 4 |
| Step 6 assemble, mux, outro | 1 |
| spare (AGENTS.md: keep 2+) | 2 |
| **total** | **28** (about 22 if two harnesses run in parallel worktrees on non-colliding blocks) |

Cloud render time is separate (segments per section); local work stays light (stubs, checks, concat copy).

## 5. Risks and mitigations

| id | risk | mitigation |
|---|---|---|
| R1 | No Devanagari font installed in this container (`fc-list` finds none) | add Noto Sans Devanagari / Hind to the repo as assets; test render of every caption glyph (matras, conjuncts, nukta) in Step 0 |
| R2 | Gait rig views for child bodies (profile vs 3/4 vs toward camera) look wrong at speed | prototype S42-S44 first, run `analyseRun`; fall back to profile plus a cut for the toward-camera run |
| R3 | Lip-sync: loose word-onset keyed mouth on a fixed narration; Lily speaks only in 2 short windows (L52-L54, L75-L76) | narrator is voice-over (no lips needed); lip-sync only for Lily and only on those lines |
| R4 | Ice reflection and the "no reflection" clue could be missed or look like a bug | reflectLayer include flag; S54-S56 uses the ice-level angle and the dolly-zoom so the absence is the subject; review with viewers (AGENTS.md 5.6) |
| R5 | 85 shots in 155 s: high count, cost, and fast cuts at phone size | class A reuse of sets and poses; 7 camera setups per hero set already reduce new art; cut counts are fixed by the audio |
| R6 | Fact density 38 facts (12 pairs under 3 s) breaks the "one fact per 4-6 s" gate | documented waiver in SHOTLIST; the picture adds no new facts, only plants clues; viewer test decides |
| R7 | Outro is 4.5 s (the audio tail) versus the ~8 s outro rule | cannot extend without changing the audio length; open question O8; branded title S85 carries the tease |
| R8 | ASR doubts in the transcript ("Thank you" vs "I love you" ~132.7 s, "Dad का" 116.4 s, "incident" vs "accident") change captions | confirm with the user before caption render; captions regenerate from `transcript_fixed.json` via the script |
| R9 | Reference reel style leakage | DESIGN section 1 differences are a gate item; builders do not open the reference reel |
| R10 | Phone overheating / long jobs killed | no full local renders; `timeout 300` on every ffmpeg; cloud for segments |
| R11 | The twist is spoiled by an early clue that is too loud | clue ledger in SHOTLIST section 5 (plant strength per shot); viewer test: spot flagged by 2+ viewers gets dialled down |

## 6. Gates every Step brief must name (playbook sections)

Pre-production gate (production-loop section 5); direction-playbook: facts/pacing, HOLD-BURST-HOLD, reaction shots, 180 rule, subject size, depth/2.5D, one grade with phase tints, letterbox on at most 3 beats (LB1 f3649-3710, LB2 f4029-4125, LB3 f4324-4396), cuts on beats/gaps. AGENTS.md section 3 items checked per shot: real motion, real acting, real close-ups, held props, no duplicate props, proportions, continuity of action, OTS continuity, locations varied, first second hook.
