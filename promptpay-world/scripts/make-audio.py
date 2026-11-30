#!/usr/bin/env python3
"""promptpay-world audio: voice-over + ffmpeg-synthesized SFX, ambience and music (ducked under the voice).
Voice: assets/audio/promptpay-world.wav, placed at VO. Beats and scene starts come from assets/audio/cues.json,
written by scripts/build-video.mjs, so every sound lands on the same frame as its picture.
Output: assets/audio/mix.wav (stereo 48 kHz, -16 LUFS)."""
import json, os, subprocess, tempfile, hashlib
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUES = json.load(open(os.path.join(ROOT, "assets/audio/cues.json"), encoding="utf-8"))
VOICE = os.path.join(ROOT, "assets/audio/promptpay-world.wav")
SR = 48000
TOTAL = float(CUES["total"]); VO = float(CUES["vo"]); OV = float(CUES["ov"])
SCN = CUES["scenes"]; B = CUES["beats"]
def sc(i): return float(SCN[f"s{i}"])
def bt(name): return float(B[name])
CACHE = os.path.join(tempfile.gettempdir(), "promptpay-sfx-cache"); os.makedirs(CACHE, exist_ok=True)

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


S["stamp"] = norm(ev("sin(2*PI*(90*t-60*t*t))*exp(-18*t)", 0.35) + 0.8 * noise("white", 0.35, "lowpass=f=1800", seed=41) * dec(0.35, 22))
S["click"] = norm(ev("0.7*sin(2*PI*2400*t)*exp(-60*t)+0.5*sin(2*PI*900*t)*exp(-40*t)", 0.12))
S["scan"] = norm(np.concatenate([ev("0.6*sin(2*PI*1568*t)*exp(-14*t)", 0.12), ev("0.6*sin(2*PI*2093*t)*exp(-6*t)+0.25*sin(2*PI*4186*t)*exp(-9*t)", 0.6)]))
S["sms"] = norm(np.concatenate([ev("0.5*sin(2*PI*1318*t)*lt(t,0.09)", 0.11), ev("0.5*sin(2*PI*1760*t)*lt(t,0.09)", 0.11), np.zeros(int(0.08 * SR)),
                                ev("0.5*sin(2*PI*1318*t)*lt(t,0.09)", 0.11), ev("0.5*sin(2*PI*1760*t)*lt(t,0.09)", 0.11)]))
S["beep2"] = norm(np.concatenate([ev("0.5*sin(2*PI*2000*t)*lt(t,0.1)", 0.14), ev("0.5*sin(2*PI*2000*t)*lt(t,0.1)", 0.14)]))
S["error"] = norm(ev("0.6*(sin(2*PI*180*t)+0.4*sin(2*PI*540*t)+0.2*sin(2*PI*900*t))*lt(t,0.32)*exp(-2*t)", 0.36))
S["scratch"] = norm(noise("white", 0.4, "bandpass=f=2200:width_type=h:w=1800", seed=43) * np.sin(np.pi * np.clip(tt(np.zeros(int(0.4 * SR))) / 0.4, 0, 1)))
hk = ev("0.5*(sin(2*PI*392*t)+sin(2*PI*494*t))*lt(t,0.16)", 0.2); S["honk"] = norm(np.concatenate([hk, np.zeros(int(0.06 * SR)), hk]))
pl = noise("pink", 1.6, "lowpass=f=1800,highpass=f=120", seed=44); t = tt(pl)
S["plane"] = norm(pl * np.sin(np.pi * np.clip(t / 1.6, 0, 1)) ** 2 + 0.25 * ev("sin(2*PI*(140*t+10*t*t))", 1.6) * np.sin(np.pi * np.clip(t / 1.6, 0, 1)) ** 2)

# ambience beds, one per place
amb("pink", "lowpass=f=900,tremolo=f=0.3:d=0.5", 0, sc(2) + 0.2, -28, 31)                                     # night street
tr = noise("brown", 9.0, "lowpass=f=300,tremolo=f=6:d=0.5", seed=45); tr = norm(tr * env(len(tr), 2.0, 2.5), 0.5) * 10 ** (-24 / 20)
put(L, tr * np.linspace(0.3, 1.0, len(tr)), 0.2, 1); put(R, tr * np.linspace(1.0, 0.3, len(tr)), 0.2, 1)        # skytrain passing right -> left
amb("pink", "bandpass=f=1100:width_type=h:w=1500,tremolo=f=0.5:d=0.5", sc(2) - 0.4, sc(3) + 0.2, -30, 32)     # Thai market
amb("pink", "bandpass=f=1400:width_type=h:w=1800,tremolo=f=0.8:d=0.6", sc(3) - 0.4, sc(4) + 0.2, -29, 33)     # Indian street
amb("pink", "bandpass=f=900:width_type=h:w=1200,tremolo=f=0.4:d=0.5", sc(4) - 0.4, sc(5) + 0.2, -30, 34)      # Chinese shop
amb("white", "highpass=f=500,lowpass=f=3000,tremolo=f=0.15:d=0.7", sc(5) - 0.4, sc(6) + 0.2, -31, 35)         # savanna wind
amb("pink", "lowpass=f=1200,tremolo=f=0.12:d=0.8", sc(6) - 0.4, sc(7) + 0.2, -26, 36)                         # waves
amb("brown", "lowpass=f=500,tremolo=f=0.2:d=0.4", sc(7) - 0.4, sc(8) + 0.2, -29, 37)                          # European night
amb("pink", "bandpass=f=700:width_type=h:w=1400,tremolo=f=0.3:d=0.4", sc(8) - 0.4, sc(9) + 0.2, -27, 38)      # city traffic
amb("pink", "lowpass=f=600,tremolo=f=0.1:d=0.6", sc(9) - 0.4, TOTAL, -31, 39)                                 # night sea

for i in range(2, 10): add("plane", sc(i) - OV - 0.25, -16, 0.5); add("whoosh", sc(i) - OV + 0.1, -19, -0.3)
for t in CUES["stamps"]: add("stamp", t + 0.28, -9, -0.6); add("pop", t + 0.3, -20, -0.6)
# 1 Bangkok
add("pop", bt("s1.t1") + 0.1, -18); add("pop", bt("s1.t1") + 0.45, -18); add("boing", bt("s1.guy"), -17)
add("scan", bt("s1.scan"), -11, 0.3); add("pop", bt("s1.scan") + 0.35, -16, 0.4); add("pop", bt("s1.rich"), -19)
add("boing", bt("s1.cant"), -15, 0.2); add("plane", bt("s1.fly") + 0.1, -12, 0.2)
# 2 Thailand
add("pop", bt("s2.pp"), -15, 0.2); add("pop", bt("s2.strip"), -16, 0.1); add("swoosh_up", bt("s2.phone") - 0.3, -17, 0.4)
add("ting", bt("s2.phone") + 0.5, -18, 0.4); add("scratch", bt("s2.strike"), -14, 0.1); add("ching", bt("s2.count"), -15, 0.4); add("pop", bt("s2.count"), -16, 0.4)
# 3 India
add("ting", bt("s3.upi"), -17, 0.3); add("pop", bt("s3.big"), -16); add("blip", bt("s3.barTH"), -16, 0.5)
add("riser", bt("s3.barIN") - 0.3, -18, 0.7); add("thud", bt("s3.barIN") + 0.9, -13, 0.7); add("pop", bt("s3.barIN") + 0.9, -16, 0.7); add("boing", bt("s3.ten"), -15)
# 4 China
add("pop", bt("s4.priv"), -16); add("pop", bt("s4.ali"), -15, 0.4); add("pop", bt("s4.wec"), -15, 0.6)
add("scan", bt("s4.nine") - 0.1, -15, 0.4); add("ching", bt("s4.nine") + 0.3, -15, 0.4)
# 5 Kenya
add("pop", bt("s5.bank"), -16); add("swoosh_up", bt("s5.phone") - 0.3, -17, 0.5); add("ting", bt("s5.mpesa"), -16, 0.4)
add("sms", bt("s5.mpesa") + 0.4, -12, 0.5); add("pop", bt("s5.y2007"), -16)
for i in range(4): add("click", bt("s5.keypad") + i * 0.12, -16, 0.5)
add("ching", bt("s5.forty"), -15, 0.4); add("pop", bt("s5.forty"), -16, 0.4)
# 6 Brazil
add("pop", bt("s6.central"), -16); add("pop", bt("s6.pix"), -14, 0.5); add("ting", bt("s6.pix") + 0.2, -17, 0.5)
add("riser", bt("s6.half") - 1.0, -20); add("shimmer", bt("s6.half") + 0.2, -15); add("pop", bt("s6.half") + 0.6, -16, 0.4)
# 7 Europe
for i in range(4): add("click", bt("s7.apps") - 0.6 + i * 0.35, -13, [0.3, -0.3, 0.4, -0.4][i])
add("pop", bt("s7.split"), -16)
for i in range(4): add("error", bt("s7.broken") + i * 0.18, -16 - i, [0.1, 0.4, 0.2, -0.3][i])
add("whoosh", bt("s7.wero") - 0.3, -14, 0.5); add("thud", bt("s7.wero") + 0.3, -16, 0.5); add("pop", bt("s7.y2024"), -16, 0.6); add("boing", bt("s7.few"), -17, 0.3)
# 8 USA
add("honk", sc(8) + 1.6, -20, 0.7); add("pop", bt("s8.card") - 0.2, -15, 0.5); add("beep2", bt("s8.card") + 0.3, -15, 0.5)
for i in range(3): add("whoosh", bt("s8.cards") + i * 0.22, -19, -0.5)
add("pop", bt("s8.two3"), -15, 0.3); add("ching", bt("s8.points"), -16, -0.3); add("pop", bt("s8.points"), -16, -0.3); add("pop", bt("s8.zelle") + 0.4, -16, 0.4)
# 9 home
add("plane", bt("s9.plane") - 0.2, -16, -0.4)
for i in range(7): add("stamp", bt("s9.diff") + 0.35 + i * 0.28 + 0.28, -14 - (i % 2), -0.6 + i * 0.2)
add("whoosh", bt("s9.news") - 0.2, -18); add("shimmer", bt("s9.qr"), -14); add("pop", bt("s9.scan"), -18)
for i, nm in enumerate(["links", "links", "links", "jp", "sg", "my", "vn", "vn"]):
    add("blip", bt(f"s9.{nm}") + [0, 0.4, 0.8, 0, 0, 0, 0, 0.5][i] + 0.35, -15, -0.4 + i * 0.1)
add("pop", bt("s9.ask"), -15, 0.4); add("boing", bt("s9.cmt"), -18)

# ---------------- music: a 104 BPM travel groove; each country gets its own lead and scale ----------------
BPM = 104; beat = 60 / BPM
def pluck(f, d=0.5, k=7): return ev(f"(0.6*sin(2*PI*{f}*t)+0.25*sin(2*PI*{2*f}*t)+0.1*sin(2*PI*{3*f}*t))*exp(-{k}*t)", d)
def bell(f, d=1.0): return ev(f"(0.6*sin(2*PI*{f}*t)+0.3*sin(2*PI*{2.76*f}*t)*exp(-6*t)+0.15*sin(2*PI*{5.4*f}*t)*exp(-9*t))*exp(-3*t)", d)
def marimba(f, d=0.4): return ev(f"(0.7*sin(2*PI*{f}*t)+0.2*sin(2*PI*{4*f}*t)*exp(-30*t))*exp(-9*t)", d)
def reed(f, d=0.4): return ev(f"(0.5*sin(2*PI*{f}*t)+0.3*sin(2*PI*{2*f}*t)+0.2*sin(2*PI*{3*f}*t)+0.12*sin(2*PI*{4*f}*t))*(1-exp(-40*t))*exp(-3*t)", d)
def sitar(f, d=0.6): return ev(f"(0.5*sin(2*PI*{f}*t+2*sin(2*PI*{f}*t)*exp(-4*t))+0.2*sin(2*PI*{2*f}*t))*exp(-5*t)", d)
def bass(f, d=0.4): return ev(f"(0.8*sin(2*PI*{f}*t)+0.2*sin(2*PI*{2*f}*t))*exp(-5*t)*(1-exp(-200*t))", d)
def pad(fs, d): x = np.sum([ev(f"sin(2*PI*{f}*t)+0.3*sin(2*PI*{f*2.003}*t)", d) for f in fs], axis=0); return x * env(len(x), 0.8, 0.8)
KICK = norm(ev("sin(2*PI*(50*t+90*exp(-30*t)))*exp(-9*t)", 0.35))
HAT = norm(noise("white", 0.06, "highpass=f=7000") * dec(0.06, 70))
SNAP = norm(noise("white", 0.12, "bandpass=f=1800:width_type=h:w=1500") * dec(0.12, 35))
SHAKER = norm(noise("white", 0.09, "highpass=f=4000") * np.sin(np.pi * np.clip(np.arange(int(0.09 * SR)) / SR / 0.09, 0, 1)))
mus = np.zeros(N)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
PROG = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]    # C G Am F
BLUES = [(48, [60, 64, 70]), (48, [60, 64, 70]), (41, [57, 63, 65]), (43, [59, 62, 65])]   # C7 C7 F7 G7
SCALES = {"major": [0, 2, 4, 7, 9, 12, 14, 16], "penta": [0, 2, 4, 7, 9, 12, 14, 16], "bhairav": [0, 1, 4, 5, 7, 8, 11, 12],
          "blues": [0, 3, 5, 6, 7, 10, 12, 15], "mixo": [0, 2, 4, 5, 7, 9, 10, 12]}
MEL = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 6, 5, 4, 2, 0]
def section(t0, t1, lead=pluck, scale="major", root=72, prog=PROG, kick=True, hats=True, snap=False, shaker=False, samba=False, bassg=0.28, lg=0.16, drone=False):
    t = t0; bar = 0
    if drone: put(mus, pad([hz(48), hz(55), hz(60)], t1 - t0 + 0.3), t0, 0.08)
    while t < t1 - 0.05:
        r, ch = prog[bar % len(prog)]
        for k in range(4):
            tb = t + k * beat
            if tb >= t1 - 0.05: continue
            if kick and (k in (0, 2) or (samba and k == 3)): put(mus, KICK, tb, 0.5)
            if samba: put(mus, KICK, tb + beat * 0.75, 0.25)
            if snap and k in (1, 3): put(mus, SNAP, tb, 0.22)
            if hats: put(mus, HAT, tb + beat / 2, 0.15)
            if shaker:
                for q in range(4): put(mus, SHAKER, tb + q * beat / 4, 0.08 if q % 2 else 0.12)
            put(mus, bass(hz(r)), tb, bassg)
            if k in (0, 2): put(mus, pad([hz(n) for n in ch], beat * 2), tb, 0.035)
            for h in (0, 1):
                step = MEL[(bar * 8 + k * 2 + h) % 16]
                if (bar + k + h) % 3 == 2: continue
                put(mus, lead(hz(root + SCALES[scale][step % len(SCALES[scale])])), tb + h * beat / 2, lg)
        t += 4 * beat; bar += 1
section(0.0, sc(2), lead=bell, scale="major", root=72, kick=False, hats=False, bassg=0.2, lg=0.1)
section(sc(2), sc(3), lead=bell, scale="penta", root=72, lg=0.11)                                   # Thailand: ranat-like bells
section(sc(3), sc(4), lead=sitar, scale="bhairav", root=67, drone=True, lg=0.13)                    # India: sitar over a drone
section(sc(4), sc(5), lead=lambda f: pluck(f, 0.4, 10), scale="penta", root=79, hats=False, snap=True, lg=0.14)  # China: guzheng-ish plucks
section(sc(5), sc(6), lead=marimba, scale="major", root=72, shaker=True, hats=False, lg=0.2)        # Kenya: marimba + shaker
section(sc(6), sc(7), lead=pluck, scale="mixo", root=72, samba=True, shaker=True, lg=0.13)          # Brazil: samba kick, shaker
section(sc(7), sc(8), lead=reed, scale="major", root=67, kick=True, hats=False, lg=0.1)             # Europe: accordion-ish reed
section(sc(8), sc(9), lead=lambda f: pluck(f, 0.5, 5), scale="blues", root=67, prog=BLUES, snap=True, bassg=0.32, lg=0.13)  # USA: blues
section(sc(9), TOTAL - 2.6, lead=bell, scale="major", root=72, snap=True, bassg=0.3, lg=0.12)       # home: the opening theme, fuller
for i, n in enumerate([72, 76, 79, 84]): put(mus, bell(hz(n), 2.2), TOTAL - 2.4 + i * 0.14, 0.14)
e = int(TOTAL * SR); fade = int(1.2 * SR); mus[e - fade:e] *= np.linspace(1, 0, fade); mus[e:] = 0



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
