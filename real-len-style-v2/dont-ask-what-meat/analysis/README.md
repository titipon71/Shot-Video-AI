# analysis/: ตัวเลขดิบจากการวิเคราะห์ "อย่าถามว่าเนื้ออะไร" (Real Lens)

ประกอบเอกสาร [../style_template_reallens_v2.md](../../style_template_reallens_v2.md)

- ทุกไฟล์**มีแต่เวลาและตัวเลข ไม่มีข้อความบท**
- เวลาเป็นวินาที นับจากต้นไฟล์ 44:21.7 (2,661.68 วิ)
- คอลัมน์ `ep` อิงรอยต่อตอนตาม chapters ของ YouTube (ตอน 10 เริ่มที่ 2389.97 วิ ทางเลือกอื่นคือ 2423.03 วิ ซึ่งเป็นจังหวะที่การ์ดขึ้น)
- วิเคราะห์เมื่อ 2026-12-18

## ไฟล์และคอลัมน์

### `episodes.csv` (1 แถวต่อตอน)

| คอลัมน์ | ความหมาย |
|---|---|
| `ep`, `chapter_title` | เลขตอน และชื่อตอนตาม chapters บน YouTube |
| `start_s`, `end_s`, `dur_s` | เวลาเริ่ม เวลาจบ และความยาวของตอน |
| `shots` | จำนวนช็อต (ตอน 1 นับรวมเฟรมเดียวที่ 0:00 ด้วย จึงได้ 65 ถ้าไม่นับจะเป็น 64) |
| `captions` | จำนวนซับ |
| `speech_pct` | % เวลาที่มีเสียงพูด (ตัดบรรทัดที่ช่วงหยุด ≥0.3 วิ) |
| `word_tokens` | จำนวน token จากระบบถอดเสียง |
| `bass_hits_strong_le-26dBFS`, `bass_hits_all_le-30dBFS` | จำนวนเบสกระแทกแบบแรง และแบบทั้งหมด |
| `pauses_ge1.5s` | จำนวนช่วงหยุดที่ยาวตั้งแต่ 1.5 วิ |
| `card_in_s`, `card_printed_s`, `card_stamp_s`, `card_gone_s` | จังหวะการ์ดใบเสร็จ: เริ่มพิมพ์ พิมพ์เสร็จ ประทับตรา และหายไป |
| `card_w_px`, `card_h_px`, `card_x0`, `card_y0` | ขนาดและมุมซ้ายบนของการ์ด ในกรอบภาพ 1440×810 |

### ไฟล์อื่น

| ไฟล์ | คอลัมน์ |
|---|---|
| `shots.csv` | `shot, start_s, end_s, dur_s, ep` · 791 แถว แถวแรกเป็นเฟรมเดียวที่ 0:00 (ตรวจจับจากกรอบ 16:9 เท่านั้น threshold 0.1) |
| `captions_timing.csv` | `cap, start_s, end_s, dur_s, ep` · ซับ 1,755 อัน ตรวจจากการเปลี่ยนพิกเซลในแถบซับ |
| `bass_hits.csv` | `t_s, peak_25-90Hz_dBFS, rise_dB_in_0.4s, sub_vs_100-300Hz_dB, ep` · 34 ครั้งที่พีค ≥ −30 dBFS<br>นิยาม: ขึ้น ≥8 dB และดังกว่าย่านเสียงพูด ≥10 dB |
| `pauses_ge1.5s.csv` | `pause_end_s, pause_s, ep` · ช่วงหยุดระหว่างบรรทัดเสียงที่ยาวตั้งแต่ 1.5 วิ (คำนวณจาก word timestamp) |
| `pacing_5min.csv` | `window, chars_per_s_overall, chars_per_s_speech_only, tokens_per_min, silence_pct` |
| `cards.json` | `timing` (เวลาเข้า พิมพ์ แกว่ง ประทับตรา fade และหายไป ของแต่ละตอน) และ `geometry_band_1440x810` (bbox, % ของกรอบ, เอียง, hex ของกระดาษ หมึก และตรายาง) |
| `channel_catalog_youtube.csv` | `video_id, published, length, views, likes, chapters, title` · คลิปยาว 48 คลิปของช่อง @real_lens1 ตามที่เห็นวันที่ 2026-12-18<br>ยอดวิวจะเปลี่ยนไปตามเวลา และไม่ได้เก็บคำอธิบายคลิปไว้ |

## ที่มา

- **ภาพ:** วิเคราะห์ด้วย ffmpeg 9 กับ python (numpy/scipy/PIL)
- **เสียง:** ใช้ `ebur128`, `silencedetect` และสเปกตรัมย่านความถี่
- **คำ:** ใช้ word timestamp จาก `../1964407014932299_transcript.json`
