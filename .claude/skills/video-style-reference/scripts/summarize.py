"""Collect every measurement in OUT/ into one table for the style doc.

Reads whatever exists of shots.csv, captions_timing.csv, pauses_ge1.5s.csv, bass_hits.csv and
summary_*.json / palette.json. Writes OUT/summary_all.json, OUT/episodes.csv (when --chapters is
given) and prints Markdown tables (Thai labels) ready to paste into the pacing section.

usage: python summarize.py --out OUT [--chapters FILE] [--duration S]
"""
import argparse
import json
import os

import numpy as np

from common import load_chapters, mmss, read_csv, write_csv, write_json


def load(out, name):
    p = os.path.join(out, name)
    if not os.path.exists(p):
        return None
    if name.endswith(".json"):
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    return read_csv(p)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--chapters")
    ap.add_argument("--duration", type=float)
    a = ap.parse_args()
    o = a.out
    S = {k: load(o, f"summary_{k}.json") for k in ("shots", "camera", "captions", "speech", "audio")}
    pal = load(o, "palette.json")
    dur = a.duration or next((s.get("duration_s") for s in (S["shots"], S["speech"], S["audio"]) if s and s.get("duration_s")), None)

    rows = []
    if dur:
        rows.append(("ความยาว", f"{mmss(dur)} ({dur:.1f} วิ)"))
    s = S["shots"]
    if s:
        rows.append(("การตัดภาพ", f"{s['shots']} ช็อต · ค่ากลาง {s['median_s']:.1f} วิ · เฉลี่ย {s['mean_s']:.2f} วิ · "
                                f"p10–p90 {s['p10']:.1f}–{s['p90']:.1f} วิ · {s['cuts_per_min']:.1f} คัต/นาที"))
    c = S["camera"]
    if c:
        rows.append(("กล้อง", f"push-in {100 * c['share_push_in_gt0.5']:.0f}% ของช็อต · ค่ากลาง {c['zoom_pct_per_s']['p50']:.1f}%/วิ · "
                            f"ซูมออก {100 * c['share_pull_out_lt-0.5']:.0f}% · นิ่ง {100 * c['share_still']:.0f}%"))
    cp = S["captions"]
    if cp:
        extra = f" · {cp['chars_per_caption']['p50']:.0f} ตัวอักษร/อัน" if "chars_per_caption" in cp else ""
        rows.append(("ซับ", f"{cp['captions']} อัน ({cp['per_min']:.0f}/นาที) · ค่ากลาง {cp['dur_s']['p50']:.1f} วิ{extra}"))
    sp = S["speech"]
    if sp:
        rows.append(("ความเร็วพูด", f"{sp['chars_per_s_speech_only']:.1f} ตัวอักษร/วิ ขณะพูด · {sp['chars_per_s_overall']:.2f} เฉลี่ยทั้งเรื่อง · "
                                  f"{sp['tokens_per_min']:.0f} token/นาที"))
        rows.append(("สัดส่วนเสียงพูด", f"{sp['speech_pct']:.0f}% ของเวลา (ตัดบรรทัดที่ช่วงหยุด ≥0.3 วิ)"))
        rows.append(("ช่วงหยุดยาว", f"≥1.5 วิ {sp['gap_counts']['ge1.5']} ครั้ง ({sp['pauses_ge1.5s_per_min']:.2f}/นาที)"))
    au = S["audio"]
    if au:
        rows.append(("ความดัง", f"{au['integrated_lufs']} LUFS · LRA {au['lra_lu']} LU · true peak {au['true_peak_dbfs']} dBFS"))
        if "bed_under_voice_db" in au:
            rows.append(("เพลงคลอ", f"ต่ำกว่าเสียงพูดประมาณ {au['bed_under_voice_db']:.0f} dB"))
        rows.append(("เบสกระแทก", f"{au['bass_hits_all_ge-30dbfs']} ครั้ง (แรง {au['bass_hits_strong_ge-26dbfs']}) · "
                                f"{au['bass_hits_per_min']:.2f}/นาที (25–90 Hz ขึ้น ≥8 dB ใน 0.4 วิ)"))
    if pal:
        rows.append(("ชุดสี (k-means)", " ".join(f"`{p['hex']}` {100 * p['share']:.0f}%" for p in pal["palette"][:6])))

    print("| ตัวชี้วัด | ค่าที่วัดได้ |\n|---|---|")
    for k, v in rows:
        print(f"| {k} | {v} |")

    chapters = load_chapters(a.chapters, dur)
    eprows = []
    if chapters:
        shots = load(o, "shots.csv")
        caps = load(o, "captions_timing.csv")
        pauses = load(o, "pauses_ge1.5s.csv")
        bass = load(o, "bass_hits.csv")
        sp_ep = {e["ep"]: e for e in (sp or {}).get("per_episode", [])}
        for i, (c0, c1, title) in enumerate(chapters):
            inr = lambda rs, key: [r for r in rs if c0 <= float(r[key]) < c1]
            cnt = lambda rs, key: None if rs is None else len(inr(rs, key))  # None = not measured
            sh = inr(shots or [], "start_s")
            L = [float(r["dur_s"]) for r in sh]
            e = sp_ep.get(i + 1, {})
            eprows.append((i + 1, title, c0, c1, c1 - c0, len(sh) if shots is not None else None,
                           float(np.median(L)) if L else None, cnt(caps, "start_s"), e.get("speech_pct"),
                           e.get("chars_per_s"), cnt(pauses, "pause_end_s"), cnt(bass, "t_s")))
        write_csv(os.path.join(o, "episodes.csv"),
                  ["ep", "chapter_title", "start_s", "end_s", "dur_s", "shots", "median_shot_s", "captions",
                   "speech_pct", "chars_per_s", "pauses_ge1.5s", "bass_hits"], eprows)
        print("\n| ตอน | ชื่อ | ช่วงเวลา | ยาว (วิ) | ช็อต | ค่ากลางช็อต | ซับ | % พูด | ช่วงหยุด ≥1.5 วิ | เบสกระแทก |")
        print("|---|---|---|---|---|---|---|---|---|---|")
        blank = lambda v, f="{}": "" if v is None else f.format(v)
        for r in eprows:
            print(f"| {r[0]} | {r[1]} | {mmss(r[2])}–{mmss(r[3])} | {r[4]:.1f} | {blank(r[5])} | "
                  f"{blank(r[6], '{:.1f}')} | {blank(r[7])} | {blank(r[8], '{:.1f}')} | {blank(r[10])} | {blank(r[11])} |")
        print("(ช่องว่าง = ไม่ได้วัด เช่น ไม่มีไฟล์ถอดเสียง)")
    write_json(os.path.join(o, "summary_all.json"), {"duration_s": dur, **{k: v for k, v in S.items() if v},
                                                     "palette": pal, "table": rows, "episodes": eprows})


if __name__ == "__main__":
    main()
