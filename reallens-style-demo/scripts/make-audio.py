#!/usr/bin/env python3
"""Real Lens style demo audio: synthesized lo-fi music bed + SFX on every cue, all with numpy (no samples).
Cues, shot starts and line times come from assets/audio/cues.json (written by scripts/build-video.mjs), so each
sound lands on the frame of its picture. If assets/audio/voice.wav exists it is mixed in and the music ducks under it.
Output: assets/audio/mix.wav (stereo 48 kHz, -16 LUFS)."""
import json, os, subprocess, tempfile
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUE = json.load(open(os.path.join(ROOT, "assets/audio/cues.json"), encoding="utf-8"))
VOICE = os.path.join(ROOT, "assets/audio/voice.wav")
OUT = os.path.join(ROOT, "assets/audio/mix.wav")
SR = 48000
TOTAL = float(CUE["total"])
SHOT = {k: float(v) for k, v in CUE["shots"].items()}
N = int((TOTAL + 1) * SR)
rng = np.random.default_rng(7)


def tt(d): return np.arange(int(d * SR)) / SR
def dec(d, k): return np.exp(-tt(d) * k)
def sine(f, d): return np.sin(2 * np.pi * f * tt(d))
def sweep(f0, f1, d):
    t = tt(d); return np.sin(2 * np.pi * (f0 * t + (f1 - f0) * t * t / (2 * d)))
def noise(d): return rng.standard_normal(int(d * SR))
def band(x, lo=None, hi=None):
    """zero-phase band filter in the frequency domain (4th-order Butterworth-shaped magnitude)"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = np.ones_like(f)
    if lo: m *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 8)
    if hi: m *= 1 / np.sqrt(1 + (f / hi) ** 8)
    return np.fft.irfft(X * m, len(x))
def norm(x, p=0.9): m = np.max(np.abs(x)) or 1; return x / m * p
def attack(x, a=0.004):
    n = min(len(x), max(1, int(a * SR))); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x
def cat(*parts, gap=0.0):
    out = np.zeros(0)
    for p in parts: out = np.concatenate([out, p, np.zeros(int(gap * SR))])
    return out
def at(buf, x, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(x) <= 0: return
    j = max(0, -i); x = x[j:]; i = max(0, i); n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n] * g

# ---------------- SFX ----------------
S = {}
S["pop"] = norm(attack(sweep(260, 1100, 0.14) * dec(0.14, 26)))
S["ding"] = norm(np.pad(sine(1318.5, 0.5) * dec(0.5, 9), (0, int(0.1 * SR))) + 0.9 * np.pad(sine(1975.5, 0.5) * dec(0.5, 8), (int(0.1 * SR), 0)))
bz = sum(np.sin(2 * np.pi * 170 * k * tt(0.32)) / k for k in (1, 3, 5)) * (0.55 + 0.45 * np.sin(2 * np.pi * 28 * tt(0.32)))
bz = band(bz, 80, 900) * np.minimum(1, tt(0.32) / 0.02) * np.minimum(1, (0.32 - tt(0.32)) / 0.03)
S["buzz"] = norm(cat(bz, bz, gap=0.08))
S["thud"] = norm(sweep(120, 45, 0.35) * dec(0.35, 11) + 0.4 * band(noise(0.35), None, 300) * dec(0.35, 14))
S["slam"] = norm(S["thud"] + 0.6 * np.pad(S["pop"], (0, len(S["thud"]) - len(S["pop"]))))
S["gulp"] = norm(attack(sweep(420, 140, 0.16) * dec(0.16, 14)))
dr = band(noise(0.42), 150, 1800) * np.sin(np.pi * np.clip(tt(0.42) / 0.42, 0, 1)) ** 0.7
S["slide"] = norm(dr)
clk = lambda: band(noise(0.03), 2000, None) * dec(0.03, 140)
_l = np.concatenate([clk(), np.zeros(int(0.06 * SR)), clk() * 0.9])
S["lock"] = norm(_l + np.pad(0.5 * sine(2600, 0.09) * dec(0.09, 45), (int(0.03 * SR), len(_l)))[: len(_l)])
sc = band(noise(1.8), 2500, 7000); scm = (np.sin(2 * np.pi * 7 * tt(1.8)) > 0.1) * (0.6 + 0.4 * np.sin(2 * np.pi * 2.3 * tt(1.8)))
S["scribble"] = norm(sc * scm * np.minimum(1, tt(1.8) / 0.05))
tick = band(noise(0.012), 3000, None) * dec(0.012, 300)
tk = np.zeros(int(2.4 * SR)); [at(tk, tick, i * 0.07, 1 - i / 40) for i in range(34)]
S["tick"] = norm(tk)
S["shimmer"] = norm(sum(np.pad(sine(f, 0.8) * dec(0.8, 5), (int(i * 0.05 * SR), int((7 - i) * 0.05 * SR))) for i, f in enumerate([880, 1046.5, 1318.5, 1568, 1760, 2093, 2637, 3136])))
tap = sweep(180, 90, 0.07) * dec(0.07, 50) + 0.3 * band(noise(0.07), 800, 3000) * dec(0.07, 80)
tp = np.zeros(int(1.9 * SR)); [at(tp, tap, i * 0.09 + (0.02 if i % 2 else 0), 0.7 + 0.3 * (i % 3 == 0)) for i in range(20)]
S["taps"] = norm(tp)
S["swipe"] = norm(band(noise(0.18), 1500, 9000) * np.sin(np.pi * tt(0.18) / 0.18) ** 2)
bp = np.sign(sine(1046, 0.07)) * 0.5 * dec(0.07, 8)
S["boop"] = norm(cat(band(bp, None, 4000), band(bp, None, 4000), gap=0.05))
wh = band(noise(0.6), 300, 6000); S["whoosh"] = norm(wh * np.sin(np.pi * np.clip(tt(0.6) / 0.6, 0, 1)) ** 2)
ct = np.zeros(int(2.8 * SR))
for i in range(26):
    tpos = 2.7 * (1 - (1 - i / 26) ** 1.8); at(ct, sine(900 + i * 45, 0.03) * dec(0.03, 120), tpos, 0.8)
S["count"] = norm(ct)
S["page"] = norm(band(noise(0.32), 400, 4000) * np.sin(np.pi * tt(0.32) / 0.32) ** 3 * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * tt(0.32))))
S["huh"] = norm(sweep(300, 760, 0.22) * dec(0.22, 6) + 0.5 * np.pad(S["pop"], (0, int(0.22 * SR) - len(S["pop"]))))
S["blip"] = norm(attack(sweep(700, 1500, 0.07) * dec(0.07, 40)))
dn = (np.sin(2 * np.pi * 55 * tt(1.6)) + 0.8 * np.sin(2 * np.pi * 58.3 * tt(1.6)) + 0.3 * np.sin(2 * np.pi * 110.6 * tt(1.6))) * np.sin(np.pi * tt(1.6) / 1.6)
S["drone"] = norm(dn + 0.25 * band(noise(1.6), 200, 900) * np.sin(np.pi * tt(1.6) / 1.6))
mk = band(noise(0.2), 1800, 6000) * np.sin(np.pi * tt(0.2) / 0.2)
S["marker"] = norm(cat(mk, mk * 0.9, gap=0.06))
S["stamp"] = norm(S["thud"] + 0.8 * np.pad(band(noise(0.08), 400, 5000) * dec(0.08, 50), (0, len(S["thud"]) - int(0.08 * SR))))
st = np.zeros(int(2.0 * SR)); [at(st, sweep(90, 50, 0.12) * dec(0.12, 30) + 0.25 * band(noise(0.12), 300, 2000) * dec(0.12, 45), i * 0.42, 0.8) for i in range(5)]
S["steps"] = norm(st)
S["door"] = norm(sweep(140, 80, 0.3) * dec(0.3, 12))
sr = band(noise(0.45), 200, 3000) * np.sin(2 * np.pi * (6 * tt(0.45) + 1.5 * np.sin(2 * np.pi * 3 * tt(0.45))))
S["scratch"] = norm(sr * np.sin(np.pi * tt(0.45) / 0.45) + 0.5 * sweep(900, 200, 0.45) * dec(0.45, 4))
S["boot"] = norm(sum(np.pad(sine(f, 0.9) * dec(0.9, 4) * np.minimum(1, tt(0.9) / 0.02), (int(i * 0.12 * SR), int((2 - i) * 0.12 * SR))) for i, f in enumerate([1046.5, 1318.5, 1568])))
fl = np.zeros(int(1.0 * SR))
for i in range(9): at(fl, np.pad(sine(1318.5 + 80 * (i % 3), 0.25) * dec(0.25, 14), (0, 0)), i * 0.08, 0.7)
S["flood"] = norm(fl)
S["ting"] = norm(sine(2637, 1.0) * dec(1.0, 5) * 0.5 + sine(3520, 1.0) * dec(1.0, 6) * 0.4 + sine(5274, 1.0) * dec(1.0, 9) * 0.3)
saw = lambda f, d: sum(np.sin(2 * np.pi * f * k * tt(d)) / k for k in range(1, 8))
S["sting"] = norm((saw(233.1, 1.4) + saw(246.9, 1.4) + saw(349.2, 1.4)) * dec(1.4, 2.6) * np.minimum(1, tt(1.4) / 0.01)
                  + 1.5 * (sweep(70, 35, 1.4) * dec(1.4, 3)))
S["tag"] = norm(sweep(160, 70, 0.12) * dec(0.12, 30) + 0.4 * np.pad(band(noise(0.04), 1500, None) * dec(0.04, 90), (0, int(0.12 * SR) - int(0.04 * SR))))
LEVEL = dict(pop=.32, ding=.38, buzz=.42, thud=.45, slam=.55, gulp=.4, slide=.4, lock=.5, scribble=.16, tick=.22, shimmer=.28, taps=.3,
             swipe=.32, boop=.28, whoosh=.36, count=.26, page=.28, huh=.45, blip=.22, drone=.3, marker=.32, stamp=.6, steps=.32, door=.25,
             scratch=.5, boot=.32, flood=.36, ting=.36, sting=.7, tag=.38)

sfx = np.zeros(N)
for typ, t, g in CUE["cues"]:
    at(sfx, S[typ], float(t), LEVEL[typ] * float(g))

# ---------------- music ----------------
BEAT = 60 / 84
CH = [[174.6, 220.0, 261.6, 329.6], [164.8, 196.0, 246.9, 293.7], [146.8, 174.6, 220.0, 261.6], [130.8, 164.8, 196.0, 246.9]]
BASS = [87.3, 82.4, 73.4, 65.4]
def ep(f, d):
    t = tt(d); e = (1 - np.exp(-t * 60)) * np.exp(-t * 2.4)
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t) * np.exp(-t * 4) + 0.08 * np.sin(6 * np.pi * f * t) * np.exp(-t * 6)) * e
def chord(i, d, g=1.0): return sum(np.pad(ep(f, d), (int(k * 0.012 * SR), 0))[: int(d * SR)] for k, f in enumerate(CH[i % 4])) * g
kick = sweep(120, 45, 0.25) * dec(0.25, 16)
snare = band(noise(0.18), 900, 5000) * dec(0.18, 22) + 0.3 * sine(190, 0.18) * dec(0.18, 30)
hat = band(noise(0.05), 6000, None) * dec(0.05, 70)
def lofi(buf, a, b, drums=True, bright=False):
    seg = np.zeros(int((b - a + 1) * SR)); bar = 4 * BEAT; nb = int(np.ceil((b - a) / bar)) + 1
    for k in range(nb):
        t0 = k * bar
        at(seg, chord(k, 1.6 * BEAT), t0, 0.22); at(seg, chord(k, 1.2 * BEAT), t0 + 2.5 * BEAT, 0.13)
        for bb in (0, 2): at(seg, sine(BASS[k % 4], 0.9 * BEAT) * np.minimum(1, tt(0.9 * BEAT) / 0.01) * np.exp(-tt(0.9 * BEAT) * 2.5), t0 + bb * BEAT, 0.32)
        if bright: at(seg, sine([698.5, 659.3, 587.3, 523.3][k % 4] * 2, 1.2) * dec(1.2, 3.5), t0 + 3 * BEAT, 0.07)
        if drums:
            for bb in (0, 2): at(seg, kick, t0 + bb * BEAT, 0.45)
            if k % 2: at(seg, kick, t0 + 2.75 * BEAT, 0.25)
            for bb in (1, 3): at(seg, snare, t0 + bb * BEAT, 0.14)
            for h in range(8): at(seg, hat, t0 + h * BEAT / 2 + (0.06 * BEAT if h % 2 else 0), 0.05 if h % 2 else 0.07)
    L = int((b - a) * SR); seg = seg[:L]
    f = min(L // 2, int(0.35 * SR)); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    at(buf, seg, a)
def eerie(buf, a, b):
    d = b - a; t = tt(d)
    x = (np.sin(2 * np.pi * 55 * t) + 0.8 * np.sin(2 * np.pi * 58.2 * t) + 0.3 * np.sin(2 * np.pi * 164.8 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * t))) * 0.13
    x += 0.08 * band(noise(d), 300, 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.5 * t))
    hb = sweep(70, 40, 0.16) * dec(0.16, 18)
    for k in range(int(d / 0.95) + 1): at(x, hb, k * 0.95, 0.3); at(x, hb, k * 0.95 + 0.2, 0.2)
    f = int(0.3 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    at(buf, x, a)
def tension(buf, a, b):
    d = b - a; t = tt(d); rise = (t / d) ** 1.5
    x = sum(np.sin(2 * np.pi * f * t) for f in (220.0, 233.1, 261.6)) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t)) * (0.15 + 0.35 * rise) * 0.3
    x += 0.15 * band(noise(d), 1000, 6000) * rise
    f = int(0.2 * SR); x[:f] *= np.linspace(0, 1, f); x[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
    at(buf, x, a)

mus = np.zeros(N)
lofi(mus, 0.0, SHOT["night7"] + 0.1)
eerie(mus, SHOT["night7"], SHOT["survive"] + 0.1)
lofi(mus, SHOT["survive"], SHOT["emptyhall"] + 0.02, bright=True)
tension(mus, SHOT["phone"] + 0.5, SHOT["shock"])
lofi(mus, SHOT["end"], TOTAL, drums=False, bright=True)
tail = int(2.5 * SR); e = int(TOTAL * SR); mus[e - tail:e] *= np.linspace(1, 0, tail); mus[e:] = 0
crackle = np.zeros(N); idx = rng.integers(0, N, int(TOTAL * 9)); crackle[idx] = rng.uniform(-1, 1, len(idx)) * 0.5
mus += band(crackle, 1500, 8000) * 0.04

mix = mus * 0.85 + sfx
if os.path.exists(VOICE):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", VOICE, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.float32).astype(np.float64)[:N]; v = np.pad(v, (0, N - len(v)))
    env = np.convolve(np.abs(v), np.ones(int(0.05 * SR)) / int(0.05 * SR), "same")
    env = np.convolve(env, np.ones(int(0.3 * SR)) / int(0.3 * SR), "same")
    duck = 1 - 0.7 * np.clip(env / (np.percentile(env, 90) or 1), 0, 1)
    mix = mus * 0.85 * duck + sfx * 0.8 + v * 1.4
    print("voice mixed:", VOICE)
mix = mix[: int(TOTAL * SR)]
mix = mix / (np.max(np.abs(mix)) or 1) * 0.8

tmp = os.path.join(tempfile.gettempdir(), "reallens-mix.f32")
mix.astype(np.float32).tofile(tmp)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", tmp,
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", OUT], check=True)
os.remove(tmp)
print(f"wrote {OUT} ({TOTAL:.2f}s, {len(CUE['cues'])} cues)")
