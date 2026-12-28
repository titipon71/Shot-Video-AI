#!/usr/bin/env python3
"""Download Real Lens long videos as style references, one folder per story.

For every long video on the channel (Shorts are not on the /videos tab):
  <YYYY-MM-DD>_<id>/<id>.mp4        1080p H.264 + the original Thai audio track
  <YYYY-MM-DD>_<id>/<id>.info.json  title, description, chapters (Thai metadata)
  <YYYY-MM-DD>_<id>/<id>.mp3        made locally from the mp4 (LAME VBR -q:a 2)
The main story (MAIN_ID) gets only its YouTube 16:9 video and info.json in
dont-ask-what-meat/, which already holds the mp3 and analysis.
Then the story table in README.md is rebuilt from the info.json files.

Re-runnable: .yt-dlp-archive.txt makes yt-dlp skip what is already downloaded.

Usage:
  python real-len-style-v2/fetch_channel.py                  # whole channel
  python real-len-style-v2/fetch_channel.py --only <id> ...  # just these videos
  python real-len-style-v2/fetch_channel.py --skip-download  # mp3 + README only
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CHANNEL = "https://www.youtube.com/@real_lens1/videos"
MAIN_ID = "H8xnuG4YmF0"
MAIN_DIR = ROOT / "dont-ask-what-meat"
MAIN_NOTE = "เรื่องหลักที่ template ถอดมา"
EXCLUDE = ["DcG8tmyy7IA"]  # skipped by choice
# Style docs that live at the top level; every other story keeps its own style_template.md
SHARED_DOCS = {MAIN_DIR.name: "style_template_reallens_v2.md",
               "2026-10-29_u0WbdYlaecg": "style_template_reallens_10m_hud.md"}
ARCHIVE = ROOT / ".yt-dlp-archive.txt"
README = ROOT / "README.md"
JS_RUNTIME = "node"  # yt-dlp needs a JS runtime to solve YouTube's n challenge

# Every video also carries an auto-dubbed English track, so pin the Thai one.
# https 1080p H.264 (itag 137, ~0.9 Mbps) rather than the m3u8 variant (~4 Mbps).
FORMAT = "/".join([
    "bv*[height<=1080][vcodec^=avc1][protocol=https]+ba[ext=m4a][language=th][format_id!*=drc]",
    "bv*[height<=1080][vcodec^=avc1]+ba[ext=m4a][language=th]",
    "bv*[height<=1080]+ba[language=th]",
    "bv*[height<=1080]+ba",
    "b",
])
STORY_DIR = re.compile(r"^\d{4}-\d{2}-\d{2}_([\w-]{11})$")
FATAL = ("Sign in to confirm", "HTTP Error 429")
TABLE_START, TABLE_END = "<!-- stories:start -->", "<!-- stories:end -->"


def yt_dlp_base() -> list[str]:
    return [
        "yt-dlp",
        "--js-runtimes", JS_RUNTIME,
        "--extractor-args", "youtube:lang=th",
        "-f", FORMAT,
        "--merge-output-format", "mp4",
        "--write-info-json", "--no-write-playlist-metafiles",
        "--download-archive", str(ARCHIVE),
        "--sleep-requests", "1", "--sleep-interval", "3", "--max-sleep-interval", "8",
        "--retries", "10", "--fragment-retries", "10",
        "--newline", "--progress-delta", "30",
    ]


def run_yt_dlp(args: list[str]) -> list[str]:
    """Stream yt-dlp output; return its ERROR lines. Stop on bot checks or rate limits."""
    env = {**os.environ, "PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8"}
    errors: list[str] = []
    proc = subprocess.Popen(args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, env=env)
    assert proc.stdout is not None
    for raw in proc.stdout:
        line = raw.decode("utf-8", errors="replace").rstrip()
        print(line, flush=True)
        if line.startswith("ERROR"):
            errors.append(line)
        if any(s in line for s in FATAL):
            proc.terminate()
            proc.wait()
            sys.exit(f"\nSTOPPED: YouTube is blocking automated downloads ({line.strip()[:120]}).\n"
                     "Nothing else was tried; ask before using browser cookies.")
    proc.wait()
    return errors


def download(only: list[str]) -> list[str]:
    skip = [MAIN_ID, *EXCLUDE]
    match = " & ".join([f"id!={i}" for i in skip] + ["!is_live"])
    targets = [f"https://www.youtube.com/watch?v={i}" for i in only if i not in skip] if only else [CHANNEL]
    errors: list[str] = []
    if targets:
        errors += run_yt_dlp(yt_dlp_base() + [
            "-P", str(ROOT),
            "-o", "%(upload_date>%Y-%m-%d)s_%(id)s/%(id)s.%(ext)s",
            "--match-filter", match,
            *targets,
        ])
    if not only or MAIN_ID in only:
        errors += run_yt_dlp(yt_dlp_base() + [
            "-o", str(MAIN_DIR / f"{MAIN_ID}.%(ext)s"),
            f"https://www.youtube.com/watch?v={MAIN_ID}",
        ])
    return errors


def story_dirs() -> list[tuple[Path, str]]:
    out = []
    for d in sorted(ROOT.iterdir()):
        m = STORY_DIR.match(d.name)
        if d.is_dir() and m:
            out.append((d, m.group(1)))
    return out


def make_mp3s() -> list[str]:
    failed = []
    for d, vid in story_dirs():
        mp4, mp3 = d / f"{vid}.mp4", d / f"{vid}.mp3"
        if not mp4.exists() or mp3.exists():
            continue
        tmp = d / f"{vid}.mp3.part"
        print(f"[mp3] {d.name}", flush=True)
        r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(mp4),
                            "-vn", "-c:a", "libmp3lame", "-q:a", "2", "-f", "mp3", str(tmp)])
        if r.returncode == 0:
            tmp.replace(mp3)
        else:
            tmp.unlink(missing_ok=True)
            failed.append(d.name)
    return failed


def hms(seconds: float | None) -> str:
    if not seconds:
        return "?"
    s = int(round(seconds))
    h, m, s = s // 3600, s % 3600 // 60, s % 60
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"


def style_link(folder: str) -> str:
    rel = SHARED_DOCS.get(folder, f"{folder}/style_template.md")
    doc = ROOT / rel
    if not doc.exists():
        return "—"
    with doc.open(encoding="utf-8") as f:
        title = f.readline()
    return f"[{'ย่อ' if 'ฉบับย่อ' in title else 'เต็ม'}]({rel})"


def row(folder: str, info: dict, has_transcript: bool, note: str = "") -> str:
    title = info.get("title", "?").replace("|", "\\|")
    if note:
        title += f" ({note})"
    d = info.get("upload_date") or ""
    date = f"{d[:4]}-{d[4:6]}-{d[6:]}" if len(d) == 8 else "?"
    chapters = len(info.get("chapters") or [])
    return (f"| [{folder}/]({folder}/) | {title} | {date} | {hms(info.get('duration'))} "
            f"| {chapters} | {'✅' if has_transcript else '—'} | {style_link(folder)} |")


def load_info(path: Path) -> dict | None:
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else None


def update_readme() -> int:
    rows = []
    main = load_info(MAIN_DIR / f"{MAIN_ID}.info.json")
    main_tx = any(MAIN_DIR.glob("*_transcript.json"))
    if main:
        rows.append(row(MAIN_DIR.name, main, main_tx, MAIN_NOTE))
    else:
        rows.append(f"| [{MAIN_DIR.name}/]({MAIN_DIR.name}/) | อย่าถามว่าเนื้ออะไร ร้านตามสั่งตีสาม ({MAIN_NOTE}) "
                    f"| 2026-12-14 | 44:22 | 10 | {'✅' if main_tx else '—'} | {style_link(MAIN_DIR.name)} |")
    for d, vid in sorted(story_dirs(), key=lambda t: t[0].name, reverse=True):
        info = load_info(d / f"{vid}.info.json")
        if info:
            rows.append(row(d.name, info, (d / f"{vid}_transcript.json").exists()))
    header = ["| โฟลเดอร์ | ชื่อเรื่อง | ลงเมื่อ | ยาว | chapters | transcript | style |",
              "|---|---|---|---|---|---|---|"]
    text = README.read_text(encoding="utf-8")
    a, b = text.index(TABLE_START) + len(TABLE_START), text.index(TABLE_END)
    README.write_text(text[:a] + "\n" + "\n".join(header + rows) + "\n" + text[b:], encoding="utf-8")
    return len(rows)


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--only", nargs="+", metavar="ID", help="download only these video ids")
    ap.add_argument("--skip-download", action="store_true", help="only make missing mp3s and rebuild the README table")
    opts = ap.parse_args()

    errors = [] if opts.skip_download else download(opts.only or [])
    mp3_failed = make_mp3s()
    n = update_readme()

    print(f"\nREADME table: {n} stories · story folders: {len(story_dirs())}")
    if errors:
        print(f"yt-dlp errors ({len(errors)}), re-run to retry:", *errors, sep="\n  ")
    if mp3_failed:
        print("mp3 failed:", *mp3_failed, sep="\n  ")
    sys.exit(1 if errors or mp3_failed else 0)


if __name__ == "__main__":
    main()
