"""Speech pacing from word timestamps (Azure fast-transcription or Whisper JSON).

Lines = runs of words split at gaps >= --line-gap (0.3 s). Characters exclude spaces and
punctuation, so Thai rates are comparable across files.

Writes (numbers only) OUT/pacing_windows.csv, OUT/pauses_ge1.5s.csv, OUT/summary_speech.json.
With --work, also writes WORK/lines_readable.txt (mm:ss + text, one line per spoken line) for
reading the story - it holds script text, so it stays in the scratchpad and is never committed.

usage: python speech.py --transcript T --out OUT [--work WORK | --duration S] [--chapters FILE]
                        [--line-gap 0.3] [--window S]
"""
import argparse
import os

import numpy as np

from common import (auto_window, ensure_dir, ep_of, load_chapters, load_layout, load_words, mmss, nchars, pct,
                    transcript_duration, write_csv, write_json)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--transcript", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--work")
    ap.add_argument("--duration", type=float)
    ap.add_argument("--chapters")
    ap.add_argument("--line-gap", type=float, default=0.3)
    ap.add_argument("--window", type=float)
    a = ap.parse_args()
    if a.duration:
        dur = a.duration
    elif a.work and os.path.exists(os.path.join(a.work, "layout.json")):
        dur = load_layout(a.work)["video"]["dur"]
    else:
        dur = transcript_duration(a.transcript)
    W = load_words(a.transcript)
    if not W:
        raise SystemExit("no words in transcript")
    dur = dur or W[-1][1]
    chapters = load_chapters(a.chapters, dur)

    lines, cur = [], None
    for w0, w1, txt in W:
        if cur and w0 - cur["end"] < a.line_gap:
            cur["end"] = max(cur["end"], w1)
            cur["text"] += " " + txt
            cur["n"] += 1
        else:
            if cur:
                lines.append(cur)
            cur = {"start": w0, "end": w1, "text": txt, "n": 1, "gap": w0 - cur["end"] if cur else w0}
    lines.append(cur)
    for L in lines:
        L["chars"] = nchars(L["text"])

    tot_chars = sum(L["chars"] for L in lines)
    speech_s = sum(L["end"] - L["start"] for L in lines)
    gaps = np.array([L["gap"] for L in lines[1:]])
    lc = np.array([L["chars"] for L in lines])
    ld = np.array([L["end"] - L["start"] for L in lines])

    pauses = [(L["start"], L["gap"], ep_of(L["start"], chapters)) for L in lines[1:] if L["gap"] >= 1.5]
    write_csv(os.path.join(a.out, "pauses_ge1.5s.csv"), ["pause_end_s", "pause_s", "ep"], pauses)

    win = a.window or auto_window(dur)
    wrows = []
    for w0 in np.arange(0, dur, win):
        w1 = min(w0 + win, dur)
        Ls = [L for L in lines if w0 <= L["start"] < w1]
        if not Ls:
            wrows.append((w0, w1, 0, 0, 0, 100, 0))
            continue
        ch = sum(L["chars"] for L in Ls)
        sp = sum(L["end"] - L["start"] for L in Ls)
        wrows.append((w0, w1, ch / (w1 - w0), ch / sp if sp else 0, sum(L["n"] for L in Ls) / ((w1 - w0) / 60),
                      100 * (1 - sp / (w1 - w0)), sum(1 for L in Ls if L["gap"] >= 1.5)))
    write_csv(os.path.join(a.out, "pacing_windows.csv"),
              ["window_start_s", "window_end_s", "chars_per_s_overall", "chars_per_s_speech_only",
               "tokens_per_min", "silence_pct", "pauses_ge1.5s"], wrows)

    per_ep = []
    for i, (c0, c1, _) in enumerate(chapters):
        Ls = [L for L in lines if c0 <= L["start"] < c1]
        if Ls:
            sp = sum(L["end"] - L["start"] for L in Ls)
            per_ep.append({"ep": i + 1, "chars_per_s": sum(L["chars"] for L in Ls) / (c1 - c0),
                           "speech_pct": 100 * sp / (c1 - c0), "tokens": sum(L["n"] for L in Ls),
                           "pauses_ge1.5s": sum(1 for L in Ls if L["gap"] >= 1.5)})
    first = [L for L in lines if L["start"] < 30]
    summary = {
        "duration_s": dur, "words": len(W), "lines": len(lines), "chars": tot_chars,
        "chars_per_s_overall": tot_chars / dur, "chars_per_s_speech_only": tot_chars / speech_s,
        "tokens_per_min": len(W) / (dur / 60), "speech_pct": 100 * speech_s / dur,
        "first_word_s": W[0][0], "first_30s_chars_per_s": sum(L["chars"] for L in first) / 30 if first else 0,
        "line_chars": {"mean": float(lc.mean()), **pct(lc)}, "line_dur_s": {"mean": float(ld.mean()), **pct(ld)},
        "gaps_s": {**pct(gaps)},
        "gap_counts": {f"ge{t}": int((gaps >= t).sum()) for t in (0.5, 0.7, 1.0, 1.5, 2.0, 3.0)},
        "pauses_ge1.5s_per_min": len(pauses) / (dur / 60),
        "window_s": win, "per_episode": per_ep,
    }
    write_json(os.path.join(a.out, "summary_speech.json"), summary)

    if a.work:
        ensure_dir(a.work)
        with open(os.path.join(a.work, "lines_readable.txt"), "w", encoding="utf-8") as f:
            for L in lines:
                mark = "  // pause %.1fs\n" % L["gap"] if L["gap"] >= 1.5 else ""
                f.write(f"{mark}[{mmss(L['start'])}] {L['text']}\n")

    print(f"{len(W)} words, {len(lines)} lines over {dur:.1f}s")
    print(f"chars/s overall {summary['chars_per_s_overall']:.2f}  speech-only {summary['chars_per_s_speech_only']:.2f}  "
          f"speech {summary['speech_pct']:.0f}%  first word at {W[0][0]:.2f}s")
    print(f"line chars median {np.median(lc):.0f}  gaps>=1.5s: {len(pauses)} ({summary['pauses_ge1.5s_per_min']:.2f}/min)")
    if a.work:
        print(f"readable lines (scratch only, has script text): {os.path.normpath(os.path.join(a.work, 'lines_readable.txt'))}")


if __name__ == "__main__":
    main()
