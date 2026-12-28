"""ทำพื้นผิวพื้นดินแบบมีเปอร์สเปกทีฟ (เทากลาง ใช้กับ overlay) จาก shared/textures · python kit/bake-ground.py"""
import os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
HERE = os.path.dirname(os.path.abspath(__file__)); TX = os.path.join(HERE, "../../shared/textures")
def ground(tex, out, w, h, off, near, focal=1100, cx=0.5, rot=False, k=1.5):
    """w×h พิกเซลของพื้นใต้เส้นขอบฟ้า · off = ระยะจากเส้นขอบฟ้าถึงขอบบน · near = ความกว้างหนึ่งแผ่นที่ขอบล่าง"""
    t = np.asarray(Image.open(os.path.join(TX, tex + ".jpg")).convert("L"), np.float32)
    if rot: t = t.T
    n = t.shape[0]; lv = [t] + [gaussian_filter(t, 0.55 * 2 ** i, mode="wrap") for i in range(1, 8)]
    W, H = int(w * k), int(h * k); y, x = np.mgrid[0:H, 0:W].astype(np.float32); d = y / k + off; b = h + off
    u = (x / k - w * cx) * b / d / near; v = focal * b / d / near
    fp = np.log2(np.maximum(focal * b / d ** 2 / near * n / k, 1.0)); acc = np.zeros((H, W), np.float32)
    for i, l in enumerate(lv):
        m = np.clip(1 - np.abs(np.minimum(fp, len(lv) - 1) - i), 0, 1)
        if m.max() > 0: acc += m * map_coordinates(l, [(v * n) % n, (u * n) % n], order=1, mode="grid-wrap")
    Image.fromarray(np.clip((acc - 128) * 1.15 + 128, 0, 255).astype(np.uint8)).convert("RGB").save(os.path.join(HERE, "tex", out + ".jpg"), quality=90)
ground("asphalt", "road", 1920, 580, 1, 1150)            # ซอย
ground("concrete", "pavement", 1920, 580, 1, 760)        # ลานสองข้างซอย
ground("asphalt", "yard", 1920, 270, 260, 900)           # ถนนหน้าป้อมและหน้ารั้ว
ground("concrete", "walk", 1920, 160, 160, 620)          # ทางเท้าหน้าป้อม
ground("wood_floor", "floor", 1920, 280, 230, 900)       # พื้นไม้ในบ้าน
ground("wood_floor", "floorclose", 1920, 520, 260, 1700) # พื้นไม้มุมใกล้
print(os.listdir(os.path.join(HERE, "tex")))

# พื้นกระดาษของการ์ดบนจอ (สีกระดาษ + เนื้อกระดาษ + คราบจาง) ต่อขอบได้
def card_paper():
    from PIL import Image
    import numpy as np
    here = os.path.dirname(os.path.abspath(__file__)); tx = os.path.join(here, "..", "..", "shared", "textures")
    load = lambda n: np.asarray(Image.open(os.path.join(tx, n)).convert("L").resize((512, 512)), float) / 128 - 1
    base = np.array([244, 236, 214], float); m = 1 + 0.16 * load("paper_grain.png") + 0.1 * load("plaster_clean.jpg")
    Image.fromarray(np.clip(base * m[..., None], 0, 255).astype("uint8")).save(os.path.join(here, "tex", "card-paper.jpg"), quality=90)
card_paper()
