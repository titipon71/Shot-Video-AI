"""Shared helpers for the video-style-reference scripts.

Conventions
- WORK dir (scratchpad): heavy intermediates - layout.json, scene_scores.txt, band5.gray,
  cap5.gray, f1s/ frames, audio16k.wav, lines_readable.txt (has script text, never commit).
- OUT dir (<story>/analysis/): numbers and times only, safe to commit.
- Times are seconds from the start of the analysed file.
"""
import csv
import json
import math
import os
import re
import subprocess
import sys

import numpy as np

for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8")
    except Exception:
        pass


# ---------- time ----------
def mmss(t, decimals=1):
    t = float(t)
    m = int(t // 60)
    s = t - 60 * m
    if decimals == 0:
        return f"{m:02d}:{int(round(s)):02d}"
    return f"{m:02d}:{s:0{3 + decimals}.{decimals}f}"


def parse_time(v):
    """'83.5' | '1:23.5' | '01:02:03' -> seconds."""
    v = str(v).strip()
    if ":" not in v:
        return float(v)
    parts = [float(p) for p in v.split(":")]
    sec = 0.0
    for p in parts:
        sec = sec * 60 + p
    return sec


# ---------- ffmpeg ----------
def run(cmd, cwd=None, capture=False):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        sys.stderr.write(r.stderr[-3000:])
        raise SystemExit(f"command failed ({r.returncode}): {' '.join(map(str, cmd))[:300]}")
    return r if capture else None


def ffprobe(path):
    r = run(["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", str(path)], capture=True)
    return json.loads(r.stdout)


def video_info(path):
    d = ffprobe(path)
    v = next((s for s in d["streams"] if s.get("codec_type") == "video"), None)
    a = next((s for s in d["streams"] if s.get("codec_type") == "audio"), None)
    if v is None:
        raise SystemExit(f"no video stream in {path}")
    num, den = (v.get("avg_frame_rate") or v.get("r_frame_rate") or "30/1").split("/")
    fps = float(num) / float(den) if float(den) else 30.0
    w, h = int(v["width"]), int(v["height"])
    rot = 0
    for sd in v.get("side_data_list", []) or []:
        if "rotation" in sd:
            rot = int(sd["rotation"])
    if abs(rot) in (90, 270):
        w, h = h, w
    dur = float(d["format"].get("duration") or v.get("duration") or 0)
    return {
        "path": os.path.abspath(str(path)),
        "w": w, "h": h, "fps": round(fps, 3), "dur": round(dur, 3),
        "vcodec": v.get("codec_name"),
        "acodec": a.get("codec_name") if a else None,
        "sample_rate": int(a["sample_rate"]) if a and a.get("sample_rate") else None,
        "channels": int(a["channels"]) if a and a.get("channels") else None,
    }


def grab_frame(video, t, scale_w=None, gray=False):
    """One frame at time t as a numpy array (fast seek)."""
    vf = []
    if scale_w:
        vf.append(f"scale={int(scale_w)}:-2")
    vf.append("format=gray" if gray else "format=rgb24")
    cmd = ["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", str(video), "-frames:v", "1",
           "-vf", ",".join(vf), "-f", "rawvideo", "-"]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode != 0 or not r.stdout:
        return None
    return r.stdout


# ---------- work-dir files ----------
def load_layout(work):
    p = os.path.join(work, "layout.json")
    if not os.path.exists(p):
        raise SystemExit(f"{p} not found - run layout.py first")
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def save_gray_meta(work, name, shape, fps):
    write_json(os.path.join(work, name + ".json"), {"shape": list(shape), "fps": fps})


def load_gray(work, name):
    meta_p = os.path.join(work, name + ".json")
    raw_p = os.path.join(work, name + ".gray")
    if not os.path.exists(meta_p) or not os.path.exists(raw_p):
        raise SystemExit(f"{raw_p} missing - run extract.py first")
    with open(meta_p, encoding="utf-8") as f:
        meta = json.load(f)
    h, w = meta["shape"]
    n = os.path.getsize(raw_p) // (h * w)
    arr = np.memmap(raw_p, dtype=np.uint8, mode="r", shape=(n, h, w))
    return arr, meta["fps"]


def duration_of(args_duration=None, work=None):
    if args_duration:
        return float(args_duration)
    if work:
        return float(load_layout(work)["video"]["dur"])
    raise SystemExit("need --duration or --work (with layout.json)")


# ---------- transcript ----------
PUNCT_ONLY = re.compile(r"^[\s\.\,\!\?\u2026\-\"'“”‘’()\[\]]*$")


def load_words(path):
    """Normalise word timestamps -> sorted [(start_s, end_s, text)].

    Supports
    - Azure fast transcription: {phrases:[{words:[{offsetMilliseconds,durationMilliseconds,text}]}]}
    - Whisper / faster-whisper: {segments:[{words:[{start,end,word}]}]} (falls back to segment level)
    - plain list: [{start,end,text|word}]
    Punctuation-only tokens are dropped.
    """
    with open(path, encoding="utf-8") as f:
        d = json.load(f)
    out = []
    if isinstance(d, dict) and "phrases" in d:
        for p in d["phrases"]:
            ws = p.get("words") or []
            if ws:
                for w in ws:
                    a = w["offsetMilliseconds"] / 1000
                    out.append((a, a + w["durationMilliseconds"] / 1000, w["text"]))
            else:
                a = p["offsetMilliseconds"] / 1000
                out.append((a, a + p["durationMilliseconds"] / 1000, p.get("text", "")))
    elif isinstance(d, dict) and "segments" in d:
        for s in d["segments"]:
            ws = s.get("words") or []
            if ws:
                for w in ws:
                    out.append((float(w["start"]), float(w["end"]), w.get("word", w.get("text", ""))))
            else:
                out.append((float(s["start"]), float(s["end"]), s.get("text", "")))
    elif isinstance(d, list):
        for w in d:
            out.append((float(w["start"]), float(w["end"]), w.get("text", w.get("word", ""))))
    else:
        raise SystemExit(f"unknown transcript format: {path}")
    out = [(a, b, t.strip()) for a, b, t in out if t and not PUNCT_ONLY.match(t)]
    out.sort()
    return out


def nchars(text):
    """Characters excluding whitespace and punctuation (works for Thai)."""
    return len(re.sub(r"[\s\.\,\!\?\u2026\"'“”‘’()\[\]\-]", "", text))


def transcript_duration(path):
    with open(path, encoding="utf-8") as f:
        d = json.load(f)
    if isinstance(d, dict):
        if "durationMilliseconds" in d:
            return d["durationMilliseconds"] / 1000
        if "duration" in d:
            return float(d["duration"])
    return None


# ---------- chapters ----------
def load_chapters(path, duration=None):
    """-> [(start_s, end_s, title)].

    Accepts a yt-dlp .info.json (uses "chapters"), a JSON list of {start,title},
    or a text file of YouTube-description lines like "12:34 ตอนที่ 3 · ชื่อ".
    """
    if not path:
        return []
    raw = []
    if path.lower().endswith(".json"):
        with open(path, encoding="utf-8") as f:
            d = json.load(f)
        if isinstance(d, dict):
            duration = duration or d.get("duration")
            for c in d.get("chapters") or []:
                raw.append((float(c["start_time"]), c.get("title", "")))
        else:
            for c in d:
                raw.append((parse_time(c["start"]), c.get("title", "")))
    else:
        with open(path, encoding="utf-8") as f:
            for line in f:
                m = re.match(r"\s*((?:\d+:)?\d+:\d{2}(?:\.\d+)?)\s*[-–—|·]?\s*(.*)", line)
                if m:
                    raw.append((parse_time(m.group(1)), m.group(2).strip()))
    raw.sort()
    out = []
    for i, (a, t) in enumerate(raw):
        b = raw[i + 1][0] if i + 1 < len(raw) else (duration or a)
        out.append((a, b, t))
    return out


def ep_of(t, chapters):
    for i, (a, b, _) in enumerate(chapters):
        if a <= t < b or (i == len(chapters) - 1 and t >= a):
            return i + 1
    return ""


# ---------- io ----------
def ensure_dir(p):
    os.makedirs(p, exist_ok=True)
    return p


def write_csv(path, header, rows):
    ensure_dir(os.path.dirname(os.path.abspath(path)))
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(header)
        for r in rows:
            w.writerow([_fmt(x) for x in r])


def read_csv(path):
    with open(path, encoding="utf-8") as f:
        return list(csv.DictReader(f))


def _fmt(x):
    if isinstance(x, (float, np.floating)):
        if math.isnan(x):
            return ""
        return f"{x:.3f}".rstrip("0").rstrip(".") if abs(x) < 1e6 else f"{x:.0f}"
    return x


def _jsonable(o):
    if isinstance(o, dict):
        return {k: _jsonable(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)):
        return [_jsonable(v) for v in o]
    if isinstance(o, (np.integer,)):
        return int(o)
    if isinstance(o, (np.floating, float)):
        f = float(o)
        return None if math.isnan(f) else round(f, 4)
    if isinstance(o, np.ndarray):
        return _jsonable(o.tolist())
    return o


def write_json(path, obj):
    ensure_dir(os.path.dirname(os.path.abspath(path)))
    with open(path, "w", encoding="utf-8") as f:
        json.dump(_jsonable(obj), f, ensure_ascii=False, indent=2)


def pct(x, ps=(10, 25, 50, 75, 90)):
    x = np.asarray(x, float)
    if x.size == 0:
        return {f"p{p}": None for p in ps}
    return {f"p{p}": float(np.percentile(x, p)) for p in ps}


def auto_window(dur):
    """Window length for pacing tables: 300 s for long films, 60 s for mid, 10 s for shorts."""
    if dur > 900:
        return 300.0
    if dur > 180:
        return 60.0
    return 10.0
