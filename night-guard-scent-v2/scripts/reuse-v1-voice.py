#!/usr/bin/env python3
"""คัดลอกไฟล์เสียงพากย์เดิมจาก night-guard-scent (v1) ที่ตรงทั้งผู้พูดและบทพูด มายัง night-guard-scent-v2
พร้อมย้ายข้อมูลช่วงวลีใน parts.json ให้ตรงเลขบรรทัดใหม่ เพื่อประหยัดเครดิต ElevenLabs

ใช้: python scripts/reuse-v1-voice.py --ep 1
"""
import argparse, json, shutil, sys
from pathlib import Path
import yaml

V2 = Path(__file__).resolve().parents[1]
V1 = V2.parent / "night-guard-scent"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("--ep", type=int, required=True)
    a = ap.parse_args()
    ep = f"ep{a.ep:02d}"

    v1_lines = yaml.safe_load((V1 / ep / "script.yaml").read_text(encoding="utf-8"))["lines"]
    v2_lines = yaml.safe_load((V2 / ep / "script.yaml").read_text(encoding="utf-8"))["lines"]
    v1_dir = V1 / ep / "assets" / "audio" / "voice"
    v2_dir = V2 / ep / "assets" / "audio" / "voice"
    v2_dir.mkdir(parents=True, exist_ok=True)

    v1_parts = json.loads((v1_dir / "parts.json").read_text(encoding="utf-8")) if (v1_dir / "parts.json").exists() else {}
    v2_parts = json.loads((v2_dir / "parts.json").read_text(encoding="utf-8")) if (v2_dir / "parts.json").exists() else {}

    # ทำดัชนี (speaker_base, text) -> [line_no, ...] จาก v1
    v1_idx = {}
    for i, l in enumerate(v1_lines, 1):
        if not l.get("text"):
            continue
        k = (l["speaker"].split(" (")[0], l["text"])
        v1_idx.setdefault(k, []).append(i)

    # ถ้าหาไม่เจอในตอนเดียวกัน ลองหาข้ามตอนใน v1 ด้วย (เช่น "หอมไหมคะ")
    cross_idx = {}
    for e_i in range(1, 6):
        e_name = f"ep{e_i:02d}"
        el = yaml.safe_load((V1 / e_name / "script.yaml").read_text(encoding="utf-8"))["lines"]
        ep_parts = json.loads((V1 / e_name / "assets/audio/voice/parts.json").read_text(encoding="utf-8")) if (V1 / e_name / "assets/audio/voice/parts.json").exists() else {}
        for i, l in enumerate(el, 1):
            if not l.get("text"):
                continue
            k = (l["speaker"].split(" (")[0], l["text"])
            cross_idx.setdefault(k, (V1 / e_name / "assets/audio/voice", i, ep_parts.get(str(i))))

    reused, missing = [], []
    for i, l in enumerate(v2_lines, 1):
        if not l.get("text"):
            continue
        k = (l["speaker"].split(" (")[0], l["text"])
        src_dir, src_n, src_p = None, None, None
        if k in v1_idx and v1_idx[k]:
            src_dir = v1_dir
            src_n = v1_idx[k][0]
            src_p = v1_parts.get(str(src_n))
        elif k in cross_idx:
            src_dir, src_n, src_p = cross_idx[k]

        if src_dir is not None:
            src_wav = src_dir / f"{src_n:03d}.wav"
            dst_wav = v2_dir / f"{i:03d}.wav"
            if src_wav.exists():
                shutil.copy2(src_wav, dst_wav)
                if src_p is not None:
                    v2_parts[str(i)] = src_p
                reused.append((i, src_n, l["text"]))
                continue
        missing.append((i, k[0], l["text"]))

    (v2_dir / "parts.json").write_text(
        json.dumps(dict(sorted(v2_parts.items(), key=lambda q: int(q[0]))), ensure_ascii=False),
        encoding="utf-8",
    )
    print(f"{ep}: คัดลอกเสียงเดิม {len(reused)} บรรทัด · ต้องสร้างใหม่ {len(missing)} บรรทัด")
    for n, who, t in missing:
        print(f"  ต้องสร้างใหม่ #{n:02d} [{who}]: {t}")


if __name__ == "__main__":
    main()
