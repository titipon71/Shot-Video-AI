#!/usr/bin/env python3
"""เสียงพากย์ ElevenLabs ของเรื่องนี้

voice.py status                     เครดิตที่เหลือ และเสียง premade ที่ใช้ได้
voice.py make --ep 1 --lines 1,6    สร้างเฉพาะบรรทัดที่ระบุ ลง ep01/assets/audio/<โฟลเดอร์>/
ไฟล์ที่มีอยู่แล้วจะไม่ถูกสร้างซ้ำ เว้นแต่ใส่ --force เพราะทุกครั้งเสียเครดิต
"""
import argparse
import json
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
API = "https://api.elevenlabs.io"


def key():
    for line in (ROOT.parent / ".env").read_text(encoding="utf-8").splitlines():
        m = re.match(r"\s*ELEVENLABS_API_KEY\s*=\s*(.+)", line)
        if m:
            return m[1].strip().strip("\"'")
    sys.exit("ไม่พบ ELEVENLABS_API_KEY ใน .env")


def call(path, body=None):
    req = urllib.request.Request(API + path, headers={"xi-api-key": key(), "Content-Type": "application/json"},
                                 data=json.dumps(body).encode() if body else None)
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            return r.read(), r.headers
    except urllib.error.HTTPError as e:
        sys.exit(f"HTTP {e.code}: {e.read().decode('utf-8', 'replace')[:400]}")


def status():
    s = json.loads(call("/v1/user/subscription")[0])
    print(f"plan {s.get('tier')} | used {s.get('character_count')} / {s.get('character_limit')}"
          f" | reset {s.get('next_character_count_reset_unix')}")
    items = json.loads(call("/v1/history?page_size=1")[0]).get("history") or []
    if items:
        print("ค่าล่าสุดในประวัติ:", items[0].get("character_count_change_to"))
    for v in json.loads(call("/v1/voices")[0])["voices"]:
        lb = v.get("labels") or {}
        print(v["voice_id"], v["name"], v.get("category"), lb.get("gender"), lb.get("age"), lb.get("accent"),
              lb.get("descriptive") or lb.get("description"), sep=" | ")


def make(ep, only, sub, force, model=None, swap=None):
    cfg = json.loads((ROOT / "voices.json").read_text(encoding="utf-8"))
    cfg["model"] = model or cfg["model"]
    if swap:                                         # ทดลองเสียงอื่นโดยไม่แก้ voices.json
        who, vid = swap.split("=")
        cfg["voices"][who] = {"name": vid, "id": vid}
    lines = yaml.safe_load((ROOT / f"ep{ep:02d}" / "script.yaml").read_text(encoding="utf-8"))["lines"]
    out = ROOT / f"ep{ep:02d}" / "assets" / "audio" / sub
    out.mkdir(parents=True, exist_ok=True)
    for i, L in enumerate(lines, 1):
        if not L.get("text") or (only and i not in only):
            continue
        path = out / f"{i:03d}.mp3"
        if path.exists() and not force:
            print(f"{i}: มีแล้ว ข้าม")
            continue
        v = cfg["voices"][L["speaker"].split(" (")[0]]
        text = L["text"]
        for a, b in cfg.get("say", {}).items():      # คำอ่านสำหรับเสียงเท่านั้น ซับยังใช้ข้อความเดิม
            text = text.replace(a, b)
        body = {"text": text, "model_id": cfg["model"], "language_code": "th"}
        if v.get("settings"):
            body["voice_settings"] = v["settings"]
        data, h = call(f"/v1/text-to-speech/{v['id']}?output_format=mp3_44100_128", body)
        path.write_bytes(data)
        print(f"{i}: {v['name']} | {len(text)} ตัวอักษร | เครดิต {h.get('character-cost')} | {path.name}")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=("status", "make"))
    ap.add_argument("--ep", type=int, default=1)
    ap.add_argument("--lines", default="")
    ap.add_argument("--sub", default="voice")
    ap.add_argument("--model", help="ทับค่าใน voices.json เช่น eleven_v3")
    ap.add_argument("--swap", help='ทดลองเสียงอื่น เช่น "ปราบ=<voice_id>"')
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    if a.cmd == "status":
        status()
    else:
        make(a.ep, {int(x) for x in a.lines.split(",") if x}, a.sub, a.force, a.model, a.swap)


if __name__ == "__main__":
    main()
