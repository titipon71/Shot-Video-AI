#!/usr/bin/env python3
"""arsenic-river audio bed: ffmpeg-synthesized music + SFX + ambience, NO voice yet.
Output: assets/audio/bed.wav (stereo 48 kHz, -18 LUFS so a voice-over can sit on top later).
Event times are global seconds and follow scripts/build-video.mjs (scene starts 0 5 12 19 27 36 44 50 58;
every scene after the first slides in 0.6 s before its start)."""
import json, os, subprocess, tempfile, hashlib
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
TOTAL = 64.0
CACHE = os.path.join(tempfile.gettempdir(), "arsenic-sfx-cache"); os.makedirs(CACHE, exist_ok=True)

def ff(graph, dur):
    key = hashlib.md5((graph + str(dur)).encode()).hexdigest()
    out = os.path.join(CACHE, key + ".f32")
    if not os.path.exists(out):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", graph, "-t", str(dur), "-ac", "1", "-ar", str(SR), "-f", "f32le", out], check=True)
    return np.fromfile(out, dtype=np.float32).astype(np.float64)
def ev(expr, dur): return ff(f"aevalsrc='{expr}':s={SR}:d={dur}", dur)
def noise(color, dur, chain="", seed=7): return ff(f"anoisesrc=color={color}:d={dur}:r={SR}:a=0.8:seed={seed}" + ("," + chain if chain else ""), dur)
def norm(x, peak=0.9): m = np.max(np.abs(x)) or 1; return x / m * peak
def env(n, a=0.005, r=0.1):
    t = np.arange(n) / SR; return np.clip(np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (n / SR - t) / max(r, 1e-4)), 0, 1)
def tt(x): return np.arange(len(x)) / SR
def dec(n_sec, k): return np.exp(-np.arange(int(n_sec * SR)) / SR * k)

# ---------------- SFX ----------------
S = {}
wh = noise("pink", 0.6, "highpass=f=300,lowpass=f=6000"); S["whoosh"] = norm(wh * np.sin(np.pi * np.clip(tt(wh) / 0.6, 0, 1)) ** 2)
sw = noise("pink", 0.7, "highpass=f=200,lowpass=f=3500", seed=8); t = tt(sw)
S["swoosh_up"] = norm(sw * (t / 0.7) ** 2 * np.exp(-np.clip(t - 0.55, 0, None) * 30))
S["pop"] = norm(ev("sin(2*PI*(260*t+1400*t*t))*exp(-22*t)", 0.18))
S["boing"] = norm(ev("sin(2*PI*(300*t+30*sin(2*PI*11*t)))*exp(-4.5*t)", 0.7))
S["thud"] = norm(ev("sin(2*PI*(110*t-140*t*t))*exp(-14*t)", 0.4) + 0.5 * noise("brown", 0.4, "lowpass=f=400", seed=5) * dec(0.4, 12))
sp = noise("white", 1.0, "lowpass=f=2500,highpass=f=150", seed=21)
S["splash"] = norm(sp * dec(1.0, 4.5) * (1 - np.exp(-tt(sp) * 300)) + 0.6 * ev("sin(2*PI*(90*t-40*t*t))*exp(-8*t)", 1.0))
S["blip"] = norm(ev("sin(2*PI*(500*t+2600*t*t))*exp(-28*t)", 0.14))
S["ting"] = norm(ev("0.6*sin(2*PI*1760*t)*exp(-7*t)+0.3*sin(2*PI*2640*t)*exp(-10*t)", 0.6))
S["chomp"] = norm(noise("white", 0.18, "bandpass=f=900:width_type=h:w=800", seed=22) * dec(0.18, 25) + 0.7 * ev("sin(2*PI*(180*t-200*t*t))*exp(-25*t)", 0.18))
S["shimmer"] = norm(np.sum([np.pad(ev(f"sin(2*PI*{f}*t)*exp(-5*t)", 0.8), (int(i * 0.05 * SR), int((7 - i) * 0.05 * SR))) for i, f in enumerate([880, 1046.5, 1318.5, 1568, 1760, 2093, 2637, 3136])], axis=0))
fz = noise("white", 1.4, "highpass=f=3500", seed=23); t = tt(fz)
S["fizz"] = norm(fz * (0.4 + 0.6 * (np.sin(2 * np.pi * 23 * t) > 0.3)) * np.sin(np.pi * np.clip(t / 1.4, 0, 1)))
r = ev("0.6*sin(2*PI*(110*t+90*t*t))+0.3*sin(2*PI*(165*t+135*t*t))", 1.4); t = tt(r)
S["riser"] = norm(r * (t / 1.4) ** 1.6 * env(len(r), 0.05, 0.05) + 0.5 * noise("white", 1.4, "highpass=f=2000", seed=12) * (t / 1.4) ** 3)
S["boom"] = norm(ev("sin(2*PI*(65*t-25*t*t))*exp(-3.5*t)", 1.6) + 0.45 * noise("brown", 1.6, "lowpass=f=300", seed=14) * dec(1.6, 4.5))
S["clank"] = norm(ev("0.5*sin(2*PI*620*t)*exp(-14*t)+0.35*sin(2*PI*1490*t)*exp(-18*t)+0.2*sin(2*PI*2350*t)*exp(-22*t)", 0.4))
S["plink"] = norm(ev("sin(2*PI*(1200*t-900*t*t))*exp(-30*t)", 0.15))
S["crunch"] = norm(noise("white", 0.5, "lowpass=f=2500,tremolo=f=30:d=0.9", seed=6) * dec(0.5, 6))
S["crack"] = norm(noise("white", 0.25, "highpass=f=800", seed=24) * dec(0.25, 18) + 0.5 * ev("sin(2*PI*(400*t-600*t*t))*exp(-20*t)", 0.25))
S["shatter"] = norm(noise("white", 0.9, "highpass=f=500,tremolo=f=45:d=0.8", seed=25) * dec(0.9, 5) + 0.6 * S["boom"][:int(0.9 * SR)] * 0.6)
th = noise("brown", 3.0, "lowpass=f=180", seed=26); t = tt(th)
S["thunder"] = norm(th * np.exp(-t * 1.3) * (1 - np.exp(-t * 40)) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * t)))
S["ching"] = norm(ev("0.5*sin(2*PI*2637*t)*exp(-5*t)+0.4*sin(2*PI*3520*t)*exp(-6*t)+0.3*sin(2*PI*5274*t)*exp(-9*t)", 1.0))

N = int(TOTAL * SR) + SR
def put(buf, x, t, g):
    i = int(t * SR)
    if 0 <= i < len(buf): n = min(len(x), len(buf) - i); buf[i:i + n] += x[:n] * g
L = np.zeros(N); R = np.zeros(N)
def add(name, t, db=-14, pan=0.0):
    g = 10 ** (db / 20); x = S[name]
    put(L, x, t, g * (1 if pan <= 0 else (1 - pan) ** 0.5)); put(R, x, t, g * (1 if pan >= 0 else (1 + pan) ** 0.5))

# ambience beds (looped noise with fades)
def amb(color, chain, t0, t1, db, seed):
    d = t1 - t0; x = noise(color, d, chain, seed); x = norm(x * env(len(x), 0.6, 0.6), 0.5)
    g = 10 ** (db / 20); put(L, x, t0, g); put(R, x, t0, g)
amb("pink", "bandpass=f=900:width_type=h:w=1400,tremolo=f=0.4:d=0.5", 0, 5.2, -26, 31)
amb("brown", "lowpass=f=350,tremolo=f=0.25:d=0.4", 4.6, 36.2, -24, 32)
amb("brown", "lowpass=f=140", 35.6, 44.2, -24, 33)
amb("brown", "lowpass=f=90", 43.6, 50.2, -22, 34)
amb("white", "highpass=f=1500,lowpass=f=7000,tremolo=f=0.3:d=0.3", 49.4, 58.3, -24, 35)
amb("pink", "bandpass=f=900:width_type=h:w=1400,tremolo=f=0.4:d=0.5", 57.6, 64, -27, 36)

# scene transitions (each next scene slides up)
for t0 in (4.4, 11.4, 18.4, 26.4, 35.4, 43.4, 49.4, 57.4): add("swoosh_up", t0 - 0.05, -17)
# 1 hook
add("whoosh", 0.1, -20); add("pop", 0.55, -16); add("boing", 0.9, -15); add("pop", 2.1, -17, 0.3)
# 2 day 1
add("whoosh", 5.15, -15, 0.2); add("splash", 5.55, -10)
for i, (t0, p) in enumerate([(5.75, -0.3), (5.9, 0.4), (6.1, -0.1), (6.3, 0.5), (6.6, -0.4), (6.95, 0.2)]): add("blip", t0, -22, p)
add("pop", 7.6, -17, -0.2)
# 3 week 1
add("ting", 12.3, -18, 0.2); add("pop", 13.6, -17, 0.4); add("thud", 16.15, -12)
# 4 month 6
add("whoosh", 20.4, -15, 0.6); add("chomp", 21.0, -10); add("shimmer", 21.0, -16); add("pop", 21.6, -17)
# 5 year 10
add("pop", 28.0, -17); add("fizz", 29.6, -18); add("riser", 29.6, -16); add("boom", 31.0, -8); add("crunch", 31.0, -13); add("pop", 31.7, -16)
# 6 year 50
for t0 in (36.1, 37.05, 38.0, 38.95): add("clank", t0, -18, 0.15)
t0 = 35.4
while t0 < 44.0: add("plink", t0 + 0.7, -24, -0.3); t0 += 0.85
add("pop", 38.6, -17)
# 7 a million years
add("pop", 44.6, -17); add("thud", 44.9, -16); add("thud", 45.4, -18); add("crunch", 46.0, -12); add("boom", 46.0, -16)
# 8 forever
add("thunder", 49.5, -10); add("crack", 51.0, -12); add("crack", 51.5, -10); add("shatter", 51.9, -10)
add("whoosh", 52.0, -16); add("splash", 52.65, -11); add("whoosh", 52.6, -19); add("boom", 54.4, -7)
add("riser", 54.95, -20); add("ching", 56.4, -15)
# 9 close
add("pop", 59.4, -16); add("pop", 59.8, -16, 0.3); add("ching", 63.0, -22)

# ---------------- music: A minor, 92 BPM, curious plucks ----------------
BPM = 92; beat = 60 / BPM
def pluck(f, d=0.5, k=7): return ev(f"(0.6*sin(2*PI*{f}*t)+0.25*sin(2*PI*{2*f}*t)+0.1*sin(2*PI*{3*f}*t))*exp(-{k}*t)", d)
def bell(f, d=1.2): return ev(f"(0.6*sin(2*PI*{f}*t)+0.3*sin(2*PI*{2.76*f}*t)*exp(-6*t)+0.15*sin(2*PI*{5.4*f}*t)*exp(-9*t))*exp(-3*t)", d)
def bass(f, d=0.45): return ev(f"(0.8*sin(2*PI*{f}*t)+0.2*sin(2*PI*{2*f}*t))*exp(-5*t)*(1-exp(-200*t))", d)
def pad(fs, d): x = np.sum([ev(f"sin(2*PI*{f}*t)+0.3*sin(2*PI*{f*2.003}*t)", d) for f in fs], axis=0); return x * env(len(x), 0.8, 0.8)
KICK = norm(ev("sin(2*PI*(50*t+90*exp(-30*t)))*exp(-9*t)", 0.35))
HAT = norm(noise("white", 0.06, "highpass=f=7000") * dec(0.06, 70))
SNAP = norm(noise("white", 0.12, "bandpass=f=1800:width_type=h:w=1500") * dec(0.12, 35))
mus = np.zeros(N)
prog = [(110.0, [440.0, 523.25, 659.25]), (87.31, [349.23, 440.0, 523.25]), (73.42, [293.66, 349.23, 440.0]), (82.41, [329.63, 415.3, 493.88])]  # Am F Dm E
mel = [0, 1, 2, 1, 2, 0, 1, 2]
def section(t0, t1, kick=True, hats=False, snap=False, bassg=0.3, plk=0.18, oct=1, eighth_bass=False):
    t = t0; bar = int(round(t0 / (4 * beat)))
    while t < t1 - 0.05:
        root, ch = prog[bar % 4]
        for k in range(4):
            tb = t + k * beat
            if tb >= t1 - 0.05: continue
            if kick and k in (0, 2): put(mus, KICK, tb, 0.5)
            if snap and k in (1, 3): put(mus, SNAP, tb, 0.22)
            if hats: put(mus, HAT, tb + beat / 2, 0.15)
            put(mus, bass(root), tb, bassg)
            if eighth_bass: put(mus, bass(root, 0.3), tb + beat / 2, bassg * 0.7)
            put(mus, pluck(ch[mel[(bar * 4 + k) % 8]] * oct), tb + (beat / 2 if k % 2 else 0), plk)
        t += 4 * beat; bar += 1
section(0.0, 12.0, kick=False, bassg=0.22)
section(12.0, 27.0, hats=True)
section(27.0, 36.0, hats=True, snap=True, bassg=0.36, eighth_bass=True)
put(mus, pad([55.0, 82.41, 110.0], 9.0), 27.0, 0.12)
section(36.0, 44.0, hats=True, snap=True)
for i, f in enumerate([659.25, 523.25, 440.0, 329.63, 440.0, 523.25]): put(mus, bell(f, 1.6), 44.0 + i * 1.0, 0.14)
put(mus, pad([110.0, 130.81, 164.81], 6.4), 43.8, 0.1)
section(50.0, 54.0, kick=True, bassg=0.25, plk=0.14)
section(54.4, 58.0, hats=True, snap=True, bassg=0.38, oct=2)
for i, f in enumerate([440.0, 523.25, 659.25, 880.0]): put(mus, bell(f, 2.5), 58.2 + i * 0.5, 0.15)
put(mus, pad([110.0, 164.81, 220.0], 5.8), 58.0, 0.1)
for f in (220.0, 261.63, 329.63, 440.0): put(mus, pluck(f, 2.5, 1.4), 62.0, 0.16)
fade = int(1.2 * SR); e = int(TOTAL * SR); mus[e - fade:e] *= np.linspace(1, 0, fade); mus[e:] = 0

music_level = 10 ** (-17 / 20) / (np.sqrt(np.mean(mus[:e] ** 2)) + 1e-9) * 0.12
n = int(TOTAL * SR)
mix = np.stack([(L + mus * music_level)[:n], (R + mus * music_level)[:n]], axis=1)
pk = np.max(np.abs(mix)); mix = mix * (0.95 / pk if pk > 0.95 else 1)
pre = os.path.join(CACHE, "premix.f32"); mix.astype(np.float32).tofile(pre)
os.makedirs(os.path.join(ROOT, "assets/audio"), exist_ok=True)
out = os.path.join(ROOT, "assets/audio/bed.wav")
m = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", pre, "-af", "loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
js = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
af = f"loudnorm=I=-18:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", pre, "-af", af, "-ar", str(SR), "-c:a", "pcm_s16le", out], check=True)
print("->", out, "premix I", js["input_i"])
