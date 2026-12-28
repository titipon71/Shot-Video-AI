#!/usr/bin/env python3
"""Transcribe Real Lens story audio with Azure Speech fast transcription (MAI-Transcribe).

Python version of Azure's curl sample. It POSTs the audio and a JSON "definition" to
  {AZURE_SPEECH_ENDPOINT}/speechtotext/transcriptions:transcribe?api-version=2025-10-15
and saves Azure's JSON response as <id>_transcript.json. The format matches
dont-ask-what-meat/1964407014932299_transcript.json: durationMilliseconds,
combinedPhrases, and phrases[] with word offsets in ms.

Each upload is a 16 kHz mono 48 kbps copy of the mp3. That is about 3.5x smaller
than the original and still plenty for speech. Afterwards the README stories table
is refreshed.

Credentials come from the environment or from the repo's .env (gitignored):
  AZURE_SPEECH_ENDPOINT=https://<resource>.cognitiveservices.azure.com/
  AZURE_SPEECH_KEY=<key>

Phrase hints: --phrase TEXT applies to every file, and a story folder's phrases.txt
(one phrase per line) applies to that story. Use them for character names the model
mis-hears, then re-run that story with --force.

Usage:
  python real-len-style-v2/transcribe_azure.py                # every story without a transcript, shortest first
  python real-len-style-v2/transcribe_azure.py --max-minutes 12  # ...only those up to 12 minutes long
  python real-len-style-v2/transcribe_azure.py u0WbdYlaecg    # stories by video id
  python real-len-style-v2/transcribe_azure.py some/clip.mp3  # any audio -> some/clip_transcript.json
  python real-len-style-v2/transcribe_azure.py --dry-run      # list what would be sent, no API calls
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import requests

from fetch_channel import ROOT, story_dirs, update_readme

API_VERSION = "2025-10-15"
MODEL = "mai-transcribe-2"
ENV_FILE = ROOT.parent / ".env"
RETRY_STATUS = {408, 429, 500, 502, 503, 504}
ATTEMPTS = 4
TIMEOUT = (30, 1800)  # connect, read in seconds; an hour-long story takes minutes to process


class Fatal(Exception):
    """An auth or request error that would fail every file the same way."""


class Job:
    def __init__(self, label: str, audio: Path, dest: Path, is_story: bool):
        self.label, self.audio, self.dest, self.is_story = label, audio, dest, is_story
        self.seconds = probe_seconds(audio)


def load_env() -> None:
    """Fill missing env vars from the repo's .env. Values already in the environment win."""
    if not ENV_FILE.exists():
        return
    for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip("\"'"))


def probe_seconds(audio: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "csv=p=0", str(audio)], capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 0.0


def find_jobs(args: list[str], force: bool) -> list[Job]:
    stories = {vid: d for d, vid in story_dirs()}
    jobs = []
    for a in args or list(stories):
        if a in stories:
            d = stories[a]
            job = (d.name, d / f"{a}.mp3", d / f"{a}_transcript.json", True)
        elif Path(a).is_file():
            audio = Path(a).resolve()
            job = (audio.name, audio, audio.with_name(f"{audio.stem}_transcript.json"), False)
        else:
            sys.exit(f"not a story video id or an audio file: {a}")
        label, audio, dest, is_story = job
        if not audio.exists():
            print(f"skip {label}: no {audio.name}")
        elif dest.exists() and not force:
            if args:
                print(f"skip {label}: {dest.name} exists (use --force to redo)")
        else:
            jobs.append(Job(*job))
    return jobs


def phrases_for(job: Job, common: list[str]) -> list[str]:
    extra = job.audio.parent / "phrases.txt"
    lines = extra.read_text(encoding="utf-8").splitlines() if extra.exists() else []
    return list(dict.fromkeys(p.strip() for p in common + lines if p.strip()))


def definition(locale: str, diarization: bool, phrases: list[str]) -> dict:
    d: dict = {"locales": [locale]}
    if diarization:
        d["diarization"] = {"enabled": True}
    if phrases:
        d["phraseList"] = {"phrases": phrases}
    d["enhancedMode"] = {
        "enabled": True,
        "model": MODEL,
        "modelOptions": {"timestamps": "word", "transcribeStyle": "verbatim"},
    }
    return d


def shrink(audio: Path, tmpdir: str) -> Path:
    out = Path(tmpdir) / f"{audio.stem}.16k.mp3"
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(audio), "-vn",
                    "-ac", "1", "-ar", "16000", "-c:a", "libmp3lame", "-b:a", "48k", str(out)],
                   check=True)
    return out


def transcribe(session: requests.Session, url: str, key: str, audio: Path, defn: dict) -> dict:
    err = ""
    for attempt in range(1, ATTEMPTS + 1):
        wait = 15 * attempt
        try:
            with audio.open("rb") as f:
                r = session.post(url, headers={"Ocp-Apim-Subscription-Key": key},
                                 files={"audio": (audio.name, f, "audio/mpeg"),
                                        "definition": (None, json.dumps(defn))},
                                 timeout=TIMEOUT)
        except requests.RequestException as e:
            err = f"{type(e).__name__}: {e}"
        else:
            if r.ok:
                data = r.json()
                if "phrases" not in data:
                    raise RuntimeError(f"unexpected response: {r.text[:300]}")
                return data
            err = f"HTTP {r.status_code}: {r.text[:500]}"
            if r.status_code not in RETRY_STATUS:
                raise Fatal(err)
            retry_after = r.headers.get("Retry-After", "")
            if retry_after.isdigit():
                wait = int(retry_after)
        if attempt < ATTEMPTS:
            print(f"   retry {attempt}/{ATTEMPTS - 1} in {wait}s ({err[:150]})", flush=True)
            time.sleep(wait)
    raise RuntimeError(err)


def save(dest: Path, data: dict) -> None:
    tmp = dest.with_name(dest.name + ".part")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(dest)


def describe(data: dict) -> str:
    phrases = data.get("phrases") or []
    chars = sum(len(p.get("text", "")) for p in data.get("combinedPhrases") or [])
    speakers = {p["speaker"] for p in phrases if "speaker" in p}
    out = f"{len(phrases)} phrases, {chars} chars"
    return out + (f", {len(speakers)} speakers" if speakers else "")


def hours(seconds: float) -> str:
    return f"{seconds / 3600:.2f} h"


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("targets", nargs="*", metavar="ID_OR_FILE",
                    help="story video ids or audio files (default: every story without a transcript)")
    ap.add_argument("--force", action="store_true", help="redo files that already have a transcript")
    ap.add_argument("--locale", default="th", help="transcription locale (default: th)")
    ap.add_argument("--no-diarization", action="store_true", help="do not label speakers")
    ap.add_argument("--phrase", action="append", default=[], metavar="TEXT",
                    help="phrase hint for every file (repeatable)")
    ap.add_argument("--max-minutes", type=float, metavar="N", help="skip audio longer than N minutes")
    ap.add_argument("--dry-run", action="store_true", help="list what would be sent, no API calls")
    opts = ap.parse_args()

    load_env()
    endpoint, key = os.environ.get("AZURE_SPEECH_ENDPOINT", ""), os.environ.get("AZURE_SPEECH_KEY", "")
    jobs = find_jobs(opts.targets, opts.force)
    if not opts.targets:
        jobs.sort(key=lambda j: j.seconds)  # whole channel: shortest stories first
    if opts.max_minutes:
        too_long = [j for j in jobs if j.seconds > opts.max_minutes * 60]
        jobs = [j for j in jobs if j not in too_long]
        if too_long:
            print(f"skip {len(too_long)} file(s) longer than {opts.max_minutes:g} min "
                  f"({hours(sum(j.seconds for j in too_long))})")
    print(f"{len(jobs)} file(s) to transcribe, {hours(sum(j.seconds for j in jobs))} of audio")

    if opts.dry_run:
        for j in jobs:
            p = phrases_for(j, opts.phrase)
            print(f"  {j.label}  {j.seconds / 60:5.1f} min -> {j.dest.name}"
                  + (f"  phrases: {', '.join(p)}" if p else ""))
        print(f"AZURE_SPEECH_ENDPOINT {'set' if endpoint else 'MISSING'}, "
              f"AZURE_SPEECH_KEY {'set' if key else 'MISSING'}")
        return
    if not jobs:
        return
    if not endpoint or not key:
        sys.exit(f"Set AZURE_SPEECH_ENDPOINT and AZURE_SPEECH_KEY in the environment or in {ENV_FILE}")

    url = f"{endpoint.rstrip('/')}/speechtotext/transcriptions:transcribe?api-version={API_VERSION}"
    session = requests.Session()
    done, failed = [], []
    for i, j in enumerate(jobs, 1):
        print(f"[{i}/{len(jobs)}] {j.label} ({j.seconds / 60:.1f} min)", flush=True)
        t0 = time.monotonic()
        try:
            with tempfile.TemporaryDirectory() as tmpdir:
                small = shrink(j.audio, tmpdir)
                defn = definition(opts.locale, not opts.no_diarization, phrases_for(j, opts.phrase))
                data = transcribe(session, url, key, small, defn)
            save(j.dest, data)
            done.append(j)
            print(f"   ok in {time.monotonic() - t0:.0f}s: {describe(data)}", flush=True)
        except Fatal as e:
            failed.append(j.label)
            print(f"   stopped: {e}", flush=True)
            break
        except (RuntimeError, ValueError, subprocess.CalledProcessError) as e:
            failed.append(j.label)
            print(f"   failed: {e}", flush=True)

    if any(j.is_story for j in done):
        update_readme()
    print(f"\ndone {len(done)}/{len(jobs)} ({hours(sum(j.seconds for j in done))})")
    if failed:
        print("failed (re-run to retry):", *failed, sep="\n  ")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
