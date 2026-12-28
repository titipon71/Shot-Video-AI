"""Labelled contact sheets straight from the video - for looking, and for ref_frames/.

Pick frames one of three ways:
  --every 30 [--from 0 --to END]     one frame every N seconds (overview sheets)
  --times 12.5,1:36,40:23.0          exact times (seconds or mm:ss)
  --from 0 --to 96 --fps 2           every frame of a range at F fps (cold open, card animation)
Crop: --crop full | band | caption | x,y,w,h   (band/caption need --work with layout.json)

Each tile is labelled mm:ss.s. Keep ref_frames sheets under ~400 KB each (--width, --quality).

usage: python sheet.py VIDEO OUT.jpg (--every S | --times LIST | --fps F) [--from T] [--to T]
                       [--crop full] [--work WORK] [--cols 6] [--width 320] [--quality 85]
"""
import argparse
import os
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from common import load_layout, mmss, parse_time, video_info


def crop_box(spec, info, work):
    if spec in (None, "full"):
        return 0, 0, info["w"], info["h"]
    if spec in ("band", "caption"):
        if not work:
            raise SystemExit(f"--crop {spec} needs --work <dir with layout.json>")
        lay = load_layout(work)
        b = lay["band"]
        if spec == "band":
            return b["x"], b["y"], b["w"], b["h"]
        c = lay["caption_zone"]
        if not c:
            raise SystemExit("no caption zone in layout.json")
        pad = int(0.6 * (c["y1"] - c["y0"]))
        y0, y1 = max(0, c["y0"] - pad), min(info["h"], c["y1"] + pad)
        return b["x"], y0, b["w"], y1 - y0
    x, y, w, h = [int(v) for v in spec.split(",")]
    return x, y, w, h


def font(size):
    for name in ("arial.ttf", "DejaVuSans.ttf", "Tahoma.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("out")
    ap.add_argument("--every", type=float)
    ap.add_argument("--times")
    ap.add_argument("--fps", type=float)
    ap.add_argument("--from", dest="t0", default="0")
    ap.add_argument("--to", dest="t1")
    ap.add_argument("--crop", default="full")
    ap.add_argument("--work")
    ap.add_argument("--cols", type=int, default=6)
    ap.add_argument("--width", type=int, default=320)
    ap.add_argument("--quality", type=int, default=85)
    a = ap.parse_args()
    info = video_info(a.video)
    x, y, w, h = crop_box(a.crop, info, a.work)
    tw = a.width
    th = int(round(h * tw / w / 2) * 2)
    vf = f"crop={w}:{h}:{x}:{y},scale={tw}:{th}:flags=lanczos,format=rgb24"
    fsz = tw * th * 3
    t0 = parse_time(a.t0)
    t1 = parse_time(a.t1) if a.t1 else info["dur"] - 0.05

    tiles = []
    if a.fps:
        cmd = ["ffmpeg", "-v", "error", "-ss", f"{t0:.3f}", "-i", a.video, "-t", f"{t1 - t0:.3f}",
               "-vf", f"fps={a.fps}," + vf, "-f", "rawvideo", "-"]
        raw = subprocess.run(cmd, capture_output=True).stdout
        for i in range(len(raw) // fsz):
            tiles.append((t0 + i / a.fps, raw[i * fsz:(i + 1) * fsz]))
    else:
        if a.times:
            ts = [parse_time(v) for v in a.times.split(",") if v.strip()]
        elif a.every:
            ts = list(np.arange(t0, t1, a.every))
        else:
            raise SystemExit("give --every, --times or --fps")
        for t in ts:
            cmd = ["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", a.video, "-frames:v", "1", "-vf", vf,
                   "-f", "rawvideo", "-"]
            raw = subprocess.run(cmd, capture_output=True).stdout
            if len(raw) >= fsz:
                tiles.append((t, raw[:fsz]))
    if not tiles:
        raise SystemExit("no frames grabbed")

    cols = min(a.cols, len(tiles))
    rows = (len(tiles) + cols - 1) // cols
    pad = 2
    sheet = Image.new("RGB", (cols * tw + (cols + 1) * pad, rows * th + (rows + 1) * pad), (40, 40, 40))
    d = ImageDraw.Draw(sheet)
    f = font(max(11, min(tw // 14, th // 4)))
    for i, (t, raw) in enumerate(tiles):
        r, c = divmod(i, cols)
        px, py = pad + c * (tw + pad), pad + r * (th + pad)
        sheet.paste(Image.frombytes("RGB", (tw, th), raw), (px, py))
        lab = mmss(t)
        bb = d.textbbox((0, 0), lab, font=f)
        d.rectangle([px, py, px + bb[2] + 6, py + bb[3] + 4], fill=(255, 230, 0))
        d.text((px + 3, py + 1), lab, fill=(0, 0, 0), font=f)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    sheet.save(a.out, quality=a.quality)
    print(f"{a.out}  {sheet.size[0]}x{sheet.size[1]}  {len(tiles)} frames  {os.path.getsize(a.out) // 1024} KB")


if __name__ == "__main__":
    main()
