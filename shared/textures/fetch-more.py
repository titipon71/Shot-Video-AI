"""โหลดพื้นผิว CC0 จาก Poly Haven เพิ่ม แล้วทำเป็นแผ่นเทากลาง (ค่าเฉลี่ย 128) ขนาด 1024 ต่อกันได้ไร้รอย
ใช้คู่กับ mix-blend-mode: overlay / soft-light เหมือนแผ่นเดิมในโฟลเดอร์นี้ · รัน: python shared/textures/fetch-more.py"""
import json, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SET = [("asphalt", "asphalt_02", "ถนน"), ("roof_tiles", "clay_roof_tiles_02", "กระเบื้องหลังคา"), ("plaster_clean", "painted_plaster_wall", "ผนังบ้านทาสี"), ("concrete", "concrete_floor_worn_001", "ทางเท้า รั้วปูน"),
       ("brick", "brick_wall_006", "กำแพงอิฐ"), ("wood_table", "wood_table_001", "โต๊ะ เฟอร์นิเจอร์"), ("wood_floor", "laminate_floor_02", "พื้นไม้ในบ้าน"), ("denim", "denim_fabric", "ผ้าหนา เครื่องแบบ"),
       ("velvet", "velour_velvet", "ผ้าม่าน"), ("hessian", "hessian_230", "ผ้าทอหยาบ"), ("book_cloth", "book_pattern", "ปกสมุด"), ("leaves", "leafy_grass", "พุ่มไม้"), ("bark", "bark_brown_02", "เปลือกไม้"),
       ("corrugated", "corrugated_iron", "สังกะสี ประตูเหล็ก"), ("leather", "brown_leather", "หนัง")]
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "CC0TextureFetcher/1.0"}), timeout=60) as r: return r.read()
def one(a):
    name, asset, desc = a; out = os.path.join(HERE, name + ".jpg")
    if not os.path.exists(out):
        m = json.loads(get(f"https://api.polyhaven.com/files/{asset}")); d = m.get("Diffuse") or m.get("diffuse") or next(v for k, v in m.items() if "diff" in k.lower() or "col" in k.lower())
        im = np.asarray(Image.open(BytesIO(get(d["1k"]["jpg"]["url"]))).convert("L").resize((1024, 1024), Image.LANCZOS), np.float32)
        s = max(im.std(), 1); im = (im - im.mean()) * (min(46, max(26, s * 1.3)) / s) + 128
        Image.fromarray(np.clip(im, 14, 242).astype(np.uint8)).convert("RGB").save(out, quality=86, optimize=True)
    return f"- {name}.jpg: Poly Haven '{asset}' (CC0) — {desc} | https://polyhaven.com/a/{asset}"
if __name__ == "__main__":
    with ThreadPoolExecutor(5) as ex: lines = list(ex.map(one, SET))
    p = os.path.join(HERE, "CREDITS_CC0.txt"); t = open(p, encoding="utf-8").read()
    new = [l for l in lines if l.split(":")[0] not in t]
    if new: open(p, "a", encoding="utf-8").write("\n".join(new) + "\n")
    print("\n".join(lines))
