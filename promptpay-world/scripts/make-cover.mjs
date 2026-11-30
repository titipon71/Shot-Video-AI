// บินรอบโลก จ่ายค่าข้าวด้วยอะไร? — TikTok cover, 3:4 portrait (1080x1440).
// The traveller stands on top of a globe holding a phone that just paid; the six other countries' ways to pay
// float around him as stamped badges, a plane trail arcs behind, and the question sits on top.
// Builds cover/cover.html and screenshots it to renders/cover-tiktok-3x4.png with headless Chrome/Edge.
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, rmSync } from "node:fs";
import { extname, join } from "node:path";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { proj, repo, C, T, f1, tw, sticker, grain, traveller, inHand, scrPaid, stamp, ink, DEFS } from "./draw.mjs";

const W = 1080, H = 1440;
const CX = 540, CY = 1180; // traveller's feet, on top of the globe

// sunburst behind everything, centred on the traveller
const rays = [...Array(24)].map((_, i) => {
  const a = (i / 24) * Math.PI * 2, b = a + Math.PI / 24, r = 1600, cy = 760;
  return `<path d="M${CX} ${cy} L${f1(CX + Math.cos(a) * r)} ${f1(cy + Math.sin(a) * r)} L${f1(CX + Math.cos(b) * r)} ${f1(cy + Math.sin(b) * r)} Z" fill="#fff" opacity="${i % 2 ? 0.05 : 0.1}"/>`;
}).join("");

// the globe: a big teal circle with land blobs and a lat/long grid
const globe = `<g>
  <circle cx="${CX}" cy="1960" r="800" fill="#1f8a8a" ${ink(10)}/>
  <clipPath id="cv-globe"><circle cx="${CX}" cy="1960" r="795"/></clipPath>
  <g clip-path="url(#cv-globe)">
    ${[1260, 1330, 1410].map((y) => `<path d="M-100 ${y} Q${CX} ${y - 70} 1180 ${y}" stroke="#fff" stroke-width="4" fill="none" opacity=".18"/>`).join("")}
    ${[-520, -260, 0, 260, 520].map((dx) => `<path d="M${CX + dx} 1160 Q${CX + dx * 1.5} 1400 ${CX + dx * 2} 1700" stroke="#fff" stroke-width="4" fill="none" opacity=".18"/>`).join("")}
    <g fill="#7cc46a" ${ink(6)}>
      <path d="M90 1250 Q180 1190 300 1215 Q360 1260 330 1320 Q250 1380 140 1350 Q60 1320 90 1250 Z"/>
      <path d="M420 1190 Q520 1160 600 1185 Q650 1215 610 1250 Q520 1270 440 1245 Q400 1220 420 1190 Z"/>
      <path d="M720 1230 Q830 1190 960 1240 Q1010 1300 940 1350 Q830 1380 760 1330 Q700 1280 720 1230 Z"/>
      <path d="M480 1330 Q560 1310 620 1350 Q600 1420 520 1430 Q460 1400 480 1330 Z"/>
    </g>
  </g>
  <path d="M${CX - 760} 1700 A800 800 0 0 1 ${CX + 760} 1700" stroke="#fff" stroke-width="10" fill="none" opacity=".25"/>
</g>`;

// plane trail arcing behind the traveller
const plane = `<path d="M40 1120 Q120 600 560 520 Q860 470 1010 300" stroke="${C.paper}" stroke-width="8" fill="none" stroke-dasharray="6 22" stroke-linecap="round" opacity=".75"/>
  <g transform="translate(1010 300) rotate(-42) scale(1.15)"><path d="M-60 -10 L50 -10 Q74 -10 74 0 Q74 10 50 10 L-60 10 Z" fill="#fff" ${ink(5)}/>
    <path d="M-4 -8 L-40 -66 L-18 -66 L30 -8 Z M-4 8 L-40 66 L-18 66 L30 8 Z M-58 -8 L-74 -36 L-60 -36 L-38 -8 Z M-58 8 L-74 36 L-60 36 L-38 8 Z" fill="#fff" ${ink(5)}/></g>`;

// a stamped payment badge: country stamp on the corner, the way people pay there as the label
function badge(x, y, rot, i, label, bg, fg, size = 50) {
  const w = Math.max(230, tw(label, size) + 110), h = 112;
  return `<g transform="translate(${x} ${y}) rotate(${rot})">
    <rect x="${f1(-w / 2 + 9)}" y="${-h / 2 + 9}" width="${f1(w)}" height="${h}" rx="26" fill="${C.ink}"/>
    <rect x="${f1(-w / 2)}" y="${-h / 2}" width="${f1(w)}" height="${h}" rx="26" fill="${bg}" ${ink(7)}/>
    <path d="M${f1(-w / 2 + 22)} ${-h / 2 + 18} H${f1(w / 2 - 40)}" stroke="#fff" stroke-width="8" opacity=".3" stroke-linecap="round"/>
    ${T(22, f1(size * 0.36), label, { size, weight: 900, fill: fg })}
    ${stamp(f1(-w / 2 + 18), -h / 2 + 8, i, 40, -14)}</g>`;
}
const badges = [
  badge(185, 560, -8, 1, "UPI", "#ff9f43", C.ink),
  badge(170, 760, 5, 2, "Alipay", C.blue, "#fff"),
  badge(195, 960, -4, 3, "M-PESA", "#2f8a4a", "#fff", 44),
  badge(915, 600, 7, 4, "Pix", "#32bcad", C.ink),
  badge(930, 830, -6, 5, "Wero", C.navy, C.yellow),
  badge(905, 1040, 5, 6, "รูดบัตร", "#7a4ee0", "#fff", 46),
].join("");

const scene = `
  <rect width="${W}" height="${H}" fill="url(#cv-sky)"/>
  ${rays}
  <rect width="${W}" height="${H}" fill="url(#dotsPaper)" opacity=".06"/>
  ${plane}
  ${globe}
  <circle cx="${CX}" cy="760" r="430" fill="url(#limeGlow)" opacity=".8"/>
  ${traveller(CX, CY, 0.6, { mood: "wow", pose: "phone", hand: inHand(scrPaid), glow: false })}
  ${badges}
  <rect width="${W}" height="440" fill="url(#cv-scrim)"/>

  <!-- headline -->
  <g transform="rotate(-3 540 110)">
    <rect x="${540 - 300 + 8}" y="${60 + 8}" width="600" height="100" rx="26" fill="${C.ink}"/>
    <rect x="${540 - 300}" y="60" width="600" height="100" rx="26" fill="${C.paper}" stroke="${C.ink}" stroke-width="7"/>
    ${T(540, 130, "คนไทยมีพร้อมเพย์", { size: 60, weight: 900, fill: C.ink })}
  </g>
  ${T(540, 290, "ประเทศอื่น", { size: 128, weight: 900, fill: C.lime, stroke: C.ink, sw: 22 })}
  ${T(540, 430, "จ่ายด้วยอะไร?", { size: 128, weight: 900, fill: C.lime, stroke: C.ink, sw: 22 })}

  ${sticker(540, 1340, "บินรอบโลก 7 ประเทศ!", { size: 48, bg: C.red, fg: C.paper, rot: -3 })}
  ${grain()}`;

const fontCss = ["SemiBold:600", "Bold:700", "ExtraBold:800", "Black:900"]
  .map((f) => { const [n, w] = f.split(":"); return `@font-face{font-family:Kanit;font-weight:${w};font-display:block;src:url("/promptpay-world/assets/fonts/Kanit-${n}.ttf") format("truetype")}`; }).join("\n");
const html = `<!doctype html><html lang="th"><head><meta charset="UTF-8"><style>
${fontCss}
*{margin:0;padding:0}html,body{width:${W}px;height:${H}px;overflow:hidden;background:${C.ink}}
svg{display:block}
</style></head><body>${DEFS}
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="cv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14305a"/><stop offset=".6" stop-color="#2f6fd0"/><stop offset="1" stop-color="#5cc6e8"/></linearGradient>
  <linearGradient id="cv-scrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ink}" stop-opacity=".5"/><stop offset="1" stop-color="${C.ink}" stop-opacity="0"/></linearGradient>
  <radialGradient id="cv-vig" cx="50%" cy="50%" r="75%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
</defs>
${scene}
<rect width="${W}" height="${H}" fill="url(#cv-vig)"/>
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
  const p = spawn(browser, [`--user-data-dir=${join(tmpdir(), "promptpay-world-profile")}`, "--no-first-run",
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--virtual-time-budget=5000", "--run-all-compositor-stages-before-draw",
    `--window-size=${W},${H}`, `--screenshot=${dest}`,
    `http://127.0.0.1:${server.address().port}/promptpay-world/cover/cover.html`], { stdio: ["ignore", "pipe", "pipe"] });
  let err = ""; p.stderr.on("data", (d) => { err += d; });
  p.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(err || "browser exit " + code))));
});
for (let i = 0; i < 60 && !existsSync(dest); i++) await new Promise((r) => setTimeout(r, 250));
server.close();
if (!existsSync(dest)) throw new Error("screenshot not written: " + dest);
console.log("cover", dest, statSync(dest).size, "bytes");
