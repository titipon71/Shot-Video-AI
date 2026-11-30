// ถ้าประเทศไทยใช้ไฟฟ้าแบบไร้สาย — TikTok cover, 3:4 portrait (1080x1440).
// Builds cover/cover.html and screenshots it to renders/cover-tiktok-3x4.png with headless Chrome/Edge.
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, rmSync } from "node:fs";
import { extname, join } from "node:path";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import {
  proj, repo, placeChar, txt, asokBg, presets,
  wirelessTower, staticHair, riceCooker, phone, bolt, energyWaves, SHEET_DEFS,
} from "./draw.mjs";

const W = 1080, H = 1440, Y0 = 380; // crop of the 1080x1920 scene: y 380..1820

const burst = (cx, cy, r0, r1, n, fill) => {
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r0 : r1;
    d += `${i ? "L" : "M"}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)} `;
  }
  return `<path d="${d}Z" fill="${fill}"/>`;
};

const phoneInner = `${bolt(0, -45, 1.8, "#2fa36b")}${txt(0, 58, "ชาร์จไร้สาย 100%", { size: 22, weight: 900, fill: "#2fa36b" })}`;

const scene = `
  ${asokBg({ time: "morning", prefix: "cv", trainX: 160 }).replace('<g class="bts">', `${wirelessTower(540, 680, 1.4, "#5ad0ff", { h: 360 })}<g class="bts">`)}
  <rect x="0" y="0" width="1080" height="1920" fill="#0d1424" opacity=".28"/>
  <g opacity=".65">${burst(540, 1100, 290, 560, 18, "#5ad0ff")}</g>
  <g opacity=".45">${burst(540, 1100, 290, 560, 18, "url(#cv-ray)")}</g>
  ${energyWaves(540, 1080, 380, "#ffd166", 3)}

  <!-- floating wireless appliances & electric bolts -->
  ${phone(780, 1040, 0.95, 8, phoneInner)}
  ${riceCooker(560, 1215, 1.3, { steaming: true })}
  ${bolt(160, 960, 1.4, "#ffd166", -18)}
  ${bolt(940, 880, 1.3, "#5ad0ff", 15)}

  <!-- people -->
  ${placeChar({ ...presets.officeFemale, id: "cvof", expression: "shocked", armL: 145, armR: 25, holdL: "phone" }, 915, 1830, 1.12)}
  ${placeChar({ ...presets.officeMale, id: "cvhero", expression: "shocked", armL: 145, armR: -145 }, 290, 1835, 1.38)}
  ${staticHair(290, 1255, 1.38)}

  <!-- headline -->
  <rect x="0" y="${Y0}" width="${W}" height="430" fill="url(#cv-scrim)"/>
  <g transform="rotate(-3 540 500)" filter="url(#tbShadow)">
    <rect x="170" y="445" width="740" height="96" rx="18" fill="#1b5e9a" stroke="#ffffff" stroke-width="5"/>
    ${txt(540, 514, "ถ้าประเทศไทยใช้", { size: 60, weight: 800, fill: "#fff" })}
  </g>
  ${txt(540, 695, "ไฟฟ้าแบบไร้สาย", { size: 130, weight: 900, fill: "url(#cv-gold)", stroke: "#1a1208", sw: 18 })}

  <!-- hook sticker -->
  <g transform="translate(760 1650) rotate(6)" filter="url(#tbShadow)">
    <rect x="-240" y="-66" width="480" height="132" rx="22" fill="#ffd166" stroke="#1a1208" stroke-width="6"/>
    ${txt(0, -10, "ไม่มีปลั๊ก ไม่มีสายไฟ!", { size: 36, weight: 800, fill: "#1a1208" })}
    ${txt(0, 40, "ชีวิตจะปั่นป่วนแค่ไหน?!", { size: 38, weight: 900, fill: "#c8282f" })}
  </g>`;

const fontCss = ["SemiBold:600", "Bold:700", "ExtraBold:800", "Black:900"]
  .map((f) => {
    const [n, w] = f.split(":");
    return `@font-face{font-family:Kanit;font-weight:${w};font-display:block;src:url("/wireless-thailand/assets/fonts/Kanit-${n}.ttf") format("truetype")}`;
  }).join("\n");

const html = `<!doctype html><html lang="th"><head><meta charset="UTF-8"><style>
${fontCss}
*{margin:0;padding:0}html,body{width:${W}px;height:${H}px;overflow:hidden;background:#0d1424}
svg{display:block}
</style></head><body>${SHEET_DEFS}
<svg width="${W}" height="${H}" viewBox="0 ${Y0} ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="cv-scrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b101d" stop-opacity=".78"/><stop offset="1" stop-color="#0b101d" stop-opacity="0"/></linearGradient>
  <linearGradient id="cv-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8cc"/><stop offset=".5" stop-color="#ffd166"/><stop offset="1" stop-color="#e09a1a"/></linearGradient>
  <radialGradient id="cv-ray" cx="50%" cy="50%" r="50%"><stop offset=".45" stop-color="#ffd166" stop-opacity="0"/><stop offset="1" stop-color="#ffd166"/></radialGradient>
  <radialGradient id="cv-vig" cx="50%" cy="50%" r="75%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></radialGradient>
</defs>
${scene}
<rect x="0" y="${Y0}" width="${W}" height="${H}" fill="url(#cv-vig)"/>
</svg>
</body></html>`;

mkdirSync(join(proj, "cover"), { recursive: true });
writeFileSync(join(proj, "cover", "cover.html"), html);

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
const dest = join(proj, "renders", "cover-tiktok-3x4.png");
rmSync(dest, { force: true });
await new Promise((resolve, reject) => {
  const p = spawn(browser, [`--user-data-dir=${join(tmpdir(), "wireless-thailand-profile")}`, "--no-first-run",
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--virtual-time-budget=5000", "--run-all-compositor-stages-before-draw",
    `--window-size=${W},${H}`, `--screenshot=${dest}`,
    `http://127.0.0.1:${server.address().port}/wireless-thailand/cover/cover.html`], { stdio: ["ignore", "pipe", "pipe"] });
  let err = ""; p.stderr.on("data", (d) => { err += d; });
  p.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(err || "browser exit " + code))));
});
for (let i = 0; i < 60 && !existsSync(dest); i++) await new Promise((r) => setTimeout(r, 250));
server.close();
if (!existsSync(dest)) throw new Error("screenshot not written: " + dest);
console.log("cover", dest, statSync(dest).size, "bytes");
