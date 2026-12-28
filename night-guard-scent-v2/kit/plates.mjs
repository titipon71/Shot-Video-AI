// ภาพพื้น: เรนเดอร์ SVG ที่ใส่พื้นผิวและแสงเงาหนักๆ ครั้งเดียวเป็นไฟล์ภาพ แล้วให้ช็อตวางเป็น <image>
// ช็อตจึงละเอียดได้มากโดยไม่ช้าลงตอนเรนเดอร์วิดีโอ · ภาพถูกแคชตามเนื้อหา แก้ฉากไหนก็สร้างใหม่เฉพาะฉากนั้น
import { createHash } from "node:crypto";
import { execFile, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync, readdirSync, rmSync, statSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
const HERE = dirname(fileURLToPath(import.meta.url)), SHARED = join(HERE, "../../shared/textures");
const url = (p) => pathToFileURL(p).href;
const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe"].find(existsSync);

/** รูปทรงมีพื้นผิว: el = 'path d="..."' · tex = ชื่อไฟล์ใน shared/textures · s = ขนาดหนึ่งแผ่น (px) */
export const sh = (el, fill, tex, { o = 0.6, s = 420, blend = "overlay", extra = "" } = {}) => `<${el} fill="${fill}" ${extra}/>${tex ? `<${el} fill="url(#t_${tex}_${s})" opacity="${o}" style="mix-blend-mode:${blend}"/>` : ""}`;
/** ภาพเปอร์สเปกทีฟจาก kit/tex */
export const groundTex = (name, x, y, w, h, o = 0.8, clip = "") => `<image href="${url(join(HERE, "tex", name + ".jpg"))}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" opacity="${o}" ${clip ? `clip-path="url(#${clip})"` : ""} style="mix-blend-mode:overlay"/>`;
const plateDefs = (svg) => {
  const pats = [...new Set([...svg.matchAll(/url\(#(t_[a-z_]+_\d+r?)\)/g)].map((m) => m[1]))].map((id) => {
    const [, n, s, r] = id.match(/^t_([a-z_]+)_(\d+)(r?)$/); const f = join(SHARED, n + (n === "paper_grain" ? ".png" : ".jpg"));
    if (!existsSync(f)) throw new Error(`ไม่มีพื้นผิว ${f}`);
    return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${s}" height="${s}"${r ? ' patternTransform="rotate(90)"' : ""}><image href="${url(f)}" width="${s}" height="${s}" preserveAspectRatio="none"/></pattern>`;
  });
  return `<defs>${pats.join("")}${[2, 4, 8, 16, 30, 60].map((b) => `<filter id="b${b}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join("")}</defs>`;
};

const REG = new Map(), NEED = new Map(); let commonDefs = "";
export const setDefs = (d) => { commonDefs = d; };
const reg = (o) => { const id = createHash("sha1").update(JSON.stringify(o)).digest("hex").slice(0, 12); REG.set(id, o); return id; };
const img = (id, b) => `<image href="@@${id}@@" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" preserveAspectRatio="none" decoding="sync"/>`;
const FULL = [0, 0, 1920, 1080];
export const plate = (svg, { alpha = false, box = FULL } = {}) => img(reg({ svg, alpha, box }), box);
/** เฉพาะแสงที่ต่างกันระหว่างสองภาพ (ไฟบ้านหนึ่งหลัง ไฟถนน) เปิดปิดทับภาพฐานได้ */
export const lightLayer = (base, lit, box = FULL) => img(reg({ base, lit, alpha: true, box }), box);
export function resolve(text, vbWidth) {
  const want = (1920 / vbWidth) * 1.12, k = [1.2, 1.6, 2.2].find((q) => q >= want - 0.03) || 2.2;
  return text.replace(/@@([0-9a-f]{12})@@/g, (_, id) => { const o = REG.get(id), f = `${id}-${String(k).replace(".", "")}.${o.alpha ? "png" : "jpg"}`; NEED.set(f, { id, k }); return `assets/plates/${f}`; });
}
export async function renderPlates(root) {
  const dir = join(root, "assets/plates"), tmp = join(tmpdir(), "ngs-plates"); mkdirSync(dir, { recursive: true }); mkdirSync(tmp, { recursive: true });
  const fonts = [["Kanit", 600, "Kanit-SemiBold.ttf"], ["Kanit", 700, "Kanit-Bold.ttf"], ["Hand TH", 400, "Itim-Regular.ttf"]].map(([f, w, p]) => `@font-face{font-family:"${f}";font-weight:${w};src:url("${url(join(root, "assets/fonts", p))}")}`).join("");
  const jobs = [], post = [], seen = new Set();
  for (const [file, { id, k }] of NEED) {
    const out = join(dir, file); if (existsSync(out)) continue;
    const o = REG.get(id), [x, y, w, h] = o.box, pw = Math.round(w * k), ph = Math.round(h * k);
    const parts = o.svg ? [["a", o.svg]] : [["a", o.base], ["b", o.lit]];
    // ภาพใหญ่แบ่งถ่ายเป็นช่องๆ: SVG หนักที่ถ่ายทีเดียวเกินราว 5 ล้านพิกเซล Edge วาดบางส่วนไม่ครบแบบสุ่ม (ต้นไม้ขาดครึ่ง ท้องฟ้าเป็นเม็ดเทา)
    const nx = Math.ceil(pw / 1500), ny = Math.ceil(ph / 1300), xs = Array.from({ length: nx + 1 }, (_, i) => Math.round((pw * i) / nx)), ys = Array.from({ length: ny + 1 }, (_, i) => Math.round((ph * i) / ny));
    const pngs = parts.map(([, svg]) => ys.slice(1).flatMap((y1, j) => xs.slice(1).map((x1, i) => {
      const [x0, y0] = [xs[i], ys[j]], tw = x1 - x0, th = y1 - y0, view = [x + (x0 / pw) * w, y + (y0 / ph) * h, (tw / pw) * w, (th / ph) * h];
      const key = createHash("sha1").update(JSON.stringify([svg, view, k, commonDefs])).digest("hex").slice(0, 16), html = join(tmp, `${key}.html`), png = join(tmp, `${key}.png`), tile = { png, x: x0, y: y0, w: tw, h: th };
      if (seen.has(key)) return tile; seen.add(key); rmSync(png, { force: true }); // ภาพฐานเดียวกันถ่ายครั้งเดียว
      writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>${fonts}html,body{margin:0;overflow:hidden;background:transparent}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${tw}" height="${th}" viewBox="${view.join(" ")}" preserveAspectRatio="none">${commonDefs}${plateDefs(svg)}${svg}</svg>`);
      jobs.push([html, png, tw, th]); return tile;
    })));
    post.push({ out, pngs, pw, ph, alpha: o.alpha });
  }
  const shoot = ([html, png, w, h], i) => new Promise((ok, no) => execFile(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--default-background-color=00000000", `--user-data-dir=${join(tmp, "prof" + i)}`, "--virtual-time-budget=4000", `--window-size=${Math.max(w, 520)},${h + 120}`, `--screenshot=${png}`, url(html)], { timeout: 90000 }, (e) => (existsSync(png) ? ok() : no(e || new Error("ไม่ได้ภาพ " + png)))));
  const q = [...jobs]; await Promise.all([0, 1, 2, 3, 4].map(async (i) => { while (q.length) await shoot(q.shift(), i); }));
  if (post.length) { const j = join(tmp, "post.json"); writeFileSync(j, JSON.stringify(post)); execFileSync("python", [join(HERE, "plates-post.py"), j], { stdio: "inherit" }); }
  for (const f of readdirSync(dir)) if (/^[0-9a-f]{12}-\d+\.(png|jpg)$/.test(f) && !NEED.has(f)) rmSync(join(dir, f)); // เก็บเฉพาะที่ตอนนี้ใช้
  copyFileSync(join(HERE, "tex/card-paper.jpg"), join(dir, "card-paper.jpg")); // พื้นกระดาษของการ์ด HTML
  const mb = readdirSync(dir).reduce((a, f) => a + statSync(join(dir, f)).size, 0) / 1e6;
  console.log(`ภาพพื้น ${NEED.size} ไฟล์ (สร้างใหม่ ${post.length}) รวม ${mb.toFixed(0)} MB`);
}
