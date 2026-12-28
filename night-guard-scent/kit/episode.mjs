// โครงร่วมของทุกตอน: อ่านบท + เวลาจากเสียงจริง → ช็อต → compositions/, index.html, cues.json
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import * as SK from "../../shared/serial-kit/index.mjs";
import { defs } from "./sets.mjs";
import { resolve, renderPlates } from "./plates.mjs";
import { lightDefs } from "./people.mjs";
const { f1, thaiLen } = SK;
export { SK, f1 };

const FONT_CSS = `
@font-face { font-family: Kanit; font-weight: 600; font-display: block; src: url("assets/fonts/Kanit-SemiBold.ttf") format("truetype"); }
@font-face { font-family: Kanit; font-weight: 700; font-display: block; src: url("assets/fonts/Kanit-Bold.ttf") format("truetype"); }
@font-face { font-family: "Looped TH"; font-weight: 100 900; font-stretch: 62% 100%; font-display: block; src: url("assets/fonts/NotoSansThaiLooped-VF.ttf") format("truetype"); }
@font-face { font-family: "Hand TH"; font-weight: 400; font-display: block; src: url("assets/fonts/Itim-Regular.ttf") format("truetype"); }`;

// อ่าน script.yaml ผ่าน python (มี PyYAML อยู่แล้วเพราะ check_story.py ใช้) แล้ววัดความยาวไฟล์เสียงทุกบรรทัด
export function readLines(root) {
  const raw = JSON.parse(execFileSync("python", ["-c", "import yaml,json,sys;sys.stdout.reconfigure(encoding='utf-8');print(json.dumps(yaml.safe_load(open(sys.argv[1],encoding='utf-8'))['lines'],ensure_ascii=False))", join(root, "script.yaml")], { encoding: "utf8" }));
  const pf = join(root, "assets/audio/voice/parts.json"), parts = existsSync(pf) ? JSON.parse(readFileSync(pf, "utf8")) : {};
  let t = 0.12; // เผื่อหัวให้คัตแรกมาก่อนเสียง
  return raw.map((l, i) => {
    const n = i + 1, file = join(root, "assets/audio/voice", `${String(n).padStart(3, "0")}.${existsSync(join(root, "assets/audio/voice", `${String(n).padStart(3, "0")}.wav`)) ? "wav" : "mp3"}`);
    let dur = 0;
    if (l.text) {
      if (!existsSync(file)) throw new Error(`ไม่มีไฟล์เสียงบรรทัด ${n}: ${file}`);
      dur = parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" }));
    }
    const o = { n, text: l.text || "", speaker: l.speaker || "", start: f1(t), dur, end: f1(t + dur), next: f1(t + dur + (l.text ? l.pause_after_s : l.hold_s)), parts: (parts[n] || [[0, dur, l.text]]).map(([a, b, x]) => ({ start: f1(t + a), end: f1(t + b), text: x })) };
    if (l.text && o.parts.map((x) => x.text).join(" ") !== l.text) throw new Error(`บรรทัด ${n}: เสียงกับบทไม่ตรงกัน ต้องสร้างเสียงใหม่`);
    t = o.next; return o;
  });
}

const comp = (id, dur, { svg = "", vb = "0 0 1920 1080", over = "", css = "", js = "", bg = "#0A0F22" }) => {
  // gradient และ filter ใช้ชื่อเฉพาะช็อต เพราะทุกช็อตอยู่ในเอกสารเดียวกันตอนเล่น
  const own = (s) => s.replace(/url\(#([A-Z]+)\)/g, `url(#${id}-$1)`).replace(/id="([A-Z]+)"/g, `id="${id}-$1"`);
  return `<template>
  <style>${FONT_CSS}
#root { position: absolute; inset: 0; overflow: hidden; background: ${bg}; --sk-looped: "Looped TH", sans-serif; }
.clip { position: absolute; inset: 0; }
.cam { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
svg.scene { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
.vig { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 80% 84% at 50% 46%, rgba(4,4,14,0) 46%, rgba(4,4,14,.2) 74%, rgba(4,4,14,.42) 100%); }
${css}
  </style>
  <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080" data-layout-allow-overflow data-layout-allow-overlap>
    <div id="${id}-clip" class="clip" data-start="0" data-duration="${f1(dur)}" data-track-index="1">
      ${svg ? `<div class="cam" id="${id}-cam"><svg class="scene" data-layout-allow-occlusion xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="1920" height="1080" preserveAspectRatio="xMidYMid slice">${own(defs)}<defs>${own(lightDefs)}</defs>${own(svg)}</svg></div>
      <div class="vig" data-layout-allow-occlusion></div>` : ""}
      ${over}
    </div>
  </div>
  <script>
  (() => {
    const tl = gsap.timeline({ paused: true });
    ${js}
    window.__timelines = window.__timelines || {};
    window.__timelines["${id}"] = tl;
  })();
  </script>
</template>
`;
};

/** ซับหนึ่งใบต่อหนึ่งวลีตามเวลาพักจริง · วลีสั้นที่คั่นด้วยพักสั้นรวมเป็นใบเดียว · captions = { วลี: [แบ่งเอง] } */
function phrases(lines, captions) {
  const out = [];
  for (const l of lines.filter((x) => x.text)) {
    let last = null;
    for (const p of l.parts) {
      const gap = last && p.start - last.end, tiny = last && Math.min(last.end - last.start, p.end - p.start) < 0.75;
      if (last && !captions[p.text] && !captions[last.text] && thaiLen(`${last.text}${p.text}`) <= 21 && (tiny || (gap < 0.35 && thaiLen(`${last.text}${p.text}`) <= 16))) { last.end = p.end; last.text += ` ${p.text}`; }
      else out.push((last = { ...p, captions: undefined }));
    }
  }
  return out.map((p) => ({ ...p, captions: captions[p.text] }));
}

/** shots: [{ id, at, draw(s) → { svg, vb, over, css, js, cues, push, pull } }] เรียงตามเวลา */
export async function buildEpisode({ root, title, lines, shots, watermark, audio, captions = {} }) {
  const total = f1(lines.at(-1).next), cues = [], dir = join(root, "compositions");
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  shots.forEach((s, i) => { s.start = i ? f1(s.at) : 0; });
  shots.forEach((s, i) => { s.end = shots[i + 1]?.start ?? total; s.dur = f1(s.end - s.start); if (s.dur <= 0.5) throw new Error(`ช็อต ${s.id} สั้นไป ${s.dur}`); });
  for (const s of shots) {
    const o = s.draw(s), wide = +(o.vb || "0 0 1920").split(" ")[2] / (o.res || 1); // res = ช็อตที่ขยายฉากในตัวเอง
    if (o.svg) o.svg = resolve(o.svg, wide);
    const cam = o.pull ? SK.pullOut : SK.pushIn;
    writeFileSync(join(dir, `${s.id}.html`), comp(s.id, s.dur, { ...o, js: [cam(`#${s.id}-cam`, s.dur, { rate: 0.023, anchor: [55, 42], ease: "none", ...(o.push || {}) }), o.js || ""].join("\n") }));
    for (const [type, t, g = 1] of o.cues || []) cues.push([type, f1(s.start + t), g]);
  }
  await renderPlates(root);
  const cap = SK.captionTrack(phrases(lines, captions), { maxChars: 21, topPct: 88.7 });
  // ซับเก่าต้องหายพร้อมรอยตัด ไม่ค้างทับช็อตของคนถัดไป
  cap.cues.forEach((c, i) => { const s = shots.find((x) => x.start > c.on + 0.4 && x.start < c.off && (x.clear || c.off - x.start < 0.25)); /* clear = ช็อตที่ไม่ให้ซับของช็อตก่อนค้างมา */ if (s) cap.js = cap.js.replace(`tl.set("#cap${i}", { opacity: 0 }, ${c.off});`, `tl.set("#cap${i}", { opacity: 0 }, ${s.start});`); });
  writeFileSync(join(dir, "captions.html"), comp("captions", total, { over: cap.html, css: cap.css, js: cap.js, bg: "transparent" }));
  const wm = SK.watermark({ text: watermark, font: "Kanit", size: 32 });
  writeFileSync(join(dir, "overlay.html"), comp("overlay", total, { over: wm.html, css: `${wm.css} #wm { text-shadow: 0 0 6px rgba(8,10,24,.75), 0 1px 3px rgba(8,10,24,.6); }`, bg: "transparent" }));
  const host = (id, a, d, tr, z, kind) => `      <div id="${id}" class="clip" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${a}" data-duration="${d}" data-track-index="${tr}" data-track-kind="${kind}" data-width="1920" data-height="1080" style="z-index:${z}"></div>`;
  writeFileSync(join(root, "index.html"), `<!doctype html>
<html lang="th">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>${SK.esc(title)}</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1920px; height: 1080px; overflow: hidden; background: #000; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="1920" data-height="1080">
${shots.map((s, i) => host(s.id, s.start, s.dur, 1 + (i % 2), i + 1, "graphics")).join("\n")}
${host("overlay", 0, total, 3, 90, "graphics")}
${host("captions", 0, total, 4, 100, "captions")}
      <audio id="mix" class="clip" src="assets/audio/mix.wav" data-start="0" data-duration="${total}" data-track-index="5"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
  cues.sort((a, b) => a[1] - b[1]);
  writeFileSync(join(root, "assets/audio/cues.json"), JSON.stringify({ total, ...audio(shots, total), shots: shots.map((s) => [s.id, s.start, s.dur]), lines: lines.filter((l) => l.text).map((l) => [l.n, l.start, l.end, l.speaker, l.text]), cues }, null, 1));
  const d = shots.map((s) => s.dur).sort((a, b) => a - b), pc = (f) => Math.round((100 * d.filter(f).length) / d.length);
  const len = cap.cues.map((c) => thaiLen(c.text));
  console.log(`รวม ${total}s · ${shots.length} ช็อต · ${f1((shots.length - 1) / (total / 60))} คัต/นาที · ค่ากลาง ${d[d.length >> 1]}s · <2s ${pc((x) => x < 2)}% / 2–5s ${pc((x) => x >= 2 && x < 5)}% / ≥5s ${pc((x) => x >= 5)}% · เสียงพูด ${f1((100 * lines.reduce((a, l) => a + l.dur, 0)) / total)}%`);
  console.log(`ซับ ${cap.cues.length} ใบ ยาวสุด ${Math.max(...len)} กลาง ${len.sort((a, b) => a - b)[len.length >> 1]} · ${cap.cues.map((c) => c.text).join(" | ")}`);
  return { total, cues };
}
