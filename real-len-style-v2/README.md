# real-len-style-v2: ref สไตล์ Real Lens v2 ("Rule-Bound Serial Story")

- เอกสารสไตล์ที่ใช้ร่วมกันทุกเรื่อง: [style_template_reallens_v2.md](style_template_reallens_v2.md) อยู่ที่ระดับบนสุด เพราะโปรเจกต์อื่นลิงก์มาที่ path นี้
- ref ของแต่ละเรื่องแยก **1 โฟลเดอร์ต่อ 1 เรื่อง**

| โฟลเดอร์ | เรื่อง |
|---|---|
| [dont-ask-what-meat/](dont-ask-what-meat/) | "อย่าถามว่าเนื้ออะไร ร้านตามสั่งตีสาม" · 10 ตอน · 44:21.7 (เรื่องหลักที่ template ถอดมา) |

## โครงต่อเรื่อง

```
<slug>/                      # ชื่อสั้นภาษาอังกฤษ
  <video-id>.mp4             # ไม่ commit (.gitignore)
  <video-id>.mp3             # ไม่ commit (.gitignore)
  <video-id>_transcript.json
  analysis/                  # ตัวเลขดิบ มีแต่เวลาและตัวเลข ไม่มีข้อความบท
  ref_frames/
  notes.md                   # ที่มา (URL, วันที่ลง, ความยาว, จำนวนตอน) และจุดที่ต่างจากเรื่องหลัก
```

- ไฟล์เสียงและวิดีโอต้นทาง (mp4, mp3, m4a, wav, webm, mkv) ทุกระดับใต้ `real-len-style-v2/` ถูก `.gitignore` กันไว้แล้ว
- เพิ่มเรื่องใหม่แล้วให้เพิ่มแถวในตารางข้างบน
- ใช้ข้อตกลงเรื่องบทเดียวกับเรื่องหลัก คือ**ไม่คัดบทเต็ม** สรุปความพร้อม timestamp แทน
