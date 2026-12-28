"""Shot boundaries from the band's scene scores (WORK/scene_scores.txt from extract.py).

Detecting on the band only matters: when a 16:9 picture sits in a 9:16 frame, about two thirds
of the frame never changes and whole-frame detection misses most cuts (14 vs 790 on Real Lens).

Writes OUT/shots.csv (shot,start_s,end_s,dur_s,score,ep) and OUT/summary_shots.json, and prints
a threshold sweep plus cut times worth eyeballing with sheet.py.

usage: python shots.py --work WORK --out OUT [--threshold 0.1] [--min-gap 0.3] [--chapters FILE]
"""
import argparse
import os
import re

import numpy as np

from common import auto_window, ep_of, load_chapters, load_layout, mmss, pct, write_csv, write_json


def parse_scores(path):
    t, s, cur = [], [], None
    with open(path, encoding="utf-8") as f:
        for line in f:
            if line.startswith("frame:"):
                m = re.search(r"pts_time:([-\d.]+)", line)
                cur = float(m.group(1)) if m else None
            elif line.startswith("lavfi.scene_score=") and cur is not None:
                t.append(cur)
                s.append(float(line.split("=", 1)[1]))
    return np.array(t), np.array(s)


def cuts_at(t, s, th, min_gap):
    cuts = []
    for i in np.where(s > th)[0]:
        if t[i] < 0.05:
            continue
        if cuts and t[i] - cuts[-1][0] < min_gap:
            if s[i] > cuts[-1][1]:
                cuts[-1] = (t[i], s[i])
            continue
        cuts.append((t[i], s[i]))
    return cuts


def lengths(cuts, dur):
    b = np.array([0.0] + [c[0] for c in cuts] + [dur])
    return b, np.diff(b)


def buckets(L):
    return {"lt2": int((L < 2).sum()), "2to5": int(((L >= 2) & (L < 5)).sum()),
            "5to10": int(((L >= 5) & (L < 10)).sum()), "ge10": int((L >= 10).sum())}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--threshold", type=float, default=0.1)
    ap.add_argument("--min-gap", type=float, default=0.3)
    ap.add_argument("--chapters")
    a = ap.parse_args()
    lay = load_layout(a.work)
    dur = lay["video"]["dur"]
    chapters = load_chapters(a.chapters, dur)
    t, s = parse_scores(os.path.join(a.work, "scene_scores.txt"))

    print("threshold sweep (pick the knee; confirm with sheet.py around cuts near the threshold):")
    sweep = []
    for th in (0.05, 0.08, 0.1, 0.12, 0.15, 0.2, 0.3, 0.4):
        c = cuts_at(t, s, th, a.min_gap)
        _, L = lengths(c, dur)
        sweep.append({"threshold": th, "cuts": len(c), "median_s": float(np.median(L)), "mean_s": float(L.mean())})
        print(f"  th={th:<4} cuts={len(c):5d} median={np.median(L):5.2f}s mean={L.mean():5.2f}s")

    cuts = cuts_at(t, s, a.threshold, a.min_gap)
    b, L = lengths(cuts, dur)
    starts = b[:-1]
    scores = [None] + [c[1] for c in cuts]
    rows = [(i + 1, starts[i], b[i + 1], L[i], scores[i], ep_of(starts[i], chapters)) for i in range(len(L))]
    write_csv(os.path.join(a.out, "shots.csv"), ["shot", "start_s", "end_s", "dur_s", "score", "ep"], rows)

    win = auto_window(dur)
    windows = []
    for w0 in np.arange(0, dur, win):
        m = (starts >= w0) & (starts < w0 + win)
        if m.any():
            windows.append({"start_s": float(w0), "shots": int(m.sum()), "median_s": float(np.median(L[m])),
                            "cuts_per_min": float(m.sum() / (min(win, dur - w0) / 60))})
    per_ep = []
    for i, (c0, c1, title) in enumerate(chapters):
        m = (starts >= c0) & (starts < c1)
        if m.any():
            per_ep.append({"ep": i + 1, "shots": int(m.sum()), "median_s": float(np.median(L[m])),
                           "mean_s": float(L[m].mean())})
    longest = np.argsort(L)[::-1][:10]
    summary = {
        "threshold": a.threshold, "min_gap_s": a.min_gap, "duration_s": dur,
        "cuts": len(cuts), "shots": int(len(L)),
        "mean_s": float(L.mean()), "median_s": float(np.median(L)), **pct(L, (5, 10, 25, 50, 75, 90, 95)),
        "cuts_per_min": float(len(cuts) / (dur / 60)), "buckets": buckets(L),
        "first_60s": {"shots": int((starts < 60).sum()), "median_s": float(np.median(L[starts < 60]))},
        "last_180s": {"shots": int((starts >= dur - 180).sum()),
                      "median_s": float(np.median(L[starts >= dur - 180]))} if dur > 360 else None,
        "longest": [{"start_s": float(starts[k]), "dur_s": float(L[k])} for k in longest],
        "window_s": win, "windows": windows, "per_episode": per_ep, "sweep": sweep,
    }
    write_json(os.path.join(a.out, "summary_shots.json"), summary)

    print(f"\nshots={len(L)} cuts={len(cuts)} median={np.median(L):.2f}s mean={L.mean():.2f}s "
          f"p10={np.percentile(L, 10):.2f} p90={np.percentile(L, 90):.2f} cuts/min={summary['cuts_per_min']:.1f}")
    print("buckets:", summary["buckets"])
    print("longest:", ", ".join(f"{mmss(x['start_s'])} {x['dur_s']:.1f}s" for x in summary["longest"][:6]))
    near = [c for c in cuts if c[1] < a.threshold * 1.6]
    pick = near[:: max(1, len(near) // 8)][:8]
    if pick:
        print("borderline cuts to eyeball:", ", ".join(f"{c[0]:.2f}" for c in pick))
    print(f"-> {os.path.normpath(os.path.join(a.out, 'shots.csv'))}")


if __name__ == "__main__":
    main()
