---
trigger: model_decision
description: >-
  Guidelines for choosing GPU vs CPU rendering in HyperFrames on this machine
  (--browser-gpu vs --no-browser-gpu, --gpu NVENC vs libx264, GTX 1650 4 GB VRAM
  worker limits, assemble.py extradata_hash compatibility, and gpu-choice.json
  maintenance). Activate whenever running, configuring, debugging, or scripting
  `hyperframes render` or updating video render scripts.
---

# HyperFrames GPU vs CPU Rendering Rule

HyperFrames มีสวิตช์ GPU แยกกัน **2 แกนที่เป็นอิสระต่อกัน** ห้ามสับสนหรือเหมารวมกัน:

1. **แกน A — Browser Frame Capture (`--browser-gpu` / `--no-browser-gpu`)**: คุมว่า Chrome ใช้ GPU (D3D11) หรือ CPU (SwiftShader) วาด DOM/SVG/Canvas/WebGL เป็นเฟรม (**กิน 85–95% ของเวลารวม**, ไม่มีผลต่อ `extradata_hash` ของไฟล์วิดีโอ)
2. **แกน B — Video Encoder (`--gpu` / default `libx264`)**: คุมว่า FFmpeg เข้ารหัสด้วย `h264_nvenc` หรือ CPU `libx264` (**กิน ~0.1–11% ของเวลารวม** เมื่อใช้ 3 workers, **เปลี่ยน `extradata_hash` ของสตรีมภาพ**)

ข้อมูลอ้างอิงจากเครื่องพัฒนาหลัก: Intel i5-9300H (4C/8T) · RAM 32 GB · **NVIDIA GeForce GTX 1650 (4 GB VRAM)**

---

## 1. เลือก Browser GPU (`--browser-gpu`) vs Browser CPU (`--no-browser-gpu`)

### ใช้ `--browser-gpu` (Hardware GPU) เมื่อ:
- เรนเดอร์บน Windows host ที่มี GTX 1650 สำหรับงานปกติทุกชนิด โดยเฉพาะโปรเจกต์ที่มี **SVG ซับซ้อน, plate ความละเอียดสูง, หมอก/เบลอ (`feGaussianBlur`), CSS filter, Canvas หรือ WebGL/3D**
  - ผลวัดจริง (`night-guard-scent-v2`, 1920×1080 30fps): GTX 1650 เร็วกว่า SwiftShader **1.3×–2.1×** (`7.24–7.51 fps` vs `5.09–5.76 fps`, ตอนหนักแบบ `ep05` ลดจาก ~19–20 นาทีเหลือ 9 นาที 15 วิ)
- ต้องการเปิดทางให้ `drawElement` fast capture ทำงานได้ (ถูกปิดทันทีหากตกไป `software gpu`)
- **กฎจำกัด Worker ตาม VRAM 4 GB (บังคับใช้บน GTX 1650)**:
  - ใช้ **`--workers 3`** เป็นค่ามาตรฐาน (sweet spot: VRAM peak ~3.2–3.6 / 4.0 GB และไม่แย่งคอร์บน CPU 4 คอร์แท้)
  - ลดเหลือ **`--workers 2`** เมื่อเครื่องเปิดแอปอื่นที่กิน VRAM อยู่แล้ว (>1.2 GB) หรือฉากหนักจน VRAM แตะ 4 GB
  - **ห้ามปล่อย `--workers auto`** ให้ขยายไป 4–6 workers เพราะจะทำให้ VRAM 4 GB ล้นไป shared RAM และเกิด CPU contention (ผลวัดจริง `ep03` ที่ 6 workers ช้ากว่า 3 workers และดันเวลา encode จาก `<1s` เป็น `1m 50s`)

### ใช้ `--no-browser-gpu` (CPU SwiftShader) เมื่อ:
- ต้องการผลลัพธ์ **byte-identical / pixel-deterministic** ข้ามเครื่อง หรือรัน `--docker --strict` (Docker ไม่รองรับ host Chrome GPU)
- ต้องเทียบ pixel-diff กับภาพอ้างอิงที่เรนเดอร์ด้วย SwiftShader
- การ์ดจอถูกใช้งานหนักโดยงานอื่นอยู่ (เช่น เกม, AI/ML model หรือโปรแกรมกราฟิกที่กิน VRAM เกิน ~2 GB)
- พบ rendering artifact, flicker หรือ crash เฉพาะบน D3D11/driver ของ GPU
- รันในสภาพแวดล้อม headless / CI / server ที่ไม่มี hardware GPU

---

## 2. เลือก Video Encoder GPU (`--gpu` NVENC) vs CPU (`libx264` default)

### ใช้ CPU `libx264` (ไม่ใส่ `--gpu` — ค่าเริ่มต้นที่แนะนำ) เมื่อ:
- เรนเดอร์ฉบับส่งจริง (`--quality looks` หรือ `delivery`) ที่ต้องการคุณภาพต่อบิตเรตดีที่สุด
- เรนเดอร์ซีรีส์หลายตอนที่ต้องนำมาต่อแบบไม่เข้ารหัสใหม่ (`ffmpeg -c:v copy` เช่น `scripts/assemble.py`) โดยเฉพาะเมื่อมีตอนอื่นที่เรนเดอร์ด้วย `libx264` ไปแล้ว
  - **ห้ามผสม `--gpu` (`h264_nvenc`) กับ `libx264` ในเรื่องเดียวกันเด็ดขาด** เพราะ `extradata_hash` จะไม่ตรงกันและต่อแบบ `-c:v copy` ไม่ได้
  - หมายเหตุ: `--browser-gpu` (โดยไม่ใส่ `--gpu`) ยังคงใช้ `libx264` จึงให้ `extradata_hash` ตรงกับตอนที่เรนเดอร์ด้วย SwiftShader 100% และต่อร่วมกันได้
- เรนเดอร์ฟอร์แมตที่ NVENC ไม่รองรับหรือไม่เหมาะ: `--format hls` (CLI ปฏิเสธ `--gpu`), `--format webm` / `mov` (alpha transparency), `--format gif`, `--format png-sequence`
- งานที่คอขวดอยู่ที่ Chrome capture และเวลา `encode` บน CPU แค่ไม่กี่วินาที (`<1–15s`) ซึ่งเปิด `--gpu` แทบไม่ช่วยลดเวลารวม

### ใช้ `--gpu` (`h264_nvenc`) เมื่อ:
- เรนเดอร์ฉบับร่าง (`--quality draft`) คลิปเดี่ยวเพื่อดูเร็วๆ โดยไม่ได้เอาไปต่อ `-c:v copy` กับไฟล์ `libx264`
- เรนเดอร์คลิปยาวมาก / 60fps / 4K ที่ขั้น `encode` บน CPU กินเวลาหลายนาที และหากเป็นงานหลายตอนต้องใช้ `--gpu` เหมือนกันครบทุกตอนตั้งแต่ตอนแรก

---

## 3. กฎดูแล `C:\Users\user\.hyperframes\gpu-choice.json`

- Auto-calibration ของ HyperFrames สุ่มวัดแค่ **5 เฟรมกระโดดข้ามช็อต** แล้วตัดสินด้วย `p95` (= ค่าช้าสุดเฟรมเดียว) ซึ่งทำให้ GTX 1650 มักแพ้เพราะ spike ตอนอัปโหลด plate ใหญ่ข้ามช็อต และถูกบันทึกล็อกเป็น `"mode": "software"` ถาวรใน `C:\Users\user\.hyperframes\gpu-choice.json`
- ไฟล์นี้ผูกกับ `key` = `<hyperframesVersion> | <GPU renderer> | <driver>` — **ทุกครั้งที่อัปเกรด HyperFrames หรืออัปเดตไดรเวอร์ NVIDIA** ไฟล์จะถูกรีเซ็ตและวัดใหม่ ซึ่งอาจแบน GTX 1650 ซ้ำอีก
- **วิธีปฏิบัติ**:
  1. ระบุ `--browser-gpu --workers 3` ในคำสั่งเรนเดอร์ (หรือ `package.json`) เสมอเพื่อไม่ให้พึ่ง `gpu-choice.json` เพียงอย่างเดียว
  2. อ่านบรรทัดสรุปที่ 2 หลังเรนเดอร์ทุกครั้ง: หากขึ้น `software gpu` ทั้งที่ตั้งใจใช้ GPU ให้ตรวจ `C:\Users\user\.hyperframes\gpu-choice.json` (เปลี่ยน `"mode"` เป็น `"hardware"` โดยคง `"key"` เดิมตรงตัว) หรือตรวจสอบว่าใส่ `--browser-gpu` แล้ว

---

## 4. คำสั่งแนะนำ (Quick Presets)

| สถานการณ์ | คำสั่ง |
|---|---|
| **มาตรฐาน / Delivery / ต่อตอน `assemble.py`** | `npx hyperframes render -o renders/<out>.mp4 -f 30 --browser-gpu --workers 3` |
| **VRAM ว่างน้อย / ฉากหนักมาก** | `npx hyperframes render -o renders/<out>.mp4 -f 30 --browser-gpu --workers 2` |
| **Draft คลิปเดี่ยวเร็วสุด (ไม่ต่อกับ `libx264`)** | `npx hyperframes render -o renders/<out>.mp4 -f 30 --quality draft --browser-gpu --gpu --workers 3` |
| **Deterministic / Docker / เทียบพิกเซล** | `npx hyperframes render -o renders/<out>.mp4 -f 30 --no-browser-gpu --workers 3` (หรือ `--docker --strict`) |
