import sys, json
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
segs, info = m.transcribe(sys.argv[1], word_timestamps=True, vad_filter=False)
out = {"language": info.language, "prob": info.language_probability, "segments": []}
for s in segs:
    out["segments"].append({"start": round(s.start,2), "end": round(s.end,2), "text": s.text.strip(),
        "words": [{"w": w.word, "s": round(w.start,2), "e": round(w.end,2)} for w in (s.words or [])]})
json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
print(info.language, round(info.language_probability,2))
for s in out["segments"]: print(f'{s["start"]:7.2f}-{s["end"]:7.2f} {s["text"]}')
