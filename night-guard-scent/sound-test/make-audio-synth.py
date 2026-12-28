#!/usr/bin/env python3
"""เสียงของเรื่อง รปภ.กะดึก: ต่อเสียงพากย์จริง + เพลงคลอ + เสียงประกอบ แล้วมาสเตอร์เป็น mix.wav

ใช้: python scripts/make-audio.py --ep 1
เสียงประกอบทั้งหมดสังเคราะห์ด้วย numpy เวลาและชนิดมาจาก epNN/assets/audio/cues.json (build-video.mjs เขียน)
เสียงเบส (boom) มีความหมายเดียวทั้งเรื่อง: ไฟบ้านในซอยดับ · สเปรย์เปียก = น้ำอบยังมี (กดแห้ง = หมด ใช้ตอนหลัง)
"""
import argparse, json, os, subprocess, tempfile, time
from concurrent.futures import ThreadPoolExecutor
import numpy as np

ap = argparse.ArgumentParser(); ap.add_argument("--ep", type=int, required=True); EP = ap.parse_args().ep
ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), f"ep{EP:02d}")
CUE = json.load(open(os.path.join(ROOT, "assets/audio/cues.json"), encoding="utf-8"))
OUT = os.path.join(ROOT, "assets/audio/mix.wav")
SR = 48000; T0 = time.time()
TOTAL = float(CUE["total"]); N = int(round(TOTAL * SR))
VREF, BED_UNDER = -18.0, 19.0
TARGET_I, TARGET_TP, CODEC_MARGIN_DB = -14.0, -1.0, 1.5
rng = np.random.default_rng(11)

def db(x): return 10 ** (x / 20)
def tt(d): return np.arange(int(round(d * SR))) / SR
def dec(d, k): return np.exp(-tt(d) * k)
def noise(d): return rng.standard_normal(int(round(d * SR)))
def sweep(f0, f1, d):
    t = tt(d); return np.sin(2 * np.pi * (f0 * t + (f1 - f0) * t * t / (2 * d)))
def band(x, lo=None, hi=None, order=8):
    """zero-phase band filter in the frequency domain (Butterworth-shaped magnitude)"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = np.ones_like(f)
    if lo: m *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** order)
    if hi: m *= 1 / np.sqrt(1 + (f / hi) ** order)
    return np.fft.irfft(X * m, len(x))
def fade(x, a=0.004, r=0.02):
    x = x.copy(); na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    x[:na] *= np.linspace(0, 1, na); x[-nr:] *= np.linspace(1, 0, nr); return x
def rms(x):
    x = x[np.abs(x) > 1e-9]; return float(np.sqrt(np.mean(x ** 2))) if len(x) else 0.0
def rms_db(x): r = rms(x); return 20 * np.log10(r) if r > 0 else -150.0
def at_level(x, dbfs, span=None):
    """scale x so its RMS (over the first `span` s, if given) reads `dbfs`"""
    ref = x[: int(span * SR)] if span else x
    return x / (rms(ref) or 1) * db(dbfs)
def place(buf, x, t, g=1.0):
    i = int(round(t * SR))
    if i >= len(buf) or i + len(x) <= 0: return
    j = max(0, -i); x = x[j:]; i = max(0, i); n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n] * g



# ---------------- เสียงประกอบ ----------------
def boom(d=1.6):
    t = tt(d); f = 40 + 22 * np.exp(-t * 3.0)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    sub = band(noise(d), None, 160) * np.exp(-t * 5.5) * 0.4
    hit = band(noise(0.03), 600, 3500) * dec(0.03, 160) * 0.12
    x = body + sub; x[: len(hit)] += hit
    return fade(x, 0.003, 0.2)
def pen(d=2.0):
    t = tt(d); am = np.abs(np.sin(2 * np.pi * 9 * t) + 0.6 * np.sin(2 * np.pi * 13.7 * t + 1) + 0.4 * np.sin(2 * np.pi * 23 * t + 2)) / 2
    return fade(band(noise(d), 2500, 7000) * am, 0.03, 0.15)
def spray(d=0.75):
    t = tt(d); hiss = band(noise(d), 1800, 9000, 4) * (1 - np.exp(-t * 60)) * np.exp(-t * 4.2)
    wet = band(noise(d), 500, 1800, 4) * np.exp(-t * 7) * 0.5 * (1 + 0.5 * np.sin(2 * np.pi * 31 * t))
    x = hiss + wet; k = band(noise(0.02), 900, 5000) * dec(0.02, 220) * 1.6; x[: len(k)] += k
    return fade(x, 0.003, 0.15)
def spraylong(): return spray(1.5)
def paper(d=0.22):
    t = tt(d); return fade(band(noise(d), 900, 6500, 4) * np.sin(np.pi * t / d) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * t)), 0.005, 0.05)
def flip(d=0.42):
    t = tt(d); x = band(noise(d), 500, 6000, 4) * (np.exp(-((t - 0.13) / 0.07) ** 2) + 0.8 * np.exp(-((t - 0.3) / 0.035) ** 2))
    return fade(x, 0.01, 0.05)
def switch():
    a = band(noise(0.018), 900, 5000) * dec(0.018, 260); return np.concatenate([a, np.zeros(int(0.02 * SR)), a * 0.5])
def thump(f0=130, f1_=60, d=0.28, k=14, hiss=0.3):
    x = sweep(f0, f1_, d) * dec(d, k); h = band(noise(0.06), 300, 2500) * dec(0.06, 70) * hiss; x[: len(h)] += h; return fade(x, 0.002, 0.05)
def book(): return np.concatenate([flip(0.3) * 0.5, thump()])
def bookshut(): return thump(170, 80, 0.25, 18, 0.7)
def shoe(): x = thump(160, 90, 0.16, 26, 0.5); return np.concatenate([x, np.zeros(int(0.16 * SR)), x * 0.7])
def drawer(d=0.7):
    t = tt(d); x = band(noise(d), 180, 1600, 4) * np.sin(np.pi * t / d) ** 0.7 * (0.7 + 0.3 * np.sin(2 * np.pi * 27 * t)); e = thump(150, 80, 0.18, 24); x[-len(e):] += e * 0.8; return fade(x, 0.03, 0.05)
def door(d=1.1):
    t = tt(d); f = 330 + 90 * np.sin(2 * np.pi * 0.9 * t) + 25 * np.sin(2 * np.pi * 7 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return fade(band(sum(np.sin(h * ph) / h for h in range(1, 7)) * (np.sin(2 * np.pi * 19 * t) > -0.2), 250, 2600) * np.sin(np.pi * t / d), 0.05, 0.2)
def creak(d=0.42):
    t = tt(d); f = 190 + 120 * t / d; ph = 2 * np.pi * np.cumsum(f) / SR
    x = band(np.sign(np.sin(ph)) * (rng.random(len(t)) > 0.25), 180, 2200) * np.sin(np.pi * t / d) ** 2; h = thump(95, 50, 0.2, 18, 0.1); x[: len(h)] += h * 0.9; return fade(x, 0.01, 0.08)
def breath(d=0.5):
    t = tt(d); return fade(band(noise(d), 450, 2600, 4) * (np.exp(-((t - 0.12) / 0.07) ** 2) * 0.7 + np.exp(-((t - 0.36) / 0.08) ** 2)), 0.02, 0.08)
def cloth(d=0.35): return fade(band(noise(d), 250, 3000, 4) * np.sin(np.pi * tt(d) / d) ** 2, 0.02, 0.08)
def curtain(d=0.42):
    t = tt(d); x = band(noise(d), 700, 5200, 4) * (0.4 + 0.6 * t / d) * (0.65 + 0.35 * np.sign(np.sin(2 * np.pi * 34 * t))); return fade(x, 0.02, 0.04)
def ping():
    d = 0.32; t = tt(d); return (np.sin(2 * np.pi * 1318 * t) + 0.6 * np.sin(2 * np.pi * 1976 * t)) * np.exp(-t * 14)
def buzz(d=0.8):
    t = tt(d); return fade(band(np.sign(np.sin(2 * np.pi * 152 * t)) + 0.4 * noise(d), 110, 1500) * (0.8 + 0.2 * np.sin(2 * np.pi * 24 * t)), 0.02, 0.05)
def cash(d=0.4):
    x = np.zeros(int(d * SR))
    for i in range(4): place(x, paper(0.09), i * 0.095)
    return x
def keys(d=0.8):
    x = np.zeros(int(d * SR))
    for i in range(9):
        q = tt(0.28); f = rng.uniform(2600, 6800); place(x, (np.sin(2 * np.pi * f * q) + 0.5 * np.sin(2 * np.pi * f * 1.47 * q)) * np.exp(-q * 26), float(rng.uniform(0, 0.42)), float(rng.uniform(0.3, 1)))
    return fade(x, 0.002, 0.1)
def glass():
    d = 0.35; t = tt(d); x = (np.sin(2 * np.pi * 2350 * t) + 0.5 * np.sin(2 * np.pi * 3720 * t)) * np.exp(-t * 28) * 0.4; h = thump(210, 120, 0.14, 30, 0.3); x[: len(h)] += h; return x
def sandal():  # แปะ แล้วลากพื้นสั้นๆ
    a = band(noise(0.07), 350, 3600, 4) * dec(0.07, 55); d = 0.2; b = band(noise(d), 900, 4200, 4) * np.sin(np.pi * tt(d) / d) ** 2 * 0.35; return np.concatenate([b, a])
def penshort(): return pen(0.22)
def penslash(): return fade(band(noise(0.36), 1500, 6500, 4) * np.sin(np.pi * tt(0.36) / 0.36), 0.01, 0.04)
def penwrite(): return pen(2.6)
def bulb():
    t = tt(0.3); return band(np.sign(np.sin(2 * np.pi * 100 * t)) * (np.sin(2 * np.pi * 9 * t) > 0) * np.exp(-t * 6), 90, 3000)
def whisper(d=1.0):
    t = tt(d); return fade(band(noise(d), 1500, 6000, 4) * np.abs(np.sin(2 * np.pi * 4.3 * t)) ** 1.5, 0.05, 0.2)
def birds(d=2.6):
    x = np.zeros(int(d * SR))
    for t0 in (0.1, 0.26, 0.42, 1.3, 1.45, 2.0): place(x, sweep(3300, 4300, 0.09) * np.sin(np.pi * tt(0.09) / 0.09), t0 + float(rng.uniform(0, 0.05)))
    return x
def carpass(d=2.8):
    t = tt(d); e = np.exp(-((t - 1.3) / 0.7) ** 2); return fade((band(noise(d), 90, 900, 4) + 0.5 * np.sin(2 * np.pi * (92 - 8 * t) * t)) * e, 0.1, 0.2)

SFX = {  # ตัวสังเคราะห์, ระดับ dBFS RMS เทียบเสียงพูด -18, ช่วงที่ใช้วัด
    "boom": (boom, -17.0, 0.6), "spray": (spray, -27, 0.3), "spraylong": (spraylong, -24, 0.6), "paper": (paper, -33, None), "flip": (flip, -28, None), "switch": (switch, -30, 0.018),
    "book": (book, -26, None), "bookshut": (bookshut, -25, 0.12), "shoe": (shoe, -28, None), "drawer": (drawer, -30, None), "door": (door, -33, None), "creak": (creak, -28, None),
    "breath": (breath, -31, None), "cloth": (cloth, -32, None), "curtain": (curtain, -26, None), "ping": (ping, -31, 0.12), "buzz": (buzz, -28, None), "cash": (cash, -30, None),
    "keys": (keys, -29, 0.4), "glass": (glass, -29, 0.12), "sandal": (sandal, -25, None), "pen": (penwrite, -32, None), "penshort": (penshort, -33, None), "penslash": (penslash, -28, None),
    "bulb": (bulb, -31, None), "whisper": (whisper, -38, None), "birds": (birds, -38, None), "carpass": (carpass, -32, None),
}

# ---------------- เพลงคลอ ----------------
NOTE = {"E1": 41.2, "F1": 43.65, "A1": 55.0, "B1": 61.74, "C2": 65.41, "D2": 73.42, "E2": 82.41, "F2": 87.31, "G2": 98.0,
        "Gs2": 103.83, "A2": 110.0, "B2": 123.47, "C3": 130.81, "D3": 146.83, "E3": 164.81, "F3": 174.61, "G3": 196.0, "A3": 220.0}
NIGHT = [["A1", "E2", "A2", "C3", "E3"], ["F1", "C2", "F2", "A2", "C3"], ["D2", "A2", "D3", "F3"], ["E1", "B1", "E2", "Gs2", "B2"]]
DAY = [["A1", "E2", "C3", "E3", "A3"], ["F1", "C2", "A2", "C3", "F3"], ["C2", "G2", "C3", "E3", "G3"], ["E1", "B1", "E2", "G2", "B2"]]
LAIR = [["E1", "B1", "E2", "G2", "B2"], ["C2", "G2", "C3", "E3"]]

def pad_voice(f, d, ph, wobble=0.0):
    """ซอว์นุ่มสามเสียงซ้อน ไม่มีอะไรเกิน 2.4 kHz จึงคิดที่ 12 kHz แล้วขยาย เร็วขึ้นราว 4 เท่า"""
    n = int(round(d * SR)); m = n // 4 + 2; t = np.arange(m) * 4 / SR; x = np.zeros(m)
    for k, det in enumerate((0.996, 1.0, 1.004)):
        phase = 2 * np.pi * np.cumsum(f * det * (1 + wobble * np.sin(2 * np.pi * 0.11 * t + k))) * 4 / SR
        h = 1
        while f * h < 2400 and h <= 14:
            x += np.sin(h * phase + ph * h + k) / h ** 1.7; h += 1
    return np.interp(np.arange(n) / 4, np.arange(m), x)

def chord_seq(chords, d, seg_s, stereo_seed):
    """chords crossfaded every seg_s seconds over d seconds, slow breathing, one channel"""
    r = np.random.default_rng(stereo_seed); out = np.zeros(int(round(d * SR))); t0 = 0.0; i = 0
    xf = 2.0
    while t0 < d:
        L = min(seg_s + xf, d - t0 + xf)
        notes = chords[i % len(chords)]
        c = sum(pad_voice(NOTE[n], L, r.uniform(0, 6.28), 0.0015) * (1.4 if j == 0 else 1.0) for j, n in enumerate(notes))
        env = np.ones(len(c)); nx = int(xf * SR)
        if t0 > 0: env[:nx] = np.linspace(0, 1, nx)
        env[-nx:] = np.minimum(env[-nx:], np.linspace(1, 0, nx))
        place(out, c * env, t0); t0 += seg_s; i += 1
    t = np.arange(len(out)) / SR
    out *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.06 * t + stereo_seed)
    return band(out, 30, 1400, 4)

def pluck_line(d, seed):  # เสียงดีดเบาๆ ให้ช่วงกลางวันมีจังหวะเล่าขำ
    r = np.random.default_rng(seed); x = np.zeros(int(round(d * SR)))
    for i in range(int(d / 0.75)):
        f = NOTE[["A3", "E3", "C3", "G3"][int(r.integers(4))]]; q = tt(0.7); place(x, sum(np.sin(2 * np.pi * f * h * q) / h ** 1.5 for h in (1, 2, 3)) * np.exp(-q * 6), i * 0.75)
    return x
def bed(name, d, seed):
    if name == "day":
        x = chord_seq(DAY, d, 6.0, seed); p = pluck_line(d, 5); return x / (rms(x) or 1) + p / (rms(p) or 1) * 0.55
    if name == "lair":
        x = chord_seq(LAIR, d, 9.0, seed + 5); t = tt(d)[: len(x)]
        tr = band((pad_voice(NOTE["E3"], d, 0.3) + pad_voice(NOTE["G3"], d, 1.1))[: len(x)], 120, 1200, 4) * (0.5 + 0.5 * np.sin(2 * np.pi * 4 * t))
        return x / (rms(x) or 1) + 0.25 * tr / (rms(tr) or 1)
    x = chord_seq(NIGHT, d, 9.0, seed); return x / (rms(x) or 1) + band(noise(d), 90, 700, 4) * 0.05

def crickets(d, seed):
    r = np.random.default_rng(seed); x = np.zeros(int(round(d * SR)))
    for f, per, g in ((4150, 0.62, 1.0), (4620, 0.87, 0.6), (3780, 1.13, 0.5)):
        t0 = float(r.uniform(0, per))
        while t0 < d:
            q = tt(0.26); place(x, np.sin(2 * np.pi * f * q) * np.abs(np.sin(2 * np.pi * 21 * q)) ** 2 * np.sin(np.pi * q / 0.26), t0, g * float(r.uniform(0.6, 1))); t0 += per * float(r.uniform(0.94, 1.08))
    return x

def ffmeasure(L, R):
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, "m.f32")
        np.stack([L, R], 1).astype(np.float32).tofile(p)
        r = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", p,
                            "-af", f"loudnorm=I={TARGET_I}:TP={TARGET_TP}:LRA=5:print_format=json", "-f", "null", "-"],
                           capture_output=True, text=True)
    s = r.stderr; j = json.loads(s[s.rindex("{"): s.rindex("}") + 1])
    return float(j["input_i"]), float(j["input_tp"]), float(j["input_lra"])

def limiter(L, R, thr_db, look=0.05):
    """stereo-linked lookahead peak limiter: gain = moving average of a min-filtered need curve, so every sample
    stays under thr_db while the gain still glides over ~50 ms (no clicks on the 40–60 Hz hits)"""
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    thr = db(thr_db); pk = np.maximum(np.abs(L), np.abs(R))
    need = np.minimum(1.0, thr / np.maximum(pk, 1e-9))
    w = int(look * SR)
    g = uniform_filter1d(minimum_filter1d(need, 2 * w + 1, mode="nearest"), w + 1, mode="nearest")
    g = np.minimum(g, need)
    return L * g, R * g

# ---------------- เสียงพากย์ ----------------
def load(n):
    p = os.path.join(ROOT, "assets/audio/voice", f"{n:03d}.mp3")
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def speech_rms(x):
    fr = x[: len(x) // 2400 * 2400].reshape(-1, 2400); e = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-12); return 20 * np.log10(np.sqrt((fr[e > e.max() - 30] ** 2).mean()) + 1e-12)
with ThreadPoolExecutor(6) as ex: clips = list(ex.map(lambda l: load(l[0]), CUE["lines"]))
voice = np.zeros(N); by = {}
for l, c in zip(CUE["lines"], clips): by.setdefault(l[3].split(" ")[0], []).append((l, c))
for who, items in by.items():
    phone = who.startswith("เฮียชัย")
    if phone: items = [(l, np.tanh(band(c, 380, 3000) * 5) / 5) for l, c in items]
    g = db(VREF - (2.0 if phone else 0.0) - speech_rms(np.concatenate([c for _, c in items])))
    for l, c in items: place(voice, fade(c, 0.004, 0.03), l[1], g)
    print(f"เสียง {who}: {len(items)} บรรทัด ปรับ {20 * np.log10(g):+.1f} dB")
v_rms = speech_rms(voice)

print(f"โหลดเสียงเสร็จ {time.time() - T0:.0f}s")
# ---------------- ประกอบ ----------------
beds = [np.zeros(N), np.zeros(N)]; amb = [np.zeros(N), np.zeros(N)]; lvl = v_rms - BED_UNDER
for name, a, b in CUE["bed"]:
    for ch, buf in enumerate(beds):
        seg = at_level(bed(name, b - a, ch + 1), lvl); ni = int(0.5 * SR); no = int(0.09 * SR); seg[:ni] *= np.linspace(0, 1, ni); seg[-no:] *= np.linspace(1, 0, no); place(buf, seg, a)
for a, b in CUE["crickets"]:
    for ch, buf in enumerate(amb):
        seg = at_level(crickets(b - a, 20 + ch), -42.0); n1 = int(0.06 * SR); seg[:n1] *= np.linspace(0, 1, n1); seg[-n1:] *= np.linspace(1, 0, n1); place(buf, seg, a)
fx = np.zeros(N)
for typ, t, g in CUE["cues"]:
    synth, level, span_s = SFX[typ]
    if g > 0: place(fx, at_level(synth(), level, span_s), float(t), float(g))
print(f"สังเคราะห์เสร็จ {time.time() - T0:.0f}s")
L, R = (beds[i] + amb[i] + fx + voice for i in (0, 1))
for _ in range(5):
    I0, TP0, _l = ffmeasure(L, R); gain = TARGET_I - I0
    if TP0 + gain <= TARGET_TP - CODEC_MARGIN_DB: break
    L, R = limiter(L, R, TARGET_TP - CODEC_MARGIN_DB - 0.4 - gain)
print(f"ลิมิตเสร็จ {time.time() - T0:.0f}s")
L = L * db(gain); R = R * db(gain); I1, TP1, LRA1 = ffmeasure(L, R)
raw = np.stack([L, R], 1).astype(np.float32).tobytes()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", OUT], input=raw, check=True)
on = np.abs(beds[0]) > 1e-7
print(f"เพลงคลอต่ำกว่าเสียงพูด {v_rms - 20 * np.log10(np.sqrt((beds[0][on] ** 2).mean())):.1f} dB · {I1:.1f} LUFS · true peak {TP1:.1f} dBTP · LRA {LRA1:.1f} · {TOTAL:.2f}s · {len(CUE['cues'])} เสียงประกอบ")
