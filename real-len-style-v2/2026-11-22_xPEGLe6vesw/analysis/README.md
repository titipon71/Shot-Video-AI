# analysis/: ตัวเลขดิบจากการวิเคราะห์ "เขื่อนจะแตกในอีก 24 ชั่วโมง แต่ไม่มีใครเชื่อผม | 24 ชั่วโมงก่อนเขื่อนแตก (หนังเต็มเรื่อง)" (Real Lens)

ประกอบเอกสาร [../style_template.md](../style_template.md)

- ทุกไฟล์มีแต่เวลาและตัวเลข ไม่มีข้อความบท
- เวลาเป็นวินาที นับจากต้นไฟล์ 31:40.0 (1899.996 วิ)
- รอยต่อตอน: chapters ของ YouTube
- วิเคราะห์เมื่อ 2026-12-24 ด้วยสคริปต์ของ skill video-style-reference

| ไฟล์ | คอลัมน์และรายละเอียด |
|---|---|
| `shots.csv` | `shot, start_s, end_s, dur_s, score, ep` · 575 ช็อต · scene score ทั้งเฟรม 16:9 threshold 0.1 |
| `camera.csv` | `shot, start_s, dur_s, zoom_pct_per_s, pan_x_pct_per_s, pan_y_pct_per_s, ncc, ok, ep` · ค่าบวกคือ push-in |
| `captions_timing.csv` | `cap, start_s, end_s, dur_s, ep` · 1223 อัน · ตรวจจากพิกเซลในแถบซับ ±0.2 วิ |
| `pacing_windows.csv` | `window_start_s, window_end_s, chars_per_s_overall, chars_per_s_speech_only, tokens_per_min, silence_pct, pauses_ge1.5s` |
| `pauses_ge1.5s.csv` | `pause_end_s, pause_s, ep` · 54 จุด |
| `bass_hits.csv` | `t_s, peak_25-90Hz_dbfs, rise_db_in_0.4s, sub_minus_100-300Hz_db, strong, ep` |
| `silences.csv` | `start_s, end_s, dur_s, ep` · silencedetect −35 dB / 0.6 วิ |
| `palette.json`, `palette_windows.csv` | ชุดสี k-means และความสว่าง/ความอิ่ม/โทนอุ่น/โทนมืดรายช่วง |
| `episodes.csv` | ตัวเลขรายตอน (มีชื่อตอนที่เป็นข้อมูลสาธารณะ) |
| `summary_*.json` | ค่าสรุปของแต่ละสคริปต์ · `summary_all.json` รวมทั้งหมด |
