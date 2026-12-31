#!/usr/bin/env python3
"""เสียงของเรื่อง รปภ.กะดึก: เสียงพากย์จริง + เพลงคลอ + เสียงประกอบอัดจริง แล้วมาสเตอร์เป็น mix.wav

ใช้: python scripts/make-audio.py --ep 1
เวลาและชนิดของเสียงมาจาก epNN/assets/audio/cues.json (build-video.mjs เขียน) · สถานที่ ทิศ และบรรยากาศมาจาก epNN/sound.json (เขียนมือ)
ไฟล์เสียง CC0 อยู่ใน kit/sfx/ ที่มาอยู่ใน kit/sfx/CREDITS.md · ที่ยังสังเคราะห์มีแค่เพลงคลอกับเสียงเบส
เสียงเบส (boom) มีความหมายเดียวทั้งเรื่อง: ไฟบ้านในซอยดับ · สเปรย์เปียก = น้ำอบยังมี (กดแห้ง = หมด ใช้ตอนหลัง)
"""
import argparse, hashlib, json, os, subprocess, tempfile, time
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy.signal import fftconvolve

ap = argparse.ArgumentParser(); ap.add_argument("--ep", type=int, required=True); ap.add_argument("--out"); A = ap.parse_args(); EP = A.ep
STORY = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ROOT = os.path.join(STORY, f"ep{EP:02d}"); LIB = os.path.join(STORY, "kit", "sfx")
CUE = json.load(open(os.path.join(ROOT, "assets/audio/cues.json"), encoding="utf-8"))
SND = json.load(open(os.path.join(ROOT, "sound.json"), encoding="utf-8"))
OUT = A.out or os.path.join(ROOT, "assets/audio/mix.wav")
SR = 48000; T0 = time.time()
TOTAL = float(CUE["total"]); N = int(round(TOTAL * SR))
VREF, BED_UNDER = -18.0, 19.0
TARGET_I, TARGET_TP, CODEC_MARGIN_DB = -14.0, -1.0, 1.5
rng = np.random.default_rng(11); R0 = np.random.default_rng(3)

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



# ---------------- ไฟล์เสียงจริง ----------------
PREFER = (".wav", ".flac", ".aiff", ".aif", ".mp3"); FILES = {}
for f in sorted(os.listdir(LIB), key=lambda f: -PREFER.index(os.path.splitext(f)[1]) if os.path.splitext(f)[1] in PREFER else -99):
    if os.path.splitext(f)[1] in PREFER: FILES[os.path.splitext(f)[0]] = os.path.join(LIB, f)  # ชนิดที่ดีกว่าเขียนทับ mp3
CACHE = {}
def snd(name, ch=1):
    if name not in FILES: raise SystemExit(f"ไม่มีไฟล์ {name} ใน kit/sfx")
    if (name, ch) not in CACHE:
        CACHE[name, ch] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", FILES[name], "-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64).reshape(-1, ch)
    return CACHE[name, ch]
def cut(name, a, d, fi=0.006, fo=0.06, lo=60, hi=None, rate=1.0):
    x = snd(name)[int(a * SR): int((a + d) * SR), 0]
    if rate != 1: n = int(len(x) / rate); x = np.interp(np.arange(n) * rate, np.arange(len(x)), x)
    return fade(band(x, lo, hi, 4), fi, min(fo, len(x) / SR * 0.5))
def peak_at(x):  # วินาทีที่ดังสุด ใช้จัดให้ตรงภาพ
    return int(np.convolve(x ** 2, np.ones(480) / 480, "same").argmax()) / SR

def boom(d=1.6):
    t = tt(d); f = 40 + 22 * np.exp(-t * 3.0)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    sub = band(noise(d), None, 160) * np.exp(-t * 5.5) * 0.4
    hit = band(noise(0.03), 600, 3500) * dec(0.03, 160) * 0.12
    x = body + sub; x[: len(hit)] += hit
    return fade(x, 0.003, 0.2)

# ---------------- สถานที่: ความก้องและตำแหน่งซ้ายขวา ----------------
def ir(rt, pre, hi, seed):
    r = np.random.default_rng(seed); n = int(rt * 1.3 * SR); t = np.arange(n) / SR
    x = band(r.standard_normal(n), 180, hi, 4) * np.exp(-6.9 * t / rt); x = np.concatenate([np.zeros(int(pre * SR)), x]); return x / np.sqrt((x ** 2).sum())
SPACE = {"booth": (0.28, 0.004, 5200, -13), "house": (0.6, 0.011, 4200, -10), "soi": (1.3, 0.035, 2600, -12), "yard": (0.5, 0.02, 3000, -20), "dry": None}  # RT60, ดีเลย์, ตัดแหลม, dB
IRS = {k: [ir(*v[:3], 40 + 2 * i + c) for c in (0, 1)] for i, (k, v) in enumerate(SPACE.items()) if v}
SHOT = {i: (s, s + d) for i, s, d in CUE["shots"]}; WHERE = {s: k for k, v in SND["space"].items() for s in v}
bad = [s for s in WHERE if s not in SHOT] + [k for k in SND["space"] if k not in SPACE]
if bad: raise SystemExit(f"sound.json อ้างถึงสิ่งที่ไม่มี: {bad}")
def where(t): return next(i for i, (a, b) in SHOT.items() if a <= t + 1e-3 < b + 1e-3)
fx = [np.zeros(N), np.zeros(N)]
def put(x, t, level, span=0.12, pan=0.0, space="booth", g=1.0):
    """level = dBFS RMS ของช่วง span วินาทีที่ดังสุด · ยอดแหลมเกิน level+15 dB ถูกกดนุ่มๆ ไม่ให้ลิมิตเตอร์ไปหรี่เสียงพูด"""
    w = min(max(480, int(span * SR)), len(x)); c = np.concatenate([[0], np.cumsum(x ** 2)]); e = (c[w:] - c[:-w]).max() / w
    x = x / np.sqrt(e + 1e-15) * db(level) * g; pk = db(level + 15) * g; x = np.tanh(x / pk) * pk; th = (pan + 1) * np.pi / 4
    for c, k in enumerate((np.cos(th) * 1.4142, np.sin(th) * 1.4142)):
        place(fx[c], x * k, t)
        if SPACE[space]: place(fx[c], fftconvolve(x, IRS[space][c]) * db(SPACE[space][3]), t)

# ---------------- เสียงประกอบ: หลายแบบต่อชนิด สลับกันไม่ให้ซ้ำติดกัน ----------------
# ชนิด: (ระดับ dB, span, pan, [(ไฟล์, เริ่ม, ยาว, fade เข้า, fade ออก, lo, hi), ...]) เสียงพูดอยู่ที่ -18
S = lambda *a: a
SFX = {
    "paper": S(-31, .1, 0, [("paper-509878", .13, .42), ("paper-377086", .06, .4), ("paper-509878", .78, .36), ("paper-377086", 1.1, .34), ("paper-211246", .28, .45)]),
    "flip": S(-28, .12, 0, [("flip-397548", .03, .42), ("flip-457767", .02, .42), ("flip-346835", .03, .4)]),
    "switch": S(-27, .02, 0, [("switch-440499", .12, .16), ("switch-390327", .345, .18), ("switch-404049", .0, .25), ("switch-390327", 1.655, .18)]),
    "penshort": S(-31, .1, 0, [("stroke-428338", .24, .28), ("stroke-351145", 1.37, .3), ("stroke-428338", 1.4, .36), ("stroke-351145", 1.86, .26), ("stroke-351145", 2.4, .26)]),
    "creak": S(-26, .12, 0, [("creak-506665", .03, .95), ("creak-164523", .06, .6), ("creak-802595", 2.6, .75), ("creak-802595", 2.98, .95)]),
    "sandal": S(-22, .08, 0, [("sandal-419169", .78, .46), ("sandal-419169", 1.34, .46), ("sandal-419169", 1.87, .46)]),
    "glass": S(-25, .1, 0, [("glass-184285", 0, .7), ("glass-331646", .02, .6)]),
    "cloth": S(-29, .2, 0, [("cloth-320144", .1, .95, .03, .2, 90), ("cloth-19291", .5, .55, .02, .15, 90)]),
    "spray": S(-26, .15, -.45, [("spray-212178", .6, .5, .004, .15, 200, 9500)]), "spraylong": S(-23, .2, .4, [("spray-212178", 4.05, .75, .004, .2, 200, 9500)]),
    "book": S(-23, .1, 0, [("book-836521", 1.235, .8, .002, .25, 40)]), "bookshut": S(-23, .08, 0, [("bookshut-235588", .455, .45, .002, .15, 40)]),
    "whisper": S(-35, .6, .2, [("whisper-193812", 2.0, 1.6, .15, .4, 300, 7000)]), "ping": S(-28, .08, 0, [("ping-760369", 0, .4, .001, .15, 150)]),
    "curtain": S(-25, .2, 0, [("curtain-51139", .17, .5, .02, .12, 200)]), "shoe": S(-26, .1, -.6, [("shoe-154763", 1.79, 1.0, .004, .2, 50)]),
    "door": S(-31, .3, -.5, [("door-219492", .12, 1.25, .02, .2, 120)]), "drawer": S(-27, .2, .45, [("drawer-486081", .02, 1.05, .01, .1, 50)]),
    "buzz": S(-26, .3, .35, [("buzz-369839", .42, .84, .01, .05, 50)]), "penslash": S(-27, .2, 0, [("stroke-377124", .44, .45, .01, .08, 200)]),
    "pen": S(-30, .5, 0, [("pen-234016", 1.2, 2.75, .03, .12, 150)]), "bulb": S(-33, .1, .3, [("bulb-881763", .3, .75, .002, .25, 90, 6000)]),
    "cash": S(-29, .3, 0, [("cash-538771", .08, .95, .01, .12, 150)]), "keys": S(-27, .15, .1, [("keys-390324", .17, 2.05, .002, .4, 300)]),
    "dry": S(-24, .02, .15, [("switch-404049", 0, .24, .001, .1, 220, 4200), ("switch-404049", .02, .22, .001, .1, 220, 3600)]),  # กดหัวฉีดแห้ง: มีแต่เสียงกลไก ไม่มีละออง
    "torch": S(-26, .02, .1, [("switch-390327", .345, .18)]), "click": S(-32, .02, 0, [("switch-440499", .12, .12, .001, .04, 700)]), "frame": S(-24, .08, .05, [("bookshut-235588", .455, .45, .002, .15, 60)]),
    "thud": S(-19, .08, .35, [("book-836521", 1.235, .5, .002, .2, 38, 700), ("bookshut-235588", .455, .4, .002, .15, 38, 620), ("book-836521", 1.24, .45, .002, .2, 38, 520)]),  # คนตกบันได: ได้ยินแต่แรงกระแทก ไม่มีเสียงอื่น
    "lock": S(-22, .02, .1, [("switch-390327", 1.655, .3, .001, .12, 200, 7000)]),
    "engine": S(-31, .4, -.45, [("car-237337", 3.4, 2.0, .12, .2, 38, 420), ("car-237337", 4.6, 1.6, .02, .3, 38, 420)]),  # รถจอดเดินเบา ได้ยินแต่เสียงต่ำ
    "gate": S(-24, .15, 0, [("creak-802595", 2.35, 1.55, .02, .25, 420, 5200)]),  # รั้วเหล็ก ตัดเสียงไม้ออกให้เหลือช่วงแหลม
    "hum": S(-35, .3, .3, [("bulb-881763", 1.05, 1.0, .12, .15, 90, 2600), ("bulb-881763", 1.1, 1.75, .12, .3, 90, 2600)]),
    "drag": S(-23, .18, 0, [("cloth-320144", .12, .62, .05, .18, 180, 2200), ("paper-211246", .22, .54, .06, .18, 160, 1900), ("cloth-19291", .42, .52, .05, .16, 170, 2100)]),  # เสียงลากเท้าเปล่า 'แกรก...' บนพื้นปูน
    "rasp": S(-30, .25, .1, [("breath-207116", 1.7, .65, .08, .22, 220, 3200), ("whisper-193812", 2.2, .95, .1, .28, 320, 4200)]),  # เสียงหายใจฟืดฟาดแบบคนคอหัก
    "bang": S(-21, .06, 0, [("book-836521", 1.235, .5, .002, .2, 42, 1800), ("bookshut-235588", .455, .42, .002, .15, 45, 2200)]),  # ตบสมุดปิด / กระแทกประตูเหล็ก
    "run": S(-25, .08, 0, [("shoe-154763", 1.79, .32, .004, .08, 60, 4000), ("sandal-419169", .78, .28, .004, .08, 60, 3200)]),  # เสียงวิ่งหนีในซอย
}
VARY = {"paper", "flip", "switch", "penshort", "creak", "glass", "drag", "run"}  # ปรับความเร็วเล็กน้อยทุกครั้ง
ONCE = {"cash", "keys"}  # ไฟล์เดียวครอบทั้งการกระทำ คิวถัดไปในช็อตเดียวกันจึงข้าม
def breath_cycle(i):  # เข้าเบา ออกดังกว่า ครบรอบใน 0.62 วิ ตามจังหวะผ้าห่ม
    ex = [1.95, 6.8, 11.7, 16.6][i % 4]; a = cut("breath-207116", ex - 0.55, .3, .08, .12, 180, 6000); b = cut("breath-207116", ex, .42, .07, .22, 180, 6000)
    x = np.zeros(int(.72 * SR)); place(x, a / (np.abs(a).max() + 1e-9) * .5, 0); place(x, b / (np.abs(b).max() + 1e-9), .27); return x
def car(t, shot):  # วิ่งซ้ายไปขวา ดังสุดหลังคิว 1.42 วิ แล้วจางเมื่อจบช็อต
    x = snd("car-237337")[:, 0]; pk = peak_at(x); a = t - .2; mid = t + 1.42; b = SHOT[shot][1]
    x = fade(band(x[int((pk - (mid - a)) * SR): int((pk + b - mid + .25) * SR)], 45, None, 4), .25, .3); th = (np.linspace(-.85, .85, len(x)) + 1) * np.pi / 4
    x = x / np.sqrt((x ** 2).mean()) * db(-31); place(fx[0], x * np.cos(th) * 1.4142, a); place(fx[1], x * np.sin(th) * 1.4142, a)

W = SND.get("ambience", []); names = {(v[0], 1) for s in SFX.values() for v in s[3]} | {(n, 1) for n in ("breath-207116", "car-237337")} | {(w[0], 2) for w in W} | {("room-784209", 2)}
with ThreadPoolExecutor(6) as ex: list(ex.map(lambda a: snd(*a), sorted(names)))
cnt, seen, last = {}, {}, {}
CUES = [(k, float(t), float(g)) for k, t, g in CUE["cues"] if g > 0]; TOT = {}
for k, t, g in CUES: TOT[where(t), k] = TOT.get((where(t), k), 0) + 1
for typ, t, g in CUES:
    shot = where(t); sp = WHERE.get(shot, "booth"); n = seen.get((shot, typ), 0); seen[shot, typ] = n + 1
    if abs(t - last.get(typ, -9)) < .05 or (typ in ONCE and n): continue  # คิวซ้ำตรงรอยคัต
    last[typ] = t
    if typ == "boom": put(boom(), t, -17, .6, space="dry", g=g); continue
    if typ == "birds": continue  # อยู่ในบรรยากาศกลางวันแล้ว
    if typ == "carpass": car(t, shot); continue
    i = cnt.get(typ, 0); cnt[typ] = i + 1; pans = SND.get("pan", {}).get(f"{shot}.{typ}")
    if typ == "breath": put(breath_cycle(i), t, -30, .25, pans[n % len(pans)] if pans else -.25, sp, g); continue
    if typ not in SFX: raise SystemExit(f"ยังไม่มีเสียงจริงสำหรับ {typ} ใน SFX")
    level, span, pan, vs = SFX[typ]; v = vs[i % len(vs)]
    x = cut(*v, rate=float(R0.uniform(.96, 1.05)) if typ in VARY else float(R0.uniform(.95, 1)) if typ == "sandal" else 1.0)
    if pans: pan = pans[n % len(pans)]
    if typ == "switch":
        m = TOT[shot, typ]
        if m >= 6: left = m + 1 - n; pan = (-.75 if left % 2 else .75) * [1, .72, .5, .36, .27, .2][min((left - 1) // 2, 5)]; x = band(x, 150, 3700 + 500 * n, 4)  # ไฟดับไล่จากไกลเข้ามาใกล้ สลับสองฝั่ง
        elif m > 1: pan = -.6 + 1.2 * n / (m - 1)
    if typ == "creak": t -= min(peak_at(x), .25)
    if typ == "sandal": t += .2 - peak_at(x)
    if typ == "keys": x = x * np.exp(-np.arange(len(x)) / SR * 1.25)
    put(x, t, level, span, pan, sp, min(g, 1.2) if typ == "flip" else g)

# ---------------- บรรยากาศ ----------------
amb = [np.zeros(N), np.zeros(N)]
def at(s):  # "s06", "s06+0.1" หรือ "end"
    if s == "end": return TOTAL
    i = max(s.find("+"), s.find("-")); return SHOT[s][0] if i < 0 else SHOT[s[:i]][0] + float(s[i:])
def ambience(name, start, a, b, level, lo=60, hi=None, fi=.08, fo=.08):
    x = snd(name, 2)[int(start * SR): int((start + b - a) * SR)]
    if len(x) < int((b - a) * SR) - 5: raise SystemExit(f"{name} สั้นไปสำหรับ {a:.1f}–{b:.1f}")
    x = np.stack([band(x[:, c], lo, hi, 4) for c in (0, 1)], 1); x = x / np.sqrt((x ** 2).mean()) * db(level)
    for c in (0, 1): place(amb[c], fade(x[:, c], fi, fo), a)
for name, start, a, b, level, *f in W: ambience(name, start, at(a), at(b), level, *f)
for a, b in ((at(a), at(b)) for a, b in SND.get("room", [])):  # เสียงห้องว่างเบาๆ ต่อเป็นท่อน 9 วิ
    first = True
    while a < b - .01: e = min(b, a + 9.0); ambience("room-784209", 34.0, a, min(b, e + .3), -53, 70, 4000, .08 if first else .3, .3); a = e; first = False
k = int((float(CUE["lines"][-1][2]) + .06) * SR); tail = np.ones(N); m = max(0, min(2400, N - k)); tail[k: k + m] = np.linspace(1, 0, m); tail[k + m:] = 0  # จบเงียบ
amb = [a * tail for a in amb]
print(f"เสียงประกอบและบรรยากาศเสร็จ {time.time() - T0:.0f}s")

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
    rng = np.random.default_rng(100 + seed)  # แยกจากเสียงอื่น จะได้เก็บผลไว้ใช้ซ้ำได้
    if name == "day":
        x = chord_seq(DAY, d, 6.0, seed); p = pluck_line(d, 5); return x / (rms(x) or 1) + p / (rms(p) or 1) * 0.55
    if name == "lair":
        x = chord_seq(LAIR, d, 9.0, seed + 5); t = tt(d)[: len(x)]
        tr = band((pad_voice(NOTE["E3"], d, 0.3) + pad_voice(NOTE["G3"], d, 1.1))[: len(x)], 120, 1200, 4) * (0.5 + 0.5 * np.sin(2 * np.pi * 4 * t))
        return x / (rms(x) or 1) + 0.25 * tr / (rms(tr) or 1)
    x = chord_seq(NIGHT, d, 9.0, seed); return x / (rms(x) or 1) + band(rng.standard_normal(int(round(d * SR))), 90, 700, 4) * 0.05

def ffmeasure(L, R):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"],
                       input=np.stack([L, R], 1).astype(np.float32).tobytes(), capture_output=True).stderr.decode("utf-8", "replace")
    e = e[e.rindex("Summary"):]; v = lambda k: float(e.split(k)[1].split()[0]); return v("I:"), v("Peak:"), v("LRA:")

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
    p = os.path.join(ROOT, "assets/audio/voice", f"{n:03d}.wav")
    if not os.path.exists(p): p = p[:-4] + ".mp3"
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
    for l, c in items:
        c = fade(c, 0.004, 0.03)
        if "เสียงจากในบ้าน" in l[3]:  # ได้ยินผ่านผนังบ้านกับความกว้างของซอย
            room, hi, lv = SND.get("inside", {}).get(str(l[0]), ["soi", 2300, -4])  # ผู้ฟังอยู่ในบ้านเดียวกัน = ก้องแบบในบ้าน ใสและดังกว่า
            c = np.concatenate([band(c, 160, hi, 4), np.zeros(int(1.2 * SR))]); w = fftconvolve(c, IRS[room][0])[: len(c)]; c = fade(c * .62 + w * (rms(c) / (rms(w) or 1)) * .5, 0.004, 0.3) * db(lv)
        place(voice, c, l[1], g)
    print(f"เสียง {who}: {len(items)} บรรทัด ปรับ {20 * np.log10(g):+.1f} dB")
v_rms = speech_rms(voice)


# ---------------- ประกอบ ----------------
beds = [np.zeros(N), np.zeros(N)]; lvl = v_rms - BED_UNDER
me = open(os.path.abspath(__file__), encoding="utf-8").read(); ver = hashlib.md5(me[me.index("# ---------------- เพลงคลอ"): me.index("def ffmeasure")].encode()).hexdigest()[:8]
for name, a, b in CUE["bed"]:
    for ch, buf in enumerate(beds):
        cf = os.path.join(tempfile.gettempdir(), f"ngs-bed-{ver}-{name}-{b - a:.3f}-{ch}.npy")  # เพลงคลอคิดช้า เก็บไว้ใช้ซ้ำจนกว่าโค้ดส่วนนี้จะเปลี่ยน
        if not os.path.exists(cf): np.save(cf, bed(name, b - a, ch + 1).astype(np.float32))
        seg = at_level(np.load(cf).astype(np.float64), lvl); ni = int(0.5 * SR); no = int(0.09 * SR); seg[:ni] *= np.linspace(0, 1, ni); seg[-no:] *= np.linspace(1, 0, no); place(buf, seg, a)
print(f"เพลงคลอเสร็จ {time.time() - T0:.0f}s")
# ---------------- ภาพหลอก (jump scare): เปิดใช้เมื่อ sound.json มี "jumpScares" เท่านั้น ----------------
# แต่ละรายการ: { "at": วินาทีของเฟรมแรกที่ภาพหลอกขึ้น, "build": ช่วงปูพื้นก่อนหน้า (วิ), "hold": ความยาวภาพหลอก (วิ),
#               "duckDb": ลดเพลงคลอ+บรรยากาศลงกี่ dB (ค่าเริ่ม -30), "stingDb": ระดับเสียงกระแทก (ค่าเริ่ม +6),
#               "sting": "boom" (ค่าเริ่ม), "door", "piano", "swell", "breath" หรือ "screech" (เสียงเดิม)}
def jumpscare_sting(d=0.42):
    """เสียงซอกรีดแหลมแบบกรีดร้องที่บิดเบือน เริ่มทันทีที่ตัวอย่างแรก แล้วมีแรงกระแทกต่ำรองอยู่ข้างใต้"""
    r = np.random.default_rng(72); t = tt(d)
    f0 = 1180 + 1450 * (1 - np.exp(-t * 11)) + 110 * np.sin(2 * np.pi * 21 * t) * np.exp(-t * 2.5) + 45 * np.sin(2 * np.pi * 57 * t)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    x = sum(np.sin(h * ph + 0.3 * h) / h ** 0.8 for h in range(1, 17))
    x += band(r.standard_normal(len(t)), 2800, 9500) * 0.45          # เสียงคันชักครูดสาย
    x += 0.9 * band(x, 2100, 4300)                                     # ย่านฟอร์แมนต์แบบเสียงกรีด
    x *= np.minimum(1, t / 0.0025) * np.exp(-np.maximum(0, t - 0.05) * 13.0)
    x = np.tanh(x * 2.4)
    thump = np.sin(2 * np.pi * np.cumsum(48 + 70 * np.exp(-t * 28)) / SR) * np.exp(-t * 13) * 1.1
    click = band(r.standard_normal(len(t)), 700, 6500) * np.exp(-t * 260) * 0.9
    y = x * 0.85 + thump + click
    nr = int(0.05 * SR); y[-nr:] *= np.linspace(1, 0, nr)
    return y


def jumpscare_soft(kind, hold=8 / 30):
    """เสียงกระแทกแบบเน้นย่านต่ำ-กลาง คืนค่า (เสียงนำก่อนตัดภาพ, เสียงตั้งแต่เฟรมตัดภาพ)
    เสียงทั้งหมดจบก่อนภาพกลับเข้าฉาก เพื่อไม่บังคำแรกของตัวละคร"""
    r = np.random.default_rng(2180)
    d = max(0.08, float(hold))
    t = tt(d)
    n = len(t)
    def nz(lo, hi):
        x = band(r.standard_normal(n), lo, hi, order=8)
        return x / (np.sqrt(np.mean(x ** 2)) or 1)
    def tone(f0, f1, rate):
        f = f1 + (f0 - f1) * np.exp(-t * rate)
        return np.sin(2 * np.pi * np.cumsum(f) / SR)
    def env(k): return np.exp(-t * k)
    def room(x, amount=0.25, decay=0.055, hi=1400):
        irt = tt(0.20)
        ir = r.standard_normal(len(irt)) * np.exp(-irt / decay)
        ir = band(ir, 80, hi, order=8)
        ir[:int(0.006 * SR)] = 0
        ir /= np.sqrt(np.sum(ir ** 2)) or 1
        wet = fftconvolve(x, ir)[:n]
        return x + amount * wet

    pre = np.zeros(0)
    if kind == "boom":
        sub = tone(105, 43, 19) * env(7.5)
        body = (0.70 * tone(230, 115, 15) * env(10) + 0.55 * np.sin(2 * np.pi * 246 * t) * env(13)
                + 0.36 * np.sin(2 * np.pi * 365 * t) * env(17) + 0.22 * np.sin(2 * np.pi * 512 * t) * env(22))
        hit = nz(150, 1100) * env(42) * 0.48
        y = room(np.tanh(1.4 * (0.95 * sub + body + hit)), 0.38, 0.065, 1100)
    elif kind == "door":
        wood = (0.85 * tone(145, 78, 28) * env(15)
                + 0.65 * np.sin(2 * np.pi * 173 * t) * env(19)
                + 0.48 * np.sin(2 * np.pi * 281 * t + .4) * env(25)
                + 0.32 * np.sin(2 * np.pi * 437 * t + 1.1) * env(32)
                + 0.20 * np.sin(2 * np.pi * 682 * t) * env(45))
        crack = nz(180, 1600) * env(55) * 0.65
        sub = tone(90, 50, 20) * env(12) * 0.65
        rattle = np.zeros(n)
        for delay, amp, freq in [(0.034, .34, 390), (0.067, .42, 610), (0.101, .30, 470),
                                 (0.132, .25, 720), (0.158, .18, 530), (0.184, .12, 640)]:
            q = np.maximum(0, t - delay)
            gate = (t >= delay).astype(float) * np.minimum(1, q / .002)
            rattle += amp * gate * np.exp(-q * 75) * (
                np.sin(2 * np.pi * freq * q) + .55 * np.sin(2 * np.pi * freq * 1.73 * q)
                + .35 * np.sin(2 * np.pi * freq * 2.31 * q))
        y = room(np.tanh(1.3 * (wood + crack + sub + rattle)), .22, .045, 1300)
    elif kind == "piano":
        y = np.zeros(n)
        # คลัสเตอร์ไม่ประสานกัน: A1, Bb1, Eb2, G2, Ab2, D3
        for midi, amp in [(33, .65), (34, .48), (39, .55), (43, .48), (44, .43), (50, .55), (51, .38)]:
            f0 = 440 * 2 ** ((midi - 69) / 12)
            for h in range(1, 19):
                f = f0 * h * np.sqrt(1 + .00035 * h * h)
                if f > 2200: break
                a = amp / h ** 1.05 * (1.0 if f >= 110 else .65)
                y += a * np.sin(2 * np.pi * f * t + .17 * h) * env(3.2 + .65 * h)
        y /= np.max(np.abs(y)) or 1
        y += nz(120, 1200) * env(100) * .18
        y += tone(85, 48, 20) * env(13) * .35
        y = room(y, .32, .065, 1500)
    elif kind == "swell":
        pd = .30
        pt = tt(pd)
        u = pt / pd
        pn = r.standard_normal(len(pt))
        layers = [band(pn, lo, hi, 6) for lo, hi in [(100, 350), (300, 750), (700, 1600)]]
        layers = [x / (np.sqrt(np.mean(x ** 2)) or 1) for x in layers]
        air = layers[0] * (1 - .45 * u) + layers[1] * (.25 + .65 * u) + layers[2] * (.8 * u ** 2)
        humf = 65 + 75 * u ** 2
        hum = np.sin(2 * np.pi * np.cumsum(humf) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(humf) / SR)
        pre = (.65 * air + .35 * hum) * u ** 2.2
        pre = band(pre, 45, 1900, 12)
        pre *= np.minimum(1, pt / .015)
        pre[-int(.004 * SR):] *= np.linspace(1, 0, int(.004 * SR))
        sub = tone(115, 46, 17) * env(8)
        body = (.65 * tone(240, 120, 18) + .25 * np.sin(2 * np.pi * 310 * t)) * env(14)
        muffled = nz(100, 750) * env(20) * .65
        y = room(np.tanh(1.25 * (sub + body + muffled)), .32, .06, 1000)
    elif kind == "breath":
        # เสียงสูดลมหายใจกระซิบ: ฟอร์แมนต์ต่ำ-กลาง ไม่ใช้เสียงเสียดสีแหลม
        breath = (.70 * nz(350, 700) + .85 * nz(700, 1200) + .55 * nz(1200, 1800) + .15 * nz(1800, 2300))
        shape = np.minimum(1, t / .018) * np.exp(-np.maximum(0, t - .055) * 10)
        texture = .82 + .18 * np.sin(2 * np.pi * 29 * t) ** 2
        voiced = .12 * (tone(132, 105, 9) + .45 * tone(264, 210, 9)) * shape
        soft = (tone(100, 48, 18) * env(12) + .45 * tone(210, 140, 16) * env(20))
        y = room((breath * .48 * shape * texture + voiced) + .65 * soft, .22, .05, 1600)
    else:
        raise SystemExit(f"jumpScares: ไม่รู้จักเสียงแบบ {kind}")

    y = band(y, 30, 2200, order=16)
    y[:int(.002 * SR)] *= np.linspace(0, 1, int(.002 * SR))
    # จบเสียงให้หมดก่อนกลับเข้าฉากและก่อนเริ่มเสียงพูด
    fs = int(n * .68)
    y[fs:] *= .5 + .5 * np.cos(np.linspace(0, np.pi, n - fs))
    y[0] = 0
    y[-1] = 0
    return pre, y

JS = SND.get("jumpScares", [])
js_stings = []
for j in JS:
    at = float(j["at"]); build = float(j.get("build", 0.8)); hold = float(j.get("hold", 8 / 30))
    duck = db(float(j.get("duckDb", -30)))
    b0 = at - build; b1 = at; e1 = at + hold
    tarr = np.arange(N) / SR
    env = np.ones(N)
    m1 = (tarr >= b0) & (tarr < b1)
    u = (tarr[m1] - b0) / max(build, 1e-6)
    env[m1] = 1 - (1 - duck) * (u ** 1.6)            # ค่อยๆ เงียบลง แล้วดิ่งช่วงท้าย
    env[(tarr >= b1) & (tarr < e1)] = duck            # ระหว่างภาพหลอกยังเงียบอยู่ข้างใต้เสียงกระแทก
    m2 = (tarr >= e1) & (tarr < e1 + 0.06)           # กลับมาเต็มเร็วๆ ก่อนเสียงพูดเริ่ม
    env[m2] = duck + (1 - duck) * (tarr[m2] - e1) / 0.06
    for buf in beds + amb: buf *= env
    kind = j.get("sting", "boom")
    if kind == "screech":
        pre, y = np.zeros(0), jumpscare_sting()
    elif kind in ("boom", "door", "piano", "swell", "breath"):
        pre, y = jumpscare_soft(kind, hold)
    else:
        raise SystemExit(f"jumpScares: ไม่รู้จักเสียงแบบ {kind} (ใช้ boom, door, piano, swell, breath หรือ screech)")
    js_stings.append((at, kind, pre, y, float(j.get("stingDb", 6.0))))

L, R = (beds[i] + amb[i] + fx[i] + voice for i in (0, 1))
if js_stings:
    vpk = float(np.abs(voice).max())
    for at, kind, pre, y, rel_db in js_stings:
        if kind == "screech":
            y = y / (np.abs(y).max() or 1) * vpk * db(rel_db)
        else:
            # ปรับความดังให้แต่ละแบบใกล้เคียงกัน โดยให้น้ำหนักย่านกลางมากกว่าซับเบส
            # stingDb = 6 คือระดับมาตรฐานของผลเดิม เปลี่ยนค่านี้เพื่อเพิ่ม/ลดเสียงกระแทก
            f = np.fft.rfftfreq(len(y), 1 / SR)
            weight = (f / np.sqrt(f ** 2 + 180 ** 2)) * (1 / np.sqrt(1 + (f / 3000) ** 2))
            weighted = np.fft.irfft(np.fft.rfft(y) * weight, len(y))
            level = float(np.sqrt(np.mean(weighted[:int(.22 * SR)] ** 2))) or 1
            trim = db(-1.5) if kind == "breath" else 1.0
            g = vpk * db(rel_db - 6.0 - 10.0) / level * trim
            # จำกัดยอดก่อนเข้าลิมิตเตอร์เดิม เพื่อไม่ให้เสียงกระแทกที่สูงมากไปกดเสียงอื่น
            peak = float(np.max(np.abs(y))) * g
            ceiling = vpk * db(rel_db)
            if peak > ceiling: g *= ceiling / peak
            y = y * g
            if len(pre):
                pre = pre / (np.max(np.abs(pre)) or 1) * np.max(np.abs(y)) * db(-10)
        for buf in (L, R):
            if len(pre): place(buf, pre, at - len(pre) / SR)
            place(buf, y, at)

# ---------------- จอกล้องวงจรปิดซ่า: เปิดใช้เมื่อ sound.json มี "cctvStatic" เท่านั้น ----------------
# แต่ละรายการ: { "at": วินาทีที่เริ่มช่วงสัญญาณเสีย, "dur": ความยาว (วิ), "db": ระดับเทียบจุดสูงสุดของเสียงพูด (ค่าเริ่ม -17),
#               "loss": true ถ้าช่วงนั้นมีสัญญาณหลุด (เสียงต่ำลงและมีเสียงฮัมไฟจางๆ) }
# เสียงซ่ากรองเหลือย่านต่ำ-กลาง (ประมาณ 180–1900 Hz) ไม่มีเสียงแหลม ขอบขึ้นลงสั้นๆ กันเสียงคลิก
CS = SND.get("cctvStatic", [])
if CS:
    vpk_cs = float(np.abs(voice).max()) or 1.0
    rcs = np.random.default_rng(3304)
    for c in CS:
        at = float(c["at"]); d = max(0.05, float(c.get("dur", 0.12)))
        n = int(round(d * SR)); t = np.arange(n) / SR
        x = rcs.standard_normal(n)
        x = band(x, 180, 1900, order=8)
        # เม็ดซ่ากระตุกเป็นช่วงสั้นๆ ให้เหมือนสัญญาณหลุดเป็นจังหวะ
        grain = 0.72 + 0.28 * np.sin(2 * np.pi * 47 * t + rcs.uniform(0, 6.28)) ** 2
        x *= grain
        if c.get("loss"):
            x = band(x, 120, 1200, order=8) * 0.9 + 0.18 * np.sin(2 * np.pi * 100 * t) * np.exp(-t * 6)
        x = band(x, 90, 2100, order=12)
        na = max(1, int(0.006 * SR)); nr = max(1, int(0.025 * SR))
        x[:na] *= np.linspace(0, 1, na); x[-nr:] *= np.linspace(1, 0, nr)
        rms_x = float(np.sqrt(np.mean(x ** 2))) or 1
        # ระดับ RMS ต่ำกว่าจุดสูงสุดของเสียงพูดตามค่า db
        x = x / rms_x * vpk_cs * db(float(c.get("db", -17)))
        pk = float(np.max(np.abs(x)))
        if pk > vpk_cs * db(-8): x *= vpk_cs * db(-8) / pk
        for buf in (L, R): place(buf, x, at)

for _ in range(5):
    I0, TP0, _l = ffmeasure(L, R); gain = TARGET_I - I0
    if TP0 + gain <= TARGET_TP - CODEC_MARGIN_DB: break
    L, R = limiter(L, R, TARGET_TP - CODEC_MARGIN_DB - 0.4 - gain)
print(f"ลิมิตเสร็จ {time.time() - T0:.0f}s")
L = L * db(gain); R = R * db(gain); I1, TP1, LRA1 = ffmeasure(L, R)
raw = np.stack([L, R], 1).astype(np.float32).tobytes()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", OUT], input=raw, check=True)
on = np.abs(beds[0]) > 1e-7
print(f"เพลงคลอต่ำกว่าเสียงพูด {v_rms - 20 * np.log10(np.sqrt((beds[0][on] ** 2).mean())):.1f} dB · {I1:.1f} LUFS · true peak {TP1:.1f} dBTP · LRA {LRA1:.1f} · {TOTAL:.2f}s · {len(CUES)} คิวเสียง")
