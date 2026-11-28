// พิษร้ายที่กลายเป็นยารักษามะเร็ง — builds the HyperFrames video (1080x1920, ~130 s) from the storyboard drawings.
// Timing follows the recorded voice (assets/audio/arsenic-medicine.wav, transcribed with faster-whisper large-v3
// word timestamps plus pause detection). VOICE holds each caption phrase in voice seconds; the voice plays from VO.
// K holds every narration-synced beat in VOICE seconds too (the keyword's start), so a beat reads like the transcript.
// Scene starts and beats go to assets/audio/cues.json so scripts/make-audio.py lands sfx and music on the same beats.
//   compositions/s1..s10.html  one scene each; every scene after the first slides up from below
//   compositions/stepper.html the history timeline, fixed on the left until the closing scene
//   compositions/overlay.html paper grain + captions over everything
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { proj, C, T, f1, tw, sticker, subtitle, arz, hook, apothecary, pharmacy, ward, chart1865, lab, flask606, harbin, cellsParts,
  approvalParts, today, hospital, vial, bubbles, STEPS, STEP_DY, DEFS } from "./draw.mjs";

export const VO = 0.4;    // voice offset in the video
export const TOTAL = 130.0;
const OV = 0.6; // overlap: the next scene's host starts this early and slides in over the current one
// caption phrases: [voice start, voice end, line 1, line 2?]; a leading "|" marks the first phrase of a scene
const VOICE = [
  [0.0, 3.5, "สารหนู เคยเป็นยาพิษ", "ที่ฉาวที่สุดในประวัติศาสตร์"],
  [3.68, 6.9, "แต่รู้ไหมครับว่า วันนี้", "มันกลายเป็นยารักษามะเร็งเม็ดเลือดขาว"],
  [6.98, 8.75, "ที่รักษาหายได้จริง ๆ"],
  [9.9, 12.48, "|ย้อนไปกว่า 2,000 ปี", "ตำรายาจีนโบราณ"],
  [12.48, 14.28, "ก็บันทึกการใช้แร่ที่มีสารหนู"],
  [14.54, 16.9, "อย่างแร่เรียลการ์สีส้ม", "ไว้เป็นยาแล้ว"],
  [16.9, 19.02, "ใช้รักษาแผลและโรคอีกหลายอย่าง"],
  [19.02, 21.6, "ทั้งที่ยังไม่มีใครรู้", "ว่ามันออกฤทธิ์ยังไง"],
  [22.54, 25.91, "|ปี 1786 หมอชาวอังกฤษ", "ชื่อโทมัส ฟาวเลอร์"],
  [25.91, 27.57, "ทำยาน้ำผสมสารหนูออกมา"],
  [27.93, 30.45, "คนใช้กันแก้สารพัดโรค", "อยู่เป็นร้อยปี"],
  [31.46, 33.7, "|ปี 1865 มีหมอชาวเยอรมัน"],
  [33.7, 36.4, "ลองใช้มันกับผู้ป่วยมะเร็งเม็ดเลือดขาว", "เป็นครั้งแรก"],
  [36.46, 38.6, "อาการดีขึ้น", "แต่ยังไม่หาย"],
  [38.91, 40.15, "แถมผลข้างเคียงก็เยอะ"],
  [41.33, 43.2, "|ห้องแล็บของพอล เออร์ลิช", "ที่เยอรมนี"],
  [43.3, 45.7, "ทดลองสารประกอบสารหนู", "ไปหลายร้อยตัว"],
  [45.82, 47.2, "จนปี 1909"],
  [47.46, 50.74, "เจอสารรหัส 606", "ที่ฆ่าเชื้อซิฟิลิสได้"],
  [51.19, 54.41, "ปี 1910 มันออกขาย", "ในชื่อซัลวาร์ซาน"],
  [54.69, 57.1, "ยาเคมีบำบัดสมัยใหม่", "ตัวแรก ๆ ของโลก"],
  [57.72, 60.0, "ก่อนจะถูกเพนิซิลลิน", "แทนที่ในยุค 1940"],
  [61.18, 64.58, "|ยุค 1970 ทีมแพทย์", "ที่เมืองฮาร์บิน ประเทศจีน"],
  [64.94, 66.92, "ได้สูตรยาที่มีสารหนู", "มาลองกับผู้ป่วย"],
  [67.34, 69.26, "และพบว่ามันได้ผลดีที่สุด"],
  [69.26, 72.17, "กับมะเร็งเม็ดเลือดขาว", "ชนิดหนึ่งชื่อ APL"],
  [72.88, 74.3, "|แต่มันได้ผลเพราะอะไร?"],
  [74.9, 79.1, "ปี 1996 ทีมนักวิจัยที่เซี่ยงไฮ้", "เริ่มไขปริศนานี้"],
  [79.42, 83.62, "ในโรค APL เซลล์เม็ดเลือดขาว", "ติดอยู่ในร่างเด็ก โตไม่ได้"],
  [83.62, 86.25, "เพราะมีโปรตีนผิดปกติตัวหนึ่ง", "ล็อกมันไว้"],
  [86.56, 89.54, "สารหนูเข้าไปจับโปรตีนตัวนั้น", "จนมันถูกทำลาย"],
  [89.98, 92.6, "เซลล์ร้ายเลยโตต่อได้", "หรือไม่ก็ตายไปเอง"],
  [93.1, 96.98, "|ปี 2000 องค์การอาหารและยาสหรัฐฯ", "รับรองให้ใช้เป็นยา"],
  [97.4, 99.9, "ต่อมา เมื่อใช้คู่กับยา", "ที่ทำจากวิตามินเอ"],
  [99.94, 102.2, "ผู้ป่วยกลุ่มเสี่ยงต่ำถึงปานกลาง"],
  [102.26, 105.48, "กว่า 9 ใน 10 คน", "ปลอดโรคต่อเนื่องหลายปี"],
  [106.03, 109.46, "|แล้วสรุป สารหนูเป็นยา", "หรือยาพิษกันแน่?"],
  [109.97, 110.95, "คำตอบคือ…"],
  [111.28, 113.08, "เป็นได้ทั้งสองอย่างครับ"],
  [113.08, 114.5, "ตัวสารไม่ได้เปลี่ยนเลย"],
  [114.6, 117.9, "สิ่งที่เปลี่ยนคือความรู้", "ว่าจะใช้มันยังไง"],
  [118.16, 120.0, "|ยานี้ใช้ในโรงพยาบาล"],
  [120.02, 122.9, "ภายใต้การดูแลของแพทย์", "อย่างใกล้ชิดเท่านั้น"],
  [122.92, 125.95, "ห้ามหาสารหนูมาลองกินเอง", "เด็ดขาดนะครับ"],
  [125.98, 127.86, "มันยังเป็นพิษเหมือนเดิม"],
];
// a scene starts 0.2 s before its first phrase
const STARTS = [0, ...VOICE.filter((v) => v[2].startsWith("|")).map((v) => f1(v[0] + VO - 0.2))];
export const SC = STARTS.map((start, i) => [`s${i + 1}`, start, f1((STARTS[i + 1] ?? TOTAL) - start)])
  .map(([id, start, dur], i) => ({ id, start, dur, i, host: i ? f1(start - OV) : start, hdur: i ? f1(dur + OV) : dur, O: i ? OV : 0 }));
// voice seconds -> seconds inside a scene's composition
const loc = (s) => (vt) => f1(s.O + vt + VO - s.start);
// narration-synced beats in voice seconds, each on its keyword from .cache/transcript-words.json
// (e.g. s1.swap on "ยารักษา", s5.found on "606", s7.free on "ทำลาย", s9.slam on "เป็นได้ทั้งสองอย่าง")
const K = {
  s1: { t1: 0.2, arz: 0.4, poison: 1.66, swap: 5.45, cure: 5.9 },
  s2: { yrs: 10.4, scroll: 11.0, glow: 13.74, realgar: 15.0, q: 19.88 },
  s3: { wave: 22.8, fowler: 26.2, century: 29.85 },
  s4: { y: 31.6, chart: 34.6, better: 37.22, notcured: 38.1, side: 39.2 },
  s5: { lab: 41.94, count: 43.3, found: 48.3, syph: 49.94, sal: 51.22, chemo: 54.82, pen: 58.12 },
  s6: { city: 63.7, jar: 65.24, works: 68.58, apl: 71.3 },
  s7: { q: 72.95, sh: 77.46, young: 82.5, prot: 84.2, lock: 85.46, as: 86.62, grab: 87.66, free: 89.18, grow: 90.66 },
  s8: { doc: 93.2, stamp: 95.6, atra: 98.3, nine: 102.64 },
  s9: { title: 106.32, shadow: 108.72, ans: 109.76, slam: 111.28, same: 113.08, know: 115.72 },
  s10: { t1: 118.2, t2: 121.32, warn: 122.92, still: 125.98, bye: 127.0 },
};

const DEFS_INNER = DEFS.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
const FONT_CSS = [["Regular", 400], ["Medium", 500], ["SemiBold", 600], ["Bold", 700], ["ExtraBold", 800], ["Black", 900]]
  .map(([n, w]) => `@font-face { font-family: Kanit; font-weight: ${w}; font-display: block; src: url("assets/fonts/Kanit-${n}.ttf") format("truetype"); }`).join("\n");

function composition(id, dur, svg, js, bg = "transparent") {
  return `<template>
  <style>
${FONT_CSS}
    #root { position: absolute; inset: 0; overflow: hidden; background: ${bg}; font-family: Kanit, sans-serif; }
    .clip { position: absolute; inset: 0; }
    svg.scene { position: absolute; inset: 0; width: 1080px; height: 1920px; overflow: hidden; }
  </style>
  <div data-hf-id="hf-${id}" id="root" data-composition-id="${id}" data-width="1080" data-height="1920" data-layout-allow-overflow data-layout-allow-overlap>
    <div data-hf-id="hf-${id}-clip" id="${id}-clip" class="clip" data-start="0" data-duration="${f1(dur)}" data-track-index="1">
      <svg class="scene" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
        ${DEFS_INNER}
        ${svg}
      </svg>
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

// ---------- text + motion helpers ----------
const T1 = (s, y, size = 84) => T(560, y, s, { size, weight: 900, fill: C.paper, stroke: C.ink, sw: 18 });
const T2 = (s, y, size = 84) => T(560, y + size * 1.15, s, { size: size * 1.12, weight: 900, fill: C.lime, stroke: C.ink, sw: 18 });
const odd = (n) => Math.max(1, n % 2 ? n : n - 1);
const J = {
  bob: (id, x, y, t, d, a = 0.022) => `tl.to("#${id}", { scaleY: ${1 + a}, scaleX: ${1 - a / 2}, svgOrigin: "${x} ${y}", duration: 0.65, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor(d / 0.65))} }, ${f1(t)});`,
  blink: (id, t) => `tl.to("#${id}-eyes", { attr: { transform: "translate(0 -650) scale(1 0.08) translate(0 650)" }, duration: 0.07, ease: "power1.in", yoyo: true, repeat: 1 }, ${f1(t)});`,
  arm: (id, side, t, n, deg = -24, d = 0.28) => `tl.to("#${id}-arm${side}", { attr: { transform: "rotate(${deg})" }, duration: ${d}, ease: "sine.inOut", yoyo: true, repeat: ${n * 2 - 1} }, ${f1(t)});`,
  pop: (id, x, y, t) => `tl.fromTo("#${id}", { scale: 0, opacity: 0, svgOrigin: "${x} ${y}" }, { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(2.6)" }, ${f1(t)});`,
  out: (id, t) => `tl.to("#${id}", { opacity: 0, y: -24, duration: 0.25, ease: "power2.in" }, ${f1(t)});`,
  rise: (id, t) => `tl.fromTo("#${id}", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, ${f1(t)});`,
  slam: (id, x, y, t) => `tl.fromTo("#${id}", { opacity: 0, scale: 2.4, svgOrigin: "${x} ${y}" }, { opacity: 1, scale: 1, duration: 0.35, ease: "power3.in" }, ${f1(t)});`,
  shake: (id, t, a = 14) => `tl.fromTo("#${id}", { x: 0, y: 0 }, { keyframes: [{ x: ${-a}, y: ${a * 0.6} }, { x: ${a * 0.8}, y: ${-a * 0.5} }, { x: ${-a * 0.5}, y: ${a * 0.3} }, { x: ${a * 0.3}, y: 0 }, { x: 0, y: 0 }], duration: 0.3, ease: "none", immediateRender: false }, ${f1(t)});`,
  ring: (id, x, y, t, n = 2) => `tl.fromTo("#${id}", { opacity: 1, scale: 0.5, svgOrigin: "${x} ${y}" }, { immediateRender: false, opacity: 0, scale: 1.5, duration: 0.9, ease: "power2.out", repeat: ${n - 1} }, ${f1(t)});`,
  // swap two drawings of Arz in place (a quick squash, used for mood/pose/outfit changes)
  swap: (a, b, x, y, t) => `tl.set("#${a}", { opacity: 0 }, ${f1(t)}); tl.set("#${b}", { opacity: 1 }, ${f1(t)});
  tl.fromTo("#${b}", { scaleY: 0.86, scaleX: 1.08, svgOrigin: "${x} ${y}" }, { scaleY: 1, scaleX: 1, duration: 0.45, ease: "back.out(2.5)", immediateRender: false }, ${f1(t)});`,
};
// scene frame: #<p>cam slides (enter/exit), #<p>world holds the picture (push-ins, shakes)
const frame = (p, inner) => `<g id="${p}cam"><rect x="0" y="-34" width="1080" height="34" fill="${C.ink}"/><rect x="0" y="-26" width="1080" height="26" fill="${C.lime}"/>
  <clipPath id="${p}clip"><rect x="-60" y="0" width="1200" height="1980"/></clipPath>
  <g clip-path="url(#${p}clip)"><g id="${p}world">${inner}</g></g></g>`;
const camJs = (s) => (s.i ? `tl.fromTo("#${s.id}cam", { y: 1920 }, { y: 0, duration: ${OV}, ease: "power3.inOut" }, 0);\n` : "") +
  (s.i < SC.length - 1 ? `tl.to("#${s.id}cam", { y: -260, duration: ${OV}, ease: "power3.inOut" }, ${f1(s.hdur - OV)});\n` : "");
const W = (id, inner, op = 1) => `<g id="${id}"${op === 1 ? "" : ` opacity="${op}"`}>${inner}</g>`;
const DOC = ["coat", "mirror"];
const glow = (x, y, r, g = "limeGlow") => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${g})"/>`;
const ringSvg = (x, y, r, c = C.lime) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="10" stroke-dasharray="16 12"/>`;
const flash = (id) => `<rect id="${id}" width="1080" height="1920" fill="#fff" opacity="0"/>`;
const flashJs = (id, t, o = 0.75) => `tl.fromTo("#${id}", { opacity: ${o} }, { opacity: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, ${f1(t)});`;

const S = {};

// 1 · hook: the villain in a cape flips into a doctor's coat ------------------------------------------
S.s1 = (s) => {
  const L = loc(s), k = K.s1, d = s.hdur, sw = L(k.swap);
  const bolt = "M640 0 L560 530 L640 560 L470 1150 L560 1180 L400 1920";
  return [`${hook()}
  ${W("s1bolt", `<path d="${bolt}" stroke="#fff" stroke-width="22" fill="none" stroke-linejoin="round"/>`, 0)}
  ${W("s1pg", glow(300, 560, 230, "purpleGlow"), 0.6)}
  ${W("s1t1", T1("ยาพิษในตำนาน", 190, 70), 0)}${W("s1t2", T2("กลายเป็นยารักษามะเร็ง?", 190, 70), 0)}
  ${W("m1a", arz(600, 1640, 0.95, { mood: "smirk", pose: "down", outfit: "cape", id: "m1a" }), 0)}
  ${W("m1b", arz(600, 1640, 0.95, { mood: "happy", pose: "wave", outfit: DOC, id: "m1b" }), 0)}
  ${W("s1swirl", `<g fill="none" stroke-linecap="round"><path d="M260 1100 C380 820 820 820 940 1100 C1000 1300 760 1520 600 1480" stroke="${C.ink}" stroke-width="44"/>
    <path d="M260 1100 C380 820 820 820 940 1100 C1000 1300 760 1520 600 1480" stroke="#8a1f3a" stroke-width="26"/></g>`, 0)}
  ${W("s1st1", sticker(300, 360, "ยาพิษ", { size: 46, bg: C.purple, fg: C.paper, rot: -6 }), 0)}
  ${W("s1st2", sticker(880, 770, "ยารักษา", { size: 46, bg: C.lime, rot: 5 }), 0)}
  ${flash("s1fl")}`,
  `tl.fromTo("#s1world", { scale: 1.06, svgOrigin: "540 1500" }, { scale: 1, svgOrigin: "540 1500", duration: ${d}, ease: "sine.out" }, 0);
  tl.to("#s1pg", { opacity: 1, scale: 1.12, svgOrigin: "300 560", duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor(d / 0.8))} }, 0);
  ${J.rise("s1t1", L(k.t1))}
  tl.fromTo("#m1a", { opacity: 0, y: 200 }, { opacity: 1, y: 0, duration: 0.55, ease: "back.out(1.7)" }, ${L(k.arz)});
  ${J.bob("m1a", 600, 1640, L(k.arz) + 0.55, sw - L(k.arz) - 0.7)}
  ${J.pop("s1st1", 300, 360, L(k.poison))}
  ${J.blink("m1a", 2.6)}${J.blink("m1a", 4.4)}
  tl.fromTo("#s1swirl", { opacity: 0, rotation: -40, scale: 0.6, svgOrigin: "600 1200" }, { opacity: 1, rotation: 20, scale: 1.05, duration: 0.3, ease: "power2.out" }, ${f1(sw - 0.15)});
  tl.to("#s1swirl", { opacity: 0, rotation: 70, duration: 0.3, ease: "power2.in" }, ${f1(sw + 0.15)});
  tl.to("#m1a", { scaleX: 0, svgOrigin: "600 1640", duration: 0.15, ease: "power2.in" }, ${f1(sw - 0.15)});
  tl.set("#m1b", { opacity: 1 }, ${sw});
  tl.fromTo("#m1b", { scaleX: 0, svgOrigin: "600 1640" }, { scaleX: 1, duration: 0.4, ease: "back.out(2)", immediateRender: false }, ${sw});
  ${flashJs("s1fl", sw, 0.55)}
  tl.fromTo("#s1bolt", { opacity: 0 }, { keyframes: [{ opacity: 1, duration: 0.06 }, { opacity: 0.2, duration: 0.06 }, { opacity: 1, duration: 0.06 }, { opacity: 0, duration: 0.3 }] }, ${sw});
  tl.fromTo("#s1t2", { opacity: 0, scale: 1.35, svgOrigin: "560 300" }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, ${f1(sw + 0.1)});
  ${J.pop("s1st2", 880, 770, L(k.cure))}
  ${J.arm("m1b", "R", sw + 0.5, 4, -26)}
  ${J.bob("m1b", 600, 1640, sw + 0.5, d - sw - 0.6)}
  ${J.blink("m1b", sw + 1.6)}`];
};

// 2 · ancient China: a herbal pharmacy, realgar on the counter -----------------------------------------
S.s2 = (s) => {
  const L = loc(s), k = K.s2, d = s.hdur;
  const glyphs = [...Array(7)].map((_, i) => `<path d="M${330 + i * 74} 150 v76 M${312 + i * 74} 172 h36 M${316 + i * 74} 204 h30" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" opacity=".75"/>`).join("");
  return [`${apothecary()}
  ${W("s2glow", glow(930, 1190, 200), 0)}
  ${W("s2ring", ringSvg(930, 1190, 150, C.rustLt), 0)}
  ${W("s2scroll", `<rect x="290" y="128" width="540" height="118" fill="#f1dfb0" stroke="${C.ink}" stroke-width="8"/>${glyphs}
    <rect x="262" y="112" width="34" height="150" rx="12" fill="#8a1f3a" stroke="${C.ink}" stroke-width="7"/><rect x="824" y="112" width="34" height="150" rx="12" fill="#8a1f3a" stroke="${C.ink}" stroke-width="7"/>`, 0)}
  ${W("s2yrs", sticker(800, 330, "กว่า 2,000 ปี", { size: 46, bg: C.lime, rot: 4 }), 0)}
  ${W("m2", arz(560, 1700, 0.9, { mood: "curious", pose: "point", id: "m2" }))}
  ${W("s2st", sticker(760, 840, "แร่เรียลการ์ · แร่สารหนูสีส้ม", { size: 36, bg: C.rustLt, rot: -3 }), 0)}
  ${W("s2q", T(410, 820, "?", { size: 130, weight: 900, fill: C.lime, stroke: C.ink, sw: 14 }) + T(720, 780, "?", { size: 100, weight: 900, fill: C.paper, stroke: C.ink, sw: 12 }), 0)}`,
  `tl.fromTo("#s2world", { scale: 1, svgOrigin: "700 1200" }, { scale: 1.05, svgOrigin: "700 1200", duration: ${d}, ease: "none" }, 0);
  ${J.pop("s2yrs", 800, 330, L(k.yrs))}
  tl.fromTo("#s2scroll", { opacity: 1, scaleX: 0, svgOrigin: "560 190" }, { immediateRender: false, scaleX: 1, duration: 0.6, ease: "power3.out" }, ${L(k.scroll)});
  tl.fromTo("#s2glow", { opacity: 0 }, { opacity: 1, duration: 0.5 }, ${L(k.glow)});
  tl.to("#s2glow", { opacity: 0.45, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor((d - L(k.glow)) / 0.7) - 1)} }, ${f1(L(k.glow) + 0.5)});
  ${J.ring("s2ring", 930, 1190, L(k.glow), 2)}
  ${J.pop("s2st", 760, 840, L(k.realgar))}
  ${J.arm("m2", "R", L(k.glow), 2, -14, 0.3)}
  ${J.bob("m2", 560, 1700, 0.8, d - 0.9)}
  tl.fromTo("#s2q", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: "back.out(2)" }, ${L(k.q)});
  tl.to("#s2q", { y: -16, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: 3 }, ${f1(L(k.q) + 0.4)});
  ${J.blink("m2", 3.0)}${J.blink("m2", 7.2)}${J.blink("m2", 11.0)}`];
};

// 3 · 1786 London: Fowler's solution, used for a hundred years ----------------------------------------------
S.s3 = (s) => {
  const L = loc(s), k = K.s3, d = s.hdur;
  return [`${pharmacy()}
  ${W("s3ring", ringSvg(900, 1110, 190), 0)}
  ${W("s3st1", sticker(620, 170, "ยาน้ำฟาวเลอร์ · แก้สารพัดโรค", { size: 40, rot: 3 }), 0)}
  ${W("s3st2", sticker(660, 300, "ใช้กันนับร้อยปี", { size: 42, bg: C.lime, rot: -3 }), 0)}
  ${W("m3", arz(500, 1720, 0.9, { mood: "happy", pose: "wave", outfit: "tophat", id: "m3" }))}`,
  `tl.fromTo("#s3world", { scale: 1.04, svgOrigin: "540 1100" }, { scale: 1, svgOrigin: "540 1100", duration: ${d}, ease: "sine.out" }, 0);
  ${J.arm("m3", "R", L(k.wave), 3, -26)}
  ${J.bob("m3", 500, 1720, 0.8, d - 0.9)}
  ${J.pop("s3st1", 620, 170, L(k.fowler))}
  ${J.ring("s3ring", 900, 1110, L(k.fowler), 3)}
  ${J.arm("m3", "R", L(k.fowler) + 2.6, 3, -26)}
  ${J.pop("s3st2", 660, 300, L(k.century))}
  ${J.blink("m3", 3.2)}${J.blink("m3", 6.6)}`];
};

// 4 · 1865 Germany: first try on leukaemia — the chart drops (better), levels off (not cured), side effects ------
S.s4 = (s) => {
  const L = loc(s), k = K.s4, d = s.hdur, sd = L(k.side), ch = chart1865();
  const zap = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 -40 L-16 -6 L10 -2 L-6 40" stroke="${C.ink}" stroke-width="20" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M0 -40 L-16 -6 L10 -2 L-6 40" stroke="${C.red}" stroke-width="9" fill="none" stroke-linejoin="round" stroke-linecap="round"/></g>`;
  return [`${ward()}
  ${W("s4board", ch.board, 0)}${W("s4down", ch.down, 0)}${W("s4flat", ch.flat, 0)}
  ${W("s4st", sticker(600, 170, "ปี 1865 · ลองกับมะเร็งเม็ดเลือดขาว", { size: 36, rot: -3 }), 0)}
  ${W("s4c1", sticker(880, 490, "อาการดีขึ้น", { size: 34, bg: C.lime, rot: 3 }), 0)}
  ${W("s4c2", sticker(860, 690, "แต่ยังไม่หาย", { size: 32, rot: -3 }), 0)}
  ${W("m4a", arz(420, 1720, 0.9, { mood: "curious", pose: "point", outfit: "glasses", id: "m4a" }))}
  ${W("m4b", arz(420, 1720, 0.9, { mood: "shock", pose: "down", outfit: "glasses", id: "m4b" }), 0)}
  ${W("s4zap", zap(270, 920, -20) + zap(660, 950, 18) + zap(740, 1080, 26) + zap(700, 1220, 12), 0)}
  ${W("s4c3", sticker(470, 290, "ผลข้างเคียงเยอะ!", { size: 42, bg: C.red, fg: C.paper, rot: -2 }), 0)}`,
  `tl.fromTo("#s4world", { scale: 1.04, svgOrigin: "540 1100" }, { scale: 1, svgOrigin: "540 1100", duration: ${d}, ease: "sine.out" }, 0);
  ${J.pop("s4st", 600, 170, L(k.y))}
  tl.fromTo("#s4board", { opacity: 0, y: -60, rotation: 4, svgOrigin: "790 340" }, { opacity: 1, y: 0, rotation: 0, svgOrigin: "790 340", duration: 0.6, ease: "back.out(1.6)" }, ${L(k.chart)});
  tl.set("#s4down", { opacity: 1 }, ${L(k.better)});
  tl.fromTo("#s4down path", { attr: { "stroke-dashoffset": 1 } }, { immediateRender: false, attr: { "stroke-dashoffset": 0 }, duration: 0.9, ease: "power1.inOut" }, ${L(k.better)});
  ${J.pop("s4c1", 880, 490, L(k.better) + 0.3)}
  tl.set("#s4flat", { opacity: 1 }, ${L(k.notcured)});
  tl.fromTo("#s4flat path", { attr: { "stroke-dashoffset": 1 } }, { immediateRender: false, attr: { "stroke-dashoffset": 0 }, duration: 0.7, ease: "none" }, ${L(k.notcured)});
  ${J.pop("s4c2", 860, 690, L(k.notcured) + 0.3)}
  ${J.bob("m4a", 420, 1720, 0.8, sd - 0.9)}
  ${J.arm("m4a", "R", L(k.chart) + 0.6, 2, -12, 0.3)}
  ${J.swap("m4a", "m4b", 420, 1720, sd)}
  ${J.shake("s4world", sd + 0.05, 12)}
  tl.fromTo("#s4zap", { opacity: 0, scale: 0.6, svgOrigin: "420 1080" }, { opacity: 1, scale: 1, svgOrigin: "420 1080", duration: 0.25, ease: "back.out(3)" }, ${sd});
  tl.to("#s4zap", { opacity: 0.35, duration: 0.15, ease: "none", yoyo: true, repeat: ${odd(Math.floor((d - sd - 0.3) / 0.15))} }, ${f1(sd + 0.3)});
  ${J.pop("s4c3", 470, 290, sd + 0.1)}
  ${J.bob("m4b", 420, 1720, sd + 0.5, d - sd - 0.6, 0.03)}
  ${J.blink("m4a", 2.4)}${J.blink("m4a", 5.2)}`];
};

// 5 · 1909/1910 Ehrlich's lab: hundreds of compounds -> No. 606 -> Salvarsan -> penicillin -------------------
S.s5 = (s) => {
  const L = loc(s), k = K.s5, d = s.hdur, f = L(k.found);
  const NUMS = ["1", "18", "57", "94", "148", "203", "277", "341", "418", "502", "577", "604", "605"];
  const step = f1((f - L(k.count)) / NUMS.length);
  return [`${lab()}
  ${W("s5cover", `<rect x="110" y="362" width="320" height="172" fill="#24403a"/>${NUMS.map((n, i) => W(`s5n${i}`, T(270, 500, n, { size: 170, weight: 900, fill: C.paper, op: 0.92 }), 0)).join("")}`)}
  ${W("s5tg", glow(1014, 1200, 110), 0)}
  ${W("s5bub", bubbles([[140, 1180, 12], [165, 1130, 8], [130, 1090, 10], [160, 1040, 7]]))}
  ${W("s5st0", sticker(640, 140, "ห้องแล็บของพอล เออร์ลิช · เยอรมนี", { size: 36, rot: -2 }), 0)}
  ${W("s5st1", sticker(640, 140, "สาร 606 · ฆ่าเชื้อซิฟิลิสได้", { size: 40, bg: C.lime, rot: -3 }), 0)}
  ${W("s5st2", sticker(600, 730, "ซัลวาร์ซาน · ปี 1910", { size: 44, bg: C.lime, rot: 3 }), 0)}
  ${W("s5st3", sticker(600, 850, "ยาเคมีบำบัดตัวแรก ๆ ของโลก", { size: 36, rot: -2 }), 0)}
  ${W("s5st4", sticker(600, 730, "ยุค 1940 · เพนิซิลลินมาแทน", { size: 40, bg: "#ffd84a", rot: -3 }), 0)}
  ${W("s5pen", vial(960, 1060, "PEN", { liquid: "#ffd84a", s: 0.8 }), 0)}
  ${W("m5a", arz(520, 1700, 0.92, { mood: "curious", pose: "point", outfit: "goggles", id: "m5a" }))}
  ${W("m5b", arz(520, 1700, 0.92, { mood: "happy", pose: "hold", outfit: "goggles", between: flask606(), id: "m5b" }), 0)}
  ${flash("s5fl")}`,
  `tl.fromTo("#s5bub", { y: 0, opacity: 1 }, { immediateRender: false, y: -160, opacity: 0, duration: 1.4, ease: "none", repeat: ${Math.floor(d / 1.4)} }, 0);
  ${J.pop("s5st0", 640, 140, L(k.lab))}
  ${NUMS.map((_, i) => `tl.set("#s5n${i}", { opacity: 1 }, ${f1(L(k.count) + i * step)});` + (i ? ` tl.set("#s5n${i - 1}", { opacity: 0 }, ${f1(L(k.count) + i * step)});` : "")).join("\n  ")}
  ${J.bob("m5a", 520, 1700, 0.8, f - 0.9)}
  ${J.arm("m5a", "R", L(k.count), 4, -12, 0.3)}
  ${J.out("s5st0", f - 0.3)}
  tl.set("#s5cover", { opacity: 0 }, ${f});
  ${flashJs("s5fl", f)}
  tl.fromTo("#s5tg", { opacity: 0 }, { opacity: 1, duration: 0.3 }, ${f});
  tl.to("#s5tg", { opacity: 0.4, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor((d - f) / 0.6) - 1)} }, ${f1(f + 0.3)});
  ${J.swap("m5a", "m5b", 520, 1700, f)}
  ${J.bob("m5b", 520, 1700, f + 0.5, d - f - 0.6)}
  ${J.pop("s5st1", 640, 140, L(k.syph))}
  ${J.pop("s5st2", 600, 730, L(k.sal))}
  ${J.pop("s5st3", 600, 850, L(k.chemo))}
  tl.to("#s5st2, #s5st3", { opacity: 0, y: 60, rotation: 8, duration: 0.35, ease: "power2.in" }, ${f1(L(k.pen) - 0.1)});
  tl.fromTo("#s5pen", { opacity: 1, x: 400 }, { immediateRender: false, x: 0, duration: 0.5, ease: "back.out(1.6)" }, ${L(k.pen)});
  ${J.pop("s5st4", 600, 730, L(k.pen) + 0.3)}
  ${J.blink("m5a", 2.4)}${J.blink("m5a", 5.0)}${J.blink("m5b", f + 3.0)}${J.blink("m5b", f + 7.5)}`];
};

// 5 · 1970s Harbin: snow outside, a jar of arsenic trioxide on the desk -------------------------------------
S.s6 = (s) => {
  const L = loc(s), k = K.s6, d = s.hdur, w = L(k.works);
  let sd = 77; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const flakes = [...Array(36)].map(() => `<circle cx="${f1(610 + r() * 400)}" cy="${f1(240 + r() * 540)}" r="${f1(3 + r() * 6)}" fill="#fff" opacity="${f1(0.5 + r() * 0.5)}"/>`).join("");
  return [`${harbin()}
  <clipPath id="s6win"><rect x="609" y="239" width="402" height="522"/></clipPath>
  <g clip-path="url(#s6win)">${W("s6snow", `<g>${flakes}</g><g transform="translate(0 -540)">${flakes}</g>`)}</g>
  ${W("s6ring", ringSvg(905, 1170, 160), 0)}
  ${W("s6st1", sticker(640, 150, "ฮาร์บิน ประเทศจีน", { size: 40, rot: -2 }), 0)}
  ${W("s6tag", sticker(860, 940, "สูตรยาที่มีสารหนู", { size: 34, rot: 3 }), 0)}
  ${W("m6a", arz(480, 1720, 0.9, { mood: "curious", pose: "point", outfit: DOC, id: "m6a" }))}
  ${W("m6b", arz(480, 1720, 0.9, { mood: "happy", pose: "up", outfit: DOC, id: "m6b" }), 0)}
  ${W("s6st2", sticker(700, 860, "ได้ผลดีที่สุดกับ APL", { size: 42, bg: C.lime, rot: 4 }), 0)}`,
  `tl.fromTo("#s6snow", { y: 0 }, { y: 540, duration: 6, ease: "none", repeat: ${Math.ceil(d / 6)} }, 0);
  tl.fromTo("#s6world", { scale: 1, svgOrigin: "700 1100" }, { scale: 1.05, svgOrigin: "700 1100", duration: ${d}, ease: "none" }, 0);
  ${J.pop("s6st1", 640, 150, L(k.city))}
  ${J.pop("s6tag", 860, 940, L(k.jar))}
  ${J.ring("s6ring", 905, 1170, L(k.jar), 2)}
  ${J.bob("m6a", 480, 1720, 0.8, w - 0.9)}
  ${J.out("s6tag", w - 0.3)}
  ${J.swap("m6a", "m6b", 480, 1720, w)}
  ${J.pop("s6st2", 700, 860, w + 0.2)}
  tl.to("#s6st2", { scale: 1.12, svgOrigin: "700 860", duration: 0.18, ease: "power2.out", yoyo: true, repeat: 1 }, ${L(k.apl)});
  ${J.arm("m6b", "L", w + 0.4, 3, 16)}${J.arm("m6b", "R", w + 0.4, 3, -16)}
  ${J.bob("m6b", 480, 1720, w + 0.5, d - w - 0.6)}
  ${J.blink("m6a", 2.2)}${J.blink("m6a", 5.6)}${J.blink("m6b", w + 2.0)}`];
};

// 6 · 1996: inside the blood — arsenic grabs the faulty protein, the lock breaks, the cell grows up ---------------
S.s7 = (s) => {
  const L = loc(s), k = K.s7, d = s.hdur, P = cellsParts(), fr = L(k.free), gr = L(k.grow);
  const atoms = [[0, 0], [70, -60], [-40, 70]];
  return [`<g id="s7zoom">${P.bg}${W("s7rbc", `<g>${P.rbc}</g><g transform="translate(0 -1920)">${P.rbc}</g>`)}${P.specks}${P.others}
  ${W("s7cell", P.cell)}
  ${W("s7knot", P.knot)}
  ${W("s7lock", P.lock)}
  ${W("s7mat", P.mature(720, 740, 230), 0)}
  ${W("s7burst", `<g stroke="${C.lime}" stroke-width="12" stroke-linecap="round">${[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2; return `<line x1="${f1(720 + Math.cos(a) * 300)}" y1="${f1(740 + Math.sin(a) * 300)}" x2="${f1(720 + Math.cos(a) * 380)}" y2="${f1(740 + Math.sin(a) * 380)}"/>`; }).join("")}</g>`, 0)}
  ${atoms.map(([dx, dy], i) => W(`s7as${i}`, `<circle cx="${740 + dx}" cy="${780 + dy}" r="34" fill="${C.lime}" stroke="${C.ink}" stroke-width="7"/>${T(740 + dx, 792 + dy, "As", { size: 32, weight: 900, fill: C.ink })}`, 0)).join("")}
  </g>
  ${W("s7t", T1("ได้ผลเพราะอะไร?", 190, 78), 0)}
  ${W("s7st1", sticker(640, 330, "เซี่ยงไฮ้ · ปี 1996", { size: 40, rot: -2 }), 0)}
  ${W("s7st2", sticker(640, 330, "เซลล์ APL · ติดอยู่ในร่างเด็ก", { size: 40, rot: 3 }), 0)}
  ${W("s7st3", sticker(640, 330, "โปรตีนผิดปกติ ล็อกเซลล์ไว้", { size: 40, bg: C.red, fg: C.paper, rot: -3 }), 0)}
  ${W("s7st4", sticker(640, 330, "ปลดล็อก! โตต่อได้", { size: 44, bg: C.lime, rot: 3 }), 0)}
  ${W("m7", arz(400, 1720, 0.9, { mood: "curious", pose: "point", outfit: DOC, id: "m7" }))}
  ${W("m7b", arz(400, 1720, 0.9, { mood: "happy", pose: "up", outfit: DOC, id: "m7b" }), 0)}`,
  `tl.fromTo("#s7rbc", { y: 0 }, { y: 1920, duration: 40, ease: "none" }, 0);
  tl.fromTo("#s7zoom", { scale: 1.35, svgOrigin: "720 740" }, { scale: 1, svgOrigin: "720 740", duration: ${f1(L(k.young) - 0.5)}, ease: "power2.inOut" }, 0.4);
  tl.to("#s7cell", { scale: 1.025, svgOrigin: "720 740", duration: 0.45, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor(gr / 0.45))} }, 0);
  ${J.rise("s7t", L(k.q))}
  ${J.out("s7t", L(k.young) - 0.8)}
  ${J.pop("s7st1", 640, 330, L(k.sh))}
  ${J.out("s7st1", L(k.young) - 0.3)}
  ${J.pop("s7st2", 640, 330, L(k.young))}
  tl.to("#s7knot", { scale: 1.08, svgOrigin: "740 790", duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: 5 }, ${L(k.prot)});
  ${J.out("s7st2", L(k.lock) - 0.3)}
  ${J.pop("s7st3", 640, 330, L(k.lock))}
  ${J.shake("s7lock", L(k.lock), 10)}
  ${atoms.map(([dx, dy], i) => `tl.fromTo("#s7as${i}", { opacity: 1, x: ${120 - dx}, y: ${300 - dy}, scale: 0.4, svgOrigin: "${740 + dx} ${780 + dy}" }, { immediateRender: false, x: 0, y: 0, scale: 1, duration: 0.7, ease: "power2.inOut" }, ${f1(L(k.as) + i * 0.18)});`).join("\n  ")}
  ${J.shake("s7knot", L(k.grab), 12)}${J.shake("s7knot", L(k.grab) + 0.5, 12)}
  ${J.out("s7st3", fr - 0.3)}
  tl.to("#s7knot", { scale: 0, opacity: 0, rotation: 120, svgOrigin: "740 790", duration: 0.5, ease: "back.in(1.6)" }, ${fr});
  tl.to("${atoms.map((_, i) => `#s7as${i}`).join(", ")}", { opacity: 0, scale: 0.4, duration: 0.4, ease: "power2.in" }, ${fr});
  tl.to("#s7lock", { y: 900, rotation: 60, svgOrigin: "860 880", duration: 0.9, ease: "power2.in" }, ${f1(fr + 0.1)});
  tl.to("#s7cell", { opacity: 0, scale: 0.85, svgOrigin: "720 740", duration: 0.3, ease: "power2.in" }, ${gr});
  tl.fromTo("#s7mat", { opacity: 1, scale: 0.6, svgOrigin: "720 740" }, { immediateRender: false, scale: 1, duration: 0.55, ease: "back.out(2.2)" }, ${f1(gr + 0.2)});
  tl.fromTo("#s7burst", { opacity: 0, scale: 0.7, svgOrigin: "720 740" }, { opacity: 1, scale: 1.1, duration: 0.4, ease: "power3.out" }, ${f1(gr + 0.2)});
  tl.to("#s7burst", { opacity: 0, duration: 0.6 }, ${f1(gr + 1.2)});
  ${J.pop("s7st4", 640, 330, gr + 0.3)}
  ${J.bob("m7", 400, 1720, 0.8, gr - 0.9)}
  ${J.swap("m7", "m7b", 400, 1720, gr + 0.2)}
  ${J.arm("m7b", "L", gr + 0.6, 2, 16)}${J.arm("m7b", "R", gr + 0.6, 2, -16)}
  ${J.blink("m7", 3.0)}${J.blink("m7", 7.4)}${J.blink("m7", 12.4)}${J.blink("m7b", gr + 1.6)}`];
};

// 7 · 2000: FDA approval, then with the vitamin-A drug — 9 in 10 stay disease-free ---------------------------
S.s8 = (s) => {
  const L = loc(s), k = K.s8, d = s.hdur, P = approvalParts(), n = L(k.nine);
  return [`${P.bg}
  ${W("s8doc", P.doc)}${W("s8stamp", P.stamp, 0)}
  ${P.as}${W("s8atra", P.atra, 0)}
  ${W("m8a", arz(590, 1720, 0.88, { mood: "happy", pose: "down", outfit: DOC, id: "m8a" }))}
  ${W("m8b", arz(590, 1720, 0.88, { mood: "happy", pose: "up", outfit: DOC, id: "m8b" }), 0)}
  ${W("s8st", sticker(600, 940, "ปลอดโรคกว่า 9 ใน 10 คน", { size: 46, bg: C.lime, rot: -3 }), 0)}`,
  `tl.fromTo("#s8doc", { y: -900, rotation: -8, svgOrigin: "560 560" }, { y: 0, rotation: 0, duration: 0.7, ease: "back.out(1.3)" }, ${L(k.doc)});
  ${J.slam("s8stamp", 730, 640, L(k.stamp))}
  ${J.shake("s8world", L(k.stamp) + 0.35, 14)}
  tl.fromTo("#s8atra", { opacity: 1, x: 500 }, { immediateRender: false, x: 0, duration: 0.55, ease: "back.out(1.5)" }, ${L(k.atra)});
  ${J.bob("m8a", 590, 1720, 0.8, n - 0.9)}
  ${J.arm("m8a", "R", L(k.atra) + 0.4, 2, -20)}
  ${J.swap("m8a", "m8b", 590, 1720, n)}
  ${J.pop("s8st", 600, 940, n + 0.1)}
  ${J.arm("m8b", "L", n + 0.4, 4, 16)}${J.arm("m8b", "R", n + 0.4, 4, -16)}
  ${J.bob("m8b", 590, 1720, n + 0.5, d - n - 0.6)}
  ${J.blink("m8a", 2.6)}${J.blink("m8a", 6.8)}${J.blink("m8b", n + 1.8)}`];
};

// 8 · today: medicine or poison? both — Arz's shadow still wears the cape ------------------------------------
S.s9 = (s) => {
  const L = loc(s), k = K.s9, d = s.hdur, sl = L(k.slam);
  return [`${today()}
  ${W("s9sh", `<g filter="url(#silhouette)" opacity=".5" transform="translate(-170 -250) rotate(-4 560 1700)">${arz(560, 1700, 1.12, { mood: "smirk", outfit: "cape" })}</g>`, 0)}
  ${W("s9t1", T1("ยา หรือ ยาพิษ?", 180, 74), 0)}${W("s9t2", T2("เป็นได้ทั้งคู่", 180, 74), 0)}
  ${W("s9st1", sticker(540, 440, "ตัวสารไม่ได้เปลี่ยน", { size: 40, rot: -3 }), 0)}
  ${W("s9st2", sticker(560, 560, "ที่เปลี่ยนคือ ความรู้", { size: 44, bg: C.lime, rot: 3 }), 0)}
  ${W("m9a", arz(600, 1720, 0.92, { mood: "curious", pose: "down", outfit: DOC, id: "m9a" }))}
  ${W("m9b", arz(600, 1720, 0.92, { mood: "happy", pose: "wave", outfit: DOC, id: "m9b" }), 0)}`,
  `${J.rise("s9t1", L(k.title))}
  tl.fromTo("#s9sh", { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power1.out" }, ${L(k.shadow)});
  tl.to("#s9sh", { x: 10, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor((d - L(k.shadow)) / 1.1) - 1)} }, ${f1(L(k.shadow) + 0.8)});
  ${J.bob("m9a", 600, 1720, 0.8, sl - 0.9)}
  ${J.blink("m9a", L(k.ans))}
  ${J.slam("s9t2", 560, 280, sl)}
  ${J.shake("s9world", sl + 0.35, 18)}
  ${J.swap("m9a", "m9b", 600, 1720, sl + 0.35)}
  ${J.arm("m9b", "R", sl + 0.8, 2, -26)}
  ${J.bob("m9b", 600, 1720, sl + 0.9, d - sl - 1.0)}
  ${J.pop("s9st1", 540, 440, L(k.same))}
  ${J.pop("s9st2", 560, 560, L(k.know))}
  ${J.blink("m9a", 2.0)}${J.blink("m9b", sl + 3.6)}`];
};

// 9 · close: hospital use only, never try it yourself -----------------------------------------------------
S.s10 = (s) => {
  const L = loc(s), k = K.s10, d = s.hdur, w = L(k.warn);
  return [`${hospital()}
  ${W("s10cr", glow(900, 760, 170, "redGlow"), 0)}
  ${W("s10t1", T1("ใช้ในโรงพยาบาล", 180, 74), 0)}${W("s10t2", T2("โดยแพทย์เท่านั้น", 180, 74), 0)}
  ${W("s10c1", sticker(540, 480, "ห้ามลองเองเด็ดขาด!", { size: 50, bg: C.red, fg: C.paper, rot: -3 }), 0)}
  ${W("s10c2", sticker(540, 610, "สารหนูยังเป็นพิษเหมือนเดิม", { size: 40, rot: 2 }), 0)}
  ${W("m10", arz(480, 1700, 0.88, { mood: "happy", pose: "wave", outfit: DOC, id: "m10" }), 0)}`,
  `${J.rise("s10t1", L(k.t1))}${J.rise("s10t2", L(k.t2))}
  tl.fromTo("#s10cr", { opacity: 0 }, { opacity: 0.8, duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor(d / 0.8))} }, 0);
  tl.fromTo("#m10", { opacity: 0, y: 200 }, { opacity: 1, y: 0, duration: 0.55, ease: "back.out(1.7)" }, ${L(k.t1) + 0.2});
  ${J.arm("m10", "R", L(k.t1) + 0.8, 2, -26)}
  ${J.pop("s10c1", 540, 480, w)}
  ${J.shake("s10c1", w + 0.5, 10)}
  tl.to("#m10", { rotation: 4, svgOrigin: "480 1700", duration: 0.14, ease: "sine.inOut", yoyo: true, repeat: 5 }, ${f1(w + 0.1)});
  ${J.pop("s10c2", 540, 610, L(k.still))}
  ${J.arm("m10", "R", L(k.bye), 4, -26)}
  ${J.bob("m10", 480, 1700, L(k.t1) + 0.8, d - L(k.t1) - 0.9)}
  ${J.blink("m10", 3.4)}${J.blink("m10", 7.0)}${J.blink("m10", 10.2)}`];
};

// ---------- stepper: history timeline (until the closing scene) ----------
const STEP_T = SC.slice(1, 1 + STEPS.length).map((s) => f1(s.start - 0.15));
const STEPPER_DUR = SC[1 + STEPS.length].start;
function stepperComp() {
  const x = 80, y0 = 430, dy = STEP_DY, y1 = y0 + dy * (STEPS.length - 1);
  let svg = `<g id="stp"><rect x="26" y="${y0 - 120}" width="108" height="${y1 - y0 + 210}" rx="54" fill="${C.ink}" opacity=".62"/>
    ${T(x, y0 - 62, "เวลา", { size: 30, weight: 800, fill: C.paper })}
    <rect x="${x - 18}" y="${y0}" width="36" height="${y1 - y0}" rx="18" fill="${C.paper}" opacity=".16"/>
    <defs><clipPath id="coreClip"><rect id="coreClipR" x="${x - 26}" y="${y0 - 4}" width="52" height="0"/></clipPath></defs>
    <rect x="${x - 18}" y="${y0}" width="36" height="${y1 - y0}" rx="18" fill="url(#coreBands)" stroke="${C.ink}" stroke-width="5" clip-path="url(#coreClip)"/>`;
  STEPS.forEach((lab, i) => {
    const y = y0 + i * dy, w = tw(lab, 38) + 40;
    svg += `<g id="nd${i}"><circle cx="${x}" cy="${y}" r="15" fill="${C.ink}" stroke="${C.paper}" stroke-width="4" opacity=".7"/>
      ${T(126, y + 10, lab, { size: 28, weight: 600, fill: C.paper, anchor: "start", op: 0.45, stroke: C.ink, sw: 7 })}</g>
    <g id="nn${i}" opacity="0"><circle cx="${x}" cy="${y}" r="20" fill="${C.lime}" stroke="${C.ink}" stroke-width="6"/>
      ${T(126, y + 10, lab, { size: 28, weight: 600, fill: C.paper, anchor: "start", op: 0.8, stroke: C.ink, sw: 7 })}</g>
    <g id="na${i}" opacity="0"><circle cx="${x}" cy="${y}" r="62" fill="url(#limeGlow)"/>
      <circle id="nr${i}" cx="${x}" cy="${y}" r="44" fill="none" stroke="${C.lime}" stroke-width="5" opacity=".7"/>
      <circle cx="${x}" cy="${y}" r="30" fill="${C.lime}" stroke="${C.ink}" stroke-width="7"/>
      <rect x="124" y="${y - 36}" width="${f1(w)}" height="72" rx="36" fill="${C.lime}" stroke="${C.ink}" stroke-width="6"/>
      ${T(144, y + 13, lab, { size: 38, weight: 800, fill: C.ink, anchor: "start" })}</g>`;
  });
  svg += `</g>`;
  let js = `tl.fromTo("#stp", { opacity: 0, x: -140 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 0.6);\n`;
  STEP_T.forEach((t, k) => {
    const y = y0 + k * dy, next = k < STEPS.length - 1 ? STEP_T[k + 1] : STEPPER_DUR - 0.6;
    js += `tl.to("#nd${k}", { opacity: 0, duration: 0.2 }, ${t});
    tl.fromTo("#na${k}", { opacity: 0, scale: 0.6, svgOrigin: "${x} ${y}" }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2.2)" }, ${t});
    tl.fromTo("#nr${k}", { scale: 1, opacity: 0.8, svgOrigin: "${x} ${y}" }, { scale: 1.6, opacity: 0, duration: 1.1, ease: "power1.out", repeat: ${Math.max(0, Math.floor((next - t - 0.3) / 1.1) - 1)} }, ${f1(t + 0.3)});
    tl.to("#coreClipR", { attr: { height: ${dy * k + 4} }, duration: 0.5, ease: "power2.inOut" }, ${t});\n`;
    if (k > 0) js += `tl.to("#na${k - 1}", { opacity: 0, duration: 0.2 }, ${t}); tl.to("#nn${k - 1}", { opacity: 1, duration: 0.25 }, ${t});\n`;
  });
  js += `tl.to("#stp", { opacity: 0, x: -140, duration: 0.45, ease: "power2.in" }, ${f1(STEPPER_DUR - 0.6)});\n`;
  return composition("stepper", STEPPER_DUR, svg, js);
}

// ---------- overlay: grain + captions ----------
// one caption per voice phrase; a short gap to the next phrase is bridged so captions don't flicker
const CAPS = VOICE.map(([a, b, ...lines], i) => {
  const st = f1(a + VO - 0.05), nx = VOICE[i + 1] ? f1(VOICE[i + 1][0] + VO - 0.05) : TOTAL;
  return [lines.map((l) => l.replace(/^\|/, "")), st, nx - (b + VO) < 0.7 ? nx : f1(Math.min(nx, b + VO + 0.3))];
});
for (const [lines] of CAPS) for (const l of lines) if (tw(l, 46) > 900) console.warn("caption may be too wide:", l);
function overlayComp() {
  const svg = `<rect width="1080" height="1920" filter="url(#grain)" opacity=".12" style="mix-blend-mode:multiply"/>
  ${CAPS.map(([lines], i) => W(`cap${i}`, subtitle(lines), 0)).join("\n  ")}`;
  const js = CAPS.map(([, a, b], i) => `tl.fromTo("#cap${i}", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.2, ease: "power2.out" }, ${a});` +
    (b < TOTAL ? `\n  tl.to("#cap${i}", { opacity: 0, duration: 0.15 }, ${f1(b - 0.15)});` : "")).join("\n  ");
  return composition("overlay", TOTAL, svg, js);
}

// ---------- write ----------
mkdirSync(join(proj, "compositions"), { recursive: true });
for (const s of SC) {
  const [inner, js] = S[s.id](s);
  writeFileSync(join(proj, "compositions", `${s.id}.html`), composition(s.id, s.hdur, frame(s.id, inner), camJs(s) + js));
}
writeFileSync(join(proj, "compositions", "stepper.html"), stepperComp());
writeFileSync(join(proj, "compositions", "overlay.html"), overlayComp());

const host = (id, start, dur, track, z) => `<div data-hf-id="hf-clip-${id}" id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${f1(start)}" data-duration="${f1(dur)}" data-track-index="${track}" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:${z}"></div>`;
const index = `<!doctype html>
<html lang="th">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: ${C.ink}; }
    </style>
  </head>
  <body>
    <div data-hf-id="hf-main" id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1080" data-height="1920">
      ${SC.map((s) => host(s.id, s.host, s.hdur, 1 + (s.i % 2), s.i + 1)).join("\n      ")}
      ${host("stepper", 0, STEPPER_DUR, 3, 20)}
      ${host("overlay", 0, TOTAL, 4, 30)}
      <audio data-hf-id="hf-clip-mix" id="mix" class="clip" src="assets/audio/mix.wav" data-start="0" data-duration="${TOTAL}" data-track-index="5"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
writeFileSync(join(proj, "index.html"), index);
// beats for make-audio.py, in global seconds
const cues = { total: TOTAL, vo: VO, ov: OV, scenes: Object.fromEntries(SC.map((s) => [s.id, s.start])), beats: {} };
for (const [sid, ks] of Object.entries(K)) for (const [n, vt] of Object.entries(ks)) cues.beats[`${sid}.${n}`] = f1(vt + VO);
mkdirSync(join(proj, "assets", "audio"), { recursive: true });
writeFileSync(join(proj, "assets", "audio", "cues.json"), JSON.stringify(cues, null, 1));
console.log("built", SC.map((s) => `${s.id}@${s.start}`).join(", "), "+ stepper, overlay; total", TOTAL, "s");
