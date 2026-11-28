// สารหนูในแม่น้ำ หายไปปีไหน? — TikTok cover, 3:4 portrait (1080x1440).
// Set-up only: Arz on the polluted riverbank next to a time ladder whose last step is "???".
// Keeps the answer hidden (no "ไม่มีวัน", no loop arrow, no stone form).
// Builds cover/cover.html and screenshots it to renders/cover-tiktok-3x4.png with headless Chrome/Edge.
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, rmSync } from "node:fs";
import { extname, join } from "node:path";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { proj, repo, C, T, f1, sticker, grain, arz, bank, DEFS } from "./draw.mjs";

const W = 1080, H = 1440, Y0 = 380; // crop of the 1080x1920 scene: y 380..1820

// time ladder: a short sediment core, three known steps and a glowing unknown one
const ladder = () => {
  const x = 905, y0 = 930, dy = 150;
  const steps = ["วันแรก", "ปีที่ 10", "ล้านปี"];
  const yq = y0 + dy * steps.length;
  let s = `<rect x="${x - 120}" y="${y0 - 110}" width="240" height="${yq - y0 + 250}" rx="44" fill="${C.ink}" stroke="${C.paper}" stroke-width="4" stroke-opacity=".35"/>
    ${T(x, y0 - 50, "เวลา", { size: 34, weight: 800, fill: C.paper })}
    <rect x="${x - 98}" y="${y0}" width="22" height="${yq - y0}" rx="11" fill="url(#coreBands)" stroke="${C.ink}" stroke-width="4"/>`;
  steps.forEach((lab, i) => {
    const y = y0 + dy * i;
    s += `<circle cx="${x - 87}" cy="${y}" r="20" fill="${C.lime}" stroke="${C.ink}" stroke-width="6"/>
      ${T(x - 52, y + 13, lab, { size: 38, weight: 800, fill: C.paper, anchor: "start" })}`;
  });
  s += `<circle cx="${x}" cy="${yq + 30}" r="120" fill="url(#redGlow)"/>
    <circle cx="${x - 87}" cy="${yq}" r="26" fill="${C.red}" stroke="${C.ink}" stroke-width="6"/>
    ${T(x + 18, yq + 30, "???", { size: 84, weight: 900, fill: C.red, stroke: C.ink, sw: 12 })}`;
  return s;
};

const scene = `
  ${bank()}
  <rect x="0" y="${Y0}" width="${W}" height="440" fill="url(#cv-scrim)"/>
  ${ladder()}
  ${arz(420, 1735, 0.98, { mood: "curious", pose: "down", rot: -3 })}

  <!-- headline -->
  <g transform="rotate(-3 540 470)">
    <rect x="${f1(540 - 360 + 8)}" y="${428 + 8}" width="720" height="100" rx="26" fill="${C.ink}"/>
    <rect x="${540 - 360}" y="428" width="720" height="100" rx="26" fill="${C.paper}" stroke="${C.ink}" stroke-width="7"/>
    ${T(540, 498, "ถ้าสารหนูหลุดลงแม่น้ำ", { size: 62, weight: 900, fill: C.ink })}
  </g>
  ${T(540, 690, "หายไปปีไหน?", { size: 140, weight: 900, fill: C.lime, stroke: C.ink, sw: 22 })}

  <!-- hook sticker -->
  ${sticker(780, 1700, "คำตอบไม่ใช่อย่างที่คิด!", { size: 42, bg: C.red, fg: C.paper, rot: -5 })}
  ${grain()}`;

const fontCss = ["SemiBold:600", "Bold:700", "ExtraBold:800", "Black:900"]
  .map((f) => { const [n, w] = f.split(":"); return `@font-face{font-family:Kanit;font-weight:${w};font-display:block;src:url("/arsenic-river/assets/fonts/Kanit-${n}.ttf") format("truetype")}`; }).join("\n");
const html = `<!doctype html><html lang="th"><head><meta charset="UTF-8"><style>
${fontCss}
*{margin:0;padding:0}html,body{width:${W}px;height:${H}px;overflow:hidden;background:${C.ink}}
svg{display:block}
</style></head><body>${DEFS}
<svg width="${W}" height="${H}" viewBox="0 ${Y0} ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="cv-scrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ink}" stop-opacity=".55"/><stop offset="1" stop-color="${C.ink}" stop-opacity="0"/></linearGradient>
  <radialGradient id="cv-vig" cx="50%" cy="50%" r="75%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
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
  const p = spawn(browser, [`--user-data-dir=${join(tmpdir(), "arsenic-river-profile")}`, "--no-first-run",
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--virtual-time-budget=5000", "--run-all-compositor-stages-before-draw",
    `--window-size=${W},${H}`, `--screenshot=${dest}`,
    `http://127.0.0.1:${server.address().port}/arsenic-river/cover/cover.html`], { stdio: ["ignore", "pipe", "pipe"] });
  let err = ""; p.stderr.on("data", (d) => { err += d; });
  p.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(err || "browser exit " + code))));
});
for (let i = 0; i < 60 && !existsSync(dest); i++) await new Promise((r) => setTimeout(r, 250));
server.close();
if (!existsSync(dest)) throw new Error("screenshot not written: " + dest);
console.log("cover", dest, statSync(dest).size, "bytes");
