"""โหลดเสียง CC0 สำหรับตัวอย่างเทียบ: ตรวจสัญญาบนหน้าเสียงทุกไฟล์ก่อน แล้วจดที่มาลง CREDITS.md
Freesound = ไฟล์ตัวอย่างฟัง (mp3) เพราะต้นฉบับต้องล็อกอิน · BigSoundBank = WAV ต้นฉบับ"""
import subprocess, re, html, os, sys
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(H, "src"); UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140"
FS = {"night": [248103, 637083, 333221, 197211], "day": [149935, 366890], "car": [237337, 237336], "door": [125957, 219492], "creak": [802595, 506665, 406620, 164523], "breath": [207116],
      "sandal": [419169, 268872, 452865], "keys": [235614, 267711, 390324], "curtain": [521218, 180687, 51139], "buzz": [369839, 349483], "cash": [538771, 40952, 18623], "cloth": [320144, 334219, 19291, 128233],
      "drawer": [486081, 360949], "switch": [440499, 390327, 278205, 404049], "paper": [464302, 352914, 509878, 377086, 211246], "flip": [136778, 397548, 457767, 346835], "pen": [234016, 499189, 173081],
      "stroke": [428338, 377124, 351145], "spray": [212178, 235621, 536407], "glass": [331646, 184285, 610391, 766150], "book": [387929, 836521], "bookshut": [235588, 156927], "shoe": [154763, 429129],
      "bulb": [881763, 661726, 143915], "whisper": [193812, 175944], "ping": [760369, 879790], "room": [784208, 784209, 451918]}
BSB = {"door": [1703, 306], "book": [1410], "drawer": [1499], "flip": [493]}
def curl(*a): return subprocess.run(["curl", "-sL", "-m", "40", "-A", UA, *a], capture_output=True).stdout
def fs(kind, i):
    s = curl(f"https://freesound.org/s/{i}/").decode("utf-8", "replace")
    if "creativecommons.org/publicdomain/zero/1.0" not in s: return f"ข้าม {i}: ไม่ใช่ CC0"
    u = re.search(r"https://cdn\.freesound\.org/previews/[^\"]*-hq\.mp3", s); t = re.search(r"<title>Freesound - ([^<]*)", s)
    if not u: return f"ข้าม {i}: ไม่มีไฟล์ตัวอย่าง"
    b = curl(u[0])
    if len(b) < 2000: return f"ข้าม {i}: โหลดไม่ได้"
    open(os.path.join(SRC, f"{kind}-{i}.mp3"), "wb").write(b); return (kind, f"{kind}-{i}.mp3", html.unescape(t[1]).strip(), f"https://freesound.org/s/{i}/")
def bsb(kind, i):
    s = curl(f"https://bigsoundbank.com/x-s{i:04d}.html").decode("utf-8", "replace")
    if "CC0 (public domain)" not in re.sub(r"<[^>]+>", "", s): return f"ข้าม BSB {i}: ไม่พบ CC0"
    b = curl("-d", f"format=wav&id={i:04d}", "https://bigsoundbank.com/download.php")
    if b[:4] != b"RIFF": return f"ข้าม BSB {i}: {b[:60]}"
    t = re.search(r"<title>([^<|—]*)", s); u = re.search(r"rel=['\"]canonical['\"] href=['\"]([^'\"]+)|href=['\"]([^'\"]+)['\"] rel=['\"]canonical", s)
    open(os.path.join(SRC, f"{kind}-bsb{i}.wav"), "wb").write(b); return (kind, f"{kind}-bsb{i}.wav", html.unescape(t[1]).strip() + " by Joseph SARDIN", (u and (u[1] or u[2])) or f"https://bigsoundbank.com/ (s{i:04d})")
jobs = [(fs, k, i) for k, v in FS.items() for i in v] + [(bsb, k, i) for k, v in BSB.items() for i in v]
with ThreadPoolExecutor(5) as ex: R = list(ex.map(lambda j: j[0](j[1], j[2]), jobs))
ok = [r for r in R if isinstance(r, tuple)]; print(*[r for r in R if isinstance(r, str)], sep="\n"); print("ได้", len(ok), "จาก", len(jobs))
open(os.path.join(H, "CREDITS.md"), "w", encoding="utf-8").write("# ที่มาของเสียงทดลอง (CC0 ทุกไฟล์ ตรวจจากหน้าเสียงตอนโหลด 27 ธ.ค. 2026)\n\n| ใช้เป็น | ไฟล์ | ชื่อ | ลิงก์ |\n|---|---|---|---|\n" + "\n".join("| " + " | ".join(c.replace("|", "/") for c in r) + " |" for r in ok) + "\n")
