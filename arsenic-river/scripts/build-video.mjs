// สารหนูในแม่น้ำ หายไปปีไหน? — builds the HyperFrames video (1080x1920, ~97.5 s) from the storyboard drawings.
// Timing follows the recorded voice (assets/audio/arsenic-river.wav, transcribed with faster-whisper large-v3 plus
// pause detection): VOICE holds each caption phrase with its start/end in voice seconds; the voice plays from VO.
// Scene starts and every narration-synced beat (K, seconds after the scene start) are written to
// assets/audio/cues.json so scripts/make-audio.py places sfx and music on the same beats.
//   compositions/s1..s9.html  one scene each; every scene after the first slides up from below (time = depth)
//   compositions/stepper.html the core-sample time stepper, fixed on the left until the closing scene
//   compositions/overlay.html paper grain + captions over everything
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { proj, C, T, f1, tw, sticker, subtitle, arz, bank, underwater, rustFlake, fishXray, algae, smallFish, bubbles,
  sediment, groundwater, strata, cliff, STEPS, DEFS } from "./draw.mjs";

export const VO = 0.4;    // voice offset in the video
export const TOTAL = 97.5;
const OV = 0.6; // overlap: the next scene's host starts this early and slides in over the current one
// caption phrases: [voice start, voice end, line 1, line 2?]; a leading "|" marks the first phrase of a scene
const VOICE = [
  [0.0, 4.9, "ถ้าสารหนูหลุดลงไปในแม่น้ำ", "เพื่อน ๆ คิดว่ามันจะหายไปในปีไหนครับ"],
  [4.95, 9.08, "นี่คืออาร์ซ สารหนูหนึ่งอะตอม", "เราจะตามดูชีวิตของมันกัน"],
  [9.98, 13.51, "|วันแรก อาร์ซหลุดลงแม่น้ำ", "มาพร้อมกับน้ำทิ้งจากเหมือง"],
  [13.74, 19.11, "มันละลายไปกับน้ำ ไม่มีสี ไม่มีกลิ่น", "มองด้วยตาเปล่าไม่เห็นเลย"],
  [19.89, 23.12, "|ผ่านไปไม่กี่วัน", "อาร์ซเจอสนิมเหล็กที่ลอยอยู่ในน้ำ"],
  [23.5, 26.1, "สารหนูชอบเกาะสนิมเหล็กมากมาก"],
  [26.12, 28.97, "มันเลยเกาะแน่น", "แล้วจมลงไปนอนที่ก้นแม่น้ำ"],
  [29.66, 31.51, "|แต่บางตัวโดนสาหร่ายดูดเข้าไป"],
  [31.88, 34.07, "เพราะหน้าตามันคล้ายฟอสเฟต", "ที่พืชชอบกิน"],
  [34.35, 36.41, "แล้วก็ถูกส่งต่อไปถึงปลา"],
  [37.22, 39.95, "ในตัวปลา มันเปลี่ยนเป็นสารอินทรีย์", "ที่พิษน้อยลง…"],
  [40.37, 41.37, "แต่ก็ยังไม่หายไปไหน"],
  [42.27, 45.71, "|ส่วนตัวที่นอนอยู่ใต้โคลน", "พอผ่านไปเป็นสิบปี"],
  [46.02, 47.84, "ตะกอนก้นแม่น้ำเริ่มขาดออกซิเจน"],
  [48.14, 50.55, "สนิมเหล็กที่มันเกาะอยู่", "ละลายหายไป"],
  [50.98, 52.41, "อาร์ซหลุดกลับออกมาอีกครั้ง"],
  [52.62, 56.69, "ในร่างที่พิษแรงกว่าเดิม", "และเคลื่อนที่ได้ไวกว่าเดิม"],
  [57.02, 60.37, "|มันซึมลงไปในน้ำบาดาล", "ที่คนสูบขึ้นมาใช้ทุกวัน"],
  [60.65, 64.64, "อย่างที่ร่อนพิบูลย์ นครศรีธรรมราช", "พบสารหนูจากเหมืองดีบุกเก่า"],
  [64.93, 69.5, "ปนในน้ำตั้งแต่ปี 2530", "และต้องเฝ้าระวังกันอีกหลายสิบปี"],
  [70.5, 72.95, "|ถ้าโชคดีหน่อย", "อาร์ซจะไหลไปถึงทะเล"],
  [73.31, 76.03, "ถูกตะกอนทับถม", "แล้วค่อย ๆ อัดตัวกลายเป็นหิน"],
  [76.15, 77.43, "ใช้เวลาเป็นล้านปี"],
  [77.81, 80.12, "|แต่สักวันหินก้อนนั้นก็จะผุพัง"],
  [80.45, 82.41, "แล้วอาร์ซก็ไหลกลับลงแม่น้ำอีกรอบ"],
  [82.67, 85.8, "เพราะสารหนูเป็นธาตุ", "มันย่อยสลายไม่ได้"],
  [86.22, 87.03, "คำตอบก็คือ…"],
  [87.3, 88.5, "มันไม่มีวันหายไปครับ"],
  [88.74, 91.83, "|สิ่งที่เราทำได้", "คือไม่ปล่อยมันลงน้ำตั้งแต่แรก"],
  [92.15, 95.16, "และถ้าบ้านไหนใช้น้ำบาดาล", "ส่งตรวจคุณภาพน้ำก่อนนะครับ"],
];
// a scene starts 0.2 s before its first phrase
const STARTS = [0, ...VOICE.filter((v) => v[2].startsWith("|")).map((v) => f1(v[0] + VO - 0.2))];
export const SC = STARTS.map((start, i) => [`s${i + 1}`, start, f1((STARTS[i + 1] ?? TOTAL) - start)])
  .map(([id, start, dur], i) => ({ id, start, dur, i, host: i ? f1(start - OV) : start, hdur: i ? f1(dur + OV) : dur, O: i ? OV : 0 }));
const at = (sid, x) => f1(SC[+sid.slice(1) - 1].start + x); // scene-relative -> global seconds
// narration-synced beats, seconds after each scene's start. Checked against faster-whisper word timestamps
// (.cache/transcript-words.json): each beat lands on its keyword, e.g. s2.st on "ไม่มีสี", s5.melt on "ละลาย",
// s8.brk on "ผุพัง", s8.slam lands (+0.35 s) on "ไม่มีวัน". s8.splash = s8.brk + 0.75 (the jump's landing).
const K = {
  s1: { t1: 0.15, t2: 0.55, arz: 0.9, wave: 5.3, st: 5.6 },
  s2: { dive: 0.2, splash: 0.55, st: 5.3 },
  s3: { st: 1.8, sink: 8.4, land: 8.35 },
  s4: { fish: 4.9, eat: 7.75, st: 9.7 },
  s5: { st1: 3.95, melt: 6.7, burst: 8.9, st2: 10.55 },
  s6: { climb: 0.1, st: 3.85 },
  s7: { st: 3.0, press: 3.4, squash: 4.35, stone: 4.85, zz: 5.85 },
  s8: { shake1: 0.8, shake2: 1.45, brk: 2.0, splash: 2.75, loop: 3.2, st: 5.05, stOut: 8.3, ans: 8.6, slam: 9.45 },
  s9: { t1: 0.3, t2: 0.7, arz: 0.4, st1: 1.5, st2: 4.4 },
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
  rise: (id, t) => `tl.fromTo("#${id}", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, ${f1(t)});`,
  shake: (id, t, a = 14) => `tl.fromTo("#${id}", { x: 0, y: 0 }, { keyframes: [{ x: ${-a}, y: ${a * 0.6} }, { x: ${a * 0.8}, y: ${-a * 0.5} }, { x: ${-a * 0.5}, y: ${a * 0.3} }, { x: ${a * 0.3}, y: 0 }, { x: 0, y: 0 }], duration: 0.3, ease: "none", immediateRender: false }, ${f1(t)});`,
};
// scene frame: #<p>cam slides (enter/exit), #<p>world holds the picture (push-ins, shakes)
const frame = (p, inner) => `<g id="${p}cam"><rect x="0" y="-34" width="1080" height="34" fill="${C.ink}"/><rect x="0" y="-26" width="1080" height="26" fill="${C.lime}"/>
  <clipPath id="${p}clip"><rect x="-60" y="0" width="1200" height="1980"/></clipPath>
  <g clip-path="url(#${p}clip)"><g id="${p}world">${inner}</g></g></g>`; // clip: nothing above the scene's top edge shows while it slides in
const camJs = (s) => (s.i ? `tl.fromTo("#${s.id}cam", { y: 1920 }, { y: 0, duration: ${OV}, ease: "power3.inOut" }, 0);\n` : "") +
  (s.i < SC.length - 1 ? `tl.to("#${s.id}cam", { y: -260, duration: ${OV}, ease: "power3.inOut" }, ${f1(s.hdur - OV)});\n` : "");
const W = (id, inner, op = 1) => `<g id="${id}"${op === 1 ? "" : ` opacity="${op}"`}>${inner}</g>`;

const S = {};

// 1 · hook ------------------------------------------------------------------------------------------
S.s1 = (s) => {
  const O = s.O, k = K.s1;
  return [`${bank()}
  ${W("s1t1", T1("ถ้าสารหนูหลุดลงแม่น้ำ", 190), 0)}${W("s1t2", T2("มันจะหายไปปีไหน?", 190), 0)}
  ${W("m1", arz(640, 1560, 1.0, { mood: "curious", pose: "wave", id: "m1" }), 0)}
  ${W("s1st", sticker(800, 470, "นี่คือ อาร์ซ · สารหนู 1 อะตอม", { size: 38, rot: -4 }), 0)}`,
  `tl.fromTo("#s1world", { scale: 1.06 }, { scale: 1, svgOrigin: "540 1500", duration: ${s.dur}, ease: "sine.out" }, 0);
  ${J.rise("s1t1", O + k.t1)}
  tl.fromTo("#s1t2", { opacity: 0, scale: 1.35, svgOrigin: "560 300" }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, ${O + k.t2});
  tl.fromTo("#m1", { opacity: 0, y: 160 }, { opacity: 1, y: 0, duration: 0.55, ease: "back.out(1.7)" }, ${O + k.arz});
  ${J.bob("m1", 640, 1560, O + k.arz + 0.55, s.dur - k.arz - 0.6)}
  ${J.arm("m1", "R", O + 1.5, 2, -26)}${J.arm("m1", "R", O + k.wave, 4, -26)}
  ${J.pop("s1st", 800, 470, O + k.st)}
  ${J.blink("m1", O + 3.4)}${J.blink("m1", O + 8.2)}`];
};

// 2 · day 1 -----------------------------------------------------------------------------------------
S.s2 = (s) => {
  const O = s.O, d = s.hdur, k = K.s2;
  return [`${underwater({ surface: 300 })}
  <path d="M1080 150 L870 150" stroke="${C.ink}" stroke-width="64"/><path d="M1080 150 L870 150" stroke="${C.rust}" stroke-width="44"/>
  <rect x="850" y="112" width="40" height="76" rx="6" fill="${C.rust}" stroke="${C.ink}" stroke-width="7"/>
  ${W("s2plume", `<path d="M858 190 C840 260 820 330 760 520 C720 640 700 720 720 820 L980 820 C960 700 930 600 900 480 C880 380 880 280 880 190 Z" fill="#8a6a3c"/>`, 0.55)}
  ${W("s2dots", [[820, 360], [870, 470], [790, 560], [900, 640], [760, 700], [850, 260], [810, 780]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${C.lime}" stroke="${C.ink}" stroke-width="3"/>`).join(""))}
  ${W("s2bub", bubbles([[380, 420, 26], [430, 520, 16], [930, 900, 20], [300, 640, 12], [520, 760, 14], [880, 1100, 18], [340, 980, 10]]))}
  ${W("s2splash", `<g fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"><ellipse cx="640" cy="300" rx="200" ry="34"/><path d="M520 280 l-40 -90 M600 270 l-10 -120 M690 270 l20 -110 M770 285 l50 -80"/></g>`, 0)}
  ${W("m2", arz(640, 1600, 1.08, { mood: "happy", pose: "up", rot: -6, id: "m2" }))}
  ${W("s2st", sticker(560, 420, "ไม่มีสี · ไม่มีกลิ่น", { size: 40, rot: 3 }), 0)}`,
  `tl.fromTo("#s2dots", { y: 0 }, { y: 300, duration: ${d}, ease: "none" }, 0);
  tl.fromTo("#s2bub", { y: 360 }, { y: -560, duration: ${d}, ease: "none" }, 0);
  tl.to("#s2plume", { opacity: 0.75, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor(d / 0.9))} }, 0);
  tl.fromTo("#m2", { y: -2000, rotation: -28, svgOrigin: "640 1600" }, { y: 50, rotation: 0, duration: 0.9, ease: "power2.in" }, ${O + k.dive});
  tl.to("#m2", { y: 0, duration: 1.0, ease: "sine.out" }, ${O + k.dive + 0.8});
  tl.fromTo("#s2splash", { opacity: 1, scale: 0.4, svgOrigin: "640 300" }, { opacity: 0, scale: 1.5, duration: 0.8, ease: "power2.out" }, ${O + k.splash});
  ${J.bob("m2", 640, 1600, O + 2.0, d - O - 2.1)}
  ${J.arm("m2", "L", O + 2.2, 2, 16, 0.32)}
  ${J.pop("s2st", 560, 420, O + k.st)}
  ${J.blink("m2", O + 4.3)}${J.blink("m2", O + 8.0)}`];
};

// 3 · week 1 ----------------------------------------------------------------------------------------
S.s3 = (s) => {
  const O = s.O, d = s.hdur, k = K.s3;
  return [`${underwater({ bed: 1620, murk: 0.16, seedN: 3 })}
  ${W("s3fl", [[880, 520, 0.9, 20], [260, 560, 0.6, -40], [960, 1000, 0.7, 60], [400, 300, 0.5, 10], [980, 330, 0.55, -20], [700, 120, 0.5, 30]].map(([x, y, sc, r]) =>
    `${rustFlake(x, y, sc, r)}<path d="M${x} ${y - 70 * sc} v-60" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>`).join(""))}
  ${W("s3dust", [[480, 1600, 50], [800, 1600, 56], [400, 1580, 30], [880, 1585, 34]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.55}" fill="#a07a58" stroke="${C.ink}" stroke-width="5"/>`).join(""), 0)}
  ${W("m3", arz(640, 1600, 1.08, { mood: "happy", pose: "hold", between: rustFlake(0, -96, 2.4, 6), id: "m3" }) + W("s3st", sticker(900, 1560, "สนิมเหล็ก", { size: 40, bg: C.rustLt, rot: 5 }), 0))}
  ${W("s3arr", `<path d="M1000 640 v240" stroke="${C.paper}" stroke-width="10" stroke-linecap="round" marker-end="url(#arrowInk)"/>`)}`,
  `tl.fromTo("#s3fl", { y: 0 }, { y: 260, duration: ${d}, ease: "none" }, 0);
  tl.fromTo("#m3", { y: -440 }, { y: 0, duration: ${O + k.sink}, ease: "sine.inOut" }, 0);
  tl.fromTo("#m3", { rotation: -3, svgOrigin: "640 1600" }, { rotation: 3, duration: 1.2, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor(d / 1.2))} }, 0);
  ${J.pop("s3st", 900, 1560, O + k.st)}
  tl.fromTo("#s3arr", { y: -20 }, { y: 30, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor(d / 0.7))} }, 0);
  tl.fromTo("#s3dust", { opacity: 0, scale: 0.4, svgOrigin: "640 1600" }, { opacity: 0.9, scale: 1.2, duration: 0.5, ease: "power2.out" }, ${O + k.land});
  tl.to("#s3dust", { opacity: 0, y: -30, duration: 0.9, ease: "power1.in" }, ${O + k.land + 0.55});
  ${J.blink("m3", O + 3.2)}${J.blink("m3", O + 6.5)}`];
};

// 4 · month 6 ---------------------------------------------------------------------------------------
S.s4 = (s) => {
  const O = s.O, d = s.hdur, k = K.s4, e = O + k.eat;
  return [`${underwater({ seedN: 4 })}${W("s4alg", algae(10))}
  ${W("s4f1", smallFish(900, 360, 0.9))}${W("s4f2", smallFish(320, 300, 0.7, true))}${W("s4f3", smallFish(980, 1700, 0.8, true))}
  ${W("s4x", fishXray(), 0)}
  ${W("m4a", arz(600, 1480, 0.92, { mood: "curious", pose: "down", id: "m4a" }))}
  ${W("m4b", arz(600, 1480, 0.92, { v: "purple", mood: "curious", pose: "down", id: "m4b" }), 0)}
  <rect id="s4flash" width="1080" height="1920" fill="#fff" opacity="0"/>
  ${W("s4st", sticker(620, 330, "ร่างอินทรีย์ · พิษน้อยลง", { size: 40, bg: "#d2bcff", rot: -3 }), 0)}`,
  `tl.fromTo("#s4alg", { skewX: -3 }, { skewX: 3, svgOrigin: "540 1920", duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor(d / 1.6))} }, 0);
  tl.fromTo("#s4f1", { x: 0 }, { x: -320, duration: ${d}, ease: "none" }, 0);
  tl.fromTo("#s4f2", { x: 0 }, { x: 280, duration: ${d}, ease: "none" }, 0);
  tl.fromTo("#s4f3", { x: 0 }, { x: 260, duration: ${d}, ease: "none" }, 0);
  ${J.bob("m4a", 600, 1480, O, k.eat - 0.1)}
  tl.fromTo("#s4x", { x: 900, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55, ease: "power3.out" }, ${O + k.fish});
  tl.fromTo("#s4x", { scale: 1.12, svgOrigin: "600 1060" }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.5)", immediateRender: false }, ${e});
  tl.fromTo("#s4flash", { opacity: 0.8 }, { opacity: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, ${e});
  tl.set("#m4a", { opacity: 0 }, ${e}); tl.set("#m4b", { opacity: 1 }, ${e});
  tl.fromTo("#m4b", { scale: 0.88, svgOrigin: "600 1480" }, { scale: 1, duration: 0.5, ease: "back.out(2.5)", immediateRender: false }, ${e});
  ${J.bob("m4b", 600, 1480, e + 0.6, d - e - 0.7)}
  ${J.pop("s4st", 620, 330, O + k.st)}
  ${J.blink("m4a", O + 2.5)}${J.blink("m4a", O + 5.8)}${J.blink("m4b", O + 10.6)}${J.blink("m4b", O + 12.0)}`];
};

// 5 · year 10 ---------------------------------------------------------------------------------------
S.s5 = (s) => {
  const O = s.O, d = s.hdur, k = K.s5, b = O + k.burst;
  const burst = [...Array(14)].map((_, i) => { const a = (i / 14) * Math.PI * 2, r0 = 560, r1 = 680; return `<line x1="${f1(640 + Math.cos(a) * r0)}" y1="${f1(1150 + Math.sin(a) * r0)}" x2="${f1(640 + Math.cos(a) * r1)}" y2="${f1(1150 + Math.sin(a) * r1)}"/>`; }).join("");
  return [`${sediment()}
  ${W("s5burst", `<g stroke="${C.red}" stroke-width="12" stroke-linecap="round">${burst}</g>`, 0)}
  ${W("s5fl", rustFlake(470, 1250, 1.2, 20) + rustFlake(830, 1220, 1.1, -30))}
  ${W("s5ring", `<g fill="none" stroke="${C.rustLt}" stroke-width="6" stroke-dasharray="10 10"><circle cx="470" cy="1250" r="110"/><circle cx="830" cy="1220" r="100"/></g>`, 0)}
  ${W("m5a", arz(640, 2120, 1.08, { mood: "sleepy", pose: "down", id: "m5a" }))}
  ${W("m5b", arz(640, 1640, 1.08, { v: "red", mood: "angry", pose: "up", id: "m5b" }), 0)}
  <path d="M0 1520 C120 1470 220 1540 330 1480 L390 1430 L430 1500 C520 1460 600 1520 700 1470 L760 1420 L800 1490 C900 1450 980 1510 1080 1480 L1080 1920 L0 1920 Z" fill="url(#mudGrad)" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>
  ${W("s5bub", bubbles([[300, 700, 20], [960, 620, 28], [900, 480, 14], [260, 460, 12], [980, 900, 16], [330, 1000, 12]]))}
  ${W("s5st1", sticker(600, 330, "ตะกอนขาดออกซิเจน", { size: 38, rot: -3 }), 0)}
  ${W("s5st2", sticker(650, 450, "หลุดออกมา · พิษแรงขึ้น!", { size: 40, bg: C.red, fg: C.paper, rot: 3 }), 0)}`,
  `tl.fromTo("#s5bub", { y: 200 }, { y: -500, duration: ${d}, ease: "none" }, 0);
  ${J.bob("m5a", 640, 2120, 0, b - 0.1, 0.015)}
  ${J.pop("s5st1", 600, 330, O + k.st1)}
  tl.fromTo("#s5ring", { opacity: 1, scale: 0.6, svgOrigin: "650 1235" }, { opacity: 0, scale: 1.5, duration: 1.8, ease: "power2.out" }, ${O + k.melt});
  tl.to("#s5fl", { opacity: 0, scale: 1.3, svgOrigin: "650 1235", duration: 1.8, ease: "power1.in" }, ${O + k.melt});
  ${J.shake("s5world", b, 18)}
  tl.set("#m5a", { opacity: 0 }, ${b}); tl.set("#m5b", { opacity: 1 }, ${b});
  tl.fromTo("#m5b", { y: 520 }, { y: 0, duration: 0.5, ease: "back.out(1.6)", immediateRender: false }, ${b});
  tl.fromTo("#s5burst", { opacity: 0, scale: 0.6, svgOrigin: "640 1150" }, { opacity: 0.9, scale: 1, duration: 0.4, ease: "power3.out" }, ${b + 0.1});
  tl.to("#s5burst", { rotation: 12, svgOrigin: "640 1150", duration: ${f1(d - b - 0.5)}, ease: "none" }, ${b + 0.5});
  ${J.pop("s5st2", 650, 450, O + k.st2)}
  ${J.bob("m5b", 640, 1640, b + 0.6, d - b - 0.7, 0.03)}
  ${J.blink("m5b", b + 3.0)}${J.blink("m5b", b + 5.0)}`];
};

// 6 · year 50 ---------------------------------------------------------------------------------------
S.s6 = (s) => {
  const O = s.O, d = s.hdur, k = K.s6;
  return [`${groundwater()}
  ${W("s6drip", `<path d="M540 400 Q535 420 540 430 Q546 420 540 400 Z" fill="#6fd6ff" stroke="${C.ink}" stroke-width="4"/>`)}
  ${W("m6", arz(640, 1600, 1.0, { mood: "happy", pose: "up", id: "m6" }))}
  ${W("s6st", sticker(560, 150, "ร่อนพิบูลย์ นครศรีฯ · พบปี 2530", { size: 36, rot: -2 }), 0)}`,
  `tl.fromTo("#m6", { y: 560 }, { keyframes: [{ y: 420, duration: 0.6, ease: "power2.inOut" }, { y: 420, duration: 0.35 }, { y: 280, duration: 0.6, ease: "power2.inOut" }, { y: 280, duration: 0.35 }, { y: 140, duration: 0.6, ease: "power2.inOut" }, { y: 140, duration: 0.35 }, { y: 0, duration: 0.6, ease: "power2.inOut" }] }, ${O + k.climb});
  ${J.arm("m6", "L", O + 0.1, 4, -14, 0.43)}
  tl.fromTo("#m6-armR", { attr: { transform: "rotate(0)" } }, { attr: { transform: "rotate(14)" }, duration: 0.43, ease: "sine.inOut", yoyo: true, repeat: 7, immediateRender: false }, ${O + 0.53});
  tl.fromTo("#s6drip", { y: 0, opacity: 1 }, { y: 80, opacity: 0, duration: 0.7, ease: "power2.in", repeat: ${Math.floor(d / 0.85)}, repeatDelay: 0.15 }, 0);
  ${J.pop("s6st", 560, 150, O + k.st)}
  ${J.bob("m6", 640, 1600, O + 4.4, d - O - 4.5)}
  ${J.blink("m6", O + 5.2)}${J.blink("m6", O + 8.6)}${J.blink("m6", O + 11.8)}`];
};

// 7 · a million years -------------------------------------------------------------------------------
S.s7 = (s) => {
  const O = s.O, d = s.hdur, k = K.s7;
  return [`${strata()}
  ${W("s7press", [360, 640, 920].map((x) => `<path d="M${x} 400 v90" stroke="${C.paper}" stroke-width="12" stroke-linecap="round" marker-end="url(#arrowInk)"/>`).join(""), 0)}
  ${W("m7a", arz(640, 1560, 1.05, { mood: "curious", pose: "down", id: "m7a" }))}
  ${W("m7b", arz(640, 1560, 1.05, { v: "stone", mood: "sleepy", pose: "down", id: "m7b" }), 0)}
  ${W("s7z", T(930, 640, "Z", { size: 90, weight: 900, fill: C.paper, stroke: C.ink, sw: 12 }) + T(990, 560, "z", { size: 64, weight: 900, fill: C.paper, stroke: C.ink, sw: 10 }), 0)}
  ${W("s7st", sticker(600, 300, "ทับถม → อัดตัวเป็นหิน", { size: 40, rot: -2 }), 0)}`,
  `tl.fromTo("#s7world", { scale: 1 }, { scale: 1.05, svgOrigin: "640 1100", duration: ${d}, ease: "none" }, 0);
  ${J.pop("s7st", 600, 300, O + k.st)}
  tl.fromTo("#s7press", { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, ${O + k.press});
  tl.to("#s7press", { y: 30, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: 5 }, ${O + k.press + 0.4});
  tl.to("#m7a", { scaleY: 0.93, scaleX: 1.04, svgOrigin: "640 1560", duration: 0.5, ease: "power2.inOut" }, ${O + k.squash});
  tl.to("#m7a", { opacity: 0, duration: 0.6 }, ${O + k.stone});
  tl.to("#m7b", { opacity: 1, duration: 0.6 }, ${O + k.stone});
  tl.fromTo("#s7z", { opacity: 0, y: 30 }, { opacity: 1, y: -10, duration: 0.8, ease: "power2.out" }, ${O + k.zz});
  tl.to("#s7z", { y: -50, duration: ${f1(d - O - k.zz - 0.8)}, ease: "none" }, ${O + k.zz + 0.8});
  ${J.blink("m7a", O + 0.9)}${J.blink("m7a", O + 2.6)}`];
};

// 8 · forever ---------------------------------------------------------------------------------------
S.s8 = (s) => {
  const O = s.O, d = s.hdur, k = K.s8, b = O + k.brk;
  let seed = 51; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const rainLines = [...Array(60)].map(() => { const x = f1(rnd() * 1180), y = f1(rnd() * 1920); return `<path d="M${x} ${y} l-30 80" stroke="#d8f0ff" stroke-width="6" stroke-linecap="round" opacity=".6"/>`; }).join("");
  const chunks = [[520, 1100, -260, -300, -80], [760, 1050, 300, -360, 120], [480, 1350, -340, 40, -140], [800, 1320, 320, 60, 160], [640, 900, 40, -460, 60], [600, 1450, -120, 120, -40]];
  return [`${cliff()}
  ${W("s8rain", `<g>${rainLines}</g><g transform="translate(0 -1920)">${rainLines}</g>`)}
  ${W("s8rub", [[420, 1560, 22, 20], [860, 1540, 18, -30], [500, 1460, 14, 45], [800, 1430, 12, 10]].map(([x, y, r, a]) => `<rect x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 1.6}" rx="6" fill="#8f7c66" stroke="${C.ink}" stroke-width="5" transform="rotate(${a} ${x} ${y})"/>`).join(""), 0)}
  ${W("m8a", arz(610, 1640, 0.98, { v: "stone", mood: "sleepy", pose: "down", id: "m8a" }))}
  ${W("s8crack", `<path d="M470 900 L540 980 L510 1040 L600 1120 M760 860 L700 960 L740 1020 L680 1110 M560 1300 L640 1250 L700 1320" stroke="${C.paper}" stroke-width="9" fill="none" stroke-linejoin="round"/>`, 0)}
  ${chunks.map(([x, y], i) => W(`s8c${i}`, `<rect x="${x - 34}" y="${y - 26}" width="68" height="52" rx="8" fill="#8f7c66" stroke="${C.ink}" stroke-width="6"/>`, 0)).join("")}
  ${W("m8b", arz(610, 1640, 0.98, { mood: "happy", pose: "up", rot: 5, id: "m8b" }), 0)}
  ${W("s8splash", `<g fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"><ellipse cx="610" cy="1560" rx="260" ry="40"/><path d="M450 1530 l-60 -100 M560 1510 l-20 -130 M680 1510 l30 -120 M790 1530 l60 -90"/></g>`, 0)}
  ${W("s8st", sticker(560, 600, "ธาตุ · ย่อยสลายไม่ได้", { size: 42, bg: C.lime, rot: -3 }), 0)}
  ${W("s8t1", T1("คำตอบคือ…", 180), 0)}${W("s8t2", T2("ไม่มีวัน", 180), 0)}`,
  `tl.fromTo("#s8rain", { y: 0 }, { y: 1920, duration: 1.1, ease: "none", repeat: ${Math.ceil(d / 1.1)} }, 0);
  ${J.shake("m8a", O + k.shake1, 8)}
  tl.fromTo("#s8crack", { opacity: 0 }, { opacity: 1, duration: 0.15 }, ${O + k.shake1 + 0.05});
  ${J.shake("m8a", O + k.shake2, 12)}
  tl.set("#m8a, #s8crack", { opacity: 0 }, ${b});
  ${chunks.map(([x, y, dx, dy, r], i) => `tl.fromTo("#s8c${i}", { opacity: 1, x: 0, y: 0, rotation: 0, svgOrigin: "${x} ${y}" }, { x: ${dx}, y: ${dy}, rotation: ${r}, opacity: 0, duration: 0.9, ease: "power2.out", immediateRender: false }, ${b});`).join("\n  ")}
  tl.set("#m8b, #s8rub", { opacity: 1 }, ${b});
  tl.fromTo("#m8b", { y: 0 }, { keyframes: [{ y: -240, duration: 0.35, ease: "power2.out" }, { y: 40, duration: 0.4, ease: "power2.in" }, { y: 0, duration: 0.3, ease: "sine.out" }], immediateRender: false }, ${b});
  tl.fromTo("#s8splash", { opacity: 1, scale: 0.4, svgOrigin: "610 1560" }, { opacity: 0, scale: 1.4, duration: 0.8, ease: "power2.out" }, ${O + k.splash});
  ${J.arm("m8b", "L", b + 1.1, 4, 18)}${J.arm("m8b", "R", b + 1.1, 4, -18)}
  ${J.bob("m8b", 610, 1640, b + 1.1, d - b - 1.2)}
  ${J.pop("s8st", 560, 600, O + k.st)}
  tl.to("#s8st", { opacity: 0, y: -20, duration: 0.3, ease: "power2.in" }, ${O + k.stOut});
  ${J.rise("s8t1", O + k.ans)}
  tl.fromTo("#s8t2", { opacity: 0, scale: 2.4, svgOrigin: "560 300" }, { opacity: 1, scale: 1, duration: 0.35, ease: "power3.in" }, ${O + k.slam});
  ${J.shake("s8world", O + k.slam + 0.35, 20)}
  ${J.blink("m8b", O + 6.0)}${J.blink("m8b", O + 7.8)}`];
};

// 9 · close -----------------------------------------------------------------------------------------
S.s9 = (s) => {
  const O = s.O, d = s.hdur, k = K.s9;
  return [`${bank({ factory: false, calm: true })}
  ${W("s9t1", T1("สารหนูไม่เคยหายไป", 180, 78), 0)}${W("s9t2", T2("มันแค่รอ…", 180, 78), 0)}
  ${W("s9c1", sticker(540, 470, "ไม่ทิ้งน้ำเสียลงแม่น้ำ", { size: 44, rot: -2 }), 0)}
  ${W("s9c2", sticker(540, 590, "ตรวจน้ำบาดาลก่อนใช้", { size: 44, bg: C.lime, rot: 2 }), 0)}
  ${W("m9", arz(540, 1560, 0.92, { mood: "happy", pose: "wave", id: "m9" }), 0)}`,
  `${J.rise("s9t1", O + k.t1)}${J.rise("s9t2", O + k.t2)}
  tl.fromTo("#m9", { opacity: 0, y: 160 }, { opacity: 1, y: 0, duration: 0.55, ease: "back.out(1.7)" }, ${O + k.arz});
  ${J.pop("s9c1", 540, 470, O + k.st1)}${J.pop("s9c2", 540, 590, O + k.st2)}
  ${J.arm("m9", "R", O + 1.2, 3, -26)}${J.arm("m9", "R", O + 6.4, 3, -26)}
  ${J.bob("m9", 540, 1560, O + 1.0, d - O - 1.1)}
  ${J.blink("m9", O + 3.6)}${J.blink("m9", O + 5.6)}`];
};

// ---------- stepper (until the closing scene) ----------
const STEP_T = SC.slice(1, 8).map((s) => f1(s.start - 0.15));
const STEPPER_DUR = SC[8].start;
const LOOP_T = at("s8", K.s8.loop);
function stepperComp() {
  const x = 80, y0 = 430, dy = 178, y1 = y0 + dy * (STEPS.length - 1);
  let svg = `<g id="stp"><rect x="26" y="${y0 - 120}" width="108" height="${y1 - y0 + 210}" rx="54" fill="${C.ink}" opacity=".62"/>
    ${T(x, y0 - 62, "เวลา", { size: 30, weight: 800, fill: C.paper })}
    <rect x="${x - 18}" y="${y0}" width="36" height="${y1 - y0}" rx="18" fill="${C.paper}" opacity=".16"/>
    <defs><clipPath id="coreClip"><rect id="coreClipR" x="${x - 26}" y="${y0 - 4}" width="52" height="0"/></clipPath>
    <clipPath id="loopClip"><rect id="loopClipR" x="-10" y="${y1 + 40}" width="80" height="0"/></clipPath></defs>
    <rect x="${x - 18}" y="${y0}" width="36" height="${y1 - y0}" rx="18" fill="url(#coreBands)" stroke="${C.ink}" stroke-width="5" clip-path="url(#coreClip)"/>`;
  STEPS.forEach((lab, i) => {
    const y = y0 + i * dy, inf = lab === "∞", w = tw(lab, inf ? 60 : 38) + 40;
    svg += `<g id="nd${i}"><circle cx="${x}" cy="${y}" r="15" fill="${C.ink}" stroke="${C.paper}" stroke-width="4" opacity=".7"/>
      ${T(126, y + 10, lab, { size: inf ? 40 : 28, weight: 600, fill: C.paper, anchor: "start", op: 0.45, stroke: C.ink, sw: 7 })}</g>
    <g id="nn${i}" opacity="0"><circle cx="${x}" cy="${y}" r="20" fill="${C.lime}" stroke="${C.ink}" stroke-width="6"/>
      ${T(126, y + 10, lab, { size: inf ? 40 : 28, weight: 600, fill: C.paper, anchor: "start", op: 0.8, stroke: C.ink, sw: 7 })}</g>
    <g id="na${i}" opacity="0"><circle cx="${x}" cy="${y}" r="62" fill="url(#limeGlow)"/>
      <circle id="nr${i}" cx="${x}" cy="${y}" r="44" fill="none" stroke="${C.lime}" stroke-width="5" opacity=".7"/>
      <circle cx="${x}" cy="${y}" r="30" fill="${C.lime}" stroke="${C.ink}" stroke-width="7"/>
      <rect x="124" y="${y - 36}" width="${f1(w)}" height="72" rx="36" fill="${C.lime}" stroke="${C.ink}" stroke-width="6"/>
      ${T(144, y + (inf ? 20 : 13), lab, { size: inf ? 60 : 38, weight: 800, fill: C.ink, anchor: "start" })}</g>`;
  });
  svg += `<g clip-path="url(#loopClip)"><path d="M44 ${y1 + 10} C6 ${y1 - 220} 6 ${y0 + 220} 44 ${y0 + 4}" stroke="${C.lime}" stroke-width="9" fill="none" stroke-dasharray="18 12" stroke-linecap="round" marker-end="url(#arrowLime)"/></g>
    <circle id="nflash" cx="${x}" cy="${y0}" r="40" fill="${C.lime}" opacity="0"/></g>`;
  let js = `tl.fromTo("#stp", { opacity: 0, x: -140 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 0.6);\n`;
  STEP_T.forEach((t, k) => {
    const y = y0 + k * dy, next = k < 6 ? STEP_T[k + 1] : STEPPER_DUR - 0.6;
    js += `tl.to("#nd${k}", { opacity: 0, duration: 0.2 }, ${t});
    tl.fromTo("#na${k}", { opacity: 0, scale: 0.6, svgOrigin: "${x} ${y}" }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2.2)" }, ${t});
    tl.fromTo("#nr${k}", { scale: 1, opacity: 0.8, svgOrigin: "${x} ${y}" }, { scale: 1.6, opacity: 0, duration: 1.1, ease: "power1.out", repeat: ${Math.max(0, Math.floor((next - t - 0.3) / 1.1) - 1)} }, ${f1(t + 0.3)});
    tl.to("#coreClipR", { attr: { height: ${dy * k + 4} }, duration: 0.5, ease: "power2.inOut" }, ${t});\n`;
    if (k > 0) js += `tl.to("#na${k - 1}", { opacity: 0, duration: 0.2 }, ${t}); tl.to("#nn${k - 1}", { opacity: 1, duration: 0.25 }, ${t});\n`;
  });
  js += `tl.to("#loopClipR", { attr: { y: ${y0 - 30}, height: ${y1 - y0 + 70} }, duration: 1.0, ease: "power2.inOut" }, ${LOOP_T});
  tl.fromTo("#nflash", { opacity: 0, scale: 0.6, svgOrigin: "${x} ${y0}" }, { opacity: 0.9, scale: 1.5, duration: 0.25, ease: "power2.out" }, ${f1(LOOP_T + 1.0)});
  tl.to("#nflash", { opacity: 0, scale: 2, duration: 0.5, ease: "power1.out" }, ${f1(LOOP_T + 1.25)});
  tl.to("#stp", { opacity: 0, x: -140, duration: 0.45, ease: "power2.in" }, ${f1(STEPPER_DUR - 0.6)});\n`;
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
for (const [sid, ks] of Object.entries(K)) for (const [n, x] of Object.entries(ks)) cues.beats[`${sid}.${n}`] = at(sid, x);
mkdirSync(join(proj, "assets", "audio"), { recursive: true });
writeFileSync(join(proj, "assets", "audio", "cues.json"), JSON.stringify(cues, null, 1));
console.log("built", SC.map((s) => s.id).join(", "), "+ stepper, overlay; total", TOTAL, "s");
