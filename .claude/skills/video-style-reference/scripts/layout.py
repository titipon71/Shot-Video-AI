"""Probe a reference video and find its layout.

Finds (from ~60 frames sampled across the file):
- the moving picture area ("band"), e.g. a 16:9 picture packed inside a 9:16 frame
- static non-black zones outside it (series title, watermark)
- the burned-in caption zone (white text with a dark stroke that changes over time)

Writes WORK/layout.json and WORK/layout_preview.jpg (look at the preview before trusting it;
override with --band x,y,w,h or --caption y0,y1 when the guess is wrong).

usage: python layout.py VIDEO --work WORK [--samples 60] [--band x,y,w,h] [--caption y0,y1]
"""
import argparse
import os

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

from common import ensure_dir, grab_frame, video_info, write_json

SW = 720  # analysis width


def longest_run(mask, close=0):
    m = mask.copy()
    if close > 0:
        m = ndimage.binary_closing(m, structure=np.ones(close * 2 + 1))
        m &= np.ones_like(m)
    best, cur, start, bstart = 0, 0, 0, 0
    for i, v in enumerate(m):
        if v:
            if cur == 0:
                start = i
            cur += 1
            if cur > best:
                best, bstart = cur, start
        else:
            cur = 0
    return (bstart, bstart + best) if best else None


def runs(mask, min_len=1):
    out, i, n = [], 0, len(mask)
    while i < n:
        if mask[i]:
            j = i
            while j < n and mask[j]:
                j += 1
            if j - i >= min_len:
                out.append((i, j))
            i = j
        else:
            i += 1
    return out


def even(v):
    return int(round(v / 2.0)) * 2


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--work", required=True)
    ap.add_argument("--samples", type=int, default=60)
    ap.add_argument("--band", help="override x,y,w,h in source pixels")
    ap.add_argument("--caption", help="override caption zone y0,y1 in source pixels")
    a = ap.parse_args()
    ensure_dir(a.work)

    info = video_info(a.video)
    W, H, dur = info["w"], info["h"], info["dur"]
    sh = int(round(H * SW / W / 2) * 2)
    k = W / SW  # source px per analysis px

    times = np.linspace(dur * 0.02, dur * 0.98, a.samples)
    frames, used = [], []
    for t in times:
        b = grab_frame(a.video, t, scale_w=SW, gray=True)
        if b and len(b) >= SW * sh:
            frames.append(np.frombuffer(b[: SW * sh], np.uint8).reshape(sh, SW))
            used.append(float(t))
    if len(frames) < 8:
        raise SystemExit("could not sample enough frames")
    F = np.stack(frames).astype(np.float32)
    tstd, tmean = F.std(0), F.mean(0)

    # ---- band: rows/cols whose content changes over time
    if a.band:
        bx, by, bw, bh = [int(v) for v in a.band.split(",")]
        band_src = "override"
    else:
        row = tstd.mean(1)
        thr = 0.3 * np.percentile(row, 95)
        r = longest_run(row > thr, close=max(2, sh // 100))
        y0, y1 = r if r else (0, sh)
        col = tstd[y0:y1].mean(0)
        c = longest_run(col > 0.3 * np.percentile(col, 95), close=max(2, SW // 100))
        x0, x1 = c if c else (0, SW)
        # snap to the frame border when within 3% (vignettes/dark edges read as static)
        if x0 < 0.03 * SW:
            x0 = 0
        if x1 > 0.97 * SW:
            x1 = SW
        if y0 < 0.03 * sh:
            y0 = 0
        if y1 > 0.97 * sh:
            y1 = sh
        bx, by = even(x0 * k), even(y0 * k)
        bw, bh = min(W - bx, even((x1 - x0) * k)), min(H - by, even((y1 - y0) * k))
        band_src = "auto"
    full_frame = bw >= 0.92 * W and bh >= 0.92 * H
    if full_frame and not a.band:
        bx, by, bw, bh = 0, 0, W, H

    # ---- static non-black zones outside the band (title, watermark)
    static = []
    ay0, ay1 = by / k, (by + bh) / k
    outside = np.ones(sh, bool)
    outside[int(ay0):int(np.ceil(ay1))] = False
    rowlit = ((tmean > 30) & (tstd < 12)).mean(1) > 0.01
    # merge runs split by small gaps (Thai upper vowels/tone marks sit above the line)
    rowlit = ndimage.binary_closing(rowlit, structure=np.ones(max(3, sh // 60))) & rowlit.any()
    for r0, r1 in runs(rowlit & outside, min_len=3):
        cols = np.where(((tmean[r0:r1] > 30) & (tstd[r0:r1] < 12)).any(0))[0]
        static.append({"x": even(cols.min() * k), "y": even(r0 * k), "w": even((cols.max() - cols.min() + 1) * k),
                       "h": even((r1 - r0) * k), "mean_luma": float(tmean[r0:r1, cols].mean())})

    # ---- caption zone: bright text next to dark stroke, changing between samples
    bright = F > 200
    dark = ndimage.maximum_filter(F < 70, size=(1, 3, 3))
    text = bright & dark
    xs0, xs1 = int(bx / k), int((bx + bw) / k)
    rowtext = text[:, :, xs0:xs1].sum(2) >= max(3, 0.004 * (xs1 - xs0))  # (n, rows)
    freq = rowtext.mean(0)
    tm = text[:, :, xs0:xs1]
    inter = (tm[1:] & tm[:-1]).sum(2)
    union = (tm[1:] | tm[:-1]).sum(2)
    change = np.where(union > 0, 1 - inter / np.maximum(union, 1), 0).mean(0)
    score = ndimage.uniform_filter1d(freq * change, size=3)
    caption = None
    if a.caption:
        cy0, cy1 = [int(v) for v in a.caption.split(",")]
        caption = {"y0": cy0, "y1": cy1, "source": "override"}
    elif score.max() > 0.08:
        pk = int(score.argmax())
        m = score >= 0.35 * score.max()
        lo = pk
        while lo > 0 and m[lo - 1]:
            lo -= 1
        hi = pk
        while hi < sh - 1 and m[hi + 1]:
            hi += 1
        pad = max(2, int(0.25 * (hi - lo + 1)))
        lo, hi = max(0, lo - pad), min(sh - 1, hi + pad)
        caption = {"y0": even(lo * k), "y1": even((hi + 1) * k), "source": "auto",
                   "presence": float(freq[lo:hi + 1].max())}
    if caption:
        caption["in_band"] = by <= caption["y0"] and caption["y1"] <= by + bh
        caption["band_rel_y0"] = round((caption["y0"] - by) / bh, 4)
        caption["band_rel_y1"] = round((caption["y1"] - by) / bh, 4)
        caption["frame_rel_center"] = round((caption["y0"] + caption["y1"]) / 2 / H, 4)

    layout = {
        "video": info,
        "band": {"x": bx, "y": by, "w": bw, "h": bh, "source": band_src,
                 "aspect": round(bw / bh, 4), "frame_share": round(bw * bh / (W * H), 4)},
        "full_frame": bool(full_frame),
        "static_zones": static,
        "caption_zone": caption,
        "samples": len(used),
    }
    write_json(os.path.join(a.work, "layout.json"), layout)

    # ---- preview on the frame with most caption text
    if caption:
        c0, c1 = int(caption["y0"] / k), int(np.ceil(caption["y1"] / k))
        ti = used[int(rowtext[:, c0:c1].sum(1).argmax())]
    else:
        ti = used[len(used) // 2]
    rgb = grab_frame(a.video, ti, scale_w=SW)
    im = Image.fromarray(np.frombuffer(rgb[: SW * sh * 3], np.uint8).reshape(sh, SW, 3)).copy()
    d = ImageDraw.Draw(im)
    d.rectangle([bx / k, by / k, (bx + bw) / k - 1, (by + bh) / k - 1], outline=(0, 255, 0), width=3)
    for z in static:
        d.rectangle([z["x"] / k, z["y"] / k, (z["x"] + z["w"]) / k, (z["y"] + z["h"]) / k], outline=(0, 200, 255), width=2)
    if caption:
        d.rectangle([bx / k, caption["y0"] / k, (bx + bw) / k - 1, caption["y1"] / k], outline=(255, 220, 0), width=2)
    im.save(os.path.join(a.work, "layout_preview.jpg"), quality=88)

    print(f"video {W}x{H} {info['fps']}fps {dur:.1f}s {info['vcodec']}/{info['acodec']}")
    print(f"band  x={bx} y={by} w={bw} h={bh} ({band_src}, aspect {bw / bh:.3f}, {100 * bw * bh / (W * H):.0f}% of frame)"
          + ("  [full frame]" if full_frame else ""))
    for z in static:
        print(f"static zone x={z['x']} y={z['y']} w={z['w']} h={z['h']} luma {z['mean_luma']:.0f}")
    if caption:
        print(f"caption zone y={caption['y0']}..{caption['y1']} ({caption['source']}, in band: {caption['in_band']}, "
              f"centre at {100 * caption['frame_rel_center']:.1f}% of frame height)")
    else:
        print("caption zone: none detected (use --caption y0,y1 if captions exist)")
    print(f"preview: {os.path.normpath(os.path.join(a.work, 'layout_preview.jpg'))}  <- check it")


if __name__ == "__main__":
    main()
