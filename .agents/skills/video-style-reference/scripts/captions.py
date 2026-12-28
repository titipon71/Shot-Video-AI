"""Burned-in caption timing from the caption strip (WORK/cap5.gray from extract.py).

A caption pixel = bright (>200) next to a dark stroke (<80). A new caption starts when the strip
goes blank<->text or when more than 35% of the text mask changes between 0.2 s frames.
Timing is about +-0.2 s. Font, stroke, colour and highlight style are NOT measured here: read
them off a zoomed sheet (sheet.py --crop caption).

Writes OUT/captions_timing.csv (cap,start_s,end_s,dur_s,ep) - no caption text - and
OUT/summary_captions.json. With --transcript, also reports characters per caption; with
OUT/shots.csv present, how often a cut lands within 0.2 s of a caption start (vs random times;
near or below random = cuts are not timed to captions).

usage: python captions.py --work WORK --out OUT [--transcript T] [--chapters FILE]
"""
import argparse
import os

import numpy as np
from scipy import ndimage

from common import ep_of, load_chapters, load_gray, load_layout, load_words, nchars, pct, read_csv, write_csv, write_json


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--transcript")
    ap.add_argument("--chapters")
    ap.add_argument("--change", type=float, default=0.35)
    a = ap.parse_args()
    lay = load_layout(a.work)
    dur = lay["video"]["dur"]
    chapters = load_chapters(a.chapters, dur)
    cap, fps = load_gray(a.work, "cap5")
    n = cap.shape[0]

    masks = np.empty(cap.shape, bool)
    for i in range(0, n, 500):
        blk = np.asarray(cap[i:i + 500])
        dark = ndimage.maximum_filter(blk < 80, size=(1, 3, 3))
        masks[i:i + 500] = (blk > 200) & dark
    cnt = masks.reshape(n, -1).sum(1)
    blank = cnt < max(15, 0.002 * masks[0].size)
    chg = np.zeros(n, bool)
    for i in range(1, n):
        if blank[i] != blank[i - 1]:
            chg[i] = True
        elif not blank[i]:
            u = (masks[i - 1] | masks[i]).sum()
            if u and (masks[i - 1] ^ masks[i]).sum() / u > a.change:
                chg[i] = True
    segs, st = [], 0
    for i in range(1, n + 1):
        if i == n or chg[i]:
            segs.append((st / fps, i / fps, bool(blank[st:i].mean() > 0.5)))
            st = i
    caps = [(s0, s1) for s0, s1, bl in segs if not bl and s1 - s0 >= 0.2]
    gaps = [(s0, s1) for s0, s1, bl in segs if bl]
    D = np.array([s1 - s0 for s0, s1 in caps])
    G = np.array([s1 - s0 for s0, s1 in gaps]) if gaps else np.array([0.0])
    write_csv(os.path.join(a.out, "captions_timing.csv"), ["cap", "start_s", "end_s", "dur_s", "ep"],
              [(i + 1, s0, s1, s1 - s0, ep_of(s0, chapters)) for i, (s0, s1) in enumerate(caps)])

    summary = {
        "captions": len(caps), "per_min": len(caps) / (dur / 60),
        "dur_s": {"mean": float(D.mean()), **pct(D)},
        "dur_hist": dict(zip(["<0.5", "0.5-1", "1-1.5", "1.5-2", "2-2.5", "2.5-3", "3-4", "4-6", "6+"],
                             np.histogram(D, [0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 6, 1e9])[0].tolist())),
        "blank_total_s": float(G.sum()), "blank_share": float(G.sum() / dur),
    }
    if a.transcript:
        W = load_words(a.transcript)
        mid = np.array([(w[0] + w[1]) / 2 for w in W])
        cc, wc = [], []
        for s0, s1 in caps:
            k = np.where((mid >= s0) & (mid < s1))[0]
            wc.append(len(k))
            cc.append(sum(nchars(W[j][2]) for j in k))
        cc = np.array(cc)
        summary["chars_per_caption"] = {"mean": float(cc.mean()), **pct(cc)}
        summary["words_per_caption"] = {"mean": float(np.mean(wc)), **pct(wc)}
    sp = os.path.join(a.out, "shots.csv")
    if os.path.exists(sp) and caps:
        cuts = np.array([float(r["start_s"]) for r in read_csv(sp)][1:])
        cs = np.array([c[0] for c in caps])
        d = np.array([np.min(np.abs(cs - c)) for c in cuts]) if len(cuts) else np.array([9.0])
        rc = np.random.default_rng(0).uniform(0, dur, 4000)
        dr = np.array([np.min(np.abs(cs - c)) for c in rc])
        summary["cuts_on_caption_change_within_0.2s"] = float((d <= 0.2).mean())
        summary["random_baseline_within_0.2s"] = float((dr <= 0.2).mean())
    write_json(os.path.join(a.out, "summary_captions.json"), summary)

    print(f"captions={len(caps)} ({summary['per_min']:.1f}/min) dur median {np.median(D):.2f}s "
          f"p10 {np.percentile(D, 10):.2f} p90 {np.percentile(D, 90):.2f}; blank {100 * summary['blank_share']:.0f}% of runtime")
    if "chars_per_caption" in summary:
        c = summary["chars_per_caption"]
        print(f"chars/caption median {c['p50']:.0f} (p10 {c['p10']:.0f}, p90 {c['p90']:.0f})")
    if "cuts_on_caption_change_within_0.2s" in summary:
        print(f"cuts within 0.2s of a caption change: {100 * summary['cuts_on_caption_change_within_0.2s']:.0f}% "
              f"(random {100 * summary['random_baseline_within_0.2s']:.0f}%)")


if __name__ == "__main__":
    main()
