// ถ้าประเทศไทยใช้ไฟฟ้าแบบไร้สาย — 8-panel storyboard sheet (draft v1).
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, rmSync } from "node:fs";
import { extname, join } from "node:path";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import {
  proj, repo, placeChar, txt, asokBg, vehicle, presets,
  signalBadge, powerPill, bubble, comic, heading, bolt, energyWaves, wirelessTower, staticHair,
  riceCooker, fan, phone, dishAntenna, microwave, evCar, evMoto,
  gardenHomeBg, alleyBg, neighborBg, neighborBalconyRail, kitchenFupBg, stormBg, gulfBg, SHEET_DEFS,
} from "./draw.mjs";

const you = (x, feet, s, o = {}) => placeChar({ ...presets.officeMale, id: o.id || `you${x}`, expression: "worried", armL: 10, armR: 10, ...o }, x, feet, s);
const dim = `<rect width="1080" height="1920" fill="url(#dim)"/>`;
const rain = [...Array(28)].map((_, i) => {
  const x = (i * 41) % 1060, y = 340 + ((i * 173) % 900);
  return `<line x1="${x}" y1="${y}" x2="${x - 24}" y2="${y + 70}" stroke="#9ec8ff" stroke-width="4" opacity=".45" stroke-linecap="round"/>`;
}).join("");

const P = [];

// 1 — Hook: Asok with zero power lines, glowing wireless tower behind BTS & reaching the ground
P.push(`${asokBg({ time: "morning", prefix: "w0", trainX: 220 }).replace('<g class="bts">', `${wirelessTower(540, 680, 1.4, "#5ad0ff", { h: 360 })}<g class="bts">`)}${dim}
  <circle cx="540" cy="700" r="460" fill="url(#spot)"/>
  ${bolt(290, 620, 1.2, "#ffd166", -15)}
  ${bolt(790, 620, 1.2, "#ffd166", 15)}
  ${placeChar({ ...presets.officeFemale, id: "p0a", expression: "shocked", armL: 140, armR: 20, holdL: "phone" }, 150, 1960, 1.3)}
  ${placeChar({ ...presets.winMale, id: "p0b", expression: "smile", holdR: "" }, 890, 1980, 1.35)}
  ${you(480, 2000, 1.45, { id: "p0y", expression: "shocked", armL: 50, armR: 50 })}
  ${heading(["ถ้าประเทศไทยใช้", "ไฟฟ้าแบบไร้สาย"], { y: 200, size: 84 })}`);

// 2 — Signal 4 bars: wireless home & rice cooker in the garden
const phoneCharge = `${bolt(0, -40, 1.6, "#2fa36b")}${txt(0, 60, "กำลังชาร์จ 100%", { size: 22, weight: 800, fill: "#2fa36b" })}`;
P.push(`${gardenHomeBg()}
  ${energyWaves(760, 1180, 260, "#5ad0ff", 3)}
  ${riceCooker(740, 1410, 1.4, { steaming: true })}
  ${fan(930, 1330, 1.1)}
  ${phone(260, 1180, 0.85, -8, phoneCharge)}
  ${you(460, 1980, 1.5, { id: "p1y", expression: "smile", armL: 20, armR: 120 })}
  ${comic(750, 1120, "ไร้ปลั๊ก!", 72, "#ffd166", -6)}
  ${powerPill("ความแรงไฟ", "100% ⚡", { color: "#2fa36b" })}
  ${signalBadge(4, "สัญญาณเต็ม 4 ขีด", "ในบ้านไร้ปลั๊ก")}`);

// 3 — High-power zone: Sukhumvit EV & Win-moto charging, static hair
P.push(`${asokBg({ time: "day", prefix: "w2", trainX: 540 }).replace('<g class="bts">', `${wirelessTower(540, 680, 1.4, "#5ad0ff", { h: 360 })}<g class="bts">`)}
  ${evCar(335, 1630, { color: "#5ad0ff", scale: 1.35 })}
  ${evMoto(720, 1670, { color: "#f26a1b", scale: 1.25 })}
  ${placeChar({ ...presets.winMale, id: "p2w", expression: "smile", holdR: "" }, 890, 1740, 1.25)}
  ${you(170, 2000, 1.45, { id: "p2y", expression: "shocked", armL: 70, armR: 70 })}
  ${staticHair(170, 1395, 1.45)}
  ${comic(400, 1280, "เปรี๊ยะ!", 82, "#ffd166", -8)}
  ${powerPill("โซนสุขุมวิท", "220V MAX", { color: "#ffd166" })}
  ${signalBadge(4, "โซนแรงสูง", "ถนนสุขุมวิท")}`);

// 4 — Weak signal (1 bar): narrow soi, slow fan, holding rice cooker up for signal
P.push(`${alleyBg()}
  ${fan(840, 1520, 1.35, { slow: true })}
  ${comic(840, 1310, "เอื่อย…", 62, "#ff9f1c", 6)}
  ${you(420, 1980, 1.5, { id: "p3y", expression: "worried", armL: 145, armR: 135 })}
  ${riceCooker(420, 1320, 1.05, { steaming: false })}
  ${bubble(560, 1100, "ขอคลื่นหน่อย!", { w: 410, size: 42, tail: "left" })}
  ${powerPill("ความแรงไฟ", "1 ขีด (อ่อน)", { color: "#ff6b6b" })}
  ${signalBadge(1, "เหลือ 1 ขีด", "จุดอับสัญญาณในซอยลึก")}`);

// 5 — Neighbor stealing wireless power + air-plug password
const pwInner = `${txt(0, -100, "ปลั๊กอากาศ", { size: 28, weight: 900, fill: "#1a1208" })}
  ${txt(0, -56, "พบอุปกรณ์แปลกปลอม", { size: 20, weight: 700, fill: "#e63946" })}
  <rect x="-80" y="-20" width="160" height="54" rx="10" fill="#eef2f6" stroke="#1a1208" stroke-width="3"/>
  ${txt(0, 16, "••••••••", { size: 28, weight: 900, fill: "#1a1208" })}
  <rect x="-70" y="60" width="140" height="46" rx="12" fill="#e63946"/>
  ${txt(0, 91, "บล็อกข้างบ้าน", { size: 20, weight: 800, fill: "#ffffff" })}`;
P.push(`${neighborBg()}
  ${dishAntenna(735, 755, 0.95)}
  ${neighborBalconyRail()}
  ${[55, 115, 175, 235].map((r, i) => {
    const x = (685 - r * 0.788).toFixed(1), y0 = (713 - r * 0.616).toFixed(1), y1 = (713 + r * 0.616).toFixed(1);
    return `<path d="M${x} ${y0} A${r} ${r} 0 0 0 ${x} ${y1}" fill="none" stroke="#e63946" stroke-width="8" stroke-linecap="round" opacity="${(1 - i * 0.12).toFixed(2)}"/>`;
  }).join("")}
  ${placeChar({ gender: "male", id: "p4n", hair: "short", shirtColor: "#e8893a", expression: "smirk" }, 840, 1420, 1.10)}
  ${you(230, 1430, 1.12, { id: "p4y", expression: "angry", armL: 90, armR: 20 })}
  ${phone(540, 1180, 0.85, 4, pwInner)}
  ${comic(520, 620, "ดูดไฟ!", 76, "#ff6b6b", -8)}
  ${powerPill("บิลค่าไฟ", "฿14,500", { x: 200, color: "#e63946" })}
  ${signalBadge(2, "ตรวจพบอุปกรณ์แปลกปลอม", "ข้างบ้านดูดไฟ", { alert: true })}`);

// 6 — Quota 12V: microwave 30:00 + buy booster pack
const fupInner = `${txt(0, -110, "ไฟหมดโควต้า", { size: 26, weight: 900, fill: "#e63946" })}
  ${txt(0, -64, "ใช้ไฟครบโควต้าแล้ว", { size: 19, weight: 700, fill: "#5a6a7a" })}
  <rect x="-82" y="-24" width="164" height="66" rx="14" fill="#ff9f1c"/>
  ${txt(0, 16, "+เพิ่มโวลต์ ฿99", { size: 22, weight: 900, fill: "#ffffff" })}`;
P.push(`${kitchenFupBg()}
  ${microwave(660, 1052, 0.82, "30:00")}
  ${you(220, 1430, 1.12, { id: "p5y", expression: "shocked", armR: 80 })}
  ${phone(910, 1210, 0.78, -5, fupInner)}
  ${comic(660, 860, "30 นาที!", 68, "#ff9f1c", 6)}
  ${powerPill("โควต้าไฟ", "หมด (12V)", { color: "#ff9f1c" })}
  ${signalBadge(1, "ไฟหมดโควต้า เหลือ 12V", "แพ็กเกจปลายเดือน", { fup: true })}`);

// 7 — Stormy night: lightning + glitching disco lights + stiff people
P.push(`${stormBg()}
  ${rain}
  ${bolt(240, 560, 2.2, "#ffd166", 10)}
  ${bolt(820, 640, 2.5, "#5ad0ff", -12)}
  ${placeChar({ ...presets.officeFemale, id: "p6a", expression: "shocked", armL: 30, armR: 30 }, 240, 1920, 1.35)}
  ${you(540, 1960, 1.45, { id: "p6y", expression: "shocked", armL: 25, armR: 25 })}
  ${placeChar({ ...presets.winMale, id: "p6b", expression: "shocked", holdR: "", armL: 25, armR: 25 }, 840, 1930, 1.35)}
  ${comic(540, 1140, "ช็อต!!", 96, "#ffd166", -4)}
  ${powerPill("สถานะคลื่น", "รวนหนัก ⚡", { color: "#ff6b6b" })}
  ${signalBadge(2, "สัญญาณรวน", "วันพายุเข้า", { alert: true })}`);

// 8 — ASEAN Wireless Energy Hub in the Gulf of Thailand
P.push(`${gulfBg()}
  <circle cx="540" cy="560" r="460" fill="url(#spot)"/>
  ${wirelessTower(540, 560, 1.45, "#ffd166", { h: 310 })}
  ${placeChar({ ...presets.officeFemale, id: "p7a", expression: "smile" }, 220, 1430, 1.08)}
  ${you(820, 1435, 1.12, { id: "p7y", expression: "smile", armL: 110, armR: 20 })}
  ${heading(["ฮับพลังงานไร้สาย", "แห่งอาเซียน!"], { y: 200, size: 80, fill: "#ffd166" })}`);

// 9 — Punchline: Free-tier blackout + mobile phone ad screen
const adInner = `<rect x="-96" y="-180" width="192" height="78" rx="18" fill="#1a1208"/>
  ${txt(0, -142, "แพ็กเกจฟรี", { size: 22, weight: 900, fill: "#ffd166" })}
  ${txt(0, -114, "โฆษณาคั่น", { size: 17, weight: 700, fill: "#ffffff" })}
  ${txt(0, -56, "ไฟดับ 30 วินาที", { size: 22, weight: 900, fill: "#e63946" })}
  ${txt(0, -24, "ทุก ๆ 1 ชั่วโมง", { size: 18, weight: 700, fill: "#5a6a7a" })}
  ${txt(0, 38, "00:30", { size: 42, weight: 900, fill: "#1a1208" })}
  <rect x="-78" y="88" width="156" height="52" rx="12" fill="#e63946"/>
  ${txt(0, 121, "ข้ามโฆษณา ฿199", { size: 17, weight: 800, fill: "#ffffff" })}`;
P.push(`${kitchenFupBg()}
  <rect width="1080" height="1920" fill="#07050c" opacity=".82"/>
  <circle cx="660" cy="1040" r="380" fill="url(#spot)" opacity=".45"/>
  ${you(240, 1430, 1.12, { id: "p8y", expression: "shocked", armL: 130, armR: 130 })}
  ${comic(240, 860, "ปึ๊บ!!", 82, "#ffd166", -8)}
  ${phone(660, 1040, 1.05, 4, adInner)}
  ${powerPill("แพ็กเกจ", "ฟรี (มีโฆษณา)", { color: "#e63946" })}
  ${signalBadge(0, "ไฟดับ 30 วินาที", "โฆษณาคั่นแพ็กเกจฟรี", { alert: true })}`);

const NOTES = [
  ["0–8 วิ", "บทเปิด: แยกอโศกไร้สายไฟ เสาส่งพลังงานเรืองแสงกลางเมือง", "“ถ้าวันหนึ่ง ประเทศไทยใช้ไฟฟ้าแบบไร้สาย…”"],
  ["8–19 วิ", "สัญญาณเต็ม 4 ขีด: มือถือชาร์จเอง หม้อหุงข้าวทำงานกลางสวน", "เสียง “ติ๊ง” ชาร์จแบต · เสียงหม้อหุงข้าว"],
  ["19–30 วิ", "โซนแรงสูงสุขุมวิท: EV/พี่วินชาร์จกลางถนน คนเดินถนนผมชี้ฟู", "เสียงไฟฟ้าสถิต “เปรี๊ยะ!”"],
  ["30–41 วิ", "เหลือ 1 ขีดในซอยลึก: พัดลมเอื่อย ต้องถือหม้อหุงข้าวเดินหาคลื่น", "เสียงพัดลมหมุนช้าลง"],
  ["41–52 วิ", "ข้างบ้านหันจานมาดูดไฟ ค่าไฟพุ่งเป็นหมื่น ต้องตั้งรหัสปลั๊กอากาศ", "เสียงเตือนแจ้งเตือนบุกรุก"],
  ["52–63 วิ", "ไฟหมดโควต้า เหลือ 12V: ไมโครเวฟอุ่นข้าว 30 นาที ต้องซื้อโปรเพิ่มโวลต์", "เสียงนาฬิกาติ๊กต่อก"],
  ["63–74 วิ", "วันพายุเข้า: ฟ้าแลบคลื่นตีกัน ไฟถนนกะพริบเป็นดิสโก้", "เสียงฟ้าร้อง + ไฟช็อต"],
  ["74–80.5 วิ", "ตั้งเสายักษ์กลางอ่าวไทย ไทยกลายเป็นฮับพลังงานไร้สายอาเซียน", "ดนตรียิ่งใหญ่"],
  ["80.5–86.5 วิ", "ตอนจบ: ยกเว้นคนไทยที่ใช้แพ็กเกจฟรี มีโฆษณาคั่นไฟดับ 30 วิทุกชั่วโมง", "เสียงตัดไฟ “ปึ๊บ!”"],
];

const PW = 330, PH = 587, GAP = 30, COLS = 3;
const SHEET_W = COLS * PW + (COLS + 1) * GAP;
const SHEET_H = 2360;
const fontCss = ["Regular:400", "Medium:500", "SemiBold:600", "Bold:700", "ExtraBold:800", "Black:900"]
  .map((f) => { const [n, w] = f.split(":"); return `@font-face{font-family:Kanit;font-weight:${w};font-display:block;src:url("/wireless-thailand/assets/fonts/Kanit-${n}.ttf") format("truetype")}`; }).join("\n");

const html = `<!doctype html><html lang="th"><head><meta charset="UTF-8"><style>
${fontCss}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${SHEET_W}px;height:${SHEET_H}px;overflow:hidden;background:#1a1208;font-family:Kanit,sans-serif;color:#f7efe2}
header{padding:28px ${GAP}px 4px;display:flex;align-items:baseline;gap:18px}
h1{font-size:40px;font-weight:800;color:#ffd166}
.sub{font-size:18px;font-weight:500;color:#d8c3a8}
.grid{display:grid;grid-template-columns:repeat(${COLS},${PW}px);gap:22px ${GAP}px;padding:18px ${GAP}px}
.cell svg{display:block;width:${PW}px;height:${PH}px;border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.5);border:2px solid #3a2a18}
.num{display:flex;align-items:center;gap:10px;margin-top:12px;font-size:16px;font-weight:600;color:#ffd166}
.num b{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#ffd166;color:#1a1208;font-size:17px;font-weight:800}
.d{font-size:15.5px;font-weight:400;line-height:1.4;margin-top:6px;color:#f7efe2}
.s{font-size:14.5px;font-weight:500;color:#c8b090;margin-top:4px}
</style></head><body>${SHEET_DEFS}
<header><h1>ถ้าประเทศไทยใช้ไฟฟ้าแบบไร้สาย</h1><div class="sub">สตอรีบอร์ด ร่าง v1 · 9:16 · ~85 วินาที · เสียงพากย์ + ซับไทย สไตล์บางดูไบ</div></header>
<div class="grid">
${P.map((body, i) => `<div class="cell"><svg viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">${body}</svg>
<div class="num"><b>${i + 1}</b>${NOTES[i][0]}</div><div class="d">${NOTES[i][1]}</div><div class="s">♪ ${NOTES[i][2]}</div></div>`).join("\n")}
</div></body></html>`;

mkdirSync(join(proj, "storyboard"), { recursive: true });
writeFileSync(join(proj, "storyboard", "storyboard.html"), html);

// ---------- screenshot ----------
const MIME = { ".html": "text/html; charset=utf-8", ".ttf": "font/ttf" };
const server = createServer((req, res) => {
  const p = join(repo, decodeURIComponent((req.url || "/").split("?")[0]).replace(/^\//, ""));
  if (!p.startsWith(repo) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "Content-Type": MIME[extname(p)] || "application/octet-stream" });
  res.end(readFileSync(p));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome-stable"].filter(Boolean).find((p) => existsSync(p));
if (!browser) throw new Error("no Chrome/Edge found; set CHROME");
mkdirSync(join(proj, "renders"), { recursive: true });
const dest = join(proj, "renders", "storyboard.png");
rmSync(dest, { force: true });
await new Promise((resolve, reject) => {
  const p = spawn(browser, [`--user-data-dir=${join(tmpdir(), "wireless-thailand-profile")}`, "--no-first-run",
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--virtual-time-budget=5000", "--run-all-compositor-stages-before-draw",
    `--window-size=${SHEET_W},${SHEET_H}`, `--screenshot=${dest}`,
    `http://127.0.0.1:${server.address().port}/wireless-thailand/storyboard/storyboard.html`], { stdio: ["ignore", "pipe", "pipe"] });
  let err = ""; p.stderr.on("data", (d) => { err += d; });
  p.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(err || "browser exit " + code))));
});
for (let i = 0; i < 60 && !existsSync(dest); i++) await new Promise((r) => setTimeout(r, 250));
server.close();
if (!existsSync(dest)) throw new Error("screenshot not written: " + dest);
console.log("storyboard", dest, statSync(dest).size, "bytes");
