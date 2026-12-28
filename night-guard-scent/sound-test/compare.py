"""คลิปเทียบ: ฉากเดียวกันสองรอบ เสียงเดิมก่อน แล้วเสียงใหม่ · รันจากโฟลเดอร์เรื่อง"""
import subprocess, os, tempfile
from concurrent.futures import ThreadPoolExecutor
SEG = [("ซอยกลางคืน", 0, 10.32), ("หน้าป้อมกลางวัน", 18.32, 25.86), ("ย่องเข้าบ้าน", 43.28, 54.14), ("กุญแจกับแก้วน้ำ", 93.28, 97.76), ("รองเท้าแตะแก้ว", 101.32, 107.8)]
D = tempfile.mkdtemp(); V = "ep01/renders/ep01-detail.mp4"; AU = {"เสียงเดิม": "sound-test/mix-synth.wav", "เสียงใหม่": "ep01/assets/audio/mix.wav"}
def one(j):
    i, (name, a, b), lab = j; d = b - a; o = f"{D}/{i:02d}.mp4"; t = f"cmp{i:02d}.txt"; open(os.path.join(D, t), "w", encoding="utf-8").write(f"{i // 2 + 1}/{len(SEG)} {name}  |  {lab}")
    col = "0x555555" if lab == "เสียงเดิม" else "0xC2410C"; tf = os.path.join(D, t).replace("\\", "/").replace(":", "\\:")
    vf = f"scale=1280:720,drawtext=fontfile=ep01/assets/fonts/Kanit-Bold.ttf:textfile='{tf}':fontsize=30:fontcolor=white:box=1:boxcolor={col}:boxborderw=14:x=36:y=34,tpad=stop_mode=clone:stop_duration=0.5"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a}", "-t", f"{d}", "-i", V, "-ss", f"{a}", "-t", f"{d}", "-i", AU[lab], "-vf", vf, "-af", f"afade=t=in:d=0.03,afade=t=out:st={d - .12}:d=0.12,apad=pad_dur=0.5", "-t", f"{d + .5}", "-r", "30", "-c:v", "libx264", "-threads", "3", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", o], check=True); return o
J = [(k * 2 + n, s, lab) for k, s in enumerate(SEG) for n, lab in enumerate(AU)]
with ThreadPoolExecutor(3) as ex: O = list(ex.map(one, J))
open(f"{D}/l.txt", "w").write("".join(f"file '{o}'\n".replace("\\", "/") for o in O))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{D}/l.txt", "-c", "copy", "-movflags", "+faststart", "sound-test/compare.mp4"], check=True)
