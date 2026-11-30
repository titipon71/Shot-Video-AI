# Find when phrases are spoken. Whisper returns Thai as sub-syllable tokens, so the tokens are joined into
# one string with a time per character, and every match of each query is listed (start, end).
# usage: python scripts/find-words.py "พร้อมเพย์" "UPI" ...
import json, sys, re
from pathlib import Path

root = Path(__file__).resolve().parent.parent / ".cache"
chars, times = [], []
for name, off, skip_after in [("transcript-words.json", 0.0, 112.9), ("tail.json", 112.4, None)]:
    p = root / name
    if not p.exists():
        continue
    for seg in json.loads(p.read_text(encoding="utf-8"))["segments"]:
        if skip_after is not None and seg["start"] > skip_after:
            continue
        for w in seg.get("words") or []:
            t0, t1 = w["start"] + off, w["end"] + off
            for ch in w["word"]:
                if ch.isspace():
                    continue
                chars.append(ch); times.append((t0, t1))
text = "".join(chars)
norm = lambda s: re.sub(r"\s+", "", s)
for q in sys.argv[1:]:
    hits = [(times[m.start()][0], times[m.end() - 1][1]) for m in re.finditer(re.escape(norm(q)), text)]
    print(q, " ".join(f"{a:.2f}-{b:.2f}" for a, b in hits) or "—")
