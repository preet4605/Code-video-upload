# audio_map.md: "The Last Visit"

Source: `audio_exact.m4a` (AAC, 44.1 kHz stereo, 155.413 s; the video is 155.433 s = 4,663 frames at 30 fps). Tools: `earshot timeline --detail high`, librosa 1.0.1 on a demucs `htdemucs` no_vocals stem, demucs vocal stem for voice activity. Nothing was edited or added to the audio. Machine-readable: `audio_map.json` (per-second loudness curves, 200+ beats, hit list with frames).

## 1. What the track is

One continuous mix: a male Hindi voice-over (about 150.9 s of speech) over a single hip-hop/lo-fi bed with a vocal-chop motif, ~76 bpm. It is loud and flat (integrated **-14.1 LUFS**, true peak **-2.9 dBTP**, LRA only **2.6 LU**), voice-forward. There are **no discrete sound effects** (no steps, door, wind, snow). The only designed moments are four risers/impacts, a heartbeat-like pulse run, a sub boom, a **0.4 s total drop-out at 92.55 s**, and the 4.5 s music-only tail.

**Correction to the brief:** 19.6-23.4 s and 34.8-50.4 s are not music-only. They hold narration the small ASR missed (the Rule; the ages; last winter; the bedsheets; Dad; Mom; the pancakes). The only music-only stretch is **150.95-155.41 s** (4.5 s). Real breathing room in the speech: 0.3-0.6 s gaps between phrases (list in `transcript_fixed.md`).

## 2. Tempo and grid

- Tempo ~**76 bpm** (librosa on the music stem 76.0; earshot 77.5; beat period ~0.79 s).
- **No steady grid.** Earshot: pulse clarity 0.03, beat regularity 0.08, "confidence: none". Windowed grid fits on the stem's low-band hits drift between 68 and 84 bpm. The bed is a voice-locked rubato.
- Beats (202, earshot) and downbeats (51, a 4/4 guess) are in the JSON for reference only. **Do not cut to a metric grid.** Cut in the speech gaps and on the hits below.
- The only rigorous pulse is the **chase run 77.67-91.06 s**: bass hits with accelerating spacing 0.60 s down to 0.43 s (22+ hits listed in the JSON).

## 3. Music sections (from the stem and loudness)

| id | time (s) | frames | what it is | picture energy |
|---|---|---|---|---|
| M0 | 0.00-24.00 | 0-720 | Bed A: lo-fi/trap bed, vocal-chop motif, thin low end | calm, wonder (rules) |
| M1 | 24.00-35.05 | 720-1052 | Noise riser 24.6-26.95 ending on a cut-off at ~26.95, then a cooler bed | the vanish rule, then dread-lite |
| M2 | 35.05-45.40 | 1052-1362 | Bed B: sub hit 36.23; ice-chime shimmer pad 38.9-40.6 | intimate, warm |
| M3 | 45.40-51.50 | 1362-1545 | **Riser 44.5-50.8** resolving on a **bass impact at 50.75** | rising anticipation to the false "realisation" |
| M4 | 51.50-77.60 | 1545-2328 | Bed C: bass notes 50.75-56.0 (0.6 s apart), then sparse and steady | the long normal day |
| M5 | 77.67-91.00 | 2330-2730 | **CHASE.** Driving pulses, accelerating; whoosh peak 85.95; mids removed 84-91 (pulse + sub only) | max kinetic energy |
| M6 | 91.00-92.55 | 2730-2777 | **Sub boom** 91.0-91.9 (peak 91.46), decaying | held pressure |
| M7 | 92.55-92.96 | 2777-2789 | **TOTAL DROP-OUT** (-35 LUFS) | void beat |
| M8 | 92.96-123.00 | 2789-3690 | Bed D "pond": music returns **8 dB louder** (stem -26 to -21 dB): sustained sub + warm pad/chop, no percussion; soft hits 94.2, 96.2, 102.6, 116.67 | the reveal, sad and calm |
| M9 | 123.00-139.00 | 3690-4170 | Bed D continues; voice loudest (125.1 s -9.8 LUFS momentary; 133-136 s -12.3 LUFS short-term) | the goodbye |
| M10 | 139.00-150.30 | 4170-4509 | Bed E: shimmer/hat layer 143.5-150.5; hits 139.29, 142.48, 148.82 | the sunset and the walk away |
| M11 | 150.30-155.41 | 4509-4663 | **Outro**: pad + music-box/glockenspiel line (note at 152.55), thump 153.97, fade -18 to -43 LUFS | title card |

## 4. Hits, accents and where the picture must cut or hit

Primary rule: cut inside a speech gap (mid-gap by default) or within +-2 frames of a phrase onset or a hit below.

| t (s) | frame | what | picture response |
|---|---|---|---|
| 0.00 | 0 | audio already at -12 LUFS: voice starts on frame 0 | hook frame must be fully readable at f0 |
| 5.36 | 161 | the word "sunrise" | sun cracks the horizon on this word |
| 26.95 | 808 | riser cut-off | cut to "बिना किसी goodbye" (empty chair) |
| 36.23 | 1087 | sub drop on "और मेरी" | Lily enters |
| 38.9-40.6 | 1167-1218 | ice-chime shimmer | the false-memory flashback sits exactly on it |
| **50.75** | **1523** | **bass impact after the 44.5-50.8 riser** | cut to the boy's face: the false realisation |
| 54.36 | 1631 | strongest spoken accent (+28 dB) "क़सम खाई थी" | crash-in / hit-stop on the oath |
| **77.67** | **2330** | **bass re-entry: 4:00** | cut to the clock; chase starts |
| 78.86 | 2366 | strongest chase pulse | clock hand lands on 4 |
| 77.67-91.06 | 2330-2732 | 22+ accelerating pulses | cut or flash on every 2nd pulse in the run (list in JSON), keep HOLD-BURST-HOLD |
| 85.95 | 2578 | whoosh/riser peak (+42 dB) | the pond comes into view (whip/push) |
| 87.37 / 87.80 / 88.21 | 2621 / 2634 / 2646 | three pulses on "तो उसे सब याद आ जाता" | three memory flashes in Lily's eyes |
| **91.00** | **2730** | **sub boom onset (to 91.9)** | cut to Lily's tears |
| **92.55** | **2777** | **TOTAL DROP-OUT, 0.4 s** | the void beat: picture goes still and nearly silent-looking |
| **92.96** | **2789** | **voice and bed return (+54 dB event)** | Lily turns and speaks |
| 116.67 | 3500 | low hit on "Dad का" | Dad's eyes lock on the camera |
| 121.62 / 122.08 / 122.66 | 3649 / 3662 / 3680 | "आज ... मेरा ... Visit" (slow reveal) | three beats: letterbox in, push, lens punch + hit-stop on "Visit" |
| 126.47 | 3794 | low hit on "ग़ायब" | hands start to dissolve |
| 146.04 | 4381 | "डूब" (the sun is gone) | the vanish |
| 152.55 | 4577 | glockenspiel note | title beat ("LAST" lights) |

**No sting at the twist.** The audio delivers the three reveals (reflection 101.5 s, nobody beside her 105.4 s, one set of prints 107.5 s) and "my Visit" (122.7 s) over a calm, loud, hit-free bed. The big held-breath is the **sub boom + 0.4 s drop-out at 91.0-92.96 s, which comes BEFORE Lily speaks**. So: the picture builds dread with the chase, uses the 92.55 s void as the emotional "drop", and punctuates the reveals with its own devices (dolly-zoom, hold, letterbox, hit-stop), not with imagined impacts.

## 5. Loudness curve

Full per-second curves are in the JSON. Shape:

- 0-50 s: short-term -14.0 to -15.7 LUFS. Every phrase gap dips 6-12 LU (momentary to -22/-26 LUFS) because the bed sits at -32 dBFS RMS: the "pumping" you hear is voice on/off, not music dynamics.
- 50-77 s: -13.4 to -15.2, steady.
- 77.67-91 s: the bed rises (stem -26 to -28 dB) but the voice stays on top: -11 to -13.
- **92.55-92.95 s: -35 LUFS silence (the only true silence).**
- 93-123 s: -12 to -14, music plateau +8 dB vs the opening.
- Peaks: **125.1 s -9.8 LUFS** (momentary max, "तुमने मुझे क्यों बताया"), 130.3 s -9.9, 135.5-135.9 s -10.0 (the hug), 138.4 s -9.9.
- **Swell windows:** 44.5-50.8 (riser), 77.67-91 (chase), 133-136 (Thank you and hug, loudest short-term -12.3).
- 150.2-155.4 s: fade-out from -18 to -43 LUFS (tail silence from 154.4 s). The 1.0 s tail is faded: the video's last 0.02 s is padding.

## 6. SFX in the original mix (`earshot timeline --detail high`)

956 events; 96 tagged (53 voice, 34 UI, 3 hit, 3 whoosh, 2 note, 1 riser). The "UI / chat pop" tags are narration word onsets, not SFX. Real non-voice events:

| t (s) | event | evidence |
|---|---|---|
| 24.6-26.95 | noise riser/uplifter with cut-off | stem hi band 0 to 18 dB; whoosh 25.27, riser 26.05 |
| 36.23 | sub bass drop | HIT +26.5 dB |
| 44.5-50.8 | rising shimmer riser, impact at 50.75 | stem hi band 4 to 18 dB; low hit |
| 77.67 | bass re-entry | +39 dB onset |
| 85.95 | whoosh/riser peak | WHOOSH +41.9 dB |
| 87.4-91.1 | heartbeat-like sub pulses | AST "heart sounds / throbbing" |
| 91.46 | sub boom, 937 ms | HIT |
| 92.55-92.95 | total drop-out | silence -35.3 LUFS |
| 152.55 | glockenspiel/music-box note | NOTE |

**Consequence for the picture:** the audio has no footsteps, snow crunch or wind, and we may not add any. Scenes must therefore read with the sound off: lean on breath fog, snow puffs, visible ripples, cloth physics and facial acting, never on "you will hear it".

## 7. Caveats

Section borders inside one continuous bed are judgement calls from stem energy. The vocal-stem isolation leaks music in the loud sections (123-154 s), so phrase islands there were taken from earshot loudness dips plus ASR times. Beat/downbeat arrays are low confidence (see section 2).
