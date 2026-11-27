// สารหนูในแม่น้ำ หายไปปีไหน? — 9-panel storyboard (draft v1).
// Builds storyboard/storyboard.html (sheet) + storyboard/frames/scene-NN.html (one full-size panel each),
// then screenshots them with headless Chrome/Edge to renders/storyboard.png and renders/frames/scene-NN.png.
// Fonts are served from ../bang-dubai/assets/fonts (repo root is the web root).
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, rmSync } from "node:fs";
import { extname, join } from "node:path";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { proj, repo, C, T, title, sticker, subtitle, grain, stepper, arz, bank, underwater, rustFlake, fishXray, algae,
  smallFish, bubbles, sediment, groundwater, strata, cliff, DEFS } from "./draw.mjs";

const P = [];

// 1 · hook
P.push({
  svg: `${bank()}${title("ถ้าสารหนูหลุดลงแม่น้ำ", "มันจะหายไปปีไหน?", 190)}
  ${stepper(-1)}
  ${arz(640, 1560, 1.0, { mood: "curious", pose: "wave" })}
  ${sticker(800, 470, "นี่คือ อาร์ซ · สารหนู 1 อะตอม", { size: 38, rot: -4 })}
  ${subtitle(["ถ้าสารหนูหลุดลงไปในแม่น้ำ", "มันจะหายไปในปีไหนครับ"])}`,
  note: ["0–5 วิ · เปิด", "ริมแม่น้ำยามเย็น โรงงาน/เหมืองไกล ๆ ปล่อยน้ำทิ้งสีขุ่นลงแม่น้ำ อาร์ซโผล่มาโบกมือ stepper ยังว่าง", "คำถามเปิด · เสียงน้ำไหล"],
});

// 2 · day 1
P.push({
  svg: `${underwater({ surface: 300 })}
  <path d="M1080 150 L870 150" stroke="${C.ink}" stroke-width="64"/><path d="M1080 150 L870 150" stroke="${C.rust}" stroke-width="44"/>
  <rect x="850" y="112" width="40" height="76" rx="6" fill="${C.rust}" stroke="${C.ink}" stroke-width="7"/>
  <path d="M858 190 C840 260 820 330 760 520 C720 640 700 720 720 820 L980 820 C960 700 930 600 900 480 C880 380 880 280 880 190 Z" fill="#8a6a3c" opacity=".55"/>
  ${[[820, 360], [870, 470], [790, 560], [900, 640], [760, 700]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${C.lime}" stroke="${C.ink}" stroke-width="3"/>`).join("")}
  ${bubbles([[380, 420, 26], [430, 520, 16], [930, 900, 20], [300, 640, 12]])}
  ${stepper(0)}
  ${arz(640, 1600, 1.08, { mood: "happy", pose: "up", rot: -6 })}
  ${sticker(560, 420, "ไม่มีสี · ไม่มีกลิ่น", { size: 40, rot: 3 })}
  ${subtitle(["วันแรก อาร์ซหลุดลงแม่น้ำ", "มาพร้อมน้ำทิ้งจากเหมือง"])}`,
  note: ["5–12 วิ · วันแรก", "กล้องดำตามลงใต้น้ำ ท่อสนิมปล่อยน้ำขุ่นมีจุดเขียวเรืองแสง (สารหนู) อาร์ซกระโดดลงน้ำ", "เสียงตูม · ฟองน้ำ"],
});

// 3 · week 1
P.push({
  svg: `${underwater({ bed: 1620, murk: 0.16, seedN: 3 })}
  ${[[880, 520, 0.9, 20], [260, 560, 0.6, -40], [960, 1000, 0.7, 60], [400, 300, 0.5, 10], [980, 330, 0.55, -20]].map(([x, y, s, r]) =>
    `${rustFlake(x, y, s, r)}<path d="M${x} ${y - 70 * s} v-60" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>`).join("")}
  ${stepper(1)}
  ${arz(640, 1600, 1.08, { mood: "happy", pose: "hold", between: rustFlake(0, -96, 2.4, 6) })}
  ${sticker(900, 1560, "สนิมเหล็ก", { size: 40, bg: C.rustLt, rot: 5 })}
  <path d="M1000 640 v240" stroke="${C.paper}" stroke-width="10" stroke-linecap="round" marker-end="url(#arrowInk)"/>
  ${subtitle(["สารหนูชอบเกาะสนิมเหล็กมากมาก", "เกาะแน่น แล้วจมลงก้นแม่น้ำ"])}`,
  note: ["12–19 วิ · สัปดาห์ที่ 1", "น้ำขุ่นขึ้น เกล็ดสนิมเหล็กสีส้มลอยลง อาร์ซกอดเกล็ดสนิมแล้วค่อย ๆ จมสู่ก้นแม่น้ำ", "เสียงติ๊ด (แม่เหล็กดูด) · จมลง"],
});

// 4 · month 6
P.push({
  svg: `${underwater({ seedN: 4 })}${algae(10)}
  ${smallFish(900, 360, 0.9)}${smallFish(320, 300, 0.7, true)}${smallFish(980, 1700, 0.8, true)}
  ${fishXray()}
  ${stepper(2)}
  ${arz(600, 1480, 0.92, { v: "purple", mood: "curious", pose: "down" })}
  ${sticker(620, 330, "ร่างอินทรีย์ · พิษน้อยลง", { size: 40, bg: "#d2bcff", rot: -3 })}
  ${subtitle(["ในตัวปลา มันเปลี่ยนเป็นสารอินทรีย์", "พิษน้อยลง… แต่ยังไม่หายไปไหน"])}`,
  note: ["19–27 วิ · เดือนที่ 6", "สาหร่ายดูดสารหนูเข้าไป ปลากินต่อ ภาพเอกซเรย์ปลาตัวใหญ่ล้อมอาร์ซ อาร์ซเปลี่ยนเป็นสีม่วง", "เสียงงับ · ดนตรีเบาลง"],
});

// 5 · year 10
P.push({
  svg: `${sediment()}
  <g stroke="${C.red}" stroke-width="12" stroke-linecap="round" opacity=".85">${[...Array(14)].map((_, i) => {
    const a = (i / 14) * Math.PI * 2, r0 = 560, r1 = 680; return `<line x1="${(640 + Math.cos(a) * r0).toFixed(1)}" y1="${(1150 + Math.sin(a) * r0).toFixed(1)}" x2="${(640 + Math.cos(a) * r1).toFixed(1)}" y2="${(1150 + Math.sin(a) * r1).toFixed(1)}"/>`; }).join("")}</g>
  ${stepper(3)}
  ${arz(640, 1640, 1.08, { v: "red", mood: "angry", pose: "up" })}
  <path d="M0 1520 C120 1470 220 1540 330 1480 L390 1430 L430 1500 C520 1460 600 1520 700 1470 L760 1420 L800 1490 C900 1450 980 1510 1080 1480 L1080 1920 L0 1920 Z" fill="url(#mudGrad)" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>
  ${bubbles([[300, 700, 20], [960, 620, 28], [900, 480, 14], [260, 460, 12]])}
  ${sticker(600, 330, "ตะกอนขาดออกซิเจน", { size: 38, rot: -3 })}
  ${sticker(650, 450, "หลุดออกมา · พิษแรงขึ้น!", { size: 40, bg: C.red, fg: C.paper, rot: 3 })}
  ${subtitle(["สนิมเหล็กละลาย อาร์ซหลุดกลับออกมา", "ในร่างที่พิษแรงกว่าเดิม"])}`,
  note: ["27–36 วิ · ปีที่ 10", "ภาพตัดขวางโคลนก้นแม่น้ำ เกล็ดสนิมละลาย (เส้นประ) อาร์ซระเบิดออกจากโคลน กลายเป็นสีแดงโกรธ", "เสียงเบส · ดนตรีตึงขึ้น"],
});

// 6 · year 50
P.push({
  svg: `${groundwater()}
  ${stepper(4)}
  ${arz(640, 1600, 1.0, { mood: "happy", pose: "up" })}
  ${sticker(560, 150, "ร่อนพิบูลย์ นครศรีฯ · พบปี 2530", { size: 36, rot: -2 })}
  ${subtitle(["มันซึมลงน้ำบาดาล", "ที่คนสูบขึ้นมาใช้ทุกวัน"])}`,
  note: ["36–44 วิ · ปีที่ 50", "ภาพตัดขวางใต้ดิน บ้านและบ่อโยกด้านบน อาร์ซปีนท่อบาดาลขึ้นไปหาก๊อกน้ำ", "เสียงโยกปั๊ม · น้ำหยด"],
});

// 7 · a million years
P.push({
  svg: `${strata()}
  ${stepper(5)}
  ${arz(640, 1560, 1.05, { v: "stone", mood: "sleepy", pose: "down" })}
  ${T(930, 640, "Z", { size: 90, weight: 900, fill: C.paper, stroke: C.ink, sw: 12 })}${T(990, 560, "z", { size: 64, weight: 900, fill: C.paper, stroke: C.ink, sw: 10 })}
  ${sticker(600, 300, "ทับถม → อัดตัวเป็นหิน", { size: 40, rot: -2 })}
  ${subtitle(["ถูกตะกอนทับถม", "อัดตัวกลายเป็นหิน ใช้เวลาเป็นล้านปี"])}`,
  note: ["44–50 วิ · ล้านปี", "ทะเลลึกด้านบน ชั้นหินเรียงลงมาพร้อมฟอสซิล อาร์ซกลายเป็นหิน หลับ", "ดนตรีช้าลง · เสียงนาฬิกาเร่ง"],
});

// 8 · forever
P.push({
  svg: `${cliff()}
  ${title("คำตอบคือ…", "ไม่มีวัน", 180)}
  ${stepper(6, { loop: true })}
  ${arz(610, 1640, 0.98, { mood: "happy", pose: "up", rot: 5 })}
  ${[[420, 1560, 22, 20], [860, 1540, 18, -30], [500, 1460, 14, 45], [800, 1430, 12, 10]].map(([x, y, r, a]) => `<rect x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 1.6}" rx="6" fill="#8f7c66" stroke="${C.ink}" stroke-width="5" transform="rotate(${a} ${x} ${y})"/>`).join("")}
  ${subtitle(["สารหนูเป็นธาตุ ย่อยสลายไม่ได้", "มันไม่มีวันหายไปครับ"])}`,
  note: ["50–58 วิ · ∞", "ฝนตกใส่หน้าผา หินผุพัง อาร์ซหลุดจากหินกระโดดลงแม่น้ำอีกรอบ stepper วนกลับขึ้นบน", "เสียงฟ้าร้อง · จุดเฉลย"],
});

// 9 · close
P.push({
  svg: `${bank({ factory: false, calm: true })}
  ${title("สารหนูไม่เคยหายไป", "มันแค่รอ…", 180, 78)}
  ${sticker(540, 470, "ตรวจน้ำบาดาลก่อนใช้", { size: 44, bg: C.lime, rot: -2 })}
  ${sticker(540, 590, "ไม่ทิ้งน้ำเสียลงแม่น้ำ", { size: 44, rot: 2 })}
  ${arz(540, 1560, 0.92, { mood: "happy", pose: "wave" })}
  ${subtitle(["ถ้าใช้น้ำบาดาล", "ส่งตรวจคุณภาพน้ำก่อนนะครับ"])}`,
  note: ["58–64 วิ · ปิด", "ริมแม่น้ำตอนกลางวัน ไม่มีโรงงานแล้ว อาร์ซโบกมือลา การ์ดสองใบบอกวิธีป้องกัน", "ดนตรีจบ"],
});

P.forEach((p) => { p.svg += grain(); });

// ---------- legend ----------
const mini = `<svg viewBox="-330 -930 2460 990" width="256" xmlns="http://www.w3.org/2000/svg">
  ${arz(0, 0, 0.9, { mood: "happy" })}${arz(600, 0, 0.9, { v: "purple", mood: "curious" })}${arz(1200, 0, 0.9, { v: "red", mood: "angry" })}${arz(1800, 0, 0.9, { v: "stone", mood: "sleepy" })}</svg>`;
const sw = (c, n) => `<span class="sw" style="background:${c}"></span>${n}`;
const legend = `<div class="legend">
<h3>สไตล์ "Riso ตัดขวาง"</h3>
<p>เส้นหมึกหนา สีจำกัด เงาเป็นจุด halftone ทับด้วยเกรนกระดาษ มองแม่น้ำแบบภาพตัดขวาง</p>
<h3>ร่างของอาร์ซ</h3>
${mini}
<p class="cap">ปกติ · อินทรีย์ · พิษแรง · หิน</p>
<h3>สี</h3>
<p>${sw(C.lime, "สารหนู/เวลา")} ${sw(C.teal, "น้ำ")}<br>${sw(C.rust, "สนิมเหล็ก")} ${sw(C.mud, "ตะกอน")}<br>${sw(C.purple, "อินทรีย์")} ${sw(C.red, "พิษแรง")}</p>
<h3>Stepper</h3>
<p>แท่งตะกอน (core sample) เวลาไหลลงเหมือนความลึก ช่องสุดท้าย ∞ วนกลับขึ้นบน</p>
</div>`;

// ---------- pages ----------
const PW = 300, PH = 533, GAP = 28, COLS = 5;
const SHEET_W = COLS * PW + (COLS + 1) * GAP;
const SHEET_H = 1560;
const fontCss = ["Regular:400", "Medium:500", "SemiBold:600", "Bold:700", "ExtraBold:800", "Black:900"]
  .map((f) => { const [n, w] = f.split(":"); return `@font-face{font-family:Kanit;font-weight:${w};font-display:block;src:url("/bang-dubai/assets/fonts/Kanit-${n}.ttf") format("truetype")}`; }).join("\n");
const panel = (svg) => `<svg viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">${svg}</svg>`;

const sheet = `<!doctype html><html lang="th"><head><meta charset="UTF-8"><style>
${fontCss}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${SHEET_W}px;height:${SHEET_H}px;overflow:hidden;background:#0f1c24;font-family:Kanit,sans-serif;color:#f3ead8}
header{padding:26px ${GAP}px 4px;display:flex;align-items:baseline;gap:18px}
h1{font-size:40px;font-weight:900;color:#c8f04a}
.sub{font-size:18px;font-weight:500;color:#9fb8bd}
.grid{display:grid;grid-template-columns:repeat(${COLS},${PW}px);gap:20px ${GAP}px;padding:16px ${GAP}px}
.cell>svg{display:block;width:${PW}px;height:${PH}px;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.num{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:16px;font-weight:700;color:#c8f04a}
.num b{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#c8f04a;color:#12232e;font-size:17px;font-weight:800}
.d{font-size:15px;font-weight:400;line-height:1.4;margin-top:6px;color:#e8e2d2}
.s{font-size:14px;font-weight:500;color:#8fa9ae;margin-top:4px}
.legend{background:#182b35;border-radius:16px;padding:18px 22px;height:${PH + 130}px;font-size:15px;line-height:1.5;color:#d9e2e0}
.legend h3{font-size:18px;font-weight:700;color:#c8f04a;margin:4px 0 4px}
.legend p{margin-bottom:8px}.legend .cap{font-size:13px;color:#9fb8bd;margin-top:2px}
.legend .sw{display:inline-block;width:13px;height:13px;border-radius:4px;vertical-align:-1px;margin:0 5px 0 4px;border:1px solid #12232e}
</style></head><body>${DEFS}
<header><h1>สารหนูในแม่น้ำ หายไปปีไหน?</h1><div class="sub">สตอรีบอร์ด ร่าง v1 · 9:16 · ~64 วินาที · เสียงพากย์แนว TOGE + ซับไทย · บทพากย์เต็มใน script.md</div></header>
<div class="grid">
${P.map((p, i) => `<div class="cell">${panel(p.svg)}
<div class="num"><b>${i + 1}</b>${p.note[0]}</div><div class="d">${p.note[1]}</div><div class="s">♪ ${p.note[2]}</div></div>`).join("\n")}
<div class="cell">${legend}</div>
</div></body></html>`;

const frame = (svg) => `<!doctype html><html lang="th"><head><meta charset="UTF-8"><style>
${fontCss}
*{margin:0;padding:0}html,body{width:1080px;height:1920px;overflow:hidden;background:#000}
body>svg:last-child{display:block;width:1080px;height:1920px}
</style></head><body>${DEFS}${panel(svg)}</body></html>`;

mkdirSync(join(proj, "storyboard", "frames"), { recursive: true });
writeFileSync(join(proj, "storyboard", "storyboard.html"), sheet);
P.forEach((p, i) => writeFileSync(join(proj, "storyboard", "frames", `scene-${String(i + 1).padStart(2, "0")}.html`), frame(p.svg)));

// ---------- screenshots ----------
const MIME = { ".html": "text/html; charset=utf-8", ".ttf": "font/ttf" };
const server = createServer((req, res) => {
  const url = decodeURIComponent((req.url || "/").split("?")[0]);
  const p = join(repo, url.replace(/^\//, ""));
  if (!p.startsWith(repo) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "Content-Type": MIME[extname(p)] || "application/octet-stream" });
  res.end(readFileSync(p));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome-stable"].filter(Boolean).find((p) => existsSync(p));
if (!browser) throw new Error("no Chrome/Edge found; set CHROME");

async function shot(urlPath, dest, w, h) {
  rmSync(dest, { force: true });
  await new Promise((resolve, reject) => {
    const p = spawn(browser, [`--user-data-dir=${join(tmpdir(), "arsenic-river-profile")}`, "--no-first-run",
      "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
      "--virtual-time-budget=5000", "--run-all-compositor-stages-before-draw",
      `--window-size=${w},${h}`, `--screenshot=${dest}`,
      `http://127.0.0.1:${server.address().port}/${urlPath}`], { stdio: ["ignore", "pipe", "pipe"] });
    let err = ""; p.stderr.on("data", (d) => { err += d; });
    p.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(err || "browser exit " + code))));
  });
  // On Windows the launcher can exit before its child has written the file.
  for (let i = 0; i < 60 && !existsSync(dest); i++) await new Promise((r) => setTimeout(r, 250));
  if (!existsSync(dest)) throw new Error("screenshot not written: " + dest);
  console.log(dest, statSync(dest).size, "bytes");
}

mkdirSync(join(proj, "renders", "frames"), { recursive: true });
await shot("arsenic-river/storyboard/storyboard.html", join(proj, "renders", "storyboard.png"), SHEET_W, SHEET_H);
const only = process.argv[2] === "--sheet";
if (!only) for (let i = 0; i < P.length; i++) {
  const n = String(i + 1).padStart(2, "0");
  await shot(`arsenic-river/storyboard/frames/scene-${n}.html`, join(proj, "renders", "frames", `scene-${n}.png`), 1080, 1920);
}
server.close();
