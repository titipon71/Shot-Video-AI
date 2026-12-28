# analysis/: ตัวเลขดิบจากการวิเคราะห์ "นอกใจ วันโลกล่ม" (Real Lens)

ประกอบเอกสาร [../../style_template_reallens_10m_hud.md](../../style_template_reallens_10m_hud.md)

- ทุกไฟล์**มีแต่เวลาและตัวเลข ไม่มีข้อความบท** (ยกเว้นชื่อตอนสาธารณะใน `episodes.csv` และ `summary_all.json`)
- เวลาเป็นวินาที นับจากต้นไฟล์ `10:24.2` (`624.222` วิ)
- คอลัมน์ `ep` อิงรอยต่อตอนทั้ง 5 ตอนตาม chapters ของ YouTube (`0, 125, 248, 370, 495` วิ) ซึ่งตรงกับจุดสิ้นสุดของการ์ดคั่นตอนในภาพ (±0.8 วิ)
- วิเคราะห์เมื่อ `2026-12-22` ด้วยสคริปต์ของ skill `video-style-reference`

## ไฟล์และคอลัมน์

| ไฟล์ | คอลัมน์และรายละเอียด |
|---|---|
| `episodes.csv` | `ep, chapter_title, start_s, end_s, dur_s, shots, median_shot_s, captions, speech_pct, chars_per_s, pauses_ge1.5s, bass_hits` · ตัวเลขสรุปรายตอนครบ 5 ตอน |
| `shots.csv` | `shot, start_s, end_s, dur_s, score, ep` · 283 ช็อต (282 จุดตัด) ตรวจจับเต็มกรอบ 16:9 ที่ scene score threshold `0.1` ห่างกันอย่างน้อย `0.3` วิ |
| `camera.csv` | `shot, start_s, dur_s, zoom_pct_per_s, pan_x_pct_per_s, pan_y_pct_per_s, ncc, ok, ep` · 211 ช็อตที่ยาวพอวัด (193 ช็อตจับคู่ผ่านเกณฑ์ `ncc >= 0.5`) |
| `captions_timing.csv` | `cap, start_s, end_s, dur_s, ep` · ซับ 523 อัน ตรวจจากการเปลี่ยนพิกเซลขาวขอบมืดในแถบซับ (`y = 926..990 px`) ที่ 5 fps (±0.2 วิ) |
| `pacing_windows.csv` | `window_start_s, window_end_s, chars_per_s_overall, chars_per_s_speech_only, tokens_per_min, silence_pct, pauses_ge1.5s` · รายช่วง 60 วินาที |
| `pauses_ge1.5s.csv` | `pause_end_s, pause_s, ep` · ช่วงหยุดระหว่างคำ/บรรทัดที่ยาวตั้งแต่ 1.5 วิ (รวม 5 จุด) |
| `bass_hits.csv` | `t_s, peak_25-90Hz_dbfs, rise_db_in_0.4s, sub_minus_100-300Hz_db, strong, ep` · เบสกระแทก 3 จุดที่พีค ≥ −30 dBFS (แรง 2 จุด ≥ −26 dBFS) |
| `silences.csv` | `start_s, end_s, dur_s, ep` · ช่วงเงียบรวมทั้งแทร็กเสียง (`silencedetect` −35 dB / ≥ 0.6 วิ รวม 7 ช่วง) |
| `palette.json` | ชุดสีหลัก 10 คลัสเตอร์ (k-means บนเฟรม 1 fps ตัดแถบซับออก), สีเด่น (accents) 6 สี และค่าเฉลี่ยความสว่าง/ความอิ่มสี/โทนอุ่น/โทนมืด |
| `palette_windows.csv` | `window_start_s, window_end_s, mean_value, mean_saturation, warm_share, dark_share` · เกรดสีและความมืดรายช่วง 60 วินาที |
| `summary_*.json` | ค่าสถิติสรุปแยกตามสคริปต์ (`summary_shots.json`, `summary_camera.json`, `summary_captions.json`, `summary_speech.json`, `summary_audio.json`) และ `summary_all.json` ที่รวมทั้งหมดไว้ในไฟล์เดียว |
