// ถ้าคุณไม่แตะมือถือเลย 7 วัน — Real Lens style demo (1080x1920, ~63 s).
// Writes index.html, compositions/*.html and assets/audio/cues.json.
// Timing: LINES holds each narration line with an estimated length (no voice yet). When a voice-over is recorded,
// replace the estimates with Whisper line times (see script.md) and every shot, card, caption and sound follows.
//   compositions/<shot>.html  one shot each, hard cuts between them (the style cuts on every line)
//   compositions/hud.html     the game-style status cards (what-if, unlocks, day, focus, time) on global time
//   compositions/captions.html keyword captions + red tags
//   compositions/fx.html      floating dust + vignette
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as D from "./draw.mjs";
const { f1, C, R, T, G } = D;
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// ---------------- narration ----------------
// [speaker n|m, line, estimated seconds, caption ({...} = yellow keyword) or null]
const LINES = [
  ["n", "ถ้าคุณไม่แตะมือถือเลย 7 วัน", 2.0, "ไม่แตะมือถือ {7 วัน}"],
  ["n", "กฎข้อ 1 ห้ามปลดล็อกจอ แม้แต่ครั้งเดียว", 2.5, null],
  ["n", "ผมชื่อภูมิ ปี 4 มีสอบไฟนอลวันศุกร์หน้า", 2.6, "มีสอบ{ไฟนอล}วันศุกร์หน้า"],
  ["n", "เลยล็อกมือถือไว้ในลิ้นชัก", 1.7, "เลยล็อกมือถือไว้ใน{ลิ้นชัก}…"],
  ["n", "วันแรก อ่านได้ 6 ชั่วโมง สมองโล่งสุด ๆ", 2.5, "สมอง{โล่งสุด ๆ}"],
  ["n", "วันที่ 3 มือเริ่มอยู่ไม่สุข", 1.8, "มือเริ่ม{อยู่ไม่สุข}"],
  ["n", "ผมเอานิ้วไถรีโมตแอร์", 1.6, "เอานิ้วไถ{รีโมตแอร์}"],
  ["n", "แล้วยกเครื่องคิดเลขขึ้นแนบหู", 1.8, "ยก{เครื่องคิดเลข}ขึ้นแนบหู"],
  ["m", "โทรหาใครลูก นั่นเครื่องคิดเลข", 2.0, "โทรหาใครลูก… นั่น{เครื่องคิดเลข}"],
  ["n", "งานวิจัยพบว่า คนทั่วไปแตะมือถือวันละกว่า 2,600 ครั้ง", 3.6, "แตะมือถือวันละกว่า {2,600 ครั้ง}"],
  ["n", "ส่วนผม 0 ครั้ง ติดกันมา 3 วัน", 2.0, "ส่วนผม {0 ครั้ง}"],
  ["n", "วันที่ 5 ผมอ่านหนังสืออยู่ในห้องสมุด", 2.4, "อ่านหนังสืออยู่ใน{ห้องสมุด}"],
  ["n", "กระเป๋ากางเกงสั่น", 1.2, "{กระเป๋ากางเกง}สั่น"],
  ["n", "ผมล้วงทันที… ว่างเปล่า", 2.0, "ผมล้วงทันที…"],
  ["n", "นี่คือ Phantom Vibration สมองหลอกว่ามือถือสั่น", 2.9, "นี่คือ {Phantom Vibration}…"],
  ["n", "นักศึกษาเกือบ 9 ใน 10 คน เคยเป็น", 2.2, "เกือบ {9 ใน 10 คน} เคยเป็น"],
  ["n", "วันที่ 7 ตี 3", 1.3, "{วันที่ 7}… ตี 3"],
  ["n", "ทุกครั้งที่หลับตา ผมได้ยินเสียงไลน์", 2.2, "ได้ยิน{เสียงไลน์}"],
  ["n", "แต่ผมรอด ครบ 7 วัน ไม่ผิดกฎสักครั้ง", 2.5, "ครบ {7 วัน} ไม่ผิดกฎสักครั้ง"],
  ["n", "เช้าวันศุกร์ ผมเดินเข้าห้องสอบ", 1.8, "เดินเข้า{ห้องสอบ}"],
  ["n", "ห้องว่างเปล่า", 1.0, null],
  ["n", "ผมเปิดมือถือครั้งแรกในรอบ 7 วัน", 2.1, "เปิดมือถือ{ครั้งแรก}ในรอบ 7 วัน"],
  ["n", "สอบเลื่อนเป็นวันพฤหัส ประกาศในกลุ่มตั้งแต่วันอังคาร", 3.0, null],
  ["n", "สอบจบไปเมื่อวานแล้ว", 1.4, null],
  ["n", "ถ้าเป็นคุณ จะวางมือถือได้กี่วัน", 2.3, "{ถ้าเป็นคุณ}…"],
];
// red result tags: [line, seconds into the line, text, y]
const TAGS = [[2, 1.35, "แม้แต่ครั้งเดียว", 1215], [14, 1.15, "ว่างเปล่า", 1300], [21, 0.05, "ห้องว่างเปล่า", 1215], [24, 0.25, "สอบจบไปเมื่อวานแล้ว", 1215]];
const BREATH = new Set([2, 4, 5, 9, 11, 14, 16, 19, 21, 24]); // a longer pause after these lines
let clockT = 0.15;
const LN = LINES.map(([who, text, dur, cap], i) => {
  const l = { n: i + 1, who, text, dur, cap, start: f1(clockT), end: f1(clockT + dur) };
  clockT += dur + (BREATH.has(i + 1) ? 0.45 : 0.28);
  return l;
});
const TAIL = 3.6;
export const TOTAL = f1(LN.at(-1).end + TAIL);
const ls = (n) => LN[n - 1].start;
const ld = (n) => LN[n - 1].dur;

// ---------------- shots ----------------
const SHOTS = [["hook", 1], ["rule", 2], ["intro", 3], ["drawer", 4], ["day1", 5], ["day3", 6], ["remote", 7], ["calc", 8], ["mom", 9],
  ["fact1", 10], ["library", 12], ["pocket", 13], ["empty", 14], ["fact2", 15], ["night7", 17], ["bed", 18], ["survive", 19],
  ["hall", 20], ["emptyhall", 21], ["phone", 22], ["shock", 24], ["end", 25]];
const SC = SHOTS.map(([id, line], i) => ({ id, line, start: i ? f1(ls(line) - 0.1) : 0 }));
SC.forEach((s, i) => { s.end = SC[i + 1]?.start ?? TOTAL; s.dur = f1(s.end - s.start); });
const SH = Object.fromEntries(SC.map((s) => [s.id, s]));

// sound cues on global time, read by scripts/make-audio.py
const CUES = [];
const cue = (type, t, gain = 1) => CUES.push([type, f1(t), gain]);

// ---------------- styles ----------------
const FONT_CSS = [["Regular", 400], ["Medium", 500], ["SemiBold", 600], ["Bold", 700], ["ExtraBold", 800], ["Black", 900]]
  .map(([n, w]) => `@font-face { font-family: Kanit; font-weight: ${w}; font-display: block; src: url("assets/fonts/Kanit-${n}.ttf") format("truetype"); }`).join("\n");
const CSS = `
#root { position: absolute; inset: 0; overflow: hidden; font-family: Kanit, sans-serif; }
.clip { position: absolute; inset: 0; }
svg.scene { position: absolute; inset: 0; width: 1080px; height: 1920px; overflow: hidden; }
.hc { position: absolute; background: rgba(23,23,35,.92); border: 3px solid ${C.mint}; border-radius: 20px; padding: 14px 26px 18px; color: #fff; box-shadow: 0 12px 30px rgba(0,0,0,.35); opacity: 0; white-space: nowrap; }
.pill { display: inline-flex; align-items: center; gap: 9px; background: ${C.mint}; color: #0F151C; font-weight: 600; font-size: 25px; line-height: 1; border-radius: 999px; padding: 6px 16px 8px; }
.pill::before { content: ""; width: 9px; height: 9px; border-radius: 50%; background: #0F151C; }
.big { font-weight: 700; font-size: 54px; line-height: 1.12; margin-top: 8px; }
.big small { font-size: 32px; margin-left: 4px; }
.sub { font-weight: 500; font-size: 26px; color: #C9CFDB; margin-top: 2px; }
.m { color: ${C.mint}; } .r { color: ${C.red}; } .y { color: ${C.yellow}; } .b { color: ${C.blue}; }
.meter { height: 12px; border-radius: 6px; background: rgba(255,255,255,.14); margin-top: 10px; overflow: hidden; }
.meter i { display: block; height: 100%; border-radius: 6px; transform-origin: 0 50%; }
.dayc { position: absolute; background: #F7F4EE; border-radius: 14px; overflow: hidden; box-shadow: 0 12px 30px rgba(0,0,0,.35); opacity: 0; min-width: 230px; white-space: nowrap; }
.dayc .top { height: 16px; background: ${C.red}; }
.dayc .dt { font-size: 25px; font-weight: 600; color: ${C.red}; padding: 8px 24px 0; }
.dayc .dn { font-size: 58px; font-weight: 800; color: #1B1D26; padding: 0 24px 12px; line-height: 1.08; }
.rule { position: absolute; left: 50px; top: 196px; width: 640px; background: linear-gradient(135deg, ${C.pinkA}, ${C.pinkB}); border: 4px solid #fff; border-radius: 20px; padding: 18px 30px 22px; color: #fff; box-shadow: 0 16px 40px rgba(0,0,0,.35); opacity: 0; }
.rule .pw { display: inline-flex; align-items: center; gap: 8px; background: #fff; color: ${C.pinkB}; font-weight: 600; font-size: 24px; border-radius: 999px; padding: 5px 16px 7px; }
.rule .pw::before { content: ""; width: 9px; height: 9px; border-radius: 50%; background: ${C.pinkB}; }
.rule .h { font-size: 62px; font-weight: 800; line-height: 1.12; margin-top: 10px; }
.rule .en { font-size: 20px; font-weight: 600; letter-spacing: 2px; opacity: .92; margin-top: 8px; }
.stamp { position: absolute; border: 8px solid #2FBF71; color: #2FBF71; font-weight: 900; font-size: 92px; line-height: 1; padding: 10px 30px 18px; border-radius: 18px; background: rgba(255,255,255,.88); opacity: 0; }
.paper { position: absolute; left: 54px; top: 200px; width: 972px; background: #F5F1EA; border-radius: 24px; box-shadow: 0 22px 50px rgba(0,0,0,.45); padding: 46px 46px 36px; color: #1B1D26; opacity: 0; }
.paper .clipb { position: absolute; top: -18px; left: 396px; width: 180px; height: 36px; background: #3A3F4D; border-radius: 10px; }
.paper .h { font-size: 48px; font-weight: 700; }
.paper .s { font-size: 26px; font-weight: 500; color: #5A5F6B; margin-top: 4px; }
.pbar { position: relative; height: 38px; border-radius: 19px; background: #DCD6CB; margin-top: 22px; overflow: hidden; }
.pbar i { position: absolute; inset: 0; border-radius: 19px; background: linear-gradient(90deg, #3DDC84, ${C.yellow} 55%, ${C.red}); transform-origin: 0 50%; }
.pbar b { position: absolute; right: 20px; top: 0; font-size: 28px; font-weight: 700; line-height: 38px; }
.tiles { display: flex; align-items: center; gap: 20px; margin-top: 30px; }
.tile { flex: 1; background: #262A36; border-radius: 22px; color: #fff; text-align: center; padding: 22px 10px 26px; opacity: 0; }
.tile.nv { background: #17172D; }
.tile .t { font-size: 30px; font-weight: 600; }
.tile .n { font-size: 94px; font-weight: 800; line-height: 1.05; }
.tile .u { font-size: 26px; font-weight: 500; color: #C9CFDB; }
.vs { font-size: 56px; font-weight: 800; color: ${C.red}; opacity: 0; }
.paper .sum { font-size: 31px; font-weight: 700; margin-top: 28px; opacity: 0; }
.paper .src, .print .src { font-size: 20px; font-weight: 500; letter-spacing: 1.5px; color: #8A8F9A; margin-top: 10px; opacity: 0; }
.print { position: absolute; left: 54px; top: 200px; width: 972px; background-color: ${C.print}; background-image: linear-gradient(rgba(255,255,255,.07) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.07) 2px, transparent 2px); background-size: 44px 44px; border: 3px solid rgba(160,200,255,.55); border-radius: 22px; box-shadow: 0 22px 50px rgba(0,0,0,.45); padding: 40px 46px 34px; color: #fff; opacity: 0; }
.print .h { font-size: 46px; font-weight: 700; }
.print .l { font-size: 33px; font-weight: 600; margin-top: 6px; }
.print .src { color: #8FA8CC; }
.role { position: absolute; left: 40px; top: 190px; }
.endk { position: absolute; left: 0; width: 1080px; text-align: center; color: #fff; opacity: 0; }
.chips { position: absolute; left: 0; width: 1080px; top: 760px; display: flex; justify-content: center; gap: 18px; }
.chip { font-size: 40px; font-weight: 700; color: #fff; padding: 8px 30px 12px; border-radius: 999px; opacity: 0; box-shadow: 0 8px 20px rgba(0,0,0,.3); }
`;

function composition(id, dur, { svg = "", html = "", js = "", bg = "transparent", kind = "" }) {
  return `<template>
  <style>
${FONT_CSS}
${CSS}
#root { background: ${bg}; }
  </style>
  <div data-hf-id="hf-${id}" id="root" data-composition-id="${id}" data-width="1080" data-height="1920" data-layout-allow-overflow data-layout-allow-overlap>
    <div data-hf-id="hf-${id}-clip" id="${id}-clip" class="clip" data-start="0" data-duration="${f1(dur)}" data-track-index="1">
      ${svg ? `<svg class="scene" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${D.defs()}${svg}</svg>` : ""}
      ${html}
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
}

// ---------------- motion helpers (each returns a line of timeline code) ----------------
const n2 = (t) => f1(Math.max(0, t));
const J = {
  push: (sel, d, ox, oy, a = 1, b = 1.05) => `tl.fromTo("${sel}", { scale: ${a}, svgOrigin: "${ox} ${oy}" }, { scale: ${b}, svgOrigin: "${ox} ${oy}", duration: ${f1(d)}, ease: "none" }, 0);`,
  cardIn: (sel, t) => `tl.fromTo("${sel}", { opacity: 0, scale: 0.9, y: 16 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: "back.out(1.9)" }, ${n2(t)});`,
  show: (sel, t) => `tl.set("${sel}", { opacity: 1 }, ${n2(t)});`,
  hide: (sel, t) => `tl.set("${sel}", { opacity: 0 }, ${n2(t)});`,
  fadeOut: (sel, t, d = 0.2) => `tl.to("${sel}", { opacity: 0, duration: ${d}, ease: "power1.in" }, ${n2(t)});`,
  fadeIn: (sel, t, d = 0.25, to = 1) => `tl.fromTo("${sel}", { opacity: 0 }, { opacity: ${to}, duration: ${d}, ease: "power1.out" }, ${n2(t)});`,
  pop: (sel, t, s0 = 0.4) => `tl.fromTo("${sel}", { opacity: 0, scale: ${s0}, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.34, ease: "back.out(2.6)" }, ${n2(t)});`,
  slam: (sel, t) => `tl.fromTo("${sel}", { opacity: 0, scale: 2.2, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.28, ease: "power3.in" }, ${n2(t)});`,
  blink: (pid, t) => `tl.to(".${pid}-eyes", { scaleY: 0.08, transformOrigin: "50% 50%", duration: 0.06, ease: "power1.in", yoyo: true, repeat: 1 }, ${n2(t)});`,
  bob: (sel, t, d, a = 6, p = 0.7) => `tl.to("${sel}", { y: ${-a}, duration: ${p / 2}, ease: "sine.inOut", yoyo: true, repeat: ${Math.max(1, Math.floor(d / (p / 2)) | 1)} }, ${n2(t)});`,
  shake: (sel, t, a = 12) => `tl.fromTo("${sel}", { x: 0 }, { keyframes: [{ x: ${-a} }, { x: ${a * 0.8} }, { x: ${-a * 0.5} }, { x: ${a * 0.3} }, { x: 0 }], duration: 0.32, ease: "none", immediateRender: false }, ${n2(t)});`,
  dart: (pid, t, n = 3, a = 6) => `tl.to(".${pid}-iris", { x: ${a}, duration: 0.14, ease: "power1.inOut", yoyo: true, repeat: ${n * 2 - 1} }, ${n2(t)});`,
  // count a number up inside an element (formatted with commas); runs on timeline time, so seeking is exact
  count: (sel, t, d, to, from = 0) => `{ const el = document.querySelector("${sel}"), o = { v: ${from} }; tl.to(o, { v: ${to}, duration: ${d}, ease: "power2.out", onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString("en-US"); } }, ${n2(t)}); }`,
};
const place = (x, y, s, inner, rot = 0) => `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ""} scale(${s})">${inner}</g>`;
const hero = (id, o = {}) => D.person({ id, glasses: true, ...o });
const dark = (id, op) => `<rect id="${id}" width="1080" height="1920" fill="#0B0D14" opacity="${op}" data-layout-allow-occlusion/>`;
const vig = () => `<rect width="1080" height="1920" fill="${G("vig")}" data-layout-allow-occlusion/>`;

// ---------------- the shots ----------------
const S = {};

// 1 · over the shoulder at 3 a.m.: the phone on the desk keeps lighting up
S.hook = (s, L) => {
  const p = "hk";
  const badges = ["3", "12", "27"].map((n, i) => D.badge(392, 1192, n, 26, `${p}b${i}`)).join("");
  return {
    svg: `<g id="${p}w">${D.deskView("night", { xs: 0 })}
      <g id="${p}ph">${D.deskPhone(330, 1238, `${p}phone`)}</g><g opacity="0" id="${p}bs">${badges}</g>
      ${place(470, 2560, 1.3, D.personBack({ id: `${p}hb`, tilt: -7, armL: -4, armR: 18 }))}</g>${vig()}`,
    js: [J.push(`#${p}w`, s.dur, 540, 1150, 1.0, 1.06),
      J.show(`#${p}bs`, 0), ...[0, 1, 2].map((i) => `tl.set("#${p}b0,#${p}b1,#${p}b2", { opacity: 0 }, ${f1(0.15 + i * 0.65)}); ` + J.pop(`#${p}b${i}`, 0.15 + i * 0.65, 0.3)),
      J.shake(`#${p}ph`, 0.15, 5), J.shake(`#${p}ph`, 0.8, 5), J.shake(`#${p}ph`, 1.45, 5)].join("\n"),
    cues: [["ding", 0.15], ["buzz", 0.15, 0.6], ["ding", 0.8], ["buzz", 0.8, 0.6], ["ding", 1.45], ["buzz", 1.45, 0.6]],
  };
};

// 2 · close-up, eyes on the phone; the rule card lands
S.rule = (s, L) => {
  const p = "ru", t = L(2);
  return {
    svg: `<g filter="${G("b10")}" transform="translate(-200 -260) scale(1.35)">${D.deskView("night", { xs: 0 })}</g>${dark(`${p}dk`, 0.25)}
      ${D.glow(260, 1820, 520, "screenGlow", 0.9)}
      <g id="${p}w">${place(560, 4060, 3.3, hero(`${p}h`, { eyes: "open", gaze: [-7, 7], brows: "worried", mouth: "wavy", sweat: true, bags: 0.2 }))}</g>${vig()}`,
    html: `<div class="rule" data-layout-allow-occlusion id="${p}card"><div class="pw">กฎข้อ 1 · RULE 1</div><div class="h">ห้ามปลดล็อกจอ<br>แม้แต่<span class="y">ครั้งเดียว</span></div><div class="en">NEVER UNLOCK THE SCREEN. NOT EVEN ONCE.</div></div>`,
    js: [J.push(`#${p}w`, s.dur, 540, 900, 1.0, 1.05), `tl.set("#${p}card", { rotation: -2 }, 0);`,
      `tl.fromTo("#${p}card", { opacity: 0, y: -40, scale: 1.08 }, { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: "back.out(1.6)" }, ${f1(t + 0.1)});`,
      J.blink(`${p}h`, t + 0.9), `tl.fromTo(".${p}h-sweat", { y: 0 }, { y: 26, duration: 0.6, ease: "power1.in" }, ${f1(t + 1.3)});`].join("\n"),
    cues: [["slam", t + 0.1], ["gulp", t + 1.35]],
  };
};

// 3 · meet Phum at his desk; the phone keeps buzzing
S.intro = (s, L) => {
  const p = "in", t = L(3);
  const h = hero(`${p}h`, { armR: [150, -470], armL: [-150, -470], mouth: "smile", bags: 0.1 });
  return {
    svg: `<g id="${p}w">${D.studyRoom("night", { hero: place(540, 1915, 1.3, h), front: `<g id="${p}phw">${D.deskPhone(780, 1302, `${p}phone`)}</g>` + D.badge(840, 1262, "41", 24, `${p}bd`), xs: 0, clock: [11, 40] })}</g>${vig()}`,
    js: [J.push(`#${p}w`, s.dur, 540, 1000, 1.0, 1.05), J.pop(`#${p}bd`, t + 0.9), J.shake(`#${p}phw`, t + 0.9, 5), J.blink(`${p}h`, t + 1.7), J.bob(`#${p}h`, 0, s.dur, 4, 1.6)].join("\n"),
    cues: [["buzz", t + 0.9, 0.5]],
  };
};

// 4 · insert: phone into the drawer, drawer shut, padlock
S.drawer = (s, L) => {
  const p = "dr", t = L(4);
  const phone = `${R(-100, -200, 200, 400, G("phone"), 34)}${R(-88, -188, 176, 376, "#1E2433", 26)}${R(-86, -120, 172, 60, "#2C3550", 12)}${D.badge(70, -170, "52", 26)}`;
  const handTop = `<path d="M-120 -560 L-110 -150 Q-100 -110 -60 -120 L60 -130 Q100 -140 104 -180 L120 -560Z" fill="${G("skin")}"/>${[0, 1, 2].map((i) => `<rect x="${-70 + i * 50}" y="-200" width="44" height="120" rx="22" fill="${G("skin")}"/>`).join("")}`;
  return {
    svg: `${R(0, 0, 1080, 1920, "#2A2230")}
      <g id="${p}box">${R(200, 640, 680, 760, "#3A2A1F", 10)}${R(230, 670, 620, 700, "#2B1F17", 6)}${R(230, 670, 620, 30, "#000", 0, 'opacity=".25"')}
        ${R(250, 1180, 140, 90, "#C9C2B4", 6)}${R(700, 1160, 120, 160, "#E5484D", 6, 'opacity=".8"')}
        <g transform="translate(540 1000)"><g id="${p}ph">${phone}</g></g>
        ${R(170, 1380, 740, 230, G("woodDk"), 14)}${R(470, 1470, 140, 26, "#D9C9A8", 13)}</g>
      <g transform="translate(540 1000)"><g id="${p}hand">${handTop}</g></g>
      ${R(0, 0, 1080, 660, G("deskTop"))}${R(0, 640, 1080, 26, "#8E6A4A")}${R(0, 660, 1080, 20, "#000", 0, 'opacity=".25"')}
      ${D.openBook(300, 330, 360)}
      <g id="${p}lock" opacity="0">${D.padlock(540, 990, 2.2)}</g>
      <g id="${p}fx" opacity="0">${D.fxText(760, 860, "แกร๊ก!", C.yellow, 110, 8)}</g>${vig()}`,
    js: [`tl.fromTo("#${p}ph", { y: -560 }, { y: 0, duration: 0.5, ease: "power2.out" }, 0);`,
      `tl.fromTo("#${p}hand", { y: -560 }, { y: 0, duration: 0.5, ease: "power2.out" }, 0);`,
      `tl.to("#${p}hand", { y: -900, duration: 0.35, ease: "power2.in" }, ${f1(t + 0.45)});`,
      `tl.to("#${p}box", { y: -560, duration: 0.32, ease: "power3.in" }, ${f1(t + 0.75)});`,
      J.shake(`#${p}box`, t + 1.08, 6), J.pop(`#${p}lock`, t + 1.2, 1.6), J.pop(`#${p}fx`, t + 1.25)].join("\n"),
    cues: [["slide", t + 0.75], ["thud", t + 1.07, 0.6], ["lock", t + 1.2]],
  };
};

// a clock whose hands spin (time-lapse); returns [svg, js]
function spinClock(p, x, y, r, h, m, t, d, turns, dark = false) {
  const hand = (id, l, w) => `<g transform="translate(${x} ${y})"><g id="${id}"><path d="M0 0 L0 ${-l}" stroke="${dark ? "#E9E4DA" : "#2A2D36"}" stroke-width="${w}" stroke-linecap="round"/></g></g>`;
  const svg = `<circle cx="${x}" cy="${y}" r="${r + 7}" fill="${dark ? "#5A6584" : "#3A3F4D"}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${dark ? "#3A4566" : "#F8F6F1"}"/>
    ${[...Array(12)].map((_, i) => { const a = (i * 30 * Math.PI) / 180; return `<circle cx="${f1(x + Math.sin(a) * r * 0.8)}" cy="${f1(y - Math.cos(a) * r * 0.8)}" r="${i % 3 ? 2 : 3.5}" fill="#8A8F9A"/>`; }).join("")}
    ${hand(`${p}hh`, r * 0.5, 6)}${hand(`${p}mm`, r * 0.72, 4)}<circle cx="${x}" cy="${y}" r="5" fill="${C.red}"/>`;
  const js = `tl.set("#${p}hh", { rotation: ${((h % 12) + m / 60) * 30}, transformOrigin: "50% 100%" }, 0); tl.set("#${p}mm", { rotation: ${m * 6}, transformOrigin: "50% 100%" }, 0);
  tl.to("#${p}mm", { rotation: "+=${turns * 360}", duration: ${d}, ease: "power1.inOut" }, ${n2(t)}); tl.to("#${p}hh", { rotation: "+=${turns * 30}", duration: ${d}, ease: "power1.inOut" }, ${n2(t)});`;
  return [svg, js];
}

// 5 · day 1: six hours fly by, he's glowing
S.day1 = (s, L) => {
  const p = "d1", t = L(5);
  const h = hero(`${p}h`, { armR: [40, -470], armL: [-150, -468], propR: "pencil", eyes: "happy", mouth: "grin", blush: true, bags: 0.05 });
  const [ck, ckJs] = spinClock(p, 890, 300, 46, 9, 0, 0.2, s.dur - 0.4, 6);
  const sparks = [[350, 560, 26], [740, 520, 20], [700, 760, 16], [380, 800, 14]].map(([x, y, r], i) => `<g id="${p}sp${i}" opacity="0">${D.star4(x, y, r, i % 2 ? C.yellow : "#fff")}</g>`).join("");
  return {
    svg: `<g id="${p}w">${D.studyRoom("day", { hero: place(540, 1915, 1.3, h), front: D.openBook(560, 1300, 340), xs: 0, clock: [9, 0] })}${ck}${sparks}
      <g id="${p}fx" opacity="0">${D.fxText(820, 1110, "6 ชม.", C.mint, 96, 6)}</g></g>${vig()}`,
    js: [J.push(`#${p}w`, s.dur, 540, 1000, 1.0, 1.04), ckJs, `tl.to("#${p}h .armR", { y: "+=10", duration: 0.12, yoyo: true, repeat: ${Math.floor(s.dur / 0.12) | 1}, ease: "sine.inOut" }, 0);`,
      ...[0, 1, 2, 3].map((i) => J.pop(`#${p}sp${i}`, t + 0.9 + i * 0.18)), ...[0, 1, 2, 3].map((i) => `tl.to("#${p}sp${i}", { rotation: 90, transformOrigin: "50% 50%", duration: 1.2, ease: "none" }, ${f1(t + 0.9 + i * 0.18)});`),
      J.pop(`#${p}fx`, t + 1.0)].join("\n"),
    cues: [["scribble", 0.1, 0.5], ["tick", 0.3, 0.4], ["shimmer", t + 0.9], ["pop", t + 1.0]],
  };
};

// 6 · day 3: fidgeting, eyes darting
S.day3 = (s, L) => {
  const p = "d3", t = L(6);
  const h = hero(`${p}h`, { armR: [150, -470], armL: [-150, -470], eyes: "half", mouth: "wavy", brows: "worried", bags: 0.45 });
  const lines = `<g id="${p}ml" opacity="0" stroke="#3A3F4D" stroke-width="7" stroke-linecap="round"><path d="M300 1220 L270 1190"/><path d="M290 1250 L250 1240"/><path d="M780 1220 L810 1190"/><path d="M790 1250 L830 1240"/></g>`;
  return {
    svg: `<g id="${p}w">${D.studyRoom("day3", { hero: place(540, 1915, 1.3, h), front: D.openBook(560, 1300, 340) + lines, xs: 2, clock: [16, 10] })}</g>${vig()}`,
    js: [J.push(`#${p}w`, s.dur, 540, 1000, 1.0, 1.05), `tl.to("#${p}h .armL, #${p}h .armR", { y: "+=12", duration: 0.09, yoyo: true, repeat: ${Math.floor(s.dur / 0.09) | 1}, ease: "power1.inOut", stagger: 0.045 }, 0.1);`,
      J.dart(`${p}h`, t + 0.3, 4, 7), J.fadeIn(`#${p}ml`, t + 0.2, 0.1)].join("\n"),
    cues: [["taps", 0.1, 0.7]],
  };
};

// 7 · insert: thumb swiping an air-con remote like a phone
S.remote = (s, L) => {
  const p = "rm", t = L(7);
  const remote = `${R(-130, -400, 260, 800, "#F4F2EC", 60)}${R(-130, -400, 40, 800, "#000", 30, 'opacity=".05"')}${R(-92, -330, 184, 120, "#9FC3A0", 16)}
    ${T(0, -244, "25°", { size: 70, weight: 700, fill: "#24402A" })}${[...Array(8)].map((_, i) => `<circle cx="${-50 + (i % 2) * 100}" cy="${-110 + Math.floor(i / 2) * 90}" r="30" fill="${i === 0 ? "#E5484D" : "#D9D5CC"}"/>`).join("")}`;
  const thumb = `<path d="M-60 140 Q-40 0 10 -40 Q50 -60 64 -20 Q70 30 30 90 L-10 220Z" fill="${G("skin")}"/><ellipse cx="34" cy="-20" rx="22" ry="30" fill="#F9DEC7" opacity=".6"/>`;
  return {
    svg: `<g filter="${G("b10")}">${D.studyRoom("day3", { xs: 2 })}</g>${dark(`${p}dk`, 0.2)}
      <g id="${p}w"><g transform="translate(520 1020) rotate(-8)">${remote}</g>
      <path d="M380 1920 L330 1300 Q330 1200 420 1190 L700 1210 Q790 1230 780 1330 L760 1920Z" fill="${G("skin")}"/>
      ${[0, 1, 2].map((i) => `<rect x="${330 - i * 4}" y="${1060 + i * 110}" width="140" height="84" rx="42" fill="${G("skin")}"/>`).join("")}
      <g transform="translate(640 1140)"><g id="${p}th">${thumb}</g></g>
      <g id="${p}arc" opacity="0" fill="none" stroke="${C.mint}" stroke-width="10" stroke-linecap="round"><path d="M760 760 Q820 860 770 980"/><path d="M820 720 Q900 860 830 1020"/></g></g>${vig()}`,
    js: [J.push(`#${p}w`, s.dur, 540, 1100, 1.0, 1.05),
      `tl.to("#${p}th", { y: -150, x: -10, duration: 0.22, ease: "power2.out", yoyo: true, repeat: 5 }, ${f1(t + 0.1)});`,
      `tl.fromTo("#${p}arc", { opacity: 0 }, { opacity: 1, duration: 0.11, yoyo: true, repeat: 5 }, ${f1(t + 0.1)});`].join("\n"),
    cues: [["swipe", t + 0.1], ["swipe", t + 0.54], ["swipe", t + 0.98]],
  };
};

// 8 · the calculator held to his ear
S.calc = (s, L) => {
  const p = "ca", t = L(8);
  const h = hero(`${p}h`, { armR: [72, -918], armL: [-150, -470], propR: "calc", eyes: "half", mouth: "o", brows: "normal", bags: 0.5 });
  return {
    svg: `<g id="${p}w">${D.studyRoom("day3", { hero: place(540, 1915, 1.3, h), front: D.openBook(560, 1300, 340), xs: 2, clock: [16, 40] })}
      <g id="${p}fx" opacity="0">${D.fxText(300, 560, "ฮัลโหล?", "#fff", 80, -8).replace(/stroke="#fff"/, 'stroke="#2A2D36"')}</g></g>${vig()}`,
    js: [J.push(`#${p}w`, s.dur, 640, 800, 1.0, 1.08), J.pop(`#${p}fx`, t + 0.8), `tl.to(".${p}h-head", { rotation: 6, transformOrigin: "50% 90%", duration: 0.4, ease: "sine.inOut" }, ${f1(t + 0.2)});`].join("\n"),
    cues: [["boop", t + 0.5], ["pop", t + 0.8, 0.6]],
  };
};

// 9 · mom in the doorway, unimpressed
S.mom = (s, L) => {
  const p = "mo", t = L(9);
  const room = `${R(0, 0, 1080, 1920, G("wallHome"))}${R(80, 300, 520, 1500, "#8A6448", 10)}${R(110, 330, 460, 1470, "#E8D4BC")}
    ${R(700, 420, 180, 230, "#6E5240", 8)}${R(716, 436, 148, 198, "#9EC3D8")}${R(760, 700, 220, 160, "#6E5240", 8)}${R(776, 716, 188, 128, "#F2C9A0")}`;
  return {
    svg: `<g filter="${G("b10")}">${room}</g>${dark(`${p}dk`, 0.1)}
      <g id="${p}w">${place(540, 3980, 3.2, D.person({ id: `${p}h`, kind: "mom", eyes: "half", brows: "raised", mouth: "flat", earring: true }))}</g>${vig()}`,
    html: `<div class="hc role" data-layout-allow-occlusion id="${p}card"><div class="pill">แม่ · MOM</div><div class="big">คุณแม่ปราณี</div><div class="sub">เห็นเหตุการณ์ทั้งหมด</div></div>`,
    js: [J.push(`#${p}w`, s.dur, 540, 900, 1.0, 1.04), J.cardIn(`#${p}card`, t), J.blink(`${p}h`, t + 1.2),
      `tl.to(".${p}h-head", { rotation: -5, transformOrigin: "50% 90%", duration: 0.5, ease: "sine.inOut" }, ${f1(t + 0.4)});`].join("\n"),
    cues: [["pop", t]],
  };
};

// 10 · research card: 2,617 touches a day vs Phum's zero
S.fact1 = (s, L) => {
  const p = "f1", t = L(10), t2 = L(11);
  return {
    svg: `<g filter="${G("bAnim")}">${D.studyRoom("day3", { hero: place(540, 1915, 1.3, hero(`${p}h`, { eyes: "half", mouth: "flat", bags: 0.5 })), xs: 2 })}</g>${dark(`${p}dk`, 0.45)}`,
    html: `<div class="paper" data-layout-allow-occlusion id="${p}card"><div class="clipb"></div>
      <div class="h">งานวิจัยพบว่า · <span class="r">TOUCHES</span></div><div class="s">แตะ ปัด กด มือถือต่อวัน · TOUCHES PER DAY</div>
      <div class="pbar"><i id="${p}fill"></i><b id="${p}num">0</b></div>
      <div class="tiles"><div class="tile" id="${p}t1"><div class="t">คนทั่วไป</div><div class="n y">2,617</div><div class="u">ครั้งต่อวัน</div></div>
        <div class="vs" id="${p}vs">vs</div>
        <div class="tile nv" id="${p}t2"><div class="t">ภูมิ</div><div class="n b">0</div><div class="u">ครั้ง · 3 วันติด</div></div></div>
      <div class="sum" id="${p}sum">หยิบขึ้นมาใช้เฉลี่ย 76 รอบต่อวัน</div>
      <div class="src" id="${p}src">SOURCE: DSCOUT, MOBILE TOUCHES STUDY (2016)</div></div>`,
    js: [`tl.fromTo("#${s.id}bAnimS", { attr: { stdDeviation: 3 } }, { attr: { stdDeviation: 14 }, duration: 0.4, ease: "power2.out" }, 0);`,
      J.fadeIn(`#${p}dk`, 0, 0.3, 0.5),
      `tl.fromTo("#${p}card", { opacity: 0, y: 120 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.05);`,
      `tl.fromTo("#${p}fill", { scaleX: 0 }, { scaleX: 1, duration: ${f1(ld(10) * 0.75)}, ease: "power2.out" }, ${f1(t + 0.4)});`,
      J.count(`#${p}num`, t + 0.4, f1(ld(10) * 0.75), 2617),
      J.cardIn(`#${p}t1`, t + ld(10) * 0.72), J.pop(`#${p}vs`, t2 - 0.05), J.cardIn(`#${p}t2`, t2 + 0.1),
      `tl.fromTo("#${p}t2 .n", { scale: 1 }, { scale: 1.18, duration: 0.18, yoyo: true, repeat: 3, transformOrigin: "50% 50%" }, ${f1(t2 + 0.5)});`,
      J.fadeIn(`#${p}sum`, t2 + 0.45), J.fadeIn(`#${p}src`, t2 + 0.6)].join("\n"),
    cues: [["whoosh", 0], ["count", t + 0.4], ["pop", t + ld(10) * 0.72], ["pop", t2 - 0.05, 0.7], ["pop", t2 + 0.1]],
  };
};

// library pieces shared by day 5 shots
const extras = (p) => `<g filter="${G("b4")}" opacity=".95">${place(200, 1840, 0.95, D.person({ id: `${p}x1`, kind: "long", outfit: "rose", eyes: "half", mouth: "flat", armR: [120, -470], armL: [-120, -470] }))}
  ${place(890, 1850, 0.95, D.person({ id: `${p}x2`, kind: "short", outfit: "teal", eyes: "half", mouth: "flat", gaze: [0, 6], armR: [120, -470], armL: [-120, -470] }))}</g>`;

// 11 · day 5 in the library
S.library = (s, L) => {
  const p = "lb", t = L(12);
  const h = hero(`${p}h`, { armR: [120, -470], armL: [-120, -470], eyes: "half", gaze: [0, 7], mouth: "flat", bags: 0.7 });
  return {
    svg: `<g id="${p}w">${D.library({ extras: extras(p), hero: place(540, 1880, 1.25, h), front: D.openBook(540, 1290, 330) })}</g>${vig()}`,
    js: [J.push(`#${p}w`, s.dur, 540, 1000, 1.0, 1.05), J.blink(`${p}h`, t + 1.0), J.bob(`#${p}h`, 0, s.dur, 3, 1.8)].join("\n"),
    cues: [["page", t + 0.4, 0.6]],
  };
};

// 12 · insert: the jeans pocket buzzes three times
S.pocket = (s, L) => {
  const p = "pk", t = L(13);
  const arcs = (i) => `<g id="${p}a${i}" opacity="0" fill="none" stroke="${C.yellow}" stroke-width="10" stroke-linecap="round"><path d="M280 820 Q240 900 280 980"/><path d="M220 790 Q170 900 220 1010"/><path d="M800 820 Q840 900 800 980"/><path d="M860 790 Q910 900 860 1010"/></g>`;
  const words = [[260, 600, -10], [800, 560, 8], [540, 1260, -4]].map(([x, y, r], i) => `<g id="${p}w${i}" opacity="0">${D.fxText(x, y, "บรื้ด", C.yellow, 104, r)}</g>`).join("");
  return {
    svg: `<g filter="${G("b10")}">${D.library({})}</g>${dark(`${p}dk`, 0.25)}
      <g id="${p}w"><path d="M120 1920 L180 520 Q540 430 900 520 L960 1920Z" fill="${G("jeans")}"/>
      <path d="M300 520 Q330 760 560 820 L620 830" fill="none" stroke="#1E2742" stroke-width="12"/>
      <path d="M300 520 Q330 760 560 820 L620 830" fill="none" stroke="#E0A33A" stroke-width="4" stroke-dasharray="14 10" transform="translate(10 14)"/>
      <path d="M760 520 L740 1920" stroke="#E0A33A" stroke-width="4" stroke-dasharray="14 10"/><circle cx="600" cy="826" r="10" fill="#C9A24A"/>
      <path d="M180 520 Q540 430 900 520 L900 560 Q540 470 180 560Z" fill="#253050"/></g>
      ${[0, 1, 2].map(arcs).join("")}${words}${vig()}`,
    js: [J.push(`#${p}w`, s.dur, 540, 900, 1.0, 1.04),
      ...[0, 1, 2].map((i) => [J.shake(`#${p}w`, t + 0.05 + i * 0.36, 9), `tl.fromTo("#${p}a${i}", { opacity: 1 }, { opacity: 0, duration: 0.3 }, ${f1(t + 0.05 + i * 0.36)});`, J.pop(`#${p}w${i}`, t + 0.05 + i * 0.36)].join("\n"))].join("\n"),
    cues: [0, 1, 2].map((i) => ["buzz", t + 0.05 + i * 0.36]),
  };
};

// 13 · the pocket is empty — the phone is still locked in the drawer at home
S.empty = (s, L) => {
  const p = "em", t = L(14);
  const h = hero(`${p}h`, { armR: [190, -700], armL: [-120, -470], eyes: "wide", mouth: "open", sweat: true, bags: 0.7 });
  const bubble = `<g id="${p}bub" opacity="0"><g transform="translate(0 240)"><circle cx="300" cy="560" r="20" fill="#fff"/><circle cx="250" cy="490" r="30" fill="#fff"/>
    <ellipse cx="250" cy="330" rx="200" ry="130" fill="#fff"/>${R(140, 270, 220, 110, G("woodDk"), 10)}${R(150, 280, 200, 60, "#2B1F17", 6)}${R(190, 286, 120, 46, "#1E2433", 8)}${D.glow(250, 309, 90, "screenGlow", 1)}${D.padlock(250, 366, 0.7)}</g></g>`;
  return {
    svg: `<g id="${p}w">${D.library({ extras: extras(p), hero: place(540, 2420, 1.9, h) })}</g>${bubble}
      <g id="${p}fx" opacity="0">${D.fxText(830, 520, "ห๊ะ!?", C.red, 130, 10)}</g>${vig()}`,
    js: [J.push(`#${p}w`, s.dur, 540, 900, 1.06, 1.0), `tl.from("#${p}h .armR", { y: "+=140", duration: 0.3, ease: "back.out(2)" }, ${f1(t + 0.1)});`,
      J.pop(`#${p}fx`, t + 0.9), J.pop(`#${p}bub`, t + 1.3, 0.6)].join("\n"),
    cues: [["huh", t + 0.9], ["pop", t + 1.3, 0.6]],
  };
};

// 14 · blueprint card: phantom vibration, 9 in 10 students
S.fact2 = (s, L) => {
  const p = "f2", t = L(15), t2 = L(16);
  const ppl = [...Array(10)].map((_, i) => `<svg id="${p}pp${i}" width="64" height="96" viewBox="0 0 64 96" style="opacity:.35"><circle cx="32" cy="22" r="18" fill="${i < 9 ? C.yellow : "#8FA8CC"}"/><path d="M6 96 Q6 46 32 46 Q58 46 58 96Z" fill="${i < 9 ? C.yellow : "#8FA8CC"}"/></svg>`).join("");
  const diagram = `<svg width="880" height="300" viewBox="0 0 880 300" style="display:block;margin-top:18px">
    <path d="M120 290 L150 40 Q260 10 370 40 L400 290Z" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="14 10"/>
    <path d="M180 40 Q200 150 300 170" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="10 8"/>
    <g id="${p}arc" fill="none" stroke="${C.yellow}" stroke-width="7" stroke-linecap="round"><path d="M90 120 Q70 165 90 210"/><path d="M60 100 Q30 165 60 230"/><path d="M430 120 Q450 165 430 210"/><path d="M460 100 Q490 165 460 230"/></g>
    <path d="M500 160 L560 130 L600 170 L650 120" fill="none" stroke="${C.red}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M760 70 Q820 60 830 120 Q860 140 840 180 Q850 230 790 235 Q760 260 720 235 Q670 240 670 190 Q640 160 670 125 Q670 75 720 75 Q735 60 760 70Z" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="12 8"/>
    <circle cx="760" cy="150" r="20" fill="${C.yellow}" id="${p}spark"/>
    <text x="260" y="290" text-anchor="middle" font-family="Kanit" font-size="26" font-weight="600" fill="#BFD0EA">ไม่มีมือถือในกระเป๋า</text>
    <text x="755" y="290" text-anchor="middle" font-family="Kanit" font-size="26" font-weight="600" fill="#BFD0EA">สมองส่งสัญญาณหลอก</text></svg>`;
  return {
    svg: `<g filter="${G("bAnim")}">${D.library({ extras: extras(p) })}</g>${dark(`${p}dk`, 0.5)}`,
    html: `<div class="print" data-layout-allow-occlusion id="${p}card"><div class="h">แฟนทอมไวเบรชัน · <span class="y">PHANTOM VIBRATION</span></div>${diagram}
      <div class="l">สมองหลอกว่ามือถือ <span class="y">สั่น</span> ทั้งที่ไม่มีอะไรสั่นเลย</div>
      <div style="display:flex;align-items:center;gap:26px;margin-top:22px"><div style="display:flex;gap:8px">${ppl}</div><div style="font-size:92px;font-weight:800;color:${C.yellow};line-height:1" id="${p}pct">89%</div></div>
      <div class="l" style="font-size:28px;color:#BFD0EA">ของนักศึกษาที่ถูกสำรวจ เคยรู้สึกแบบนี้</div>
      <div class="src" id="${p}src">SOURCE: DROUIN ET AL., COMPUTERS IN HUMAN BEHAVIOR (2012)</div></div>`,
    js: [`tl.fromTo("#${s.id}bAnimS", { attr: { stdDeviation: 3 } }, { attr: { stdDeviation: 14 }, duration: 0.4, ease: "power2.out" }, 0);`,
      J.fadeIn(`#${p}dk`, 0, 0.3, 0.55), `tl.fromTo("#${p}card", { opacity: 0, y: 120 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.05);`,
      `tl.fromTo("#${p}arc", { opacity: 0.15 }, { opacity: 1, duration: 0.18, yoyo: true, repeat: 7 }, ${f1(t + 0.5)});`,
      `tl.fromTo("#${p}spark", { scale: 0.4, transformOrigin: "50% 50%" }, { scale: 1.3, duration: 0.25, yoyo: true, repeat: 5 }, ${f1(t + 1.2)});`,
      ...[...Array(10)].map((_, i) => `tl.to("#${p}pp${i}", { opacity: 1, duration: 0.12 }, ${f1(t2 + 0.1 + i * 0.09)});`),
      J.pop(`#${p}pct`, t2 + 1.0), J.fadeIn(`#${p}src`, t2 + 0.3)].join("\n"),
    cues: [["whoosh", 0], ["buzz", t + 0.5, 0.35], ...[...Array(9)].map((_, i) => ["blip", t2 + 0.1 + i * 0.09, 0.5]), ["pop", t2 + 1.0]],
  };
};

// red specks drifting up (day 7)
const specks = (p, n, seed) => { const r = D.rng(seed); return [...Array(n)].map((_, i) => `<circle id="${p}s${i}" cx="${f1(r() * 1080)}" cy="${f1(300 + r() * 1400)}" r="${f1(2 + r() * 4)}" fill="#FF5A6A" opacity="${f1(0.3 + r() * 0.5)}"/>`).join(""); };
const specksJs = (p, n, d, seed) => { const r = D.rng(seed + 1); return [...Array(n)].map((_, i) => `tl.to("#${p}s${i}", { y: ${-f1(60 + r() * 120)}, x: ${f1((r() - 0.5) * 60)}, duration: ${f1(d)}, ease: "none" }, 0);`).join("\n"); };

// 15 · day 7, 3 a.m.: the drawer glows red
S.night7 = (s, L) => {
  const p = "n7", t = L(17);
  return {
    svg: `<g id="${p}w">${D.deskView("night7", { xs: 6, lock: true })}
      ${place(470, 2420, 1.3, D.personBack({ id: `${p}hb`, tilt: 12, armL: -2, armR: 4 }))}</g>${specks(p, 26, 77)}
      <rect width="1080" height="1920" fill="#FF2D55" opacity=".06"/>${vig()}`,
    js: [J.push(`#${p}w`, s.dur, 850, 1430, 1.0, 1.07), specksJs(p, 26, s.dur, 77), `tl.to("#${p}w", { opacity: 0.85, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, ${f1(t + 0.3)});`].join("\n"),
    cues: [["drone", 0]],
  };
};

// 16 · in bed, eyes shut: notification badges bloom across the dark
S.bed = (s, L) => {
  const p = "bd", t = L(18);
  const pos = [[300, 420, "1"], [760, 560, "4"], [470, 760, "12"], [860, 900, "38"], [230, 980, "99+"], [620, 330, "7"]];
  const items = pos.map(([x, y, n], i) => `<g id="${p}b${i}" opacity="0">${D.badge(x, y, n, i === 4 ? 56 : 42)}</g>`).join("");
  const tings = [[420, 360], [880, 480], [600, 700], [330, 900]].map(([x, y], i) => `<g id="${p}t${i}" opacity="0">${D.fxText(x, y, "ติ๊ง!", C.mint, 70, (i % 2 ? 8 : -8))}</g>`).join("");
  const headSvg = `<g id="${p}hd">${place(250, 1250, 1.05, D.head({ id: `${p}h`, eyes: "squeeze", mouth: "wavy", brows: "worried", bags: 0.9 }), -80)}</g>`;
  return {
    svg: `<g id="${p}w">${D.bedroom({ hero: headSvg })}</g>${specks(p, 18, 91)}${items}${tings}<rect width="1080" height="1920" fill="#FF2D55" opacity=".05"/>${vig()}`,
    js: [J.push(`#${p}w`, s.dur, 300, 1250, 1.0, 1.08), specksJs(p, 18, s.dur, 91),
      ...pos.map((_, i) => J.pop(`#${p}b${i}`, t + 0.25 + i * 0.32)), ...[0, 1, 2, 3].map((i) => J.pop(`#${p}t${i}`, t + 0.25 + i * 0.32) + J.fadeOut(`#${p}t${i}`, t + 0.6 + i * 0.32, 0.15)),
      J.shake(`#${p}hd`, t + 1.2, 6)].join("\n"),
    cues: pos.map((_, i) => ["ding", t + 0.25 + i * 0.32, 0.8]),
  };
};

// 17 · morning: the last box crossed off, the rule card comes back stamped
S.survive = (s, L) => {
  const p = "sv", t = L(19);
  const cw = 800 / 7, hh = Math.max(46, cw * 0.42), cx = 140 + (11 % 7) * cw + cw / 2, cy = 640 + hh + cw * 0.72 + Math.floor(11 / 7) * cw;
  const x = `<path id="${p}x" d="M${f1(cx - cw * 0.3)} ${f1(cy - cw * 0.42)} L${f1(cx + cw * 0.3)} ${f1(cy + cw * 0.18)} M${f1(cx + cw * 0.3)} ${f1(cy - cw * 0.42)} L${f1(cx - cw * 0.3)} ${f1(cy + cw * 0.18)}" stroke="${C.red}" stroke-width="11" stroke-linecap="round" fill="none" stroke-dasharray="400" stroke-dashoffset="400"/>`;
  return {
    svg: `${R(0, 0, 1080, 1920, G("wallDay"))}${D.glow(300, 500, 900, "sunGlow", 0.9)}
      <g id="${p}w">${D.calendar(140, 640, 800, 6, { hi: 11 })}${x}</g>${vig()}`,
    html: `<div class="rule" data-layout-allow-occlusion id="${p}card" style="top:196px"><div class="pw">กฎข้อ 1 · RULE 1</div><div class="h">ห้ามปลดล็อกจอ<br>แม้แต่<span class="y">ครั้งเดียว</span></div><div class="en">NEVER UNLOCK THE SCREEN. NOT EVEN ONCE.</div></div>
      <div class="stamp" data-layout-allow-occlusion id="${p}st" style="left:560px;top:300px">รอด!</div>`,
    js: [J.push(`#${p}w`, s.dur, 540, 1100, 1.0, 1.04), `tl.to("#${p}x", { attr: { "stroke-dashoffset": 0 }, duration: 0.45, ease: "power2.inOut" }, ${f1(t + 0.5)});`,
      `tl.set("#${p}card", { rotation: -2 }, 0);`, J.cardIn(`#${p}card`, t + 1.0), `tl.set("#${p}st", { rotation: -12 }, 0);`, J.slam(`#${p}st`, t + 1.5)].join("\n"),
    cues: [["marker", t + 0.5], ["pop", t + 1.0], ["stamp", t + 1.75], ["shimmer", t + 1.8, 0.7]],
  };
};

// 18-19 · the exam hall: walking in confident, then the wide shot shows it's empty
const hallHero = (id, o) => place(930, 1262, 0.56, hero(id, { backpack: true, armR: [140, -470], armL: [-140, -470], ...o }));
S.hall = (s, L) => {
  const p = "ha", t = L(20);
  return {
    svg: `<g id="${p}w">${D.examHall({ hero: `<g id="${p}hw">${hallHero(`${p}h`, { mouth: "grin", eyes: "open", bags: 0.5 })}</g>` })}</g>${vig()}`,
    js: [J.push(`#${p}w`, s.dur, 960, 960, 1.6, 1.7), `tl.fromTo("#${p}hw", { x: 30 }, { x: 0, duration: ${f1(s.dur)}, ease: "none" }, 0);`, J.bob(`#${p}hw`, 0, s.dur, 8, 0.5)].join("\n"),
    cues: [["steps", 0.05], ["door", 0.0, 0.5]],
  };
};
S.emptyhall = (s, L) => {
  const p = "eh", t = L(21);
  const q = `<g id="${p}q" opacity="0">${D.fxText(900, 640, "?", C.yellow, 90, 10)}${D.fxText(990, 600, "?", "#fff", 70, -8).replace(/stroke="#fff"/, 'stroke="#2A2D36"')}</g>`;
  return {
    svg: `<g id="${p}w">${D.examHall({ hero: hallHero(`${p}h`, { mouth: "flat", eyes: "wide", bags: 0.5 }) + q })}</g>${vig()}`,
    js: [J.push(`#${p}w`, s.dur, 540, 1000, 1.0, 1.02), J.pop(`#${p}q`, t + 0.3)].join("\n"),
    cues: [["scratch", 0.0], ["pop", t + 0.3, 0.5]],
  };
};

// 20 · the phone wakes up: 99+, and the announcement from Tuesday 15:21
S.phone = (s, L) => {
  const p = "pn", t = L(22), t2 = L(23);
  const X = 318, Y = 398, W = 444;
  const lock = `<g id="${p}lock" opacity="0">${R(X, Y, W, 924, "#1A2240")}${D.glow(540, 700, 420, "mintGlow", 0.7)}
    ${T(540, 610, "08:47", { size: 120, weight: 600 })}${T(540, 660, "ศุกร์ 11 ธันวาคม", { size: 30, weight: 500, fill: "#C9D3EA" })}
    ${[["วศ.4/2 ห้องเรา", "ข้อความใหม่ 99+"], ["แม่", "ภูมิ ตื่นยังลูก"], ["ต้น", "@ภูมิ อยู่ไหนนน"]].map(([a, b], i) => `<g id="${p}n${i}" opacity="0">${R(X + 22, 720 + i * 112, W - 44, 96, "#fff", 20, 'opacity=".16"')}<circle cx="${X + 70}" cy="${768 + i * 112}" r="24" fill="${i ? "#7E9DD2" : "#2FBF71"}"/>
      ${T(X + 108, 758 + i * 112, a, { size: 26, weight: 700, anchor: "start" })}${T(X + 108, 792 + i * 112, b, { size: 24, weight: 500, anchor: "start", fill: "#DCE3F2" })}</g>`).join("")}
    ${D.badge(X + W - 50, 744, "99+", 30, `${p}nb`)}</g>`;
  const bub = (y, name, lines, o = {}) => `<g ${o.id ? `id="${o.id}"` : ""}>${T(X + 30, y, name, { size: 21, weight: 600, anchor: "start", fill: "#9AA6BF" })}
    ${R(X + 24, y + 10, o.w || 330, 22 + lines.length * 36, o.hl ? "#FFFFFF" : "#2B3247", 20, o.hl ? `stroke="${C.yellow}" stroke-width="5"` : "")}
    ${lines.map((ln, i) => T(X + 44, y + 50 + i * 36, ln, { size: 26, weight: o.hl ? 700 : 500, anchor: "start", fill: o.hl ? "#1B1D26" : "#E6EAF3" })).join("")}
    ${o.time ? T(X + 24 + (o.w || 330) + 10, y + 26 + lines.length * 36, o.time, { size: 19, weight: 500, anchor: "start", fill: "#9AA6BF" }) : ""}</g>`;
  const sep = (y, s2) => `${R(440, y - 26, 200, 36, "#2B3247", 18)}${T(540, y, s2, { size: 20, weight: 600, fill: "#9AA6BF" })}`;
  const chat = `<g id="${p}chat" opacity="0">${R(X, Y, W, 924, "#141A2B")}${R(X, Y, W, 118, "#232A3D")}${T(540, 478, "วศ.4/2 ห้องเรา (99+)", { size: 28, weight: 700 })}
    ${sep(560, "อังคาร 8 ธ.ค.")}
    ${bub(600, "มิ้นท์ · หัวหน้าห้อง", ["[ประกาศ] อ.เลื่อนสอบ", "ENG MATH 2 เป็น", "พฤหัส 10 ธ.ค. 09:00"], { hl: true, w: 330, time: "15:21", id: `${p}ann` })}
    ${sep(820, "พุธ 9 ธ.ค.")}${bub(850, "เปรม", ["พรุ่งนี้สอบแล้ววว"], { w: 270 })}
    ${sep(990, "พฤหัส 10 ธ.ค.")}${bub(1020, "ต้น", ["ภูมิไม่มาสอบ??"], { w: 250 })}${bub(1130, "ต้น", ["@ภูมิ อยู่ไหน"], { w: 230 })}${bub(1230, "เปรม", ["@ภูมิ @ภูมิ @ภูมิ"], { w: 290 })}</g>`;
  const boot = `<g id="${p}boot" opacity="0"><circle cx="540" cy="860" r="56" fill="none" stroke="#fff" stroke-width="10"/><path d="M540 790 L540 850" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>`;
  const ring = `<rect id="${p}ring" x="${X + 14}" y="596" width="352" height="152" rx="26" fill="none" stroke="${C.red}" stroke-width="7" opacity="0"/>`;
  return {
    svg: `<g filter="${G("b10")}">${D.examHall({})}</g>${dark(`${p}dk`, 0.35)}
      <g id="${p}w">${D.handPhone(boot + lock + chat + ring, { id: `${p}hp` })}</g>${vig()}`,
    js: [J.push(`#${p}w`, t2 + 0.9, 520, 680, 1.0, 1.04), J.fadeIn(`#${p}boot`, t + 0.2, 0.2), J.hide(`#${p}boot`, t + 0.9), J.show(`#${p}lock`, t + 0.9),
      ...[0, 1, 2].map((i) => J.cardIn(`#${p}n${i}`, t + 1.0 + i * 0.18)), J.pop(`#${p}nb`, t + 1.5),
      J.hide(`#${p}lock`, t2 - 0.1), J.show(`#${p}chat`, t2 - 0.1),
      `tl.fromTo("#${p}ring", { opacity: 0 }, { opacity: 1, duration: 0.2, yoyo: true, repeat: 5 }, ${f1(t2 + 1.4)});`,
      `tl.fromTo("#${p}w", { scale: 1.04, svgOrigin: "520 680" }, { scale: 1.22, svgOrigin: "520 680", duration: 0.5, ease: "power2.inOut", immediateRender: false }, ${f1(t2 + 0.9)});`].join("\n"),
    cues: [["boot", t + 0.2], ["ding", t + 1.0, 0.6], ["ding", t + 1.18, 0.6], ["ding", t + 1.36, 0.6], ["flood", t + 1.5], ["ting", t2 + 1.4]],
  };
};

// a drawn exclamation mark (red with a white rim)
const bang = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-22 -80 L22 -80 L12 30 L-12 30Z" fill="${C.red}" stroke="#fff" stroke-width="10" stroke-linejoin="round" paint-order="stroke"/><circle cx="0" cy="66" r="20" fill="${C.red}" stroke="#fff" stroke-width="10" paint-order="stroke"/></g>`;

// 21 · shock close-up
S.shock = (s, L) => {
  const p = "sk", t = L(24);
  return {
    svg: `<g filter="${G("b10")}" transform="translate(-900 -800) scale(1.8)">${D.examHall({})}</g>${dark(`${p}dk`, 0.15)}
      <g id="${p}w">${place(540, 3780, 3.25, hero(`${p}h`, { eyes: "wide", mouth: "open", sweat: true, pale: true, brows: "raised", bags: 0.6 }))}</g>
      <g id="${p}fx" opacity="0">${bang(430, 250, -12)}${bang(540, 230, 0)}${bang(650, 250, 12)}</g>${vig()}`,
    js: [J.push(`#${p}w`, s.dur, 540, 800, 1.0, 1.06), J.shake(`#${p}w`, 0.0, 18), J.slam(`#${p}fx`, 0.05)].join("\n"),
    cues: [["sting", 0.0]],
  };
};

// 22 · end card over the blurred hall
S.end = (s, L) => {
  const p = "en", t = L(25);
  const chips = [["1 วัน", "#2F6BB0"], ["3 วัน", "#8B3FD9"], ["7 วัน", "#D9483B"], ["ไม่ไหว", "#E62B6B"]];
  return {
    svg: `<g filter="${G("b10")}">${D.examHall({ hero: hallHero(`${p}h`, { mouth: "frown", eyes: "half", bags: 0.6 }) })}</g>${dark(`${p}dk`, 0.55)}`,
    html: `<div class="endk" id="${p}k" style="top:240px;font-size:32px;font-weight:600;color:${C.mint};letter-spacing:4px">ถ้าคุณไม่แตะมือถือ…</div>
      <div class="endk" id="${p}t" style="top:300px;font-size:116px;font-weight:800;line-height:1.08">ได้ <span class="y">7</span> วัน<br>จริงไหม?</div>
      <div class="endk" id="${p}q" style="top:600px;font-size:46px;font-weight:700">คุณจะวางมือถือได้กี่วัน?</div>
      <div class="chips">${chips.map(([c, bg], i) => `<div class="chip" id="${p}c${i}" style="background:${bg}">${c}</div>`).join("")}</div>`,
    js: [J.fadeIn(`#${p}k`, 0.1, 0.3), `tl.fromTo("#${p}t", { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.8)" }, 0.25);`, J.fadeIn(`#${p}q`, t + 0.4, 0.3),
      ...chips.map((_, i) => J.pop(`#${p}c${i}`, t + 0.8 + i * 0.28))].join("\n"),
    cues: [["whoosh", 0, 0.6], ...chips.map((_, i) => ["pop", t + 0.8 + i * 0.28, 0.7])],
  };
};

// ---------------- HUD (global time) ----------------
function hud() {
  const g = (id) => SH[id];
  const focus = (id, v, c, x = 300) => `<div class="hc" data-layout-allow-occlusion id="${id}" style="left:${x}px;top:186px"><div class="pill">สมาธิ · FOCUS</div><div class="big">${v}<small>%</small></div><div class="meter"><i style="width:100%;background:${c}" id="${id}i"></i></div></div>`;
  const day = (id, dt, n) => `<div class="dayc" data-layout-allow-occlusion id="${id}" style="left:40px;top:186px"><div class="top"></div><div class="dt">${dt}</div><div class="dn">วันที่ ${n}</div></div>`;
  const html = `
    <div class="hc" data-layout-allow-occlusion id="hwhat" style="left:40px;top:186px"><div class="pill">ทดลอง · WHAT IF</div><div class="big">ไม่แตะมือถือ <span class="m">7</span> วัน</div></div>
    <div class="hc" data-layout-allow-occlusion id="hunl" style="right:40px;top:186px"><div class="pill">ปลดล็อก · UNLOCKS</div><div class="big"><span class="m" id="hunl0">0</span><span class="r" id="hunl1" style="display:none">1</span> <small>ครั้ง</small></div></div>
    <div class="hc" data-layout-allow-occlusion id="hprof" style="left:40px;top:186px"><div class="pill">นักศึกษาวิศวะ ปี 4 · ENGINEERING</div><div class="big">ภูมิ · <span class="m">22</span> ปี</div><div class="sub">สอบไฟนอล ศุกร์ 11 ธ.ค. 09:00</div></div>
    ${day("hd1", "ศุกร์ 4 ธ.ค.", 1)}${focus("hf1", 100, "#3DDC84")}
    ${day("hd3", "อาทิตย์ 6 ธ.ค.", 3)}${focus("hf3", 45, C.yellow)}
    ${day("hd5", "อังคาร 8 ธ.ค. · 15:20", 5)}${focus("hf5", 20, C.red, 372)}
    ${day("hd7", "พฤหัส 10 ธ.ค. · 03:00", 7)}
    <div class="hc" data-layout-allow-occlusion id="htime" style="left:40px;top:186px"><div class="pill">เวลา · TIME</div><div class="big">08:45</div><div class="sub">ศุกร์ 11 ธ.ค. · สอบ 09:00</div></div>`;
  const js = [];
  const win = (id, a, b, pop = true) => { js.push(pop ? J.cardIn(`#${id}`, a) : J.show(`#${id}`, a), J.hide(`#${id}`, b)); if (pop && a > 0.05) cue("pop", a, 0.45); };
  win("hwhat", 0, g("rule").start, false);
  win("hunl", 0.5, g("fact1").start); win("hunl", g("library").start, g("fact2").start, false); win("hunl", g("night7").start, g("survive").start, false); win("hunl", g("phone").start, g("shock").start, false);
  win("hprof", ls(3) + 0.3, g("day1").start);
  win("hd1", g("day1").start + 0.1, g("day3").start); win("hf1", g("day1").start + 0.3, g("day3").start);
  win("hd3", g("day3").start + 0.1, g("mom").start); win("hf3", g("day3").start + 0.3, g("mom").start);
  js.push(`tl.fromTo("#hf3i", { scaleX: 1 }, { scaleX: 0.45, duration: 0.6, ease: "power2.out" }, ${f1(g("day3").start + 0.4)});`);
  win("hd5", g("library").start + 0.1, g("fact2").start); win("hf5", g("library").start + 0.3, g("pocket").start);
  js.push(`tl.fromTo("#hf5i", { scaleX: 0.45 }, { scaleX: 0.2, duration: 0.6, ease: "power2.out" }, ${f1(g("library").start + 0.4)});`);
  js.push(`tl.set("#hf1i", { scaleX: 1 }, 0);`);
  win("hd7", g("night7").start + 0.1, g("survive").start);
  win("htime", g("hall").start + 0.2, g("phone").start);
  // the unlock counter flips to 1 when he finally opens the phone
  const flip = ls(22) + 0.5;
  js.push(`tl.set("#hunl0", { display: "none" }, ${f1(flip)}); tl.set("#hunl1", { display: "inline" }, ${f1(flip)});`, J.shake("#hunl", flip, 10));
  cue("buzz", flip, 0.5);
  return composition("hud", TOTAL, { html, js: js.join("\n") });
}

// ---------------- captions + red tags ----------------
function captions() {
  const cap = (s) => s.replace(/\{([^}]+)\}/g, '<em>$1</em>');
  const css = `<style>.cap{position:absolute;left:0;width:1080px;top:1182px;text-align:center;font-size:50px;font-weight:700;color:#fff;text-shadow:0 3px 12px rgba(0,0,0,.7),0 0 3px rgba(0,0,0,.9);opacity:0}.cap em{font-style:normal;color:${C.yellow}}
    .tag{position:absolute;left:540px;background:${C.red};color:#fff;font-size:46px;font-weight:700;padding:6px 24px 10px;border-radius:8px;white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,.35);opacity:0}</style>`;
  let html = css, js = [];
  LN.forEach((l, i) => {
    if (!l.cap) return;
    const next = LN[i + 1]?.start ?? TOTAL;
    const off = Math.min(l.end + 0.2, next - 0.02);
    html += `<div class="cap" id="cap${l.n}">${cap(l.cap)}</div>`;
    js.push(`tl.fromTo("#cap${l.n}", { opacity: 0 }, { opacity: 1, duration: 0.08 }, ${f1(l.start)}); tl.set("#cap${l.n}", { opacity: 0 }, ${f1(off)});`);
  });
  TAGS.forEach(([n, at, text, y], i) => {
    const a = ls(n) + at, b = Math.min(LN[n - 1].end + 0.5, LN[n]?.start ?? TOTAL);
    html += `<div class="tag" data-layout-allow-occlusion id="tag${i}" style="top:${y - 30}px">${text}</div>`;
    js.push(`tl.set("#tag${i}", { xPercent: -50 }, 0); tl.fromTo("#tag${i}", { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(2)" }, ${f1(a)}); tl.set("#tag${i}", { opacity: 0 }, ${f1(b)});`);
    cue("tag", a);
  });
  return composition("captions", TOTAL, { html, js: js.join("\n") });
}

// ---------------- dust ----------------
function fx() {
  D.setPrefix("fx");
  const r = D.rng(5), n = 30;
  const dots = [...Array(n)].map((_, i) => `<circle id="dust${i}" cx="${f1(r() * 1080)}" cy="${f1(r() * 1920)}" r="${f1(1.5 + r() * 3.5)}" fill="#fff" opacity="${f1(0.12 + r() * 0.3)}"/>`).join("");
  const js = [...Array(n)].map((_, i) => `tl.to("#dust${i}", { y: ${-f1(80 + r() * 160)}, x: ${f1((r() - 0.5) * 80)}, duration: ${TOTAL}, ease: "none" }, 0);`).join("\n");
  return composition("fx", TOTAL, { svg: dots, js });
}

// ---------------- write ----------------
mkdirSync(join(ROOT, "compositions"), { recursive: true });
mkdirSync(join(ROOT, "assets/audio"), { recursive: true });
for (const s of SC) {
  D.setPrefix(s.id);
  const L = (n) => f1(ls(n) - s.start);
  const out = S[s.id](s, L);
  writeFileSync(join(ROOT, "compositions", `${s.id}.html`), composition(s.id, s.dur, { svg: out.svg, html: out.html || "", js: out.js, bg: "#10131C" }));
  (out.cues || []).forEach(([type, t, g = 1]) => cue(type, s.start + t, g));
}
writeFileSync(join(ROOT, "compositions/hud.html"), hud());
writeFileSync(join(ROOT, "compositions/captions.html"), captions());
writeFileSync(join(ROOT, "compositions/fx.html"), fx());

const hosts = SC.map((s, i) => `      <div data-hf-id="hf-clip-${s.id}" id="${s.id}" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${s.start}" data-duration="${s.dur}" data-track-index="${1 + (i % 2)}" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:${i + 1}"></div>`).join("\n");
writeFileSync(join(ROOT, "index.html"), `<!doctype html>
<html lang="th">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: #10131C; }
    </style>
  </head>
  <body>
    <div data-hf-id="hf-main" id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1080" data-height="1920">
${hosts}
      <div data-hf-id="hf-clip-fx" id="fx" data-composition-id="fx" data-composition-src="compositions/fx.html" data-start="0" data-duration="${TOTAL}" data-track-index="3" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:40"></div>
      <div data-hf-id="hf-clip-hud" id="hud" data-composition-id="hud" data-composition-src="compositions/hud.html" data-start="0" data-duration="${TOTAL}" data-track-index="4" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:50"></div>
      <div data-hf-id="hf-clip-captions" id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${TOTAL}" data-track-index="5" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index:60"></div>
      <audio data-hf-id="hf-clip-mix" id="mix" class="clip" src="assets/audio/mix.wav" data-start="0" data-duration="${TOTAL}" data-track-index="6"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
CUES.sort((a, b) => a[1] - b[1]);
writeFileSync(join(ROOT, "assets/audio/cues.json"), JSON.stringify({
  total: TOTAL,
  shots: Object.fromEntries(SC.map((s) => [s.id, s.start])),
  lines: LN.map((l) => [l.n, l.who, l.start, l.end]),
  cues: CUES,
}, null, 1));
console.log(`total ${TOTAL}s, ${SC.length} shots, ${CUES.length} sound cues`);
console.log(SC.map((s) => `${s.id}@${s.start}+${s.dur}`).join("  "));
