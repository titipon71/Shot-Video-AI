// พิษร้ายที่กลายเป็นยารักษามะเร็ง — TikTok cover, 3:4 portrait (1080x1440).
// The screen splits along a lime bolt: poison (violet, skull bottle) on the left, medicine (mint, As2O3 vial) on the right,
// and Arz is split down the middle — the caped villain on one side, the doctor on the other.
// Builds cover/cover.html and screenshots it to renders/cover-tiktok-3x4.png with headless Chrome/Edge.
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, rmSync } from "node:fs";
import { extname, join } from "node:path";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { proj, repo, C, T, f1, sticker, grain, arz, poisonBottle, vial, AS2O3, DEFS } from "./draw.mjs";

const W = 1080, H = 1440, Y0 = 380; // crop of the 1080x1920 scene: y 380..1820
const BOLT = "M700 300 L600 820 L690 850 L500 1340 L600 1372 L430 1900";
const RIGHT = `${BOLT} L1200 1900 L1200 300 Z`, LEFT = `${BOLT} L-120 1900 L-120 300 Z`;
const DOC = ["coat", "mirror"];

const scene = `
  <rect x="0" y="${Y0}" width="${W}" height="${H}" fill="url(#violetRoom)"/>
  <rect x="0" y="${Y0}" width="${W}" height="${H}" fill="url(#dotsPaper)" opacity=".05"/>
  <path d="${RIGHT}" fill="url(#mintRoom)"/><path d="${RIGHT}" fill="url(#dotsInk)" opacity=".06"/>
  <circle cx="150" cy="1310" r="220" fill="url(#purpleGlow)"/>
  ${poisonBottle(150, 1380, 0.6)}
  <circle cx="950" cy="1330" r="190" fill="url(#limeGlow)"/>
  ${vial(950, 1470, AS2O3, { s: 0.95 })}
  <path d="${BOLT}" stroke="${C.ink}" stroke-width="34" fill="none" stroke-linejoin="round"/>
  <path d="${BOLT}" stroke="${C.lime}" stroke-width="16" fill="none" stroke-linejoin="round"/>
  <rect x="0" y="${Y0}" width="${W}" height="520" fill="url(#cv-scrim)"/>

  <!-- Arz, split down the bolt -->
  <clipPath id="cv-l"><path d="${LEFT}"/></clipPath><clipPath id="cv-r"><path d="${RIGHT}"/></clipPath>
  <g clip-path="url(#cv-l)">${arz(560, 1790, 0.86, { mood: "smirk", pose: "down", outfit: "cape" })}</g>
  <g clip-path="url(#cv-r)">${arz(560, 1790, 0.86, { mood: "happy", pose: "wave", outfit: DOC })}</g>
  <path d="${BOLT}" stroke="${C.lime}" stroke-width="8" fill="none" stroke-linejoin="round" opacity=".9"/>

  <!-- headline -->
  <g transform="rotate(-3 540 470)">
    <rect x="${f1(540 - 330 + 8)}" y="${424 + 8}" width="660" height="100" rx="26" fill="${C.ink}"/>
    <rect x="${540 - 330}" y="424" width="660" height="100" rx="26" fill="${C.paper}" stroke="${C.ink}" stroke-width="7"/>
    ${T(540, 494, "สารหนู ยาพิษในตำนาน", { size: 60, weight: 900, fill: C.ink })}
  </g>
  ${T(540, 660, "กลายเป็นยา", { size: 124, weight: 900, fill: C.lime, stroke: C.ink, sw: 22 })}
  ${T(540, 800, "รักษามะเร็ง?", { size: 124, weight: 900, fill: C.lime, stroke: C.ink, sw: 22 })}

  ${sticker(200, 1000, "ยาพิษ", { size: 50, bg: C.purple, fg: C.paper, rot: -7 })}
  ${sticker(890, 1010, "ยารักษา", { size: 50, bg: C.lime, rot: 6 })}
  ${sticker(540, 1735, "เรื่องจริงในประวัติศาสตร์!", { size: 42, bg: C.red, fg: C.paper, rot: -3 })}
  ${grain()}`;

const fontCss = ["SemiBold:600", "Bold:700", "ExtraBold:800", "Black:900"]
  .map((f) => { const [n, w] = f.split(":"); return `@font-face{font-family:Kanit;font-weight:${w};font-display:block;src:url("/arsenic-medicine/assets/fonts/Kanit-${n}.ttf") format("truetype")}`; }).join("\n");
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
  const p = spawn(browser, [`--user-data-dir=${join(tmpdir(), "arsenic-medicine-profile")}`, "--no-first-run",
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--virtual-time-budget=5000", "--run-all-compositor-stages-before-draw",
    `--window-size=${W},${H}`, `--screenshot=${dest}`,
    `http://127.0.0.1:${server.address().port}/arsenic-medicine/cover/cover.html`], { stdio: ["ignore", "pipe", "pipe"] });
  let err = ""; p.stderr.on("data", (d) => { err += d; });
  p.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(err || "browser exit " + code))));
});
for (let i = 0; i < 60 && !existsSync(dest); i++) await new Promise((r) => setTimeout(r, 250));
server.close();
if (!existsSync(dest)) throw new Error("screenshot not written: " + dest);
console.log("cover", dest, statSync(dest).size, "bytes");
