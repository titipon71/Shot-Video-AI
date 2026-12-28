# hud-serial-kit

ชุดคอมโพเนนต์มาตรฐานสำหรับสไตล์ **"Crisis-Dilemma HUD Serial"** อ้างอิงสเปกจาก [`real-len-style-v2/style_template_reallens_10m_hud.md`](../../real-len-style-v2/style_template_reallens_10m_hud.md) (หัวข้อ 8, 9, 10 และ 15.2)

## คอมโพเนนต์ในชุด

- `creamRuleCard()` (`cream-rule-card.mjs`) — การ์ดกฎเอาชีวิตรอดพื้นครีม `#EAE4D6` แถบแดง แคปซูลดำ แอนิเมชันเข้า 2 จังหวะ
- `creamTimeCard()` (`cream-time-card.mjs`) — การ์ดวันและเวลา แคปซูลทอง `#E0AC40` ตัวเลขเวลา `46px` และแถบความคืบหน้า
- `creamStatusCard()` (`cream-status-card.mjs`) — การ์ดสถานะ/ทรัพยากร/หลักฐาน จุดไฟ 5 สี พร้อมตัวเลขพลิกอัปเดตสด (`199 → 200`)
- `blueprintMap()` (`blueprint-map.mjs`) — ผังพิมพ์เขียว `#0C192E` ทั้งแบบตัดขวางลำเรือ 4 โซน + สเกลความลึก `0m → -180m` และแบบแถบตั้งชิดซ้าย
- `countdownFlowchart()` & `alertTicker()` (`countdown-flowchart.mjs`) — แผนภาพ 3 ขั้นตอนเปิดเรียงซ้ายไปขวา + นาฬิกาดิจิทัลนับถอยหลังสด
- `toolViewfinder()` (`tool-viewfinder.mjs`) — อินเทอร์เฟซจอแท็บเล็ตตรวจเช็กวิศวกรรม แฟลชขาว และหน้าจอ Playback หลักฐาน
- `audioWaveformCard()`, `callBanner()`, `flashbackFrame()`, `peepholeMask()`, `floatingSfx()` (`audio-waveform-card.mjs`) — คลื่นเสียงริงโทนขยับสด แบนเนอร์สายโทร กรอบย้อนอดีต ช่องตาแมวประตูเหล็ก และตัวอักษรเสียงประกอบ
- `blackEpBumper()` (`black-ep-bumper.mjs`) — การ์ดพื้นดำ `#05080F` คั่นจบตอน เฟดขึ้นไล่ 5 ชั้น
- `vignetteHtml()` (`vignette-overlay.mjs`) — เลเยอร์ Radial Dark Vignette 4 โหมด (`normal`, `dark_spot`, `red_alert`, `harsh_white`)
- `animateCameraJs()` (`camera.mjs`) — กล้อง `push` (`+2.8%/วิ`), `strong_push` (`+11%/วิ`), `pull` (`-2.0%/วิ`) และ `still`
- `buildCaptionsComposition()` (`captions.mjs`) — ซับบรรทัดเดียว `100%` ที่ `y = 88.7%` ฟอนต์ไม่มีหัวตัวหนา สีขาวขอบดำบาง
