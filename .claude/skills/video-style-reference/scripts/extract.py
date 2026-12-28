"""Decode the reference video once and write every intermediate the other scripts need.

Needs WORK/layout.json (run layout.py first). Writes into WORK:
- scene_scores.txt   ffmpeg scene score of the band, every source frame   -> shots.py
- band5.gray (+json) band, 5 fps, 192 px wide, grayscale                    -> camera.py
- cap5.gray  (+json) caption strip, 5 fps, 560 px wide, grayscale           -> captions.py
- f1s/f_00001.jpg..  whole frame, 1 fps, 720 px wide (file N = second N-1)  -> palette.py, sheet.py
- audio16k.wav       mono 16 kHz                                            -> audio.py

Measured: 44-min AV1 1440x2560 = 179 s, 31-min h264 1080p = 104 s. Run long files in the background.

usage: python extract.py VIDEO --work WORK [--no-frames] [--no-audio]
"""
import argparse
import os
import time

from common import ensure_dir, load_layout, run, save_gray_meta, write_json


def even(v):
    return max(2, int(round(v / 2.0)) * 2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--work", required=True)
    ap.add_argument("--no-frames", action="store_true", help="skip the 1 fps whole-frame jpgs")
    ap.add_argument("--no-audio", action="store_true")
    a = ap.parse_args()
    work = os.path.abspath(a.work)
    lay = load_layout(work)
    v, b, cap = lay["video"], lay["band"], lay["caption_zone"]
    bx, by, bw, bh = b["x"], b["y"], b["w"], b["h"]

    gw, gh = 192, even(192 * bh / bw)
    parts = []
    n_split = 2 + (1 if cap else 0) - (1 if a.no_frames else 0)
    labels = ["vA", "vB", "vC"][:n_split]
    parts.append(f"[0:v]split={n_split}" + "".join(f"[{x}]" for x in labels) if n_split > 1 else "[0:v]null[vA]")
    parts.append(f"[vA]crop={bw}:{bh}:{bx}:{by},split=2[b1][b2]")
    parts.append("[b1]scale=480:-2,select='gte(scene,0)',metadata=mode=print:file=scene_scores.txt[sc]")
    parts.append(f"[b2]fps=5,scale={gw}:{gh}:flags=area,format=gray[g]")
    nxt = 1
    maps = ["-map", "[sc]", "-f", "null", "-", "-map", "[g]", "-f", "rawvideo", "band5.gray"]
    cw = ch = None
    if cap:
        lab = labels[nxt]
        nxt += 1
        cy0, cy1 = cap["y0"], cap["y1"]
        cw, ch = 560, even(560 * (cy1 - cy0) / bw)
        parts.append(f"[{lab}]crop={bw}:{cy1 - cy0}:{bx}:{cy0},fps=5,scale={cw}:{ch}:flags=area,format=gray[cp]")
        maps += ["-map", "[cp]", "-f", "rawvideo", "cap5.gray"]
    if not a.no_frames:
        lab = labels[nxt]
        ensure_dir(os.path.join(work, "f1s"))
        parts.append(f"[{lab}]fps=1,scale=720:-2[fr]")
        maps += ["-map", "[fr]", "-q:v", "3", "-start_number", "1", os.path.join("f1s", "f_%05d.jpg")]
    if not a.no_audio and v.get("acodec"):
        maps += ["-map", "0:a:0", "-ac", "1", "-ar", "16000", "audio16k.wav"]

    cmd = ["ffmpeg", "-v", "error", "-y", "-i", v["path"], "-filter_complex", ";".join(parts)] + maps
    t0 = time.time()
    run(cmd, cwd=work)
    save_gray_meta(work, "band5", (gh, gw), 5)
    if cap:
        save_gray_meta(work, "cap5", (ch, cw), 5)
    write_json(os.path.join(work, "extract.json"), {
        "band_gray": [gh, gw], "cap_gray": [ch, cw] if cap else None,
        "frames_scale": 720 / v["w"], "frames": not a.no_frames, "seconds": round(time.time() - t0, 1)})
    print(f"done in {time.time() - t0:.0f}s -> {work}")


if __name__ == "__main__":
    main()
