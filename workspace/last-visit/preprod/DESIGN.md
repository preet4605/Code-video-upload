# DESIGN.md: "The Last Visit"

Original visual design for the 9:16 reel. The reference reel was used only to confirm timing and meaning of the narration (six small frames, no composition, colour or character was carried over). Nothing here copies its puppet style: no black outlines, no rectangular-limb characters, no orange-window cover composition, no tan-coat/pink-scarf girl, no green-sweater boy, no navy dad.

## 1. The look: "Kaagaz-Barf" (paper and snow)

A hand-made **cut-paper gouache diorama** of a snow village. Everything is built from layered paper planes with real depth: each plane has a deckled edge, a paper-fibre grain and a soft drop shadow on the plane behind it, so camera moves produce true parallax. Snow is thick pale paint with blue shadows and tiny crystal glints; skies are airbrushed gouache gradients; windows are warm lit paper.

Rules of the look:

1. **No black outlines.** Shapes are defined by value and colour, with a 1 px darker paper-edge of the same hue. This is the single biggest separation from the reference.
2. **Warm vs cold.** Every frame holds a warm practical (window, lamp, candle, sun rim) against cold blue snow shadow. Warm = life / Visit; cold = memory / the pond flashback.
3. **Value separation by light, not by outline** (playbook §9): dark teal Boy against bright snow and glowing sky; red Lily against blue-white snow and rose ice; at dusk they are lit by the last sun rim and the embers.
4. **Bright at first frame.** The blue-hour hook is luminous (a rose-gold band reflected in the ice) so the first second reads on a phone. Mean luma of any frame >= 25%; faces >= 40% (playbook §5). Only the 6-frame flashbacks go darker.
5. **Painterly noise on a budget:** paper grain (3%), a gentle edge "boil" (+-0.6 px at 8 fps, only on background paper planes and never on characters), halftone-free. Film grain from the kit2 director, one setting for the whole reel.
6. **The Visit-light language** (the visual motif that carries the twist): a thin amber rim + floating ember motes + edges that go translucent. First used on the faceless VISITOR icon (S04, S05, S12), misdirected onto Lily (S18, S27, S45, S47), and finally transferred to the Boy (S67-S82) where it dissolves him on the last sliver of sun (S82). Never used on anyone who is not "visiting".
7. **Hand-lettered type.** Title and name chips are cut-paper letters (rough edge, warm amber rim). Captions are separate (CAPTIONS.md).
8. **Real physics where it sells the silence:** cloth (bedsheets, scarf tail, hat flaps, braids), snow puffs, breath fog, ripple rings, steam, smoke, because the audio has no foley.

### Palette (global swatches)

| role | hex | use |
|---|---|---|
| snow light | #EAF3FB | lit snow |
| snow shadow | #8FB6D9 / #5B7FB0 | blue shadows (never grey) |
| blue hour sky | #3A3F7A -> #F28B6B | S01-S03, 06:00-06:45 |
| sunrise gold | #FFC26B | S04, morning rim |
| window warm | #FFD9A0 / #FFB35C | interiors |
| afternoon amber | #E8A850 | S33-S39 |
| chase gold | #F2B24C | S40-S44 |
| rose gold | #E58A6A / #F4B6A0 | the pond hour (S45-S79) |
| ice mirror | #F4B6A0 (sky) over #5B6FA6 (deep water) | ice reflection |
| sunset magenta | #C23B6B | S05, S74 |
| violet dusk | #4B2A6B -> #223A66 | S82-S84 |
| night | #14213D | S85 |
| ember | #FFB347 core, #FF7A2F tail | the Visit light |
| flashback cold | #7C93A8, saturation -40% | S19, S24, S52-S53 |

One base grade for the whole reel (kit2 director LUT). Phase tints only: `dawn`, `gold`, `rose`, `violet`, `night` and the named `flash` (desaturation). No per-shot grades.

## 2. Characters

Heights are for kit2 `placeCard` (metres) and `frameSubject`. Heads are big and round on the kids so they read as young at phone size. All characters are **layered paper-doll rigs with soft shading** (not outlined puppets): torso, pelvis, tapered upper/lower limbs, 5-finger hands, head with separate eyes/brows/mouth, hair, accessory layers (hat flaps, braids, scarf, bun), each with its own cloth/secondary motion. Neck ports do not exist in this film.

| | BOY (narrator) | LILY | MOM | DAD | BISCUIT |
|---|---|---|---|---|---|
| age / height | 12 / 1.50 m | 7 / 1.20 m | adult / 1.65 m | adult / 1.80 m | dog / 0.45 m at shoulder |
| head:body | 1:6.3 | 1:5.0 (bigger head, shorter legs) | 1:7.2 | 1:7.5 | n/a |
| shoulder width | 2.3 head widths in the parka (boxy hem) | 1.7 head widths (slopes into the coat) | slim and sloped, about 2 head widths | 3 head widths, V torso | n/a |
| primary colour | **deep teal-ink parka #1F5F6B** | **cherry red puffer #D7263D** | **plum cardigan #7A3E65 + cream apron** | **rust sweater #9C4B2E**, charcoal trousers | **biscuit tan #C99A5B**, brown ears |
| accent | **mustard scarf #E3A21A (long tail)**, grey ear-flap hat | **cream pom-pom beanie #F2E6CF**, wine mittens, black braids with red ribbons | sage shawl #8BA888 over the shoulders, flour on the thumb | tie #3B4A6B loosened, moustache | white blaze and chest, white tail tip |
| silhouette landmark | **ear flaps** (they bob) + long scarf tail + boxy parka | **pom-pom + sideways braids** + A-line coat to the knee | **hair bun** + shawl triangle + apron | **square shoulders, no hat, rolled sleeves** | long droopy ears, low body |
| build | slim-athletic, solid, not a stick: the parka gives mass; thick wrists | round cheeks, small body, chubby hands | curvy: bust, waist, hips; soft face | broad shoulders, V torso, solid limbs | stocky beagle-like |
| signature acting | looks at Lily constantly, forces a grin, swallows, hat flaps swing on turns | bounces on toes, hops between prints, wipes nose with the glove, laughs-cries | smile that cracks, wipes an eye with her wrist | hand that rests too long on a shoulder, throat clear | ears flat, whimper tremor, head bob, eyes that track the Boy |
| held props | fingerless teal gloves: fingers must wrap newspaper, plug, mug | mittens wrap the Boy\'s hand and the plate | spatula, pan, sheet, plate | coffee mug | n/a |

Distinct at the **135 px thumbnail test**: teal-and-mustard with flaps; red with a pom-pom; plum with a bun; rust-square; tan dog. No two characters share a primary colour.

**Faces:** soft round shapes, two highlights per eye, expressive eyebrows (the main acting channel), a small nose, mouth set with 8 shapes (closed, small o, big o, smile, grin, frown, tremble, whimper); cheeks get a warm blush that changes with emotion. Tears are separate droplet layers that roll along the cheek. No port or socket anywhere. Expression sets per character: neutral, smile, forced smile (Mom, Dad, Boy), grin (Lily), worry, fear, cry, laugh-cry (Lily, S81), realisation (Boy S26, S67), calm (Boy S69).

**Rig and animation needs** (what must be built): idle breath on every character (1.2% chest scale, 3.5 s cycle), eye blinks (kit `blinkSchedule`), head turn with overshoot-and-settle, eyebrow channel, mouth shapes keyed to word onsets (loose lip-sync), walk and run cycles for **child7** and **child12** skeletons (in profile and 3/4; kit gait `runParams` with `legM` 0.55 / 0.78), crouch, kneel, hug (two-body contact pose with weight), hand-hold (mitten around hand), plate pass, nose wipe, flip-pancake arc, throw-sheet, push (the flashback shove), fall-through-ice reaction, dissolve (ember).

**VISITOR icon** (premise only, S04-S12): adult-height faceless cut-paper figure, flat warm-grey #E8D9C4 paper with an amber rim and floating embers; gender-neutral coat and hat shapes. Re-used with the Boy at S72/S82 for the dissolve (his own body breaks into the same embers).

**EXTRAS** (premise S06, S11, S12, S13, S15): 4 body templates (adult m, adult f, child, elder), flat 2-tone colours, dot faces, simple 6-pose sets each; no close-ups. Palette swaps for variety.

## 3. Locations

All built as 3D planes: ground plane with perspective, 3+ depth layers, foreground occluders, haze by depth. The same sets are re-lit for different times.

1. **VILLAGE** (S02, S40): a tin-roofed hill town stepping up a slope, snow caps on every roof, chimneys, the **clock tower** (also the day clock), a bell-less white church spire in the distance, pine woods, hills. The **red-door house** with a porch is placed where it can be spotted in S02, S13 and S36.
2. **STREET / LANE** (S03, S13, S34, S42-S44): a single lane with fence line, wooden gates, a hand-painted sign "Mirror Pond ->" (S42), a bare tree, lamp posts; snow ruts that carry footprints.
3. **HOUSE-EXTERIOR** (S04, S05, S28, S32, S35-S39): front yard, porch with lattice skirt (the dark gap under it for Biscuit), steps, the red door, a woodpile. Snow angel patch in the yard.
4. **KITCHEN** (S06 premise version, S10, S11, S12, S17, S18, S21-S27, S29, S31, S63-S65): oilcloth table, stove with pans, frosted window, wall calendar, shelf of mugs. **Six camera setups** so no angle repeats: K1 window 3/4 (S17, S18, S27), K2 stove-side low (S22), K3 table top-down (S23, S29, S63), K4 doorway OTS (S31), K5 Boy-POV table (S25, S64, S65), K6 extras-table premise (S06, S10-S12). Warm lamp + window key; cold fill.
5. **HALL** (S08, S14, S20, S62): a narrow hall with a framed mirror (the sheet-covered "hall mirror"), coat hooks, a floral bedsheet, a bathroom mirror under a towel, a wardrobe mirror under a blanket. The mirror is a real reflection plane in S08 (empty hall) and S20 (strip).
6. **LIVING ROOM** (S30): sofa, a small TV with a doily, the plug socket.
7. **MIRROR POND** (the hero set): a frozen pond at the village edge, reeds, a snow bank, bare trees, village lights on the far shore, a wooden memorial stake. The **ice is a reflection plane** (kit2 `reflectLayer`): it reflects sky, reeds and LILY (and the world) but the Boy layer is excluded, so the missing reflection is a trivial flag. Seven camera setups: P1 dawn skim (S01), P2 edge wide (S45), P3 arrival crane (S48), P4 tear CU (S49-S51), P5 ice-level (S54-S56), P6 two-shot orbit (S70-S79), P7 sunset wide (S74, S82-S84).
8. **SNOW GROUND** (S09, S33, S59, S60, S61, S84): macro and low-angle snow with a footprint system (below).
9. **FLASHBACK POND** (S19, S24, S52, S53): same pond, cold tint, three camera setups (far wide, low track, top-down) so it does not repeat P1-P7.

**Footprint system (the clue engine):** prints are stamped into a snow height-field per character with per-character behaviour: LILY's stay (star-tread boot sole, small); the BOY's form with a sparkle, go glassy and melt in ~0.5 s (a melt animation: edge shrink + steam + 4 glint frames); a "ghost" overlay can draw his prints as translucent amber for the rewind replay (S60). This one system serves S09, S33, S34, S42, S43, S58-S61, S84.

**The sky arc (the clock):** keyframed gradient + sun disc + shadow direction/length, driven by the story clock: 06:00 blue hour (S01), 06:55 sunrise (S04), 07:45 morning (S17-S27), 09:00 (S28), noon (S32), 15:00 amber (S36-S39), 16:00 gold (S40-S44), 16:30-17:00 rose gold (S45-S79), 17:15 half-sun (S74), **17:25 sunset (f4381, S82)**, 18:00 dusk (S83-S84), night (S85). Shadow length follows sun elevation (long, blue shadows toward camera in the late sections). The HUD sun-arc (SHOTLIST §1) reads the same value.

## 4. Colour script per section

| sec | frames | look | key light / practical | feeling |
|---|---|---|---|---|
| A rules | 0-1050 | blue hour -> sunrise gold -> a magenta sunset flash -> warm lamp interiors | sky, then amber lamps; the Visitor is rim-lit | wonder, a little strange |
| B morning | 1050-1609 | warm gold window light, blue shadows; the 38-41 s flashback is cold, desaturated | window key (left), amber lamp | cosy, a family on a special day (too special) |
| C the day | 1609-2330 | high clear day, white and pale blue, then amber afternoon; at S32 the shadows swing | sun key, snow bounce | ordinary, slow, a held breath |
| D chase | 2330-2777 | gold to rose-gold, hard backlight rim, long shadows | low sun behind subjects | urgency |
| E pond | 2789-3698 | rose-gold ice mirror, long blue shadows; the flashbacks cold blue | sun low behind the pond; the ice is the fill | truth, stillness, grief |
| F goodbye | 3698-4529 | rose to magenta to violet; the only warm light at the end is the embers | last sun rim, then embers | tenderness, loss |
| G outro | 4529-4663 | night blue, the amber title | the title and the lone footprint | the aftertaste |

## 5. What from Root-access `kit2`, `kit` and `lib_v4` can be reused

These are generic 2.5D tools; Root-access content (characters, alley sets, rain, HUD, BIBLE) is not reused.

**Reuse as-is or nearly:**

- `kit2/camera3d.mjs`: `makeCamera`, `placeCard` (cards on a ground plane), `keyPath` / `dollyPath` / `orbitPath` / `cranePath`, `withSpring` (overshoot and settle), `withHandheld`, `whipPan`, `sampleCamera` (sub-frame motion blur), `speedRamp` (slow-mo S52, S58), `lensPunch` + `applyLensWarp` (S28, S69), `letterboxAt` / `drawLetterbox` (3 beats), `groundBasis` (shadow ellipses). Everything in the SHOTLIST "camera" column maps onto these.
- `kit2/grounding.mjs`: `contactShadow` (every figure), `castShadow` with a long low light direction (late-day shadows toward camera), **`reflectLayer`** for the ice (layer-based: Lily's layer reflects, the Boy's does not), `splashRing` for tear ripples (S50, S55).
- `kit2/lightpass.mjs`: `shadeCharacter` (key, thin rim, shadow side; the thin-rim rule of playbook §4 is already there), `spillOnLayer` for window/candle/ember light on faces, `groundBounce` for blue snow bounce, `dirToWorldLight`, `maskBBox`.
- `kit2/director.mjs` + `hook.mjs`: one LUT grade; extend `PHASE_TINTS` with `dawn`, `gold`, `rose`, `violet`, `night`, `flash`; bloom + halation (embers, sun), vignette, grain, letterbox.
- `kit2/set3d.mjs`: the **machinery** (polygon projection with near-plane clipping, depth-sorted items, fog by depth, lamp shafts, occluders with depth-of-field, `makeNeonTexture` for hand-lettered wooden signs and the title). Not `makeStreetSet` / `alleyPreset` (asphalt, neon, rain are alley-specific).
- `kit/camera_fx.mjs`: `orbit`, `snapZoom`, `whipPan`, **`dollyZoom`** (S56), `speedRamp`, `hardCut`, `flashCut`, `matchCut` (S12->S13 steam to smoke), `irisToBlack`, `steamWipe`.
- `kit/physics.mjs`: `cloth` + `drawCloth` (bedsheets, scarf tail), `ripples` / `splash` (ice rings), `dustFall` (snow), `wind`, `drawStrand` (braids, hat flaps).
- `kit/closeup.mjs`: `heldCloseUp`, `blinkSchedule`, `drawEyeGlint` (Lily and Biscuit eye highlights, including the reflection compositing of S39).
- `kit/impact.mjs`: `hitStop`, `impactShake` only. No impact frames or speed lines in this film.
- `lib_v4/framing.mjs`: `frameSubject` solves every CU/MCU/wide from the wanted subject size (heights 0.45 / 1.2 / 1.5 / 1.65 / 1.8 m); the framing gate checks the per-cut subject height from `shots.json`.
- `lib_v4/gait.mjs`: `runParams`, `runJoints`, `viewLegs`, `analyseRun` as the gait gate for S42-S44, S61, S83-S84 (run in profile; the Boy runs toward camera at S44 only with the foreshortened stride).
- `lib_v4/stage.mjs` (`characterItem`: card + light pass + contact shadow), `env.mjs`, `compositor.mjs`, `render_core.mjs`, `lock.mjs` / `ledger.mjs` / `registry.mjs` (shot registry, frame cache hashed on helpers/assets, impact ledger), `text.mjs` + `captions.mjs` (Devanagari font stack, caption pop-in, safe zone; restyle for this film), `lipsync.mjs` (adapt to the word onsets in `transcript_fixed.json`), `tools/motion_check.mjs`, `tools/sheets.mjs`, `tools/keyframes.mjs`.

**Needs adapting (small):** the `gait` skeleton tables for two kid bodies; `lightpass` for a paper-fibre cel look (2 tones, soft); `set3d` ground shader for snow (blue shadows, crystal glints) instead of asphalt; `director` phases; compositor caption style.

**NOT reusable:** Root-access character assets and armour, BIBLE/LOOK/SOUND docs, `kit/fight.mjs`, `kit/aura.mjs`, rain, the alley set, HUD, the outro background.

## 6. New assets needed (summary; full list in BUILD_PLAN.md)

Five character rigs with expression and gesture sets (Boy, Lily, Mom, Dad, Biscuit) + the VISITOR icon + 4 extras templates; the snow-footprint system with melt; the **ice reflection plane** with selective reflection; the **ember dissolve** effect (the Visit light); sets: village, lane, house-exterior with porch, kitchen (6 setups), hall with mirrors, living-room nook, Mirror Pond (7 setups) + flashback variants; the sky-arc/clock driver and the HUD sun-arc; cloth for sheets/scarf; paper-craft shading and edge boil pass; cut-paper title and name chips; caption renderer; insert props (newspaper, TV, plug, pancakes, clock tower, memorial, sign).

## 7. Every shot has these four depth items (playbook §4)

1. **Foreground occluder** (the "fg" field per shot in SHOTLIST §6): a blurred branch, fence, mug, braid, reeds; never covering a face for more than 6 frames.
2. **Ground plane:** snow, ice, oilcloth or floorboards with a visible horizon/edge and contact shadows.
3. **Character light pass:** key from the named practical, thin rim on the lit side, shadow side multiply 70-80%.
4. **Atmosphere:** haze by depth (far lighter and bluer), snow in 3 layers, steam, ember motes.
