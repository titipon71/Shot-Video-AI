#!/usr/bin/env python3
"""arsenic-river audio: voice-over + ffmpeg-synthesized SFX, ambience and music (ducked under the voice).
Voice: assets/audio/arsenic-river.wav, placed at VO. Beats and scene starts come from assets/audio/cues.json,
written by scripts/build-video.mjs, so every sound lands on the same frame as its picture.
Output: assets/audio/mix.wav (stereo 48 kHz, -16 LUFS)."""
import json, os, subprocess, tempfile, hashlib
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUES = json.load(open(os.path.join(ROOT, "assets/audio/cues.json"), encoding="utf-8"))
VOICE = os.path.join(ROOT, "assets/audio/arsenic-river.wav")
SR = 48000
TOTAL = float(CUES["total"]); VO = float(CUES["vo"]); OV = float(CUES["ov"])
SCN = CUES["scenes"]; B = CUES["beats"]
def sc(i): return float(SCN[f"s{i}"])
def bt(name): return float(B[name])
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

# ambience beds (looped noise with fades), one per place
def amb(color, chain, t0, t1, db, seed):
    d = t1 - t0; x = noise(color, d, chain, seed); x = norm(x * env(len(x), 0.6, 0.6), 0.5)
    g = 10 ** (db / 20); put(L, x, t0, g); put(R, x, t0, g)
amb("pink", "bandpass=f=900:width_type=h:w=1400,tremolo=f=0.4:d=0.5", 0, sc(2) + 0.2, -26, 31)
amb("brown", "lowpass=f=350,tremolo=f=0.25:d=0.4", sc(2) - 0.4, sc(6) + 0.2, -24, 32)
amb("brown", "lowpass=f=140", sc(6) - 0.6, sc(7) + 0.2, -24, 33)
amb("brown", "lowpass=f=90", sc(7) - 0.6, sc(8) + 0.2, -22, 34)
amb("white", "highpass=f=1500,lowpass=f=7000,tremolo=f=0.3:d=0.3", sc(8) - 0.6, sc(9) + 0.3, -24, 35)
amb("pink", "bandpass=f=900:width_type=h:w=1400,tremolo=f=0.4:d=0.5", sc(9) - 0.4, TOTAL, -27, 36)

# scene transitions (each next scene slides up)
for i in range(2, 10): add("swoosh_up", sc(i) - OV - 0.05, -17)
# 1 hook
add("whoosh", 0.1, -20); add("pop", bt("s1.t2"), -16); add("boing", bt("s1.arz"), -15); add("pop", bt("s1.st"), -17, 0.3)
# 2 day 1
add("whoosh", bt("s2.dive") - 0.05, -15, 0.2); add("splash", bt("s2.splash"), -10)
for dt, p in [(0.2, -0.3), (0.35, 0.4), (0.55, -0.1), (0.75, 0.5), (1.05, -0.4), (1.4, 0.2)]: add("blip", bt("s2.splash") + dt, -22, p)
add("pop", bt("s2.st"), -17, -0.2)
# 3 week 1
add("ting", bt("s3.st") - 0.15, -18, 0.2); add("pop", bt("s3.st"), -17, 0.4); add("thud", bt("s3.land"), -12)
# 4 month 6
add("whoosh", bt("s4.fish"), -15, 0.6); add("chomp", bt("s4.eat"), -10); add("shimmer", bt("s4.eat"), -16); add("pop", bt("s4.st"), -17)
# 5 year 10
add("pop", bt("s5.st1"), -17); add("fizz", bt("s5.melt"), -18); add("riser", bt("s5.burst") - 1.4, -16)
add("boom", bt("s5.burst"), -8); add("crunch", bt("s5.burst"), -13); add("pop", bt("s5.st2"), -16)
# 6 year 50
for dt in (0.0, 0.95, 1.9, 2.85): add("clank", bt("s6.climb") + dt, -18, 0.15)
t0 = sc(6) - OV
while t0 < sc(7) - 0.4: add("plink", t0 + 0.7, -24, -0.3); t0 += 0.85
add("pop", bt("s6.st"), -17)
# 7 a million years
add("pop", bt("s7.st"), -17); add("thud", bt("s7.press"), -16); add("thud", bt("s7.press") + 0.5, -18)
add("crunch", bt("s7.stone"), -12); add("boom", bt("s7.stone"), -16)
# 8 forever
add("thunder", sc(8) - 0.5, -10); add("crack", bt("s8.shake1"), -12); add("crack", bt("s8.shake2"), -10); add("shatter", bt("s8.brk"), -10)
add("whoosh", bt("s8.brk") + 0.1, -16); add("splash", bt("s8.splash"), -11); add("whoosh", bt("s8.splash") - 0.05, -19)
add("ching", bt("s8.loop") + 1.0, -15); add("pop", bt("s8.st"), -17)
SLAM = bt("s8.slam") + 0.35
add("riser", SLAM - 1.4, -20); add("boom", SLAM, -7)
# 9 close
add("pop", bt("s9.st1"), -16); add("pop", bt("s9.st2"), -16, 0.3)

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
section(0.0, sc(3), kick=False, bassg=0.22)
section(sc(3), sc(5), hats=True)
section(sc(5), sc(6), hats=True, snap=True, bassg=0.36, eighth_bass=True)
put(mus, pad([55.0, 82.41, 110.0], sc(6) - sc(5)), sc(5), 0.12)
section(sc(6), sc(7), hats=True, snap=True)
for i, f in enumerate([659.25, 523.25, 440.0, 329.63, 440.0, 523.25]): put(mus, bell(f, 1.6), sc(7) + i * 1.2, 0.14)
put(mus, pad([110.0, 130.81, 164.81], sc(8) - sc(7) + 0.4), sc(7) - 0.2, 0.1)
section(sc(8), SLAM - 0.4, kick=True, bassg=0.25, plk=0.14)
section(SLAM, sc(9), hats=True, snap=True, bassg=0.38, oct=2)
for i, f in enumerate([440.0, 523.25, 659.25, 880.0]): put(mus, bell(f, 2.5), sc(9) + 0.2 + i * 0.5, 0.15)
put(mus, pad([110.0, 164.81, 220.0], TOTAL - sc(9)), sc(9), 0.1)
for f in (220.0, 261.63, 329.63, 440.0): put(mus, pluck(f, 2.5, 1.4), TOTAL - 2.2, 0.16)
fade = int(1.2 * SR); e = int(TOTAL * SR); mus[e - fade:e] *= np.linspace(1, 0, fade); mus[e:] = 0

# ---------------- voice + ducking ----------------
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", VOICE, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
voice = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
v = np.zeros(N); i0 = int(VO * SR); nv = min(len(voice), N - i0); v[i0:i0 + nv] = voice[:nv]
win = int(0.03 * SR); rms = np.sqrt(np.convolve(v ** 2, np.ones(win) / win, mode="same"))
act = np.clip((20 * np.log10(rms + 1e-9) + 45) / 20, 0, 1)
step = 240; a = act[::step]; sm = np.zeros_like(a); att = 1 - np.exp(-step / (0.03 * SR)); rel = 1 - np.exp(-step / (0.35 * SR)); c = 0
for i, x in enumerate(a): c += (x - c) * (att if x > c else rel); sm[i] = c
duck = np.repeat(sm, step)[:N]; duck = np.pad(duck, (0, N - len(duck)))
mus_g = 10 ** ((-1.0 - 9.0 * duck) / 20)    # music about -10 dB under speech
sfx_g = 10 ** (-4.0 * duck / 20)            # sfx about -4 dB under speech
music_level = 10 ** (-15 / 20) / (np.sqrt(np.mean(mus[:e] ** 2)) + 1e-9) * 0.12
vref = np.sqrt(np.mean(v[np.abs(v) > 1e-4] ** 2)) + 1e-9
vg = 0.2 / vref                              # voice sits well above the bed
n = int(TOTAL * SR)
bedL = L * sfx_g + mus * music_level * mus_g; bedR = R * sfx_g + mus * music_level * mus_g
mix = np.stack([(bedL + v * vg)[:n], (bedR + v * vg)[:n]], axis=1)
pk = np.max(np.abs(mix)); mix = mix * (0.95 / pk if pk > 0.95 else 1)
pre = os.path.join(CACHE, "premix.f32"); mix.astype(np.float32).tofile(pre)
out = os.path.join(ROOT, "assets/audio/mix.wav")
m = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", pre, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
js = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
af = f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", pre, "-af", af, "-ar", str(SR), "-c:a", "pcm_s16le", out], check=True)
print("->", out, "premix I", js["input_i"])
