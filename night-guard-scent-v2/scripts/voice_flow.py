#!/usr/bin/env python3
"""พากย์เป็นก้อน: สร้างเสียงหลายบรรทัดในครั้งเดียวให้น้ำเสียงต่อเนื่อง พร้อมเวลาของทุกตัวอักษร

python scripts/voice_flow.py lay --blocks ... --out test-flow     ตัดก้อนเป็นไฟล์ต่อบรรทัด NNN.wav และจัดพัก / // ตามบท (ไม่เสียเครดิต)
python scripts/voice_flow.py gen --blocks 1-5,13-18,31,32,33,34,35,36-37 --out test-flow
อ่านบทจากช่อง voice ใน epNN/script.yaml · / = พักสั้น  // = พักยาว · บรรทัดที่เล่าต่อกันให้อยู่ก้อนเดียว
ใช้จริง: --out voice แล้ว lay จะเขียน parts.json (เวลาเริ่ม-จบของทุกวลี) ให้ซับ ปาก และรอยตัดใช้
ก้อนที่มีไฟล์แล้วจะไม่สร้างซ้ำ เว้นแต่ใส่ --force เพราะทุกครั้งเสียเครดิต
"""
import argparse, base64, json, re, subprocess, sys
from pathlib import Path
import yaml
sys.path.insert(0, str(Path(__file__).parent))
from voice import ROOT, call

def script(ep):
    """{บรรทัด: {who, parts: [(ข้อความ, '/' '//' หรือ ''), ...], pause}} อ่านจากช่อง voice ใน script.yaml ถ้าไม่มีใช้ text"""
    out = {}
    for i, l in enumerate(yaml.safe_load((ROOT / f"ep{ep:02d}" / "script.yaml").read_text(encoding="utf-8"))["lines"], 1):
        if not l.get("text"): continue
        bits = re.split(r" (//?) ", l.get("voice") or l["text"])
        parts = [(bits[k], bits[k + 1] if k + 1 < len(bits) else "") for k in range(0, len(bits), 2)]
        if " ".join(t for t, _ in parts) != l["text"]: sys.exit(f"บรรทัด {i}: voice กับ text ไม่ตรงกัน")
        out[i] = {"who": l["speaker"].split(" (")[0], "parts": parts, "pause": l["pause_after_s"]}
    return out

def spoken(S, ids, say):
    """ข้อความที่ส่งไปอ่าน และช่วงตัวอักษรของแต่ละวลี"""
    text, spans = "", []
    for k, n in enumerate(ids):
        for j, (t, p) in enumerate(S[n]["parts"]):
            for a, b in say.items(): t = t.replace(a, b)
            spans.append((n, j, len(text), len(text) + len(t))); text += t
            text += {"/": ", ", "//": "... ", "": "" if n == ids[-1] else "\n\n"}[p]
    return text, spans

SR = 48000
GAP = {"/": (0.20, 0.14, 0.30), "//": (0.45, 0.38, 0.62)}  # เป้า และช่วงที่ปล่อยตามที่โมเดลพูดไว้

def lay(out, b):
    """หาช่วงเงียบจริงของทุกรอยต่อ (เวลาจาก API คลาดได้ถึง 1 วิ จึงใช้แค่เป็นตัวช่วยเรียงลำดับ) แล้วต่อใหม่ด้วยเวลาพักตามบท"""
    import numpy as np
    from scipy.io import wavfile
    j = json.loads((out / f"block-{b}.json").read_text(encoding="utf-8")); al = j["alignment"]; sp = j["spans"]
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(out / f"block-{b}.mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    h = SR // 100; n = len(x) // h; e = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9); quiet = e < np.percentile(e, 95) - 26
    sil, k = [], 0
    while k < n:
        q = k
        while q < n and quiet[q]: q += 1
        if q - k >= 7: sil.append((k / 100, q / 100))
        k = max(q, k + 1)
    head = sil.pop(0)[1] if sil and sil[0][0] < 0.02 else 0.0
    tail = sil.pop()[0] if sil and sil[-1][1] > n / 100 - 0.05 else n / 100
    want = [(al["character_end_times_seconds"][sp[i][3] - 1] + al["character_start_times_seconds"][sp[i + 1][2]]) / 2 for i in range(len(sp) - 1)]
    kind = [PARTS[p[0]]["parts"][p[1]][1] for p in sp]
    if len(sil) < len(want): sys.exit(f"ก้อน {b}: พบช่วงเงียบ {len(sil)} แต่ต้องการ {len(want)}")
    INF = 1e9; m = len(want); C = [[INF] * (len(sil) + 1) for _ in range(m + 1)]; C[0] = [0] * (len(sil) + 1); pick = {}
    for i in range(1, m + 1):
        for t in range(1, len(sil) + 1):
            a, z = sil[t - 1]; cost = C[i - 1][t - 1] + abs((a + z) / 2 - want[i - 1]) - 2.0 * min(z - a, 0.4)
            C[i][t] = min(cost, C[i][t - 1]); pick[i, t] = cost <= C[i][t - 1]
    cuts, t = [], len(sil)
    for i in range(m, 0, -1):
        while not pick[i, t]: t -= 1
        cuts.append(sil[t - 1]); t -= 1
    cuts = cuts[::-1]; keep = 0; lines, pos = {}, max(0, head - 0.03)
    f = int(0.012 * SR); ramp = np.linspace(0, 1, f)
    def piece(a, z): y = x[int(a * SR): int(z * SR)].copy(); y[:f] *= ramp; y[-f:] *= ramp[::-1]; return y
    for i, p in enumerate(sp):
        end = cuts[i][0] if i < m else tail; nxt = cuts[i][1] if i < m else None; L = lines.setdefault(p[0], {"wav": [], "gaps": [], "parts": []}); t0 = sum(map(len, L["wav"])) / SR; L["parts"].append([round(t0 + (0.03 if not L["wav"] else keep), 3), None, PARTS[p[0]]["parts"][p[1]][0]]); L["parts"][-1][1] = round(t0 + end - pos, 3)
        if i < m and sp[i + 1][0] == p[0]:
            had = nxt - end; goal, lo, hi = GAP[kind[i]]; g = had if lo <= had <= hi else goal; keep = min(had / 2, 0.09)
            L["wav"] += [piece(pos, end + keep), np.zeros(max(0, int((g - 2 * keep) * SR)))]; L["gaps"].append((kind[i], round(had, 2), round(g, 2))); pos = nxt - keep
        else:
            L["wav"].append(piece(pos, min(end + 0.14, len(x) / SR))); pos = max(0, (nxt or 0) - 0.03)
    pj = out / "parts.json"; old = json.loads(pj.read_text(encoding="utf-8")) if pj.exists() else {}
    old.update({str(k): L["parts"] for k, L in lines.items()}); pj.write_text(json.dumps(dict(sorted(old.items(), key=lambda q: int(q[0]))), ensure_ascii=False), encoding="utf-8")
    for n_, L in lines.items():
        y = np.concatenate(L["wav"]); wavfile.write(out / f"{n_:03d}.wav", SR, (np.clip(y, -1, 1) * 32767).astype(np.int16)); print(n_, f"{len(y) / SR:.2f}s", "พัก (เครื่องหมาย, เดิม, จัดเป็น)", L["gaps"])

PARTS = {}
def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=("gen", "text", "lay")); ap.add_argument("--ep", type=int, default=1); ap.add_argument("--blocks", required=True); ap.add_argument("--out", default="test-flow"); ap.add_argument("--force", action="store_true")
    a = ap.parse_args(); S = script(a.ep); PARTS.update(S); cfg = json.loads((ROOT / "voices.json").read_text(encoding="utf-8"))
    out = ROOT / f"ep{a.ep:02d}" / "assets/audio" / a.out; out.mkdir(parents=True, exist_ok=True)
    for b in a.blocks.split(","):
        lo, hi = (b.split("-") * 2)[:2]; ids = [n for n in range(int(lo), int(hi) + 1) if n in S]; who = {S[n]["who"] for n in ids}
        if len(who) != 1: sys.exit(f"ก้อน {b} มีผู้พูดหลายคน {who}")
        v = cfg["voices"][who.pop()]; text, spans = spoken(S, ids, cfg.get("say", {}))
        if a.cmd == "text": print(b, v["name"], len(text), repr(text)); continue
        if a.cmd == "lay": lay(out, b); continue
        f = out / f"block-{b}.mp3"
        if f.exists() and not a.force: print(b, "มีแล้ว ข้าม"); continue
        data, h = call(f"/v1/text-to-speech/{v['id']}/with-timestamps?output_format=mp3_44100_128", {"text": text, "model_id": cfg["model"], "language_code": "th", **({"voice_settings": v["settings"]} if v.get("settings") else {})})
        r = json.loads(data); f.write_bytes(base64.b64decode(r["audio_base64"]))
        (out / f"block-{b}.json").write_text(json.dumps({"text": text, "spans": spans, "alignment": r.get("alignment")}, ensure_ascii=False), encoding="utf-8")
        print(b, v["name"], len(text), "ตัวอักษร | เครดิต", h.get("character-cost"), "| มีเวลา", bool(r.get("alignment")))

if __name__ == "__main__": main()
