#!/usr/bin/env python3
"""อย่าถามว่าซักอะไร — audio for the Real Lens v2 pilot cold open (style template §11).

Everything is synthesized with numpy (no samples). Shot starts, line times and sound cues come from
assets/audio/cues.json (written by scripts/build-video.mjs), so each sound lands on its frame.

Layers and staging (§11.2, §11.4), all set against a speech reference of -18 dBFS RMS:
  bed     dark pad cues that change with the story state: "night" (the shop, A minor → F → D minor → E)
          and "lair" (the drying room, E minor, heavier and +3 dB, 4 Hz tremolo, dryer rumble);
          bass-heavy, nothing above ~4 kHz, continuous, no pumping; ~22 dB under the voice;
          cut to silence (drop-out) on the shock line
  booms   two bass hits (sine sweep 60 → 40 Hz + low noise, ~1.3 s decay) as loud as the voice
  foley   receipt-printer feed and beep, washer swish, bulb tick, scrub, pen, dryer clunk, tally clicks, tag slide
          (no sound when the episode card prints or is stamped, §9.1)
Master: integrated -14 LUFS, true peak <= -1 dBTP after both AAC encodes (PCM master held at -2.5 dBTP; measured with
ffmpeg loudnorm, gain applied linearly, a lookahead limiter only if the peaks need it). Output: assets/audio/mix.wav, 48 kHz stereo 16-bit.

voice.wav: if assets/audio/voice.wav exists it is mixed at its own level, the bed is placed 22 dB under its
measured speech RMS, and the whole mix is mastered to -14 LUFS. Without it, this writes the music-and-effects
preview: the same layers, mastered to -14 LUFS on their own (so the bed is lifted; the 22 dB relation can only
be checked once a voice exists).
"""
import json, os, subprocess, tempfile
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUE = json.load(open(os.path.join(ROOT, "assets/audio/cues.json"), encoding="utf-8"))
VOICE = os.path.join(ROOT, "assets/audio/voice.wav")
OUT = os.path.join(ROOT, "assets/audio/mix.wav")
SR = 48000
TOTAL = float(CUE["total"])
N = int(round(TOTAL * SR))
VREF = float(CUE.get("voice_ref_dbfs", -18.0))
TARGET_I, TARGET_TP = -14.0, -1.0
# codec headroom: the render encodes AAC once and the 9:16 pack (§15.5) encodes it again; each generation can add
# inter-sample overshoot on the bass hits (measured +1.0 dB after the second), so the PCM master peaks at -2.5 dBTP
CODEC_MARGIN_DB = 1.5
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


# ---------------- foley and hits (levels in dBFS RMS against the -18 dBFS voice reference) ----------------
def boom(d=1.6):
    t = tt(d); f = 40 + 22 * np.exp(-t * 3.0)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    sub = band(noise(d), None, 160) * np.exp(-t * 5.5) * 0.4
    hit = band(noise(0.03), 600, 3500) * dec(0.03, 160) * 0.12
    x = body + sub; x[: len(hit)] += hit
    return fade(x, 0.003, 0.2)
def feed(d=0.95):
    t = tt(d)
    motor = sum(np.sin(2 * np.pi * 380 * h * t) / h for h in (1, 3, 5, 7, 9))
    steps = 0.55 + 0.45 * (np.sin(2 * np.pi * 47 * t) > 0)
    paper = band(noise(d), 1500, 5500) * 0.35
    return fade(band(motor * steps * 0.6 + paper, 250, 4200), 0.02, 0.05)
def beep():
    one = np.sin(2 * np.pi * 2200 * tt(0.07)) * np.sin(np.pi * tt(0.07) / 0.07) ** 0.5
    return np.concatenate([one, np.zeros(int(0.06 * SR)), one * 0.85])
def swish(d=2.6):
    t = tt(d); x = band(noise(d), 180, 1400) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.9 * t)) + 0.6 * band(noise(d), 60, 260) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.45 * t + 1))
    return fade(x, 0.3, 0.7)
def bulbtick():
    t = tt(0.16); buzz = np.sign(np.sin(2 * np.pi * 100 * t)) * np.exp(-t * 18)
    return band(buzz, 80, 2500) * 0.8 + np.pad(band(noise(0.01), 1500, 6000) * dec(0.01, 300), (0, len(t) - int(0.01 * SR)))
def scrub(d=2.4):
    t = tt(d); return fade(band(noise(d), 1200, 5000) * np.abs(np.sin(2 * np.pi * 2.27 * t)) ** 2, 0.05, 0.2)
def pen(d=2.0):
    t = tt(d); am = np.abs(np.sin(2 * np.pi * 9 * t) + 0.6 * np.sin(2 * np.pi * 13.7 * t + 1) + 0.4 * np.sin(2 * np.pi * 23 * t + 2)) / 2
    return fade(band(noise(d), 2500, 7000) * am, 0.03, 0.15)
def clunk():
    x = sweep(110, 52, 0.32) * dec(0.32, 10)
    ping = band(noise(0.08), 1500, 4000) * dec(0.08, 60) * 0.35
    x[: len(ping)] += ping
    return fade(x, 0.002, 0.05)
def click():
    a = band(noise(0.012), 2000, 7000) * dec(0.012, 380) + 0.6 * np.sin(2 * np.pi * 3100 * tt(0.012)) * dec(0.012, 200)
    b = a * 0.45
    return np.concatenate([a, np.zeros(int(0.028 * SR)), b, np.zeros(int(0.02 * SR))])
def slide(d=0.3):
    return fade(band(noise(d), 400, 3000) * np.sin(np.pi * tt(d) / d) ** 2, 0.01, 0.05)

SFX = {  # synth, level dBFS RMS (span s used for the level), what it is
    "boom": (boom, -18.0, 0.6), "feed": (feed, -28.0, None), "beep": (beep, -36.0, None), "swish": (swish, -31.0, None),
    "bulbtick": (bulbtick, -33.0, None), "scrub": (scrub, -31.0, None), "pen": (pen, -33.0, None), "clunk": (clunk, -26.0, None),
    "click": (click, -27.0, 0.012), "slide": (slide, -33.0, None),
}

# ---------------- the bed ----------------
NOTE = {"E1": 41.2, "F1": 43.65, "A1": 55.0, "B1": 61.74, "C2": 65.41, "D2": 73.42, "E2": 82.41, "F2": 87.31, "G2": 98.0,
        "Gs2": 103.83, "A2": 110.0, "B2": 123.47, "C3": 130.81, "D3": 146.83, "E3": 164.81, "F3": 174.61, "G3": 196.0, "A3": 220.0}
NIGHT = [["A1", "E2", "A2", "C3", "E3"], ["F1", "C2", "F2", "A2", "C3"], ["D2", "A2", "D3", "F3"], ["E1", "B1", "E2", "Gs2", "B2"]]
LAIR = [["E1", "B1", "E2", "G2", "B2"], ["C2", "G2", "C3", "E3"], ["E1", "B1", "E2", "G2", "B2"]]

def pad_voice(f, d, ph, wobble=0.0):
    """a soft saw (harmonics rolled off at 1/h^1.7, nothing above ~2.4 kHz), three detuned copies"""
    t = tt(d); x = np.zeros_like(t)
    for k, det in enumerate((0.996, 1.0, 1.004)):
        ff = f * det * (1 + wobble * np.sin(2 * np.pi * 0.11 * t + k))
        phase = 2 * np.pi * np.cumsum(ff) / SR
        h = 1
        while f * h < 2400 and h <= 14:
            x += np.sin(h * phase + ph * h + k) / h ** 1.7; h += 1
    return x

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

def bed_night(d, seed):
    x = chord_seq(NIGHT, d, 11.0, seed)
    air = band(noise(d), 90, 700, 4) * 0.05
    return x / (rms(x) or 1) + air

def bed_lair(d, seed):
    x = chord_seq(LAIR, d, 10.0, seed + 5)
    t = tt(d)[: len(x)]
    trem = (pad_voice(NOTE["E3"], d, 0.3) + pad_voice(NOTE["G3"], d, 1.1))[: len(x)]
    trem = band(trem, 120, 1200, 4) * (0.5 + 0.5 * np.sin(2 * np.pi * 4.0 * t)) * 0.22     # the low ~4 Hz shiver
    rumble = band(noise(d), 22, 130, 6)[: len(x)] * (0.65 + 0.35 * np.sin(2 * np.pi * 1.15 * t)) * 0.9   # dryer No. 13
    y = x / (rms(x) or 1) + trem / (rms(x) or 1) + rumble / (rms(rumble) or 1) * 0.55
    return y

# ---------------- build ----------------
def build(voice_rms_db):
    bed_ref = voice_rms_db - 22.0              # §11.2: bed ~22 dB under speech
    L = np.zeros(N); R = np.zeros(N)
    for name, a, b in CUE["bed"]:
        a, b = float(a), float(b); d = b - a + 1.0
        lvl = bed_ref + (2.0 if name == "lair" else 0.0)    # the lair cue is heavier and louder (§11.4)
        for ch, seed in ((L, 1), (R, 2)):
            seg = (bed_lair if name == "lair" else bed_night)(d, seed)
            seg = at_level(seg, lvl)
            nx = int(1.0 * SR); seg[:nx] *= np.linspace(0, 1, nx) if a > 0 else 1; seg[-nx:] *= np.linspace(1, 0, nx)
            place(ch, seg, a - (0.5 if a > 0 else 0))
    # drop-out: the bed cuts to silence on the shock line
    d0 = int(float(CUE["dropout"][0]) * SR); nf = int(0.06 * SR)
    for ch in (L, R):
        ch[d0:d0 + nf] *= np.linspace(1, 0, nf); ch[d0 + nf:] = 0
    fx = np.zeros(N)
    for typ, t, g in CUE["cues"]:
        synth, lvl, span = SFX[typ]
        place(fx, at_level(synth(), lvl, span), float(t), float(g))
    return L, R, fx, bed_ref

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

voice = None
if os.path.exists(VOICE):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", VOICE, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    voice = np.frombuffer(raw, np.float32).astype(np.float64)[:N]; voice = np.pad(voice, (0, N - len(voice)))
    fr = voice[: len(voice) // 2400 * 2400].reshape(-1, 2400); fr_db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-12)
    active = fr[fr_db > fr_db.max() - 30]
    v_rms = 20 * np.log10(np.sqrt((active ** 2).mean()) + 1e-12)
    voice = voice * db(VREF - v_rms)            # speech RMS → the -18 dBFS reference
    print(f"voice: {VOICE} (speech RMS {v_rms:.1f} → {VREF:.1f} dBFS)")

L, R, fx, bed_ref = build(VREF)
bed_quiet = rms_db(L[int(1.0 * SR): int(float(CUE["bed"][0][2]) * SR)])
if voice is None:
    # music-and-effects preview: with no speech to sit under, the bed becomes the lead layer, so the foley and the
    # hits come down against it (foley -6 dB, hits -4 dB); voice mode keeps the template balance untouched
    L0, R0, fx0, _ = L, R, fx, None
    fx_pre = np.zeros(N)
    for typ, t, g in CUE["cues"]:
        synth, lvl, span = SFX[typ]
        place(fx_pre, at_level(synth(), lvl + (-4.0 if typ == "boom" else -6.0), span), float(t), float(g))
    L = L + fx_pre; R = R + fx_pre
else:
    L = L + fx + voice; R = R + fx + voice

# master: linear gain to -14 LUFS; if that would push the true peak past -1 dBTP, limit first and measure again
for _ in range(5):
    I0, TP0, LRA0 = ffmeasure(L, R); gain = TARGET_I - I0
    if TP0 + gain <= TARGET_TP - CODEC_MARGIN_DB: break
    L, R = limiter(L, R, TARGET_TP - CODEC_MARGIN_DB - 0.4 - gain)
L = L * db(gain); R = R * db(gain)
I1, TP1, LRA1 = ffmeasure(L, R)

with tempfile.TemporaryDirectory() as d:
    p = os.path.join(d, "mix.f32")
    np.stack([L, R], 1).astype(np.float32).tofile(p)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", p, "-c:a", "pcm_s16le", OUT], check=True)

print(f"bed staged at {bed_ref:.1f} dBFS (voice ref {VREF:.0f} dBFS → {VREF - bed_ref:.0f} dB under), measured {bed_quiet:.1f} dBFS in the night cue")
print(f"master: {I1:.1f} LUFS · true peak {TP1:.1f} dBTP · LRA {LRA1:.1f} LU · gain {gain:+.1f} dB · {'voice mixed' if voice is not None else 'M&E preview (no voice.wav)'}")
print(f"wrote {OUT} ({TOTAL:.2f}s, {len(CUE['cues'])} cues)")
