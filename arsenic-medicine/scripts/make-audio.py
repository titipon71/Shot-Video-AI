#!/usr/bin/env python3
"""arsenic-medicine audio: voice-over + ffmpeg-synthesized SFX, ambience and music (ducked under the voice).
Voice: assets/audio/arsenic-medicine.wav, placed at VO. Beats and scene starts come from assets/audio/cues.json,
written by scripts/build-video.mjs, so every sound lands on the same frame as its picture.
Output: assets/audio/mix.wav (stereo 48 kHz, -16 LUFS)."""
import json, os, subprocess, tempfile, hashlib
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUES = json.load(open(os.path.join(ROOT, "assets/audio/cues.json"), encoding="utf-8"))
VOICE = os.path.join(ROOT, "assets/audio/arsenic-medicine.wav")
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

hb = ev("sin(2*PI*(70*t-30*t*t))*exp(-16*t)", 0.3); S["heart"] = norm(np.concatenate([hb, np.zeros(int(0.06 * SR)), hb * 0.7]))
S["stamp"] = norm(ev("sin(2*PI*(90*t-60*t*t))*exp(-18*t)", 0.35) + 0.8 * noise("white", 0.35, "lowpass=f=1800", seed=41) * dec(0.35, 22))
S["click"] = norm(ev("0.7*sin(2*PI*2400*t)*exp(-60*t)+0.5*sin(2*PI*900*t)*exp(-40*t)", 0.12))
S["glass"] = norm(ev("0.5*sin(2*PI*2093*t)*exp(-9*t)+0.4*sin(2*PI*3136*t)*exp(-12*t)+0.25*sin(2*PI*4186*t)*exp(-16*t)", 0.7))

amb("pink", "lowpass=f=700,tremolo=f=0.2:d=0.4", 0, sc(2) + 0.2, -27, 31)                      # dark room
amb("pink", "bandpass=f=1200:width_type=h:w=1600,tremolo=f=0.5:d=0.5", sc(2) - 0.4, sc(5) + 0.2, -29, 32)  # shop murmur
bub = noise("white", sc(6) - sc(5) + 0.6, "bandpass=f=1400:width_type=h:w=900,tremolo=f=9:d=0.9", seed=42)
bub = norm(bub * env(len(bub), 0.5, 0.5), 0.5) * 10 ** (-30 / 20); put(L, bub, sc(5) - 0.4, 1); put(R, bub, sc(5) - 0.4, 1)  # lab bubbling
amb("white", "highpass=f=400,lowpass=f=2500,tremolo=f=0.15:d=0.7", sc(6) - 0.6, sc(7) + 0.2, -27, 43)   # winter wind
amb("brown", "lowpass=f=250", sc(7) - 0.6, sc(8) + 0.2, -25, 44)                                     # inside the blood
amb("pink", "bandpass=f=900:width_type=h:w=1400,tremolo=f=0.4:d=0.5", sc(8) - 0.4, TOTAL, -30, 45)

for i in range(2, 11): add("swoosh_up", sc(i) - OV - 0.05, -17)
# 1 hook
add("whoosh", 0.1, -20); add("boing", bt("s1.arz"), -15); add("pop", bt("s1.poison"), -16, -0.4)
add("whoosh", bt("s1.swap") - 0.2, -13); add("crack", bt("s1.swap"), -14); add("shimmer", bt("s1.swap"), -15); add("pop", bt("s1.cure"), -16, 0.4)
# 2 ancient
add("pop", bt("s2.yrs"), -16, 0.3); add("swoosh_up", bt("s2.scroll"), -18); add("shimmer", bt("s2.glow"), -18, 0.4)
add("pop", bt("s2.realgar"), -16, 0.3); add("boing", bt("s2.q"), -17)
# 3 1786
add("pop", bt("s3.fowler"), -16); add("glass", bt("s3.fowler") + 0.1, -18, 0.5); add("pop", bt("s3.century"), -16, 0.3)
# 4 1865: the chart draws on, then the side effects jolt
add("pop", bt("s4.y"), -16); add("whoosh", bt("s4.chart"), -17, 0.5); add("thud", bt("s4.chart") + 0.45, -20, 0.5)
add("fizz", bt("s4.better"), -24, 0.4); add("pop", bt("s4.better") + 0.3, -15, 0.4); add("pop", bt("s4.notcured") + 0.3, -15, 0.4)
add("thud", bt("s4.side"), -12); add("crack", bt("s4.side") + 0.05, -15); add("pop", bt("s4.side") + 0.1, -15, -0.2)
# 5 Ehrlich's lab: one blip per counter step, then the find
add("pop", bt("s5.lab"), -16)
n_steps = 13; stp = (bt("s5.found") - bt("s5.count")) / n_steps
for i in range(n_steps): add("blip", bt("s5.count") + i * stp, -21 + i * 0.4, -0.3 + 0.05 * i)
add("ting", bt("s5.found"), -13); add("shimmer", bt("s5.found"), -15); add("pop", bt("s5.syph"), -16)
add("pop", bt("s5.sal"), -15); add("pop", bt("s5.chemo"), -16); add("whoosh", bt("s5.pen") - 0.1, -15, 0.6); add("glass", bt("s5.pen") + 0.45, -17, 0.6); add("pop", bt("s5.pen") + 0.3, -16)
# 5 Harbin
add("pop", bt("s6.city"), -16); add("glass", bt("s6.jar"), -17, 0.6); add("pop", bt("s6.jar"), -17, 0.5)
add("ching", bt("s6.works"), -15); add("pop", bt("s6.works") + 0.2, -15); add("pop", bt("s6.apl"), -18)
# 6 inside the blood: a heartbeat until the cell grows up
t0 = sc(7) + 0.3
while t0 < bt("s7.grow") - 0.3: add("heart", t0, -15); t0 += 0.95
add("pop", bt("s7.sh"), -16); add("pop", bt("s7.young"), -16); add("click", bt("s7.lock"), -13); add("pop", bt("s7.lock"), -16)
for i in range(3): add("plink", bt("s7.as") + 0.55 + i * 0.18, -16, 0.2 * i - 0.2)
add("crunch", bt("s7.grab"), -16); add("riser", bt("s7.free") - 1.4, -19); add("shatter", bt("s7.free"), -14); add("click", bt("s7.free") + 0.1, -12)
add("thud", bt("s7.free") + 1.0, -18); add("shimmer", bt("s7.grow"), -13); add("ching", bt("s7.grow") + 0.2, -15); add("pop", bt("s7.grow") + 0.3, -15)
# 7 approval
add("whoosh", bt("s8.doc"), -16); add("stamp", bt("s8.stamp") + 0.35, -8); add("whoosh", bt("s8.atra"), -16, 0.6); add("glass", bt("s8.atra") + 0.5, -18, 0.6)
add("ching", bt("s8.nine"), -14); add("pop", bt("s8.nine") + 0.1, -14)
# 8 today
add("pop", bt("s9.title") + 0.1, -17); add("boom", bt("s9.shadow"), -18)
SLAM = bt("s9.slam") + 0.35
add("riser", SLAM - 1.4, -19); add("boom", SLAM, -7); add("pop", bt("s9.same"), -16); add("pop", bt("s9.know"), -15)
# 9 close
add("pop", bt("s10.t1") + 0.1, -18); add("boing", bt("s10.t1") + 0.3, -17); add("pop", bt("s10.warn"), -14); add("thud", bt("s10.warn") + 0.5, -18); add("pop", bt("s10.still"), -15)

# ---------------- music: 92 BPM, D minor for the poison years, C major for the cure ----------------
BPM = 92; beat = 60 / BPM
def pluck(f, d=0.5, k=7): return ev(f"(0.6*sin(2*PI*{f}*t)+0.25*sin(2*PI*{2*f}*t)+0.1*sin(2*PI*{3*f}*t))*exp(-{k}*t)", d)
def bell(f, d=1.2): return ev(f"(0.6*sin(2*PI*{f}*t)+0.3*sin(2*PI*{2.76*f}*t)*exp(-6*t)+0.15*sin(2*PI*{5.4*f}*t)*exp(-9*t))*exp(-3*t)", d)
def bass(f, d=0.45): return ev(f"(0.8*sin(2*PI*{f}*t)+0.2*sin(2*PI*{2*f}*t))*exp(-5*t)*(1-exp(-200*t))", d)
def pad(fs, d): x = np.sum([ev(f"sin(2*PI*{f}*t)+0.3*sin(2*PI*{f*2.003}*t)", d) for f in fs], axis=0); return x * env(len(x), 0.8, 0.8)
KICK = norm(ev("sin(2*PI*(50*t+90*exp(-30*t)))*exp(-9*t)", 0.35))
HAT = norm(noise("white", 0.06, "highpass=f=7000") * dec(0.06, 70))
SNAP = norm(noise("white", 0.12, "bandpass=f=1800:width_type=h:w=1500") * dec(0.12, 35))
mus = np.zeros(N)
MIN = [(73.42, [440.0, 587.33, 698.46]), (58.27, [466.16, 587.33, 698.46]), (98.0, [392.0, 466.16, 587.33]), (110.0, [440.0, 554.37, 659.25])]  # Dm Bb Gm A
MAJ = [(65.41, [523.25, 659.25, 783.99]), (98.0, [493.88, 587.33, 783.99]), (110.0, [440.0, 523.25, 659.25]), (87.31, [440.0, 523.25, 698.46])]  # C G Am F
mel = [0, 1, 2, 1, 2, 0, 1, 2]
def section(t0, t1, prog=MIN, kick=True, hats=False, snap=False, bassg=0.3, plk=0.18, oct=1, eighth_bass=False):
    t = t0; bar = 0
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
ANS = bt("s9.ans")
GROW = bt("s7.grow")
section(0.0, sc(2), kick=False, bassg=0.24, plk=0.14); put(mus, pad([73.42, 110.0, 146.83], sc(2) + 0.3), 0, 0.1)
section(sc(2), sc(3), bassg=0.24)
section(sc(3), sc(5), hats=True)
section(sc(5), sc(6), hats=True, snap=True, bassg=0.34, eighth_bass=True)
section(sc(6), sc(7), prog=MAJ, kick=False, bassg=0.22, plk=0.14); put(mus, pad([65.41, 98.0, 130.81], sc(7) - sc(6) + 0.3), sc(6), 0.11)
section(sc(7), GROW, kick=False, hats=True, bassg=0.22, plk=0.12); put(mus, pad([73.42, 110.0, 146.83], GROW - sc(7)), sc(7), 0.1)
section(GROW, sc(8), prog=MAJ, hats=True, bassg=0.28, oct=2, plk=0.12)
section(sc(8), sc(9), prog=MAJ, hats=True, snap=True, bassg=0.36, eighth_bass=True)
for i, f in enumerate([523.25, 659.25, 783.99, 1046.5]): put(mus, bell(f, 1.8), bt("s8.nine") + i * 0.25, 0.13)
section(sc(9), ANS, bassg=0.24, plk=0.13)          # the music stops on "คำตอบคือ…"
section(SLAM, sc(10), prog=MAJ, hats=True, snap=True, bassg=0.36, oct=2)
section(sc(10), TOTAL - 2.4, prog=MAJ, kick=False, bassg=0.2, plk=0.13); put(mus, pad([65.41, 98.0, 130.81], TOTAL - sc(10)), sc(10), 0.1)
for f in (261.63, 329.63, 392.0, 523.25): put(mus, pluck(f, 2.5, 1.4), TOTAL - 2.2, 0.16)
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
