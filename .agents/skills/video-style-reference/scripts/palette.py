"""Colour palette of the band from the 1 fps frames (WORK/f1s from extract.py).

- k-means palette (hex + share) over pixels sampled from every frame's band (caption strip left out;
  a watermark inside the picture is not)
- accent colours (saturated and bright pixels)
- per-window brightness / saturation / warm share, to spot grade changes by story section

Writes OUT/palette.json and OUT/palette_windows.csv. Name the colours yourself after looking at
frames: the clusters are averages, a scene's key colour can be rarer than its background.

usage: python palette.py --work WORK --out OUT [--k 10] [--window S]
"""
import argparse
import colorsys
import glob
import os

import numpy as np
from PIL import Image
from scipy.cluster.vq import kmeans2

from common import auto_window, load_layout, write_csv, write_json


def hexc(c):
    r, g, b = [int(v) for v in np.clip(c, 0, 255)]
    return f"#{r:02X}{g:02X}{b:02X}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--k", type=int, default=10)
    ap.add_argument("--window", type=float)
    a = ap.parse_args()
    lay = load_layout(a.work)
    files = sorted(glob.glob(os.path.join(a.work, "f1s", "f_*.jpg")))
    if not files:
        raise SystemExit("no WORK/f1s frames - run extract.py without --no-frames")
    k = 720 / lay["video"]["w"]
    b = lay["band"]
    box = (int(b["x"] * k), int(b["y"] * k), int((b["x"] + b["w"]) * k), int((b["y"] + b["h"]) * k))
    cap = lay.get("caption_zone")
    if cap and cap.get("in_band") and cap["band_rel_y0"] > 0.5:
        # drop the caption strip (white text would read as a palette colour); keep the area above it
        box = (box[0], box[1], box[2], int((b["y"] + b["h"] * cap["band_rel_y0"]) * k))
    rng = np.random.default_rng(0)
    per_frame, allpix = [], []
    for f in files:
        im = Image.open(f).convert("RGB").crop(box).resize((96, max(8, int(96 * (box[3] - box[1]) / (box[2] - box[0])))))
        p = np.asarray(im, np.float32).reshape(-1, 3)
        per_frame.append(p)
        allpix.append(p[rng.choice(len(p), min(300, len(p)), replace=False)])
    P = np.vstack(allpix)
    C, L = kmeans2(P, a.k, minit="++", seed=1)
    cnt = np.bincount(L, minlength=a.k)
    pal = []
    for i in np.argsort(-cnt):
        h, s, v = colorsys.rgb_to_hsv(*(np.clip(C[i], 0, 255) / 255))
        pal.append({"hex": hexc(C[i]), "share": float(cnt[i] / cnt.sum()), "h": round(h * 360), "s": round(s, 2), "v": round(v, 2)})
    sat = P.max(1) - P.min(1)
    acc = P[(sat > 90) & (P.max(1) > 150)]
    accents = []
    if len(acc) >= 12:
        C2, L2 = kmeans2(acc, 6, minit="++", seed=2)
        c2 = np.bincount(L2, minlength=6)
        accents = [{"hex": hexc(C2[i]), "share_of_accent": float(c2[i] / c2.sum())} for i in np.argsort(-c2)]

    def stats(p):
        mx, mn = p.max(1), p.min(1)
        v = mx / 255
        s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
        r, g, bb = p[:, 0], p[:, 1], p[:, 2]
        warm = ((r > bb + 20) & (s > 0.2)).mean()
        return float(v.mean()), float(s.mean()), float(warm), float((v < 0.35).mean())

    dur = lay["video"]["dur"]
    win = a.window or auto_window(dur)
    rows = []
    for w0 in np.arange(0, len(files), win):
        ps = per_frame[int(w0):int(w0 + win)]
        if ps:
            rows.append((w0, min(w0 + win, dur), *stats(np.vstack(ps))))
    write_csv(os.path.join(a.out, "palette_windows.csv"),
              ["window_start_s", "window_end_s", "mean_value", "mean_saturation", "warm_share", "dark_share"], rows)
    v, s, warm, dark = stats(P)
    write_json(os.path.join(a.out, "palette.json"), {"palette": pal, "accents": accents, "mean_value": v,
                                                       "mean_saturation": s, "warm_share": warm, "dark_share": dark,
                                                       "frames": len(files)})
    print(f"{len(files)} frames; mean V {v:.2f}, mean S {s:.2f}, dark {100 * dark:.0f}%, warm {100 * warm:.0f}%")
    print("palette:", "  ".join(f"{c['hex']} {100 * c['share']:.0f}%" for c in pal))
    if accents:
        print("accents:", "  ".join(c["hex"] for c in accents))


if __name__ == "__main__":
    main()
