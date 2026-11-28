// พิษร้ายที่กลายเป็นยารักษามะเร็ง — 9-panel storyboard (draft v1).
// Builds storyboard/storyboard.html (sheet) + storyboard/frames/scene-NN.html (one full-size panel each),
// then screenshots them with headless Chrome/Edge to renders/storyboard.png and renders/frames/scene-NN.png.
// Fonts are served from ./assets/fonts (repo root is the web root).
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, rmSync } from "node:fs";
import { extname, join } from "node:path";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { proj, repo, C, T, title, sticker, subtitle, grain, stepper, arz, hook, apothecary, pharmacy, lab, flask606, harbin,
  cells, approval, today, hospital, DEFS } from "./draw.mjs";

const P = [];
const DOC = ["coat", "mirror"];

// 1 · hook
P.push({
  svg: `${hook()}${title("ยาพิษในตำนาน", "กลายเป็นยารักษามะเร็ง?", 190, 70)}
  ${stepper(-1)}
  ${arz(600, 1640, 0.95, { mood: "smirk", pose: "down", outfit: "cape" })}
  ${sticker(300, 360, "ยาพิษ", { size: 46, bg: C.purple, fg: C.paper, rot: -6 })}
  ${sticker(880, 770, "ยารักษา", { size: 46, bg: C.lime, rot: 5 })}
  ${subtitle(["สารหนู เคยเป็นยาพิษที่ฉาวที่สุดในประวัติศาสตร์"])}`,
  note: ["0–7 วิ · เปิด", "จอแบ่งครึ่งด้วยสายฟ้าเขียว ฝั่งซ้ายขวดยาพิษในห้องมืด ฝั่งขวาถุงน้ำเกลือในห้องสะอาด อาร์ซใส่ผ้าคลุมตัวร้าย ยิ้มเจ้าเล่ห์ แล้วสะบัดผ้าคลุมกลายเป็นเสื้อกาวน์", "ดนตรีลึกลับ · เสียงสะบัดผ้า"],
});

// 2 · ancient
P.push({
  svg: `${apothecary()}
  ${stepper(0)}
  ${arz(560, 1700, 0.9, { mood: "curious", pose: "point" })}
  ${sticker(640, 160, "แร่เรียลการ์ · แร่สารหนูสีส้ม", { size: 40, bg: C.rustLt, rot: -3 })}
  ${subtitle(["ตำรายาจีนโบราณบันทึกแร่ที่มีสารหนู", "ไว้เป็นยามากว่า 2,000 ปี"])}`,
  note: ["7–15 วิ · โบราณ", "ร้านยาจีนโบราณ ตู้ลิ้นชักยาเต็มผนัง บนเคาน์เตอร์มีครกบดยาและผลึกแร่เรียลการ์สีส้ม อาร์ซชี้ไปที่ผลึก", "เสียงบดยา · ลิ้นชักเลื่อน"],
});

// 3 · 1786
P.push({
  svg: `${pharmacy()}
  ${stepper(1)}
  ${arz(500, 1720, 0.9, { mood: "happy", pose: "wave", outfit: "tophat" })}
  ${sticker(620, 170, "ยาน้ำฟาวเลอร์ · แก้สารพัดโรค", { size: 40, rot: 3 })}
  ${sticker(660, 1180, "ปี 1865 ลองกับมะเร็งเม็ดเลือดขาว", { size: 34, bg: C.paper, rot: -3 })}
  ${subtitle(["ปี 1786 หมอฟาวเลอร์ทำยาน้ำผสมสารหนู", "คนใช้กันแก้สารพัดโรคอยู่เป็นร้อยปี"])}`,
  note: ["15–24 วิ · ปี 1786", "ร้านขายยาอังกฤษ ชั้นวางขวดยาเต็มผนัง ขวดใหญ่ FOWLER'S SOLUTION บนเคาน์เตอร์ อาร์ซใส่หมวกทรงสูงโบกมือ ป้ายเด้ง 'ปี 1865' (หมอ Lissauer) เป็นตัวบอกล่วงหน้า", "ดนตรีคลาสสิกจังหวะเร็ว · เสียงขวดกระทบ"],
});

// 4 · 1910
P.push({
  svg: `${lab()}
  ${stepper(3)}
  ${arz(520, 1700, 0.92, { mood: "happy", pose: "hold", outfit: "goggles", between: flask606() })}
  ${sticker(660, 140, "ซัลวาร์ซาน · รักษาซิฟิลิส", { size: 40, bg: C.lime, rot: -3 })}
  ${subtitle(["ทดลองไปหลายร้อยตัว", "จนเจอสารรหัส 606 ที่ฆ่าเชื้อซิฟิลิสได้"])}`,
  note: ["24–34 วิ · ปี 1910", "ห้องแล็บของพอล เออร์ลิช กระดานดำเขียน 606 หลอดทดลองเรียงเลข 602–606 หลอดสุดท้ายเรืองแสง อาร์ซใส่แว่นแล็บถือขวด 606 ตอนท้ายเพนิซิลลินเด้งเข้ามาแทน", "เสียงฟองเดือด · ติ๊ง! ตอนเจอตัวที่ใช่"],
});

// 5 · 1970s
P.push({
  svg: `${harbin()}
  ${stepper(4)}
  ${arz(480, 1720, 0.9, { mood: "curious", pose: "point", outfit: DOC })}
  ${sticker(640, 150, "ฮาร์บิน ประเทศจีน", { size: 40, rot: -2 })}
  ${sticker(720, 880, "ได้ผลดีมากกับมะเร็ง APL", { size: 38, bg: C.lime, rot: 4 })}
  ${subtitle(["ทีมแพทย์ลองใช้สารหนูไตรออกไซด์", "กับมะเร็งเม็ดเลือดขาวชนิด APL"])}`,
  note: ["34–43 วิ · ยุค 1970", "ห้องทำงานในโรงพยาบาลฮาร์บิน หิมะตกนอกหน้าต่าง โปสเตอร์โมเลกุล As₂O₃ ขวดยาบนโต๊ะ อาร์ซใส่เสื้อกาวน์เป็นครั้งแรก", "ลมหนาว · ดนตรีอบอุ่นขึ้น"],
});

// 6 · 1996
P.push({
  svg: `${cells()}
  ${stepper(5)}
  ${arz(400, 1720, 0.9, { mood: "curious", pose: "point", outfit: DOC })}
  ${sticker(640, 330, "โปรตีนผิดปกติ ล็อกเซลล์ไว้", { size: 40, bg: C.red, fg: C.paper, rot: -3 })}
  ${sticker(890, 1470, "เซลล์ที่โตแล้ว", { size: 32, rot: 4 })}
  ${subtitle(["เซลล์ติดอยู่ในร่างเด็ก โตไม่ได้", "เพราะมีโปรตีนผิดปกติล็อกไว้"])}`,
  note: ["43–54 วิ · ปี 1996", "ซูมเข้าไปในเลือด เซลล์ APL ตัวใหญ่มีปมโปรตีนสีแดงพันกันและกุญแจล็อก อาร์ซชี้ แล้วเข้าไปแกะปม กุญแจหลุด เซลล์โตเป็นเซลล์ปกติ", "เสียงหัวใจเต้น · ปลดล็อก 'คลิก'"],
});

// 7 · 2000
P.push({
  svg: `${approval()}
  ${stepper(6)}
  ${arz(590, 1720, 0.88, { mood: "happy", pose: "up", outfit: DOC })}
  ${sticker(600, 940, "ปลอดโรคกว่า 9 ใน 10 คน", { size: 46, bg: C.lime, rot: -3 })}
  ${subtitle(["เมื่อใช้คู่กับยาที่ทำจากวิตามินเอ", "กว่า 9 ใน 10 คน ปลอดโรคต่อเนื่องหลายปี"])}`,
  note: ["54–64 วิ · ปี 2000", "เอกสาร FDA ถูกประทับตรา APPROVED 2000 ขวดยา As₂O₃ กับ ATRA วางคู่กัน อาร์ซชูมือดีใจ ป้าย 9 ใน 10 เด้งใหญ่ (การใช้คู่กับ ATRA ได้รับรองปี 2018 บทจึงพูดว่า ต่อมา)", "ปั๊มตรา 'ตึง!' · ดนตรีขึ้นสุด"],
});

// 8 · today
P.push({
  svg: `${today()}
  <g filter="url(#silhouette)" opacity=".5" transform="translate(-170 -250) rotate(-4 560 1700)">${arz(560, 1700, 1.12, { mood: "smirk", outfit: "cape" })}</g>
  ${title("ยา หรือ ยาพิษ?", "เป็นได้ทั้งคู่", 180, 74)}
  ${stepper(7)}
  ${arz(600, 1720, 0.92, { mood: "happy", pose: "wave", outfit: DOC })}
  ${subtitle(["ตัวสารไม่ได้เปลี่ยนเลย", "สิ่งที่เปลี่ยนคือความรู้ ว่าจะใช้มันยังไง"])}`,
  note: ["64–72 วิ · วันนี้", "จอแบ่งครึ่งเหมือนฉากเปิดแต่กลับข้าง อาร์ซในเสื้อกาวน์ แต่เงาบนผนังยังเป็นตัวร้ายใส่ผ้าคลุม คำเฉลยเด้งขึ้นจอ", "จุดเฉลย · ดนตรีหยุดหนึ่งจังหวะ"],
});

// 9 · close
P.push({
  svg: `${hospital()}
  ${title("ใช้ในโรงพยาบาล", "โดยแพทย์เท่านั้น", 180, 74)}
  ${sticker(540, 480, "ห้ามลองเองเด็ดขาด!", { size: 50, bg: C.red, fg: C.paper, rot: -3 })}
  ${sticker(540, 610, "สารหนูยังเป็นพิษเหมือนเดิม", { size: 40, rot: 2 })}
  ${arz(480, 1700, 0.88, { mood: "happy", pose: "wave", outfit: DOC })}
  ${subtitle(["ห้ามหาสารหนูมาลองกินเองเด็ดขาดนะครับ", "มันยังเป็นพิษเหมือนเดิม"])}`,
  note: ["72–80 วิ · ปิด", "ผนังโรงพยาบาลสงบ ๆ ป้ายกาชาด อาร์ซโบกมือลา การ์ดคำเตือนสองใบ", "ดนตรีจบ"],
});

P.forEach((p) => { p.svg += grain(); });

// ---------- legend ----------
const mini = `<svg viewBox="-360 -1120 2520 1180" width="256" xmlns="http://www.w3.org/2000/svg">
  ${arz(0, 0, 0.9, { mood: "smirk", outfit: "cape" })}${arz(600, 0, 0.9, { outfit: "tophat" })}${arz(1200, 0, 0.9, { outfit: "goggles" })}${arz(1800, 0, 0.9, { outfit: DOC })}</svg>`;
const sw = (c, n) => `<span class="sw" style="background:${c}"></span>${n}`;
const legend = `<div class="legend">
<h3>ภาคต่อของ "สารหนูในแม่น้ำ"</h3>
<p>สไตล์ Riso เดิม เส้นหมึกหนา สีจำกัด เงา halftone และเกรนกระดาษ ตัวละครเดิม แต่เปลี่ยนชุดตามยุค</p>
<h3>ชุดของอาร์ซ</h3>
${mini}
<p class="cap">ตัวร้าย · 1786 · 1910 · หมอ</p>
<h3>สี</h3>
<p>${sw(C.purple, "ยาพิษ/อดีต")} ${sw("#a6dcc9", "การแพทย์")}<br>${sw(C.lime, "สารหนู/เวลา")} ${sw(C.red, "โรค/คำเตือน")}</p>
<h3>Stepper</h3>
<p>ไทม์ไลน์ประวัติศาสตร์ 7 ช่อง ไหลลงทีละยุค จากโบราณถึงวันนี้</p>
</div>`;

// ---------- pages ----------
const PW = 300, PH = 533, GAP = 28, COLS = 5;
const SHEET_W = COLS * PW + (COLS + 1) * GAP;
const SHEET_H = 1560;
const fontCss = ["Regular:400", "Medium:500", "SemiBold:600", "Bold:700", "ExtraBold:800", "Black:900"]
  .map((f) => { const [n, w] = f.split(":"); return `@font-face{font-family:Kanit;font-weight:${w};font-display:block;src:url("/arsenic-medicine/assets/fonts/Kanit-${n}.ttf") format("truetype")}`; }).join("\n");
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
<header><h1>พิษร้ายที่กลายเป็นยารักษามะเร็ง</h1><div class="sub">สตอรีบอร์ด ร่าง v2 · ตรวจข้อเท็จจริงแล้ว · 9:16 · ~80 วินาที · ภาคต่อของสารหนูในแม่น้ำ · บทพากย์เต็มใน script.md</div></header>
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
    const p = spawn(browser, [`--user-data-dir=${join(tmpdir(), "arsenic-medicine-profile")}`, "--no-first-run",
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
await shot("arsenic-medicine/storyboard/storyboard.html", join(proj, "renders", "storyboard.png"), SHEET_W, SHEET_H);
const only = process.argv[2] === "--sheet";
if (!only) for (let i = 0; i < P.length; i++) {
  const n = String(i + 1).padStart(2, "0");
  await shot(`arsenic-medicine/storyboard/frames/scene-${n}.html`, join(proj, "renders", "frames", `scene-${n}.png`), 1080, 1920);
}
server.close();
