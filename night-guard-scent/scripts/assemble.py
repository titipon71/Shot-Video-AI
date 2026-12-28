#!/usr/bin/env python3
"""ต่อทุกตอนเป็นคลิปเดียวโดยไม่เข้ารหัสภาพใหม่ · เสียงเข้ารหัสครั้งเดียวจาก mix.wav ของแต่ละตอน

ใช้: python scripts/assemble.py            ต่อไฟล์ แล้วพิมพ์เวลาเริ่มจริงของแต่ละตอน (ใช้ใน publish.md)
     python scripts/assemble.py --check    ตรวจว่าไฟล์ที่ต่อแล้วมีทุกเฟรมตรงกับต้นฉบับ
แก้ตอนไหนแล้วได้ไฟล์ชื่อใหม่ ให้เปลี่ยนชื่อใน FILES
"""
import subprocess as sp, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from scipy.io import wavfile
R = Path(__file__).resolve().parent.parent; OUT = R / "assemble" / "night-guard-scent-full.mp4"
FILES = ["ep01/renders/ep01-bg.mp4", "ep02/renders/ep02-bg.mp4", "ep03/renders/ep03-bg.mp4", "ep04/renders/ep04.mp4", "ep05/renders/ep05.mp4"]
sys.stdout.reconfigure(encoding="utf-8")
probe = lambda f, w: sp.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_data_hash", "md5", "-count_packets", "-show_entries", f"stream={w}", "-of", "csv=p=0", str(f)], capture_output=True, text=True, check=True).stdout.strip().strip(",")
clips = [R / f for f in FILES]; n = [int(probe(c, "nb_read_packets")) for c in clips]
stamp = lambda s: f"{int(s // 60)}:{s % 60:04.1f}"
if "--check" in sys.argv:
    md5 = lambda f: [l.split(",")[-1] for l in sp.run(["ffmpeg", "-v", "error", "-threads", "2", "-i", str(f), "-map", "0:v", "-fps_mode", "passthrough", "-f", "framemd5", "-"], capture_output=True, text=True, check=True).stdout.splitlines() if l[0] != "#"]
    with ThreadPoolExecutor(3) as ex: a = list(ex.map(md5, [OUT, *clips]))
    want = [h for x in a[1:] for h in x]; bad = sum(p != q for p, q in zip(a[0], want)); print(f"เฟรม {len(a[0])} ต้นฉบับ {len(want)} · ไม่ตรง {bad}"); sys.exit(bool(bad) or len(a[0]) != len(want))
h = {probe(c, "extradata_hash") for c in clips}
if len(h) != 1: sys.exit(f"ค่าเข้ารหัสภาพไม่ตรงกัน ต่อแบบไม่เข้ารหัสใหม่ไม่ได้ {h}")
SR = 48000; parts = []
for c, k, f in zip(clips, n, FILES):
    sr, x = wavfile.read(R / f[:4] / "assets/audio/mix.wav"); assert sr == SR; m = round(k / 30 * SR)
    y = np.frombuffer(sp.run(["ffmpeg", "-v", "error", "-i", str(c), "-map", "0:a", "-ac", "2", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout, np.int16).reshape(-1, 2); q = min(len(x), len(y))
    e = np.sqrt(((x[:q].astype(float) - y[:q]) ** 2).mean()) / np.sqrt((x[:q].astype(float) ** 2).mean())
    if e > 0.1: sys.exit(f"{f}: เสียงในวิดีโอไม่ใช่ mix.wav ปัจจุบัน (ต่าง {e:.2f}) ทำ make-audio หรือ render ใหม่ก่อน")
    parts.append(np.vstack([x[:m], np.zeros((max(0, m - len(x)), 2), x.dtype)])); print(f, k, "เฟรม · เสียงตรงกับ mix.wav", f"ต่าง {e:.3f}")
with tempfile.TemporaryDirectory() as t:
    t = Path(t); wavfile.write(t / "a.wav", SR, np.vstack(parts)); OUT.parent.mkdir(exist_ok=True)
    (t / "l.txt").write_text("".join(f"file '{c.as_posix()}'\nduration {k / 30:.6f}\n" for c, k in zip(clips, n)), encoding="utf-8")
    sp.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(t / "l.txt"), "-i", str(t / "a.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(OUT)], check=True)
at = 0
for i, k in enumerate(n, 1): print(f"ตอน {i} เริ่ม {stamp(at / 30)}"); at += k
print(f"รวม {stamp(at / 30)} · {OUT.name} {OUT.stat().st_size / 1e6:.0f} MB")
