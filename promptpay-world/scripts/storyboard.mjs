// บินรอบโลก จ่ายค่าข้าวด้วยอะไร? — 9-panel storyboard (draft v1).
// Builds storyboard/storyboard.html (sheet) + storyboard/frames/scene-NN.html (one full-size panel each),
// then screenshots them with headless Chrome/Edge to renders/storyboard.png and renders/frames/scene-NN.png.
// Fonts are served from ./assets/fonts (repo root is the web root).
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, rmSync } from "node:fs";
import { extname, join } from "node:path";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { proj, repo, C, T, title, sticker, subtitle, grain, passport, stamp, traveller, inHand, scrPaid, scrScan,
  hook, thailand, india, china, kenya, brazil, europe, usa, home, DEFS } from "./draw.mjs";

const P = [];

// 1 · hook
P.push({
  svg: `${hook()}${title("ประเทศอื่นเขา", "จ่ายเงินด้วยอะไร?", 190, 72)}
  ${traveller(440, 1625, 0.7, { mood: "happy", pose: "phone", hand: inHand(scrPaid) })}
  ${sticker(800, 860, "ไม้เดียวก็สแกนได้", { size: 38, bg: C.lime, rot: 4 })}
  ${passport(-1)}
  ${subtitle(["ที่ไทย ซื้อหมูปิ้งไม้เดียว", "ก็สแกนจ่ายได้แล้ว"])}`,
  note: ["0–8 วิ · เปิด", "ถนนกรุงเทพตอนกลางคืน รถเข็นหมูปิ้งมีป้าย QR ตัวละครสแกนจ่าย 'ติ๊ง!' แล้วหันมาถามคนดู ก่อนเครื่องบินพุ่งออกจากจอ", "เสียงตลาดกลางคืน · ติ๊ง! · วู้ช"],
});

// 2 · Thailand
P.push({
  svg: `${thailand()}
  ${sticker(600, 250, "พร้อมเพย์ · เปิดปี 2560", { size: 42, bg: C.paper, rot: -3 })}
  ${traveller(440, 1625, 0.7, { mood: "happy", pose: "point" })}
  ${sticker(780, 1330, "ราว 2,500 ล้านครั้ง/เดือน", { size: 38, bg: C.lime, rot: 3 })}
  ${passport(0)}
  ${subtitle(["ใช้เบอร์มือถือ หรือเลขบัตรประชาชน", "แทนเลขบัญชียาว ๆ ได้"])}`,
  note: ["8–17 วิ · ไทย", "เลขบัญชียาว ๆ ถูกขีดฆ่า แล้วกลายเป็นเบอร์มือถือในหน้าจอโอนเงิน ตัวนับวิ่งขึ้นถึง 2,500 ล้าน ปั๊มตรา TH ลงพาสปอร์ต", "ปั๊มตรา 'ปึ้ง!' · ดนตรีเดินทางเริ่ม"],
});

// 3 · India
P.push({
  svg: `${india()}
  ${sticker(470, 420, "UPI · ใหญ่ที่สุดในโลก", { size: 40, bg: C.paper, rot: -4 })}
  ${T(825, 1170, "2,500", { size: 34, weight: 900, fill: C.ink })}${T(825, 1206, "ล้าน", { size: 26, weight: 700, fill: C.ink })}
  ${T(970, 700, "24,000 ล้าน", { size: 46, weight: 900, fill: C.paper, stroke: C.ink, sw: 9, rot: -90 })}
  ${traveller(440, 1625, 0.7, { mood: "wow", pose: "point" })}
  ${sticker(560, 1340, "เกือบ 10 เท่า!", { size: 44, bg: C.lime, rot: -3 })}
  ${passport(1)}
  ${subtitle(["เดือนละกว่า 24,000 ล้านครั้ง", "เกือบ 10 เท่าของเรา"])}`,
  note: ["17–28 วิ · อินเดีย", "ร้านชาไจข้างทาง กาต้มชามีไอ ป้าย QR UPI ข้างแก้วชา แล้วหอคอยตัวเลขสองแท่งงอกขึ้น ฝั่งอินเดียพุ่งทะลุจอ ตัวละครอ้าปากค้าง", "ซิตาร์สั้น ๆ · เสียงแท่งกราฟพุ่ง"],
});

// 4 · China
P.push({
  svg: `${china()}
  ${sticker(620, 640, "แอปของบริษัทเอกชน 2 เจ้า", { size: 40, bg: C.paper, rot: -3 })}
  ${traveller(440, 1625, 0.7, { mood: "curious", pose: "phone", hand: inHand(scrScan) })}
  ${sticker(830, 1350, "รวมกันกว่า 9 ใน 10", { size: 40, bg: C.lime, rot: 3 })}
  ${passport(2)}
  ${subtitle(["ไม่ใช่ระบบกลางของประเทศ", "เป็นแอปของบริษัทเอกชนสองเจ้า"])}`,
  note: ["28–38 วิ · จีน", "ร้านซาลาเปา โคมแดง ป้าย QR สองอันสีฟ้ากับสีเขียวแปะคู่กัน ตัวละครยกมือถือสแกน วงกลมแบ่งส่วนตลาดเป็นสองสีเด้งขึ้น", "เอ้อหูสั้น ๆ · ติ๊ง!"],
});

// 5 · Kenya
P.push({
  svg: `${kenya()}
  ${sticker(560, 250, "ไม่ต้องมีบัญชีธนาคาร", { size: 42, bg: C.paper, rot: -3 })}
  ${traveller(440, 1625, 0.7, { mood: "wow", pose: "point" })}
  ${sticker(800, 1350, "ใช้กว่า 40 ล้านคน", { size: 40, bg: C.lime, rot: 3 })}
  ${passport(3)}
  ${subtitle(["เก็บเงินไว้กับเบอร์มือถือ", "ใช้ได้แม้แต่มือถือปุ่มกด"])}`,
  note: ["38–48 วิ · เคนยา", "พระอาทิตย์ตกทุ่งสะวันนา ต้นอะเคเซีย ซุ้มสีเขียวป้าย M-PESA มือถือปุ่มกดเด้ง SMS 'ได้รับเงิน KSh 200'", "กลองแอฟริกัน · เสียง SMS เข้า"],
});

// 6 · Brazil
P.push({
  svg: `${brazil()}
  ${sticker(580, 250, "ปี 2020 · ธนาคารกลางสร้างเอง", { size: 40, bg: C.paper, rot: -3 })}
  ${traveller(440, 1625, 0.7, { mood: "happy", pose: "wave" })}
  ${sticker(790, 1350, "เกินครึ่งของประเทศ!", { size: 40, bg: C.lime, rot: 3 })}
  ${passport(4)}
  ${subtitle(["แค่ไม่กี่ปี การจ่ายเงินมากกว่าครึ่ง", "ของทั้งประเทศ ผ่าน Pix แล้ว"])}`,
  note: ["48–58 วิ · บราซิล", "ชายหาด ภูเขาทรงโดม ร้านมะพร้าวมีป้าย Pix กราฟแท่ง Pix แซงบัตรและเงินสด ตัวละครโบกมือดีใจ", "จังหวะแซมบ้าสั้น ๆ · ติ๊ง!"],
});

// 7 · Europe
P.push({
  svg: `${europe()}
  ${sticker(620, 150, "แอปใครแอปมัน", { size: 44, bg: C.paper, rot: -3 })}
  ${traveller(440, 1625, 0.7, { mood: "shock", pose: "down" })}
  ${sticker(890, 1050, "ใหม่ 2024", { size: 32, bg: C.lime, rot: 8 })}
  ${passport(5)}
  ${subtitle(["ข้ามประเทศไปก็ใช้ด้วยกันไม่ได้", "เพิ่งมีแอปกลางชื่อ Wero ปี 2024"])}`,
  note: ["58–67 วิ · ยุโรป", "แผนที่ยุโรปเป็นจิ๊กซอว์หลายสี แต่ละชิ้นเป็นแอปของแต่ละประเทศ ต่อกันไม่ติด ชิ้น Wero สีน้ำเงินพยายามเข้ามาเชื่อม", "เสียงจิ๊กซอว์ไม่เข้าล็อก 'ตึ๊ก'"],
});

// 8 · USA
P.push({
  svg: `${usa()}
  ${sticker(720, 300, "บัตร ≈ 2 ใน 3", { size: 46, bg: C.paper, rot: 4 })}
  ${traveller(440, 1625, 0.7, { mood: "shock", pose: "phone", hand: inHand(scrScan) })}
  ${sticker(800, 1350, "Zelle ไว้โอนหากัน", { size: 38, bg: C.lime, rot: 3 })}
  ${passport(6)}
  ${subtitle(["ประเทศเศรษฐกิจใหญ่ที่สุดในโลก", "ยังรูดบัตรกันเป็นหลัก"])}`,
  note: ["67–78 วิ · อเมริกา", "รถเข็นฮอทดอก ตัวละครยื่นมือถือจะสแกน แต่คนขายยื่นเครื่องรูดบัตร 'INSERT CARD' กลับมา บัตรหลายใบปลิวเข้ามา", "แตรแจ๊สสั้น ๆ · เสียงเครื่องรูดบัตร"],
});

// 9 · home
P.push({
  svg: `${home()}${title("สแกนจ่ายข้ามประเทศ", "ได้แล้ว!", 180, 70)}
  ${traveller(330, 1625, 0.6, { mood: "happy", pose: "wave" })}
  ${sticker(780, 1400, "คุณอยากไปประเทศไหน?", { size: 38, bg: C.lime, rot: 3 })}
  ${passport(7)}
  ${subtitle(["แล้วประเทศที่คุณอยากไปเที่ยว", "เขาจ่ายเงินกันด้วยอะไร?"])}`,
  note: ["78–90 วิ · กลับบ้าน", "พาสปอร์ตปั๊มครบ ตัวละครกลับไทย QR ไทยอยู่กลางจอ เส้นเชื่อมลากออกไปหาประเทศที่สแกนพร้อมเพย์ได้ทีละเส้น ปิดด้วยคำถามชวนคอมเมนต์", "ดนตรีกลับมาธีมเปิด · จบ"],
});

P.forEach((p) => { p.svg += grain(); });

// ---------- legend ----------
const mini = `<svg viewBox="-360 -1280 1900 1320" width="256" xmlns="http://www.w3.org/2000/svg">
  ${traveller(0, 0, 0.9, { glow: false })}${traveller(600, 0, 0.9, { mood: "wow", pose: "point", glow: false })}${traveller(1180, 0, 0.9, { mood: "shock", pose: "up", glow: false })}</svg>`;
const stamps = `<svg viewBox="0 0 520 70" width="256" xmlns="http://www.w3.org/2000/svg">${[0, 1, 2, 3, 4, 5, 6].map((i) => stamp(38 + i * 74, 35, i, 30, -12 + (i % 3) * 10)).join("")}</svg>`;
const sw = (c, n) => `<span class="sw" style="background:${c}"></span>${n}`;
const legend = `<div class="legend">
<h3>ตัวละคร</h3>
<p>หนุ่มไทยนักเดินทาง หัวโต ใส่หมวกบักเก็ต สะพายเป้ ถือมือถือ สไตล์ Riso เดิม เส้นหมึกหนา สีจำกัด เงา halftone เกรนกระดาษ</p>
${mini}
<p class="cap">ปกติ · ว้าว · ตกใจ</p>
<h3>พาสปอร์ต</h3>
${stamps}
<p>แถบด้านซ้าย ไปถึงประเทศไหนก็ปั๊มตรา "ปึ้ง!" จนครบตอนกลับบ้าน</p>
<h3>สี</h3>
<p>${sw(C.lime, "สแกนได้/ไฮไลต์")} ${sw(C.navy, "พาสปอร์ต")}<br>แต่ละประเทศใช้โทนสีพื้นของตัวเอง</p>
</div>`;
// ---------- pages ----------
const PW = 300, PH = 533, GAP = 28, COLS = 5;
const SHEET_W = COLS * PW + (COLS + 1) * GAP;
const SHEET_H = 1560;
const fontCss = ["Regular:400", "Medium:500", "SemiBold:600", "Bold:700", "ExtraBold:800", "Black:900"]
  .map((f) => { const [n, w] = f.split(":"); return `@font-face{font-family:Kanit;font-weight:${w};font-display:block;src:url("/promptpay-world/assets/fonts/Kanit-${n}.ttf") format("truetype")}`; }).join("\n");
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
<header><h1>บินรอบโลก จ่ายค่าข้าวด้วยอะไร?</h1><div class="sub">สตอรีบอร์ด ร่าง v1 · ตรวจข้อเท็จจริงแล้ว · 9:16 · ~90 วินาที · บทพากย์เต็มใน script.md</div></header>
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
    const p = spawn(browser, [`--user-data-dir=${join(tmpdir(), "promptpay-world-profile")}`, "--no-first-run",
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
await shot("promptpay-world/storyboard/storyboard.html", join(proj, "renders", "storyboard.png"), SHEET_W, SHEET_H);
const only = process.argv[2] === "--sheet";
if (!only) for (let i = 0; i < P.length; i++) {
  const n = String(i + 1).padStart(2, "0");
  await shot(`promptpay-world/storyboard/frames/scene-${n}.html`, join(proj, "renders", "frames", `scene-${n}.png`), 1080, 1920);
}
server.close();
