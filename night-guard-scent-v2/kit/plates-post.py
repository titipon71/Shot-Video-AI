"""ครอบภาพที่ Edge ถ่ายมา แล้วบันทึกเป็น jpg/png · คู่ภาพ = แยกเฉพาะส่วนแสงที่ต่าง"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
def one(p):
    im = []
    for tiles in p["pngs"]:  # ต่อช่องที่แบ่งถ่ายกลับเป็นภาพเดียว
        full = Image.new("RGBA", (p["pw"], p["ph"]))
        for t in tiles: full.paste(Image.open(t["png"]).convert("RGBA").crop((0, 0, t["w"], t["h"])), (t["x"], t["y"]))
        im.append(full)
    if len(im) == 2:
        D, L = (np.asarray(i.convert("RGB"), np.float32) for i in im); d = np.abs(L - D).max(2)
        a = np.clip(d / 60, 0, 1); a[d < 1.5] = 0; s = np.maximum(a, 1e-3)[..., None]
        C = np.clip((L - D * (1 - s)) / s, 0, 255)
        Image.fromarray(np.dstack([C, a * 255]).round().astype(np.uint8), "RGBA").save(p["out"], compress_level=6)
    elif p["alpha"]: im[0].convert("RGBA").save(p["out"], compress_level=6)
    else: im[0].convert("RGB").save(p["out"], quality=91, subsampling=0)
with ThreadPoolExecutor(5) as ex: list(ex.map(one, json.load(open(sys.argv[1], encoding="utf-8"))))
