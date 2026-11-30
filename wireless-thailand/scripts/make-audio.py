#!/usr/bin/env python3
"""wireless-thailand audio: FFmpeg-synthesized SFX + music bed, ducked under assets/audio/wireless-thailand.wav (if present).
Reuses the บางดูไบ SFX library (all sounds generated with ffmpeg; no third-party audio).
Output: assets/audio/mix.wav (final mix, -16 LUFS) — read by index.html."""
import json, os, subprocess
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BD = os.path.join(os.path.dirname(ROOT), "bang-dubai", "scripts", "make-audio.py")
src = open(BD, encoding="utf-8").read()
lib = {"__file__": BD, "__name__": "bdlib"}
exec(src[:src.index("# ---------------- timeline of SFX events")], lib)
SR, SFX, ff, ev, noise, norm, env = (lib[k] for k in ("SR", "SFX", "ff", "ev", "noise", "norm", "env"))

meta = json.load(open(os.path.join(ROOT, "assets/audio/cues.json"), encoding="utf-8"))
BOUNDS, TOTAL = meta["BOUNDS"], meta["TOTAL"]
VOICE = os.path.join(ROOT, "assets/audio/wireless-thailand.wav")

# extra electric / UI sounds for this video
SFX["zap"] = norm(noise("white", 0.25, "bandpass=f=2400:width_type=h:w=1600,tremolo=f=45:d=0.8") * np.exp(-np.arange(int(0.25 * SR)) / SR * 12))
SFX["beep"] = norm(np.concatenate([ev("0.6*sin(2*PI*1760*t)*exp(-18*t)", 0.09), ev("0.6*sin(2*PI*2349*t)*exp(-12*t)", 0.22)]))
SFX["blip"] = norm(ev("0.6*sin(2*PI*1320*t)*exp(-30*t)", 0.08))
SFX["powerdown"] = norm(ev("0.7*sin(2*PI*(440*exp(-2.8*t))*t)*exp(-2.5*t)", 0.7))

EV = []
def add(name, t, db=-12, pan=0.0): EV.append((name, t, db, pan))
for b in BOUNDS[1:]: add("whoosh", b - 0.32, -11)
for b in BOUNDS[1:7]: add("pop", b + 0.25, -14)

# 0 hook
add("amb", 0.0, -24); add("train", 0.4, -20, -0.4); add("pop", 0.15, -15)
add("zap", 1.1, -14, -0.4); add("zap", 1.25, -14, 0.4)
add("boom", 8.2, -14)

# 1 home 4 bars (B 11.44)
add("blip", 13.8, -14); add("pop", 16.2, -14); add("pop", 16.4, -14)
add("zap", 16.6, -16); add("pop", 18.6, -13)

# 2 sukhumvit (B 23.63)
add("train", 23.9, -20, 0.3); add("rev", 24.8, -13, -0.3)
add("zap", 31.2, -9); add("pop", 31.4, -13)

# 3 alley 1 bar (B 35.31)
add("amb", 35.3, -25); add("pop", 37.5, -15); add("pop", 41.5, -14)

# 4 neighbor stealing (B 46.29)
add("pop", 47.5, -14); add("zap", 48.3, -14, 0.3)
add("pop", 50.9, -13); add("bonk", 52.5, -12); add("blip", 56.1, -13)

# 5 kitchen quota (B 60.54)
add("pop", 63.7, -14); add("beep", 68.3, -11); add("blip", 72.3, -13)

# 6 storm (B 77.17)
add("boom", 79.2, -11, -0.4); add("zap", 79.2, -10, -0.4)
add("boom", 80.4, -11, 0.4); add("zap", 80.4, -10, 0.4)
add("boom", 83.0, -10); add("zap", 84.4, -9)

# 7 ending (B 87.65)
add("train", 87.9, -22, -0.3); add("pop", 88.9, -14); add("rev", 89.5, -13)

# 8 blackout punchline (B 98.30)
add("powerdown", 98.65, -8); add("pop", 99.4, -13)

# ---------------- music bed ----------------
BPM = 116; beat = 60 / BPM
def pluck(f, d=0.5): return ev(f"(0.6*sin(2*PI*{f}*t)+0.25*sin(2*PI*{2*f}*t)+0.1*sin(2*PI*{3*f}*t))*exp(-7*t)", d)
def bass(f, d=0.4): return ev(f"(0.8*sin(2*PI*{f}*t)+0.2*sin(2*PI*{2*f}*t))*exp(-5*t)*(1-exp(-200*t))", d)
KICK = norm(ev("sin(2*PI*(50*t+90*exp(-30*t)/30*30))*exp(-9*t)", 0.35))
HAT = norm(noise("white", 0.06, "highpass=f=7000") * np.exp(-np.arange(int(0.06 * SR)) / SR * 70))
SNAP = norm(noise("white", 0.12, "bandpass=f=1800:width_type=h:w=1500") * np.exp(-np.arange(int(0.12 * SR)) / SR * 35))
mus = np.zeros(int(TOTAL * SR) + SR)
def put(buf, x, t, gain):
    i = int(t * SR)
    if i < 0 or i >= len(buf): return
    n = min(len(x), len(buf) - i); buf[i:i + n] += x[:n] * gain
prog = [(130.81, [523.25, 659.25, 783.99]), (146.83, [587.33, 698.46, 880.0]), (110.0, [440.0, 523.25, 659.25]), (98.0, [392.0, 493.88, 587.33])]
mel = [0, 2, 1, 2, 0, 1, 2, 0]
DROP0 = 98.55
t = 0.0; bar = 0
while t < TOTAL - 0.8:
    root, ch = prog[bar % 4]
    for k in range(4):
        tb = t + k * beat
        if tb > DROP0 - 0.05 or tb > TOTAL - 1.4: break
        put(mus, KICK, tb, 0.55 if k in (0, 2) else 0.0)
        put(mus, SNAP, tb, 0.25 if k in (1, 3) else 0.0)
        put(mus, HAT, tb + beat / 2, 0.18)
        put(mus, bass(root if k != 3 else root * 1.5), tb, 0.45)
        put(mus, pluck(ch[mel[(bar * 4 + k) % 8] % len(ch)]), tb + (beat / 2 if k % 2 else 0), 0.22)
    t += 4 * beat; bar += 1
mus[:int(0.6 * SR)] *= np.linspace(0, 1, int(0.6 * SR))
fade_n = int(0.8 * SR); end_i = int(TOTAL * SR); mus[end_i - fade_n:end_i] *= np.linspace(1, 0, fade_n); mus[end_i:] = 0

# ---------------- mix ----------------
sfxL = np.zeros_like(mus); sfxR = np.zeros_like(mus)
for name, t0, db, pan in EV:
    x = SFX[name]; gn = 10 ** (db / 20)
    put(sfxL, x, t0, gn * (1 if pan <= 0 else (1 - pan) ** 0.5))
    put(sfxR, x, t0, gn * (1 if pan >= 0 else (1 + pan) ** 0.5))

v = np.zeros_like(mus)
if os.path.exists(VOICE):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", VOICE, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    voice = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    v[:min(len(voice), len(v))] = voice[:len(v)]
    win = int(0.03 * SR); rms = np.sqrt(np.convolve(v ** 2, np.ones(win) / win, mode="same"))
    act = np.clip((20 * np.log10(rms + 1e-9) + 45) / 20, 0, 1)
    step = 240; a = act[::step]; out = np.zeros_like(a); att = 1 - np.exp(-step / (0.03 * SR)); rel = 1 - np.exp(-step / (0.35 * SR)); c = 0
    for i, x in enumerate(a): c += (x - c) * (att if x > c else rel); out[i] = c
    duck = np.repeat(out, step)[:len(v)]
else:
    duck = np.zeros_like(v)

mus_g = 10 ** ((-1.0 - 9.0 * duck) / 20)
sfx_g = 10 ** ((-0.0 - 4.0 * duck) / 20)
music_level = 10 ** (-17 / 20) / (np.sqrt(np.mean(mus[:int(TOTAL * SR)] ** 2)) + 1e-9) * 0.12
n = int(TOTAL * SR)
bed = np.stack([(mus * music_level * mus_g + sfxL * sfx_g)[:n], (mus * music_level * mus_g + sfxR * sfx_g)[:n]], axis=1)
mix = bed + np.stack([v[:n], v[:n]], axis=1)
peak = np.max(np.abs(mix)); mix *= 0.95 / peak if peak > 0.95 else 1.0
tmp = os.path.join(lib["CACHE"], "wt-premix.f32"); mix.astype(np.float32).tofile(tmp)
mix_path = os.path.join(ROOT, "assets/audio/mix.wav")
m = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", tmp, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
js = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
af = f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", tmp, "-af", af, "-ar", str(SR), "-c:a", "pcm_s16le", mix_path], check=True)
print("events", len(EV), "voice" if os.path.exists(VOICE) else "no-voice", "mix ->", mix_path, "premix I", js["input_i"])
