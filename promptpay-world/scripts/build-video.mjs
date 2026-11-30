// บินรอบโลก จ่ายค่าข้าวด้วยอะไร? — builds the HyperFrames video (1080x1920, ~126 s) from the storyboard drawings.
// Timing follows the recorded voice (assets/audio/promptpay-world.wav, transcribed with faster-whisper word timestamps;
// the last 11 s were re-transcribed on their own, see .cache/tail.json). VOICE holds each caption phrase in voice
// seconds; the voice plays from VO. K holds every narration-synced beat in voice seconds (the keyword's start).
// Scene starts and beats go to assets/audio/cues.json so scripts/make-audio.py lands sfx and music on the same beats.
//   compositions/s1..s9.html   one scene each; every scene after the first flies in from the right
//   compositions/passport.html the passport strip on the left, one stamp per country
//   compositions/overlay.html  paper grain, a plane on every cut, captions over everything
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { proj, C, T, f1, tw, sticker, subtitle, traveller, inHand, scrPaid, scrScan, stamp, keypadPhone, ink,
  STEPS, STEP_DY, hook, thailand, india, china, kenya, brazil, europe, usa, home, bare, PARTS, LINKS, HOME, DEFS } from "./draw.mjs";

export const VO = 0.4;    // voice offset in the video
export const TOTAL = 126.4;
const OV = 0.6; // overlap: the next scene's host starts this early and flies in over the current one
// caption phrases: [voice start, voice end, line 1, line 2?]; a leading "|" marks the first phrase of a scene
const VOICE = [
  [0.0, 3.54, "ที่ไทย ซื้อหมูปิ้งไม้เดียว", "ก็สแกนจ่ายได้แล้ว"],
  [3.76, 8.34, "แต่รู้ไหมครับ บางประเทศที่รวยกว่าเราเยอะ", "ยังทำแบบนี้ไม่ได้เลย"],
  [8.76, 12.5, "งั้นเราบินไปดูกันว่า", "แต่ละประเทศเขาจ่ายเงินกันยังไง"],
  [13.49, 17.03, "|เริ่มที่บ้านเราก่อน", "พร้อมเพย์เปิดให้บริการเมื่อปี 2560"],
  [17.47, 21.21, "ใช้เบอร์มือถือ หรือเลขบัตรประชาชน", "แทนเลขบัญชียาว ๆ ได้"],
  [21.29, 25.51, "วันนี้คนไทยใช้พร้อมเพย์", "เดือนละราว 2,500 ล้านครั้ง"],
  [26.64, 29.86, "|บินไปอินเดีย", "ร้านชาข้างทางก็สแกนจ่ายได้เหมือนกัน"],
  [30.1, 32.94, "ด้วยระบบชื่อ UPI", "ที่เปิดตั้งแต่ปี 2016"],
  [33.5, 36.32, "นี่คือระบบโอนเงินแบบเรียลไทม์", "ที่ใหญ่ที่สุดในโลก"],
  [36.54, 40.0, "เดือนละกว่า 24,000 ล้านครั้ง", "เกือบ 10 เท่าของเรา"],
  [40.12, 43.9, "|ที่จีน", "คนก็สแกนจ่ายกันทั้งประเทศ"],
  [44.02, 46.52, "แต่ต่างจากเราตรงที่", "มันไม่ใช่ระบบกลางของประเทศ"],
  [46.78, 50.7, "เป็นแอปของบริษัทเอกชน 2 เจ้า", "คือ Alipay กับ WeChat Pay"],
  [50.76, 54.04, "ที่ครองตลาดจ่ายเงินผ่านมือถือ", "รวมกันกว่า 9 ใน 10"],
  [54.92, 59.26, "|ส่วนที่เคนยา ตอนเริ่มต้น", "หลายคนไม่มีบัญชีธนาคารด้วยซ้ำ"],
  [59.52, 63.28, "เขาเลยเก็บเงินไว้กับเบอร์มือถือ", "ผ่านระบบชื่อ M-Pesa"],
  [63.28, 66.98, "ตั้งแต่ปี 2007", "ใช้ได้แม้แต่มือถือปุ่มกด"],
  [67.32, 69.86, "และวันนี้มีคนใช้งาน", "กว่า 40 ล้านคน"],
  [70.62, 75.02, "|บราซิลเพิ่งเริ่มปี 2020", "ธนาคารกลางสร้างระบบชื่อ Pix ขึ้นมาเอง"],
  [75.22, 79.3, "แค่ไม่กี่ปี การจ่ายเงินมากกว่าครึ่ง", "ของทั้งประเทศ ผ่าน Pix แล้ว"],
  [79.66, 84.2, "|ยุโรปที่ดูทันสมัย", "กลับมีแอปจ่ายเงินแยกกันไปแต่ละประเทศ"],
  [84.28, 88.48, "ก็ใช้ด้วยกันไม่ได้", "เพิ่งมีแอปกลางชื่อว่า Wero ปี 2024"],
  [89.06, 90.86, "แต่ตอนนี้", "ยังใช้ได้แค่ไม่กี่ประเทศ"],
  [91.34, 92.42, "|แล้วอเมริกาล่ะ?"],
  [92.8, 96.24, "ประเทศเศรษฐกิจใหญ่ที่สุดในโลก", "ยังรูดบัตรกันเป็นหลัก"],
  [96.46, 100.2, "บัตรเดบิตกับบัตรเครดิต", "รวมกันราว 2 ใน 3 ของการจ่ายเงิน"],
  [100.28, 104.1, "เพราะบัตรมาก่อน ใช้กันจนคุ้น", "แถมรูดแล้วยังได้แต้มคืน"],
  [104.36, 107.86, "แอปอย่าง Zelle ก็ใช้โอนหากันเป็นหลัก", "ไม่ค่อยได้ใช้จ่ายหน้าร้าน"],
  [107.9, 110.16, "|ที่ต่างกัน", "ไม่ใช่ว่าใครเก่งกว่า"],
  [110.16, 112.64, "แต่แต่ละประเทศ", "เลือกสร้างระบบต่างกัน"],
  [112.88, 117.1, "ข่าวดีคือ พร้อมเพย์ของเรา", "เอาไปสแกนจ่ายในต่างประเทศได้แล้วหลายที่"],
  [117.18, 119.8, "อย่างญี่ปุ่น สิงคโปร์", "มาเลเซีย เวียดนาม"],
  [119.82, 122.2, "แล้วประเทศที่คุณอยากไปเที่ยว", "เขาจ่ายเงินกันด้วยอะไร?"],
  [122.3, 123.52, "คอมเมนต์บอกกันหน่อยครับ"],
];
// a scene starts 0.2 s before its first phrase
const STARTS = [0, ...VOICE.filter((v) => v[2].startsWith("|")).map((v) => f1(v[0] + VO - 0.2))];
export const SC = STARTS.map((start, i) => [`s${i + 1}`, start, f1((STARTS[i + 1] ?? TOTAL) - start)])
  .map(([id, start, dur], i) => ({ id, start, dur, i, host: i ? f1(start - OV) : start, hdur: i ? f1(dur + OV) : dur, O: i ? OV : 0 }));
// voice seconds -> seconds inside a scene's composition
const loc = (s) => (vt) => f1(s.O + vt + VO - s.start);
// narration-synced beats in voice seconds, each on its keyword (scripts/find-words.py)
const K = {
  s1: { t1: 0.0, guy: 0.2, scan: 2.2, rich: 5.5, cant: 6.98, fly: 9.44 },
  s2: { pp: 14.57, strip: 16.4, phone: 17.79, strike: 20.03, count: 23.95 },
  s3: { upi: 30.9, big: 35.44, barTH: 36.54, barIN: 37.04, ten: 39.26 },
  s4: { china: 41.44, priv: 47.64, ali: 49.04, wec: 50.16, nine: 53.48 },
  s5: { bank: 58.18, phone: 60.6, mpesa: 62.52, y2007: 64.28, keypad: 66.52, forty: 68.7 },
  s6: { central: 72.54, pix: 74.2, half: 76.86 },
  s7: { apps: 81.54, split: 82.08, broken: 84.28, wero: 87.08, y2024: 88.0, few: 90.26 },
  s8: { usa: 91.64, card: 95.14, cards: 96.72, two3: 98.64, points: 103.58, zelle: 104.36 },
  s9: { diff: 107.9, plane: 108.4, news: 112.88, qr: 113.7, scan: 114.72, links: 115.84, jp: 117.66, sg: 117.98, my: 118.34, vn: 119.0, ask: 120.72, cmt: 122.3 },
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
const T1 = (s, y, size = 72) => T(570, y, s, { size, weight: 900, fill: C.paper, stroke: C.ink, sw: 18 });
const T2 = (s, y, size = 72) => T(570, y + size * 1.15, s, { size: size * 1.12, weight: 900, fill: C.lime, stroke: C.ink, sw: 18 });
const odd = (n) => Math.max(1, n % 2 ? n : n - 1);
const EYE_Y = -890;
const J = {
  bob: (id, x, y, t, d, a = 0.018) => d > 0.8 ? `tl.to("#${id}", { scaleY: ${1 + a}, scaleX: ${1 - a / 2}, svgOrigin: "${x} ${y}", duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor(d / 0.6))} }, ${f1(t)});` : "",
  blink: (id, t) => `tl.to("#${id}-eyes", { attr: { transform: "translate(0 ${EYE_Y}) scale(1 0.08) translate(0 ${-EYE_Y})" }, duration: 0.07, ease: "power1.in", yoyo: true, repeat: 1 }, ${f1(t)});`,
  arm: (id, side, t, n, deg = -24, d = 0.28) => `tl.to("#${id}-arm${side}", { attr: { transform: "rotate(${deg})" }, duration: ${d}, ease: "sine.inOut", yoyo: true, repeat: ${n * 2 - 1} }, ${f1(t)});`,
  pop: (id, x, y, t) => `tl.fromTo("#${id}", { scale: 0, opacity: 0, svgOrigin: "${x} ${y}" }, { scale: 1, opacity: 1, svgOrigin: "${x} ${y}", duration: 0.45, ease: "back.out(2.6)" }, ${f1(t)});`,
  out: (id, t) => `tl.to("#${id}", { opacity: 0, duration: 0.25, ease: "power2.in" }, ${f1(t)});`,
  rise: (id, t) => `tl.fromTo("#${id}", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, ${f1(t)});`,
  slam: (id, x, y, t) => `tl.fromTo("#${id}", { opacity: 0, scale: 2.2, svgOrigin: "${x} ${y}" }, { opacity: 1, scale: 1, svgOrigin: "${x} ${y}", duration: 0.32, ease: "power3.in" }, ${f1(t)});`,
  shake: (id, t, a = 12) => `tl.fromTo("#${id}", { x: 0, y: 0 }, { keyframes: [{ x: ${-a}, y: ${a * 0.6} }, { x: ${a * 0.8}, y: ${-a * 0.5} }, { x: ${-a * 0.5}, y: ${a * 0.3} }, { x: ${a * 0.3}, y: 0 }, { x: 0, y: 0 }], duration: 0.3, ease: "none", immediateRender: false }, ${f1(t)});`,
  ring: (id, x, y, t, n = 2) => `tl.fromTo("#${id}", { opacity: 1, scale: 0.5, svgOrigin: "${x} ${y}" }, { immediateRender: false, opacity: 0, scale: 1.5, svgOrigin: "${x} ${y}", duration: 0.9, ease: "power2.out", repeat: ${n - 1} }, ${f1(t)});`,
  // swap two drawings of the traveller in place (a quick squash, used for mood/pose changes)
  swap: (a, b, x, y, t) => `tl.set("#${a}", { opacity: 0 }, ${f1(t)}); tl.set("#${b}", { opacity: 1 }, ${f1(t)});
  tl.fromTo("#${b}", { scaleY: 0.9, scaleX: 1.06, svgOrigin: "${x} ${y}" }, { scaleY: 1, scaleX: 1, svgOrigin: "${x} ${y}", duration: 0.45, ease: "back.out(2.5)", immediateRender: false }, ${f1(t)});`,
  sway: (id, x, y, t, d, deg = 3, p = 1.4) => `tl.fromTo("#${id}", { rotation: ${-deg}, svgOrigin: "${x} ${y}" }, { rotation: ${deg}, svgOrigin: "${x} ${y}", duration: ${p}, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor(d / p))} }, ${f1(t)});`,
};
// scene frame: #<p>cam flies in from the right (and drifts left on exit), #<p>world holds the picture (push-ins)
const frame = (p, inner) => `<g id="${p}cam"><rect x="-34" y="0" width="34" height="1920" fill="${C.ink}"/><rect x="-26" y="0" width="26" height="1920" fill="${C.lime}"/>
  <clipPath id="${p}clip"><rect x="0" y="-60" width="1080" height="2040"/></clipPath>
  <g clip-path="url(#${p}clip)"><g id="${p}world">${inner}</g></g></g>`;
const camJs = (s) => (s.i ? `tl.fromTo("#${s.id}cam", { x: 1080 }, { x: 0, duration: ${OV}, ease: "power3.inOut" }, 0);\n` : "") +
  (s.i < SC.length - 1 ? `tl.to("#${s.id}cam", { x: -260, duration: ${OV}, ease: "power3.inOut" }, ${f1(s.hdur - OV)});\n` : "");
const W = (id, inner, op = 1) => `<g id="${id}"${op === 1 ? "" : ` opacity="${op}"`}>${inner}</g>`;
const glow = (x, y, r, g = "limeGlow") => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${g})"/>`;
const ringSvg = (x, y, r, c = C.lime) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="10" stroke-dasharray="16 12"/>`;
const push = (s, x = 540, y = 1300, a = 1.05, b = 1) => `tl.fromTo("#${s.id}world", { scale: ${a}, svgOrigin: "${x} ${y}" }, { scale: ${b}, svgOrigin: "${x} ${y}", duration: ${s.hdur}, ease: "sine.out" }, 0);`;
const blinks = (id, d, from = 1.6) => { let o = ""; for (let t = from; t < d - 0.4; t += 3.3) o += J.blink(id, t); return o; };
// the traveller: same spot in every scene
const GX = 440, GY = 1625, GS = 0.7;
const guy = (id, o = {}, op = 1, x = GX, y = GY, s = GS) => W(id, traveller(x, y, s, { id, ...o }), op);
// phone screens that can switch (scan -> paid)
const twoScreens = (p) => inHand(`<g id="${p}scan">${scrScan}</g><g id="${p}paid" opacity="0">${scrPaid}</g>`);
const planeIcon = (s = 1, c = "#fff") => `<g transform="scale(${s})"><path d="M-60 -10 L50 -10 Q74 -10 74 0 Q74 10 50 10 L-60 10 Z" fill="${c}" ${ink(5)}/>
  <path d="M-4 -8 L-40 -66 L-18 -66 L30 -8 Z M-4 8 L-40 66 L-18 66 L30 8 Z M-58 -8 L-74 -36 L-60 -36 L-38 -8 Z M-58 8 L-74 36 L-60 36 L-38 8 Z" fill="${c}" ${ink(5)}/>
  ${[-30, -10, 10, 30].map((x) => `<circle cx="${x}" cy="-1" r="3.5" fill="${C.sky}"/>`).join("")}</g>`;

const S = {};

// 1 · hook: Bangkok night — scan a 10-baht moo ping, then "let's fly and see" ---------------------------------
S.s1 = (s) => {
  const L = loc(s), k = K.s1, d = s.hdur;
  return [`${bare(hook)}
  ${W("s1train", PARTS["h.train"])}
  ${W("s1t1", T1("ประเทศอื่นเขา", 190), 0)}${W("s1t2", T2("จ่ายเงินด้วยอะไร?", 190), 0)}
  ${W("s1ring", ringSvg(686, 1046, 120), 0)}
  ${guy("m1a", { mood: "happy", pose: "phone", hand: twoScreens("m1") }, 0)}
  ${guy("m1b", { mood: "curious", pose: "down" }, 0)}
  ${guy("m1c", { mood: "happy", pose: "wave" }, 0)}
  ${W("s1st1", sticker(800, 860, "ไม้เดียวก็สแกนได้", { size: 38, bg: C.lime, rot: 4 }), 0)}
  ${W("s1st2", sticker(650, 420, "บางประเทศยังทำไม่ได้!", { size: 40, bg: C.red, fg: C.paper, rot: -3 }), 0)}
  ${W("s1plane", `<g transform="translate(0 0) rotate(-24)">${planeIcon(2.2)}</g>`, 0)}`,
  `${push(s, 540, 1300, 1.06)}
  tl.fromTo("#s1train", { x: 1100 }, { x: -1500, duration: 9, ease: "none" }, 0.2);
  tl.to("#hn1", { opacity: 0.45, duration: 0.07, ease: "none", yoyo: true, repeat: 5 }, 1.4);
  tl.to("#hn1", { opacity: 0.45, duration: 0.07, ease: "none", yoyo: true, repeat: 3 }, 7.6);
  tl.to("#hn2", { opacity: 0.4, duration: 0.08, ease: "none", yoyo: true, repeat: 5 }, 4.2);
  ${J.rise("s1t1", L(k.t1) + 0.1)}${J.rise("s1t2", L(k.t1) + 0.45)}
  tl.fromTo("#m1a", { opacity: 0, y: 200 }, { opacity: 1, y: 0, duration: 0.55, ease: "back.out(1.7)" }, ${L(k.guy)});
  ${J.bob("m1a", GX, GY, L(k.guy) + 0.55, L(k.rich) - L(k.guy) - 0.7)}
  tl.set("#m1scan", { opacity: 0 }, ${L(k.scan)}); tl.set("#m1paid", { opacity: 1 }, ${L(k.scan)});
  ${J.ring("s1ring", 686, 1046, L(k.scan), 2)}
  ${J.pop("s1st1", 800, 860, L(k.scan) + 0.35)}
  ${J.blink("m1a", 1.2)}${J.blink("m1a", 4.0)}
  ${J.swap("m1a", "m1b", GX, GY, L(k.rich))}
  ${J.bob("m1b", GX, GY, L(k.rich) + 0.5, L(k.fly) - L(k.rich) - 0.6)}
  ${J.pop("s1st2", 650, 420, L(k.cant))}
  ${J.blink("m1b", L(k.rich) + 1.4)}
  ${J.swap("m1b", "m1c", GX, GY, L(k.fly))}
  ${J.arm("m1c", "R", L(k.fly) + 0.3, 3, -26)}
  ${J.bob("m1c", GX, GY, L(k.fly) + 0.5, d - L(k.fly) - 0.6)}
  ${J.blink("m1c", L(k.fly) + 1.8)}
  tl.fromTo("#s1plane", { opacity: 1, x: -260, y: 1500 }, { opacity: 1, x: 1400, y: 560, duration: 1.7, ease: "power1.in", immediateRender: false }, ${L(k.fly) + 0.2});`];
};

// 2 · Thailand: PromptPay — the account number is struck out, the phone number takes over -------------------------
S.s2 = (s) => {
  const L = loc(s), k = K.s2, d = s.hdur;
  return [`${bare(thailand)}
  ${W("s2st1", sticker(600, 250, "พร้อมเพย์ · เปิดปี 2560", { size: 42, rot: -3 }), 0)}
  ${W("s2strip", PARTS["t.strip"], 0)}
  ${W("s2strike", PARTS["t.strike"].replace('stroke-dashoffset="0"', 'stroke-dashoffset="1"'), 0)}
  ${W("s2phone", PARTS["t.phone"], 0)}
  ${W("s2ring", ringSvg(790, 1040, 140), 0)}
  ${guy("m2", { mood: "happy", pose: "point" })}
  ${W("s2st2", sticker(780, 1330, "ราว 2,500 ล้านครั้ง/เดือน", { size: 38, bg: C.lime, rot: 3 }), 0)}`,
  `${push(s, 600, 1000, 1, 1.05)}
  ${J.sway("tg1", 150, 100, 0, d, 4, 1.5)}${J.sway("tg2", 1000, 100, 0.3, d, 4, 1.7)}
  ${J.pop("s2st1", 600, 250, L(k.pp))}
  ${J.pop("s2strip", 600, 460, L(k.strip))}
  tl.fromTo("#s2phone", { opacity: 0, y: 500 }, { opacity: 1, y: 0, duration: 0.55, ease: "back.out(1.4)" }, ${L(k.phone)});
  ${J.ring("s2ring", 790, 1040, L(k.phone) + 0.5, 2)}
  tl.set("#s2strike", { opacity: 1 }, ${L(k.strike)});
  tl.to("#s2strike path", { attr: { "stroke-dashoffset": 0 }, duration: 0.4, ease: "power2.inOut" }, ${L(k.strike)});
  ${J.shake("s2strip", L(k.strike) + 0.4, 8)}
  ${J.pop("s2st2", 780, 1330, L(k.count))}
  ${J.arm("m2", "R", L(k.phone) + 0.4, 2, -16)}${J.arm("m2", "R", L(k.count) + 0.3, 2, -16)}
  ${J.bob("m2", GX, GY, 0.8, d - 0.9)}
  ${blinks("m2", d)}`];
};

// 3 · India: a chai stall, UPI, two towers — Thailand's bar, then India's shooting up ------------------------------
S.s3 = (s) => {
  const L = loc(s), k = K.s3, d = s.hdur;
  const thBar = `<rect x="770" y="1080" width="110" height="196" fill="${C.lime}" ${ink(8)}/><rect x="770" y="1080" width="30" height="196" fill="#fff" opacity=".3"/>`;
  const inBar = `<rect x="922" y="222" width="120" height="1066" fill="${C.ink}" opacity=".35"/><rect x="910" y="210" width="120" height="1066" fill="#e0482b" ${ink(8)}/>
    <rect x="910" y="210" width="120" height="1066" fill="url(#dotsInk)" opacity=".12"/><rect x="910" y="210" width="30" height="1066" fill="#fff" opacity=".25"/>`;
  return [`${bare(india)}
  ${W("s3ring", ringSvg(630, 1180, 110), 0)}
  ${W("s3thBar", thBar, 0)}${W("s3inBar", inBar, 0)}
  ${W("s3thLab", T(825, 1060, "ไทย", { size: 34, weight: 800, fill: C.ink }) + T(825, 1170, "2,500", { size: 34, weight: 900, fill: C.ink }) + T(825, 1206, "ล้าน", { size: 26, weight: 700, fill: C.ink }), 0)}
  ${W("s3inLab", T(970, 268, "อินเดีย", { size: 34, weight: 800, fill: C.paper, stroke: C.ink, sw: 8 }) + T(970, 720, "24,000 ล้าน", { size: 46, weight: 900, fill: C.paper, stroke: C.ink, sw: 9, rot: -90 }), 0)}
  ${W("s3st1", sticker(470, 420, "UPI · ใหญ่ที่สุดในโลก", { size: 40, rot: -4 }), 0)}
  ${guy("m3a", { mood: "curious", pose: "point" })}
  ${guy("m3b", { mood: "wow", pose: "point" }, 0)}
  ${W("s3st2", sticker(560, 1340, "เกือบ 10 เท่า!", { size: 44, bg: C.lime, rot: -3 }), 0)}`,
  `${push(s, 500, 1200, 1.05)}
  ${J.ring("s3ring", 630, 1180, L(k.upi), 3)}
  ${J.pop("s3st1", 470, 420, L(k.big))}
  tl.fromTo("#s3thBar", { opacity: 1, scaleY: 0, svgOrigin: "825 1276" }, { scaleY: 1, svgOrigin: "825 1276", duration: 0.5, ease: "back.out(1.6)", immediateRender: false }, ${L(k.barTH)});
  tl.set("#s3thBar", { opacity: 1 }, ${L(k.barTH)});
  ${J.pop("s3thLab", 825, 1150, L(k.barTH) + 0.35)}
  tl.set("#s3inBar", { opacity: 1 }, ${L(k.barIN)});
  tl.fromTo("#s3inBar", { scaleY: 0, svgOrigin: "970 1276" }, { scaleY: 1, svgOrigin: "970 1276", duration: 1.1, ease: "power3.out", immediateRender: false }, ${L(k.barIN)});
  ${J.pop("s3inLab", 970, 700, L(k.barIN) + 0.9)}
  ${J.swap("m3a", "m3b", GX, GY, L(k.barIN) + 0.5)}
  ${J.pop("s3st2", 560, 1340, L(k.ten))}
  ${J.arm("m3b", "R", L(k.ten) + 0.2, 2, -14)}
  ${J.bob("m3a", GX, GY, 0.8, L(k.barIN) - 0.4)}${J.bob("m3b", GX, GY, L(k.barIN) + 1, d - L(k.barIN) - 1.1)}
  ${J.blink("m3a", 2.2)}${J.blink("m3a", 5.6)}${J.blink("m3a", 8.6)}${J.blink("m3b", L(k.ten) + 0.6)}`];
};

// 4 · China: lanterns sway, two private apps pop up, 9 in 10 ------------------------------------------------------
S.s4 = (s) => {
  const L = loc(s), k = K.s4, d = s.hdur;
  return [`${bare(china)}
  ${W("s4ali", PARTS["c.ali"], 0)}${W("s4wec", PARTS["c.wec"], 0)}
  ${W("s4ring", ringSvg(840, 990, 260), 0)}
  ${W("s4st1", sticker(620, 640, "แอปของบริษัทเอกชน 2 เจ้า", { size: 40, rot: -3 }), 0)}
  ${guy("m4a", { mood: "curious", pose: "phone", hand: inHand(scrScan) })}
  ${guy("m4b", { mood: "wow", pose: "phone", hand: inHand(scrPaid) }, 0)}
  ${W("s4st2", sticker(830, 1350, "รวมกันกว่า 9 ใน 10", { size: 40, bg: C.lime, rot: 3 }), 0)}`,
  `${push(s, 540, 1100, 1.05)}
  ${J.sway("cl1", 300, 288, 0, d, 3, 1.6)}${J.sway("cl2", 620, 314, 0.4, d, 3, 1.8)}${J.sway("cl3", 930, 285, 0.2, d, 4, 1.5)}
  ${J.pop("s4st1", 620, 640, L(k.priv))}
  ${J.pop("s4ali", 705, 915, L(k.ali))}${J.pop("s4wec", 945, 1035, L(k.wec))}
  ${J.ring("s4ring", 840, 990, L(k.nine), 2)}
  ${J.swap("m4a", "m4b", GX, GY, L(k.nine))}
  ${J.pop("s4st2", 830, 1350, L(k.nine) + 0.3)}
  ${J.bob("m4a", GX, GY, 0.8, L(k.nine) - 0.9)}${J.bob("m4b", GX, GY, L(k.nine) + 0.5, d - L(k.nine) - 0.6)}
  ${J.blink("m4a", 2.4)}${J.blink("m4a", 6.2)}${J.blink("m4a", 10.0)}`];
};

// 5 · Kenya: money on a phone number, an SMS on a keypad phone ------------------------------------------------------
S.s5 = (s) => {
  const L = loc(s), k = K.s5, d = s.hdur;
  const sms = `<g transform="translate(860 1060) rotate(8) scale(1.4)"><g transform="translate(0 -70)">${PARTS["k.sms"]}</g></g>`;
  return [`${bare(kenya)}
  ${W("s5ring", ringSvg(795, 755, 230), 0)}
  ${W("s5phone", `<circle cx="860" cy="1060" r="260" fill="url(#limeGlow)" opacity=".7"/>${keypadPhone(860, 1060, 420, "", 8)}`, 0)}
  ${W("s5sms", sms, 0)}
  ${W("s5st1", sticker(560, 250, "ไม่ต้องมีบัญชีธนาคาร", { size: 42, rot: -3 }), 0)}
  ${W("s5st2", sticker(560, 400, "ตั้งแต่ปี 2007", { size: 40, bg: C.yellow, rot: 3 }), 0)}
  ${guy("m5a", { mood: "curious", pose: "point" })}
  ${guy("m5b", { mood: "wow", pose: "point" }, 0)}
  ${W("s5st3", sticker(800, 1350, "ใช้กว่า 40 ล้านคน", { size: 40, bg: C.lime, rot: 3 }), 0)}`,
  `${push(s, 700, 1000, 1.05)}
  tl.fromTo("#kgir", { x: -30 }, { x: 70, duration: ${d}, ease: "none" }, 0);
  ${J.pop("s5st1", 560, 250, L(k.bank))}
  tl.fromTo("#s5phone", { opacity: 0, y: 420, rotation: 0 }, { opacity: 1, y: 0, duration: 0.55, ease: "back.out(1.4)" }, ${L(k.phone)});
  ${J.ring("s5ring", 795, 755, L(k.mpesa), 2)}
  ${J.shake("ksign", L(k.mpesa), 6)}
  tl.fromTo("#s5sms", { opacity: 0 }, { opacity: 1, duration: 0.15 }, ${L(k.mpesa) + 0.4});
  ${J.shake("s5phone", L(k.mpesa) + 0.4, 8)}
  ${J.pop("s5st2", 560, 400, L(k.y2007))}
  ${J.swap("m5a", "m5b", GX, GY, L(k.keypad))}
  ${J.shake("s5phone", L(k.keypad), 10)}${J.shake("s5sms", L(k.keypad), 10)}
  ${J.pop("s5st3", 800, 1350, L(k.forty))}
  ${J.arm("m5a", "R", L(k.phone) + 0.2, 2, -14)}${J.arm("m5b", "R", L(k.forty) + 0.2, 2, -14)}
  ${J.bob("m5a", GX, GY, 0.8, L(k.keypad) - 0.9)}${J.bob("m5b", GX, GY, L(k.keypad) + 0.5, d - L(k.keypad) - 0.6)}
  ${J.blink("m5a", 2.0)}${J.blink("m5a", 5.4)}${J.blink("m5a", 8.8)}${J.blink("m5b", L(k.keypad) + 1.5)}`];
};

// 6 · Brazil: the central bank built Pix, more than half of all payments ----------------------------------------------
S.s6 = (s) => {
  const L = loc(s), k = K.s6, d = s.hdur;
  const meter = `<g transform="translate(560 420) rotate(-3)"><rect x="-206" y="-46" width="412" height="92" rx="46" fill="${C.ink}" transform="translate(8 8)"/>
    <rect x="-206" y="-46" width="412" height="92" rx="46" fill="${C.paper}" ${ink(7)}/>
    <clipPath id="s6mclip"><rect x="-200" y="-40" width="400" height="80" rx="40"/></clipPath>
    <rect id="s6fill" x="-200" y="-40" width="221" height="80" fill="#32bcad" clip-path="url(#s6mclip)"/>
    <path d="M0 -40 V40" stroke="${C.ink}" stroke-width="5" stroke-dasharray="8 6"/>${T(-110, 14, "Pix", { size: 40, weight: 900, fill: C.ink })}${T(120, 14, "55%", { size: 40, weight: 900, fill: C.ink })}</g>`;
  return [`${bare(brazil)}
  ${W("s6pix", PARTS["b.pix"], 0)}
  ${W("s6ring", ringSvg(830, 905, 170), 0)}
  ${W("s6st1", sticker(580, 250, "ปี 2020 · ธนาคารกลางสร้างเอง", { size: 40, rot: -3 }), 0)}
  ${W("s6meter", meter, 0)}
  ${guy("m6", { mood: "happy", pose: "wave" })}
  ${W("s6st2", sticker(790, 1350, "เกินครึ่งของประเทศ!", { size: 40, bg: C.lime, rot: 3 }), 0)}`,
  `${push(s, 600, 1000, 1, 1.05)}
  tl.fromTo("#bgon", { x: -110, y: 58 }, { x: 95, y: -50, duration: ${d}, ease: "none" }, 0);
  tl.fromTo("#bboat", { y: 0, rotation: -3, svgOrigin: "700 970" }, { y: -10, rotation: 3, svgOrigin: "700 970", duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor(d / 1.3))} }, 0);
  ${J.pop("s6st1", 580, 250, L(k.central))}
  ${J.pop("s6pix", 830, 905, L(k.pix))}${J.ring("s6ring", 830, 905, L(k.pix) + 0.2, 2)}
  ${J.pop("s6meter", 560, 420, L(k.half) - 0.3)}
  tl.fromTo("#s6fill", { attr: { width: 0 } }, { attr: { width: 221 }, duration: 0.8, ease: "power2.out", immediateRender: false }, ${L(k.half)});
  ${J.pop("s6st2", 790, 1350, L(k.half) + 0.6)}
  ${J.arm("m6", "R", L(k.pix), 3, -26)}${J.arm("m6", "R", L(k.half) + 0.6, 3, -26)}
  ${J.bob("m6", GX, GY, 0.8, d - 0.9)}
  ${blinks("m6", d)}`];
};

// 7 · Europe: national apps that don't fit together, then Wero --------------------------------------------------------
S.s7 = (s) => {
  const L = loc(s), k = K.s7, d = s.hdur;
  const P4 = [[760, 560], [420, 640], [820, 900], [380, 1110]], X4 = [[605, 590], [805, 735], [625, 980], [415, 875]];
  return [`${bare(europe)}
  ${[1, 2, 3, 4].map((i) => W(`s7x${i}`, PARTS[`e.x${i}`], 0)).join("")}
  ${[1, 2, 3, 4].map((i) => W(`s7p${i}`, PARTS[`e.p${i}`], 0)).join("")}
  ${W("s7wero", PARTS["e.wero"], 0)}
  ${W("s7st1", sticker(620, 150, "แอปใครแอปมัน", { size: 44, rot: -3 }), 0)}
  ${guy("m7a", { mood: "curious", pose: "down" })}
  ${guy("m7b", { mood: "shock", pose: "down" }, 0)}
  ${W("s7st2", sticker(890, 1050, "ใหม่ 2024", { size: 32, bg: C.lime, rot: 8 }), 0)}
  ${W("s7st3", sticker(760, 1390, "ใช้ได้ไม่กี่ประเทศ", { size: 38, bg: C.paper, rot: -2 }), 0)}`,
  `${push(s, 600, 900, 1.05)}
  tl.to("#estars", { opacity: 0.55, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: ${odd(Math.floor(d / 0.9))} }, 0);
  ${P4.map(([x, y], i) => J.pop(`s7p${i + 1}`, x, y, L(k.apps) - 0.6 + i * 0.35)).join("\n  ")}
  ${J.pop("s7st1", 620, 150, L(k.split))}
  ${X4.map(([x, y], i) => J.pop(`s7x${i + 1}`, x, y, L(k.broken) + i * 0.18)).join("\n  ")}
  ${[1, 2, 3, 4].map((i) => J.shake(`s7p${i}`, L(k.broken) + 0.1 + i * 0.05, 8)).join("")}
  ${J.swap("m7a", "m7b", GX, GY, L(k.broken))}
  tl.fromTo("#s7wero", { opacity: 0, x: 700 }, { opacity: 1, x: 0, duration: 0.6, ease: "back.out(1.3)" }, ${L(k.wero) - 0.2});
  ${J.pop("s7st2", 890, 1050, L(k.y2024))}
  ${J.pop("s7st3", 760, 1390, L(k.few))}
  ${J.bob("m7a", GX, GY, 0.8, L(k.broken) - 0.9)}${J.bob("m7b", GX, GY, L(k.broken) + 0.5, d - L(k.broken) - 0.6)}
  ${J.blink("m7a", 1.8)}${J.blink("m7a", 4.0)}${J.blink("m7b", L(k.broken) + 2.0)}${J.blink("m7b", L(k.broken) + 5.0)}`];
};

// 8 · USA: phone out, card terminal back; cards fly in; points; Zelle for friends ------------------------------------
S.s8 = (s) => {
  const L = loc(s), k = K.s8, d = s.hdur;
  return [`${bare(usa)}
  ${W("s8term", PARTS["u.term"], 0)}
  ${[1, 2, 3].map((i) => W(`s8c${i}`, PARTS[`u.c${i}`], 0)).join("")}
  ${W("s8st1", sticker(720, 300, "บัตร ≈ 2 ใน 3", { size: 46, rot: 4 }), 0)}
  ${W("s8st2", sticker(420, 660, "+ แต้มคืน", { size: 40, bg: C.yellow, rot: -5 }), 0)}
  ${guy("m8a", { mood: "happy", pose: "phone", hand: inHand(scrScan) })}
  ${guy("m8b", { mood: "shock", pose: "phone", hand: inHand(scrScan) }, 0)}
  ${W("s8st3", sticker(800, 1350, "Zelle ไว้โอนหากัน", { size: 38, bg: C.lime, rot: 3 }), 0)}`,
  `${push(s, 600, 1000, 1.05)}
  tl.fromTo("#utaxi", { x: 760 }, { x: 0, duration: 1.4, ease: "power2.out" }, 0.9);
  ${J.pop("s8term", 860, 960, L(k.card) - 0.2)}
  ${J.swap("m8a", "m8b", GX, GY, L(k.card) + 0.2)}
  ${[1, 2, 3].map((i) => `tl.fromTo("#s8c${i}", { opacity: 0, x: -600, rotation: -30, svgOrigin: "300 470" }, { opacity: 1, x: 0, rotation: 0, svgOrigin: "300 470", duration: 0.5, ease: "back.out(1.5)" }, ${f1(L(k.cards) + (i - 1) * 0.22)});`).join("\n  ")}
  ${J.pop("s8st1", 720, 300, L(k.two3))}
  ${J.pop("s8st2", 420, 660, L(k.points))}
  ${J.pop("s8st3", 800, 1350, L(k.zelle) + 0.4)}
  ${J.bob("m8a", GX, GY, 0.8, L(k.card) - 0.8)}${J.bob("m8b", GX, GY, L(k.card) + 0.7, d - L(k.card) - 0.8)}
  ${J.blink("m8a", 1.6)}${J.blink("m8b", L(k.card) + 1.8)}${J.blink("m8b", L(k.card) + 5.2)}${J.blink("m8b", L(k.card) + 8.6)}${J.blink("m8b", L(k.card) + 11.6)}`];
};

// 9 · home: seven stamps, then PromptPay's QR links out to its partners; ask the viewer ----------------------------------
S.s9 = (s) => {
  const L = loc(s), k = K.s9, d = s.hdur;
  const [hx, hy] = HOME;
  const SP = [[230, 560], [370, 470], [520, 430], [670, 450], [810, 500], [930, 590], [560, 600]];
  const order = [2, 4, 1, 5, 3, 7, 6, 0]; // ลาว, กัมพูชา, ฮ่องกง, อินโดนีเซีย… named ones on their words below
  const tLink = { 0: L(k.jp), 6: L(k.sg), 5: L(k.my), 3: L(k.vn), 2: L(k.links), 4: L(k.links) + 0.4, 1: L(k.links) + 0.8, 7: L(k.vn) + 0.5 };
  return [`${bare(home)}
  ${W("s9plane", PARTS["o.plane"], 0)}
  ${W("s9stamps", SP.map(([x, y], i) => W(`s9s${i}`, stamp(x, y, i, 62, -12 + (i % 3) * 12), 0)).join(""))}
  ${LINKS.map((_, i) => W(`s9l${i}`, PARTS[`o.line${i}`], 0)).join("")}
  ${LINKS.map((_, i) => W(`s9n${i}`, PARTS[`o.node${i}`], 0)).join("")}
  ${W("s9qr", PARTS["o.qr"], 0)}
  ${W("s9t1", T1("สแกนจ่ายข้ามประเทศ", 180, 70), 0)}${W("s9t2", T2("ได้แล้ว!", 180, 70), 0)}
  ${guy("m9", { mood: "happy", pose: "wave" }, 1, 330, GY, 0.6)}
  ${W("s9st", sticker(780, 1400, "คุณอยากไปประเทศไหน?", { size: 38, bg: C.lime, rot: 3 }), 0)}`,
  `${push(s, 600, 800, 1.04)}
  tl.fromTo("#s9plane", { opacity: 0, x: -160, y: 160 }, { opacity: 1, x: 0, y: 0, duration: 1.2, ease: "power2.out" }, ${L(k.plane)});
  ${SP.map(([x, y], i) => J.slam(`s9s${i}`, x, y, L(k.diff) + 0.35 + i * 0.28)).join("\n  ")}
  tl.to("#s9stamps", { opacity: 0, scale: 0.6, svgOrigin: "${hx} ${hy}", duration: 0.4, ease: "power2.in" }, ${L(k.news) - 0.2});
  ${J.pop("s9qr", hx, hy, L(k.qr))}
  ${J.rise("s9t1", L(k.scan))}${J.rise("s9t2", L(k.links) + 0.3)}
  ${order.map((i) => `tl.fromTo("#s9l${i}", { opacity: 1, scale: 0, svgOrigin: "${hx} ${hy}" }, { scale: 1, svgOrigin: "${hx} ${hy}", duration: 0.45, ease: "power2.out", immediateRender: false }, ${f1(tLink[i])}); tl.set("#s9l${i}", { opacity: 1 }, ${f1(tLink[i])});
  ${J.pop(`s9n${i}`, LINKS[i][1], LINKS[i][2], tLink[i] + 0.35)}`).join("\n  ")}
  ${J.pop("s9st", 780, 1400, L(k.ask))}
  ${J.arm("m9", "R", L(k.news), 3, -26)}${J.arm("m9", "R", L(k.cmt), 4, -26)}
  ${J.bob("m9", 330, GY, 0.8, d - 0.9)}
  ${blinks("m9", d)}`];
};

// ---------- passport: one stamp per country (fixed on the left the whole video) ----------
const STAMP_T = SC.slice(1).map((s) => f1(s.start + 0.25));
function passportComp() {
  const x = 80, y0 = 430, dy = STEP_DY, y1 = y0 + dy * (STEPS.length - 1);
  let svg = `<g id="pp"><rect x="26" y="${y0 - 130}" width="108" height="${f1(y1 - y0 + 220)}" rx="26" fill="${C.navy}" stroke="${C.ink}" stroke-width="6" opacity=".92"/>
    <rect x="38" y="${y0 - 118}" width="84" height="${f1(y1 - y0 + 196)}" rx="18" fill="none" stroke="${C.yellow}" stroke-width="3" opacity=".6"/>
    ${T(x, y0 - 96, "PASS", { size: 24, weight: 800, fill: C.yellow })}${T(x, y0 - 70, "PORT", { size: 24, weight: 800, fill: C.yellow })}`;
  STEPS.forEach(([, lab], i) => {
    const y = f1(y0 + i * dy), w = tw(lab, 38) + 40;
    svg += `<g id="pd${i}"><circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${C.paper}" stroke-width="4" stroke-dasharray="8 8" opacity=".45"/></g>
    <g id="ps${i}" opacity="0">${stamp(x, y, i, 34, -14 + (i % 3) * 10)}</g>
    <g id="pa${i}" opacity="0"><circle cx="${x}" cy="${y}" r="70" fill="url(#limeGlow)"/><circle id="pr${i}" cx="${x}" cy="${y}" r="52" fill="none" stroke="${C.lime}" stroke-width="5" opacity=".7"/>
      ${stamp(x, y, i, 46, -10)}
      <rect x="132" y="${f1(y - 36)}" width="${f1(w)}" height="72" rx="36" fill="${C.lime}" stroke="${C.ink}" stroke-width="6"/>
      ${T(152, f1(y + 13), lab, { size: 38, weight: 800, fill: C.ink, anchor: "start" })}</g>`;
  });
  svg += `</g>`;
  let js = `tl.fromTo("#pp", { opacity: 0, x: -140 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 0.8);\n`;
  STAMP_T.forEach((t, i) => {
    const y = f1(y0 + i * dy), next = STAMP_T[i + 1] ?? TOTAL;
    js += `tl.to("#pd${i}", { opacity: 0, duration: 0.15 }, ${t});
    tl.fromTo("#pa${i}", { opacity: 0, scale: 2.4, svgOrigin: "${x} ${y}" }, { opacity: 1, scale: 1, svgOrigin: "${x} ${y}", duration: 0.3, ease: "power3.in" }, ${t});
    tl.fromTo("#pr${i}", { scale: 1, opacity: 0.8, svgOrigin: "${x} ${y}" }, { scale: 1.6, opacity: 0, svgOrigin: "${x} ${y}", duration: 1.1, ease: "power1.out", repeat: ${Math.max(0, Math.floor((next - t - 0.4) / 1.1) - 1)} }, ${f1(t + 0.3)});\n`;
    if (i > 0) js += `tl.to("#pa${i - 1}", { opacity: 0, duration: 0.2 }, ${t}); tl.to("#ps${i - 1}", { opacity: 1, duration: 0.2 }, ${t});\n`;
  });
  return composition("passport", TOTAL, svg, js);
}

// ---------- overlay: grain, a plane across every cut, captions ----------
// one caption per voice phrase; a short gap to the next phrase is bridged so captions don't flicker
const CAPS = VOICE.map(([a, b, ...lines], i) => {
  const st = f1(a + VO - 0.05), nx = VOICE[i + 1] ? f1(VOICE[i + 1][0] + VO - 0.05) : TOTAL;
  return [lines.map((l) => l.replace(/^\|/, "")), st, nx - (b + VO) < 0.7 ? nx : f1(Math.min(nx, b + VO + 0.3))];
});
for (const [lines] of CAPS) for (const l of lines) if (tw(l, 46) > 960) console.warn("caption may be too wide:", l);
function overlayComp() {
  const svg = `<rect width="1080" height="1920" filter="url(#grain)" opacity=".12" style="mix-blend-mode:multiply"/>
  <g id="ovpl" transform="translate(-400 0)"><g transform="rotate(180) scale(1 -1)">${planeIcon(1.3)}</g></g>
  ${CAPS.map(([lines], i) => W(`cap${i}`, subtitle(lines), 0)).join("\n  ")}`;
  const js = SC.slice(1).map((s) => `tl.fromTo("#ovpl", { x: 1300, y: 300 }, { x: -300, y: 230, duration: ${f1(OV + 0.5)}, ease: "power1.inOut", immediateRender: false }, ${f1(s.host - 0.1)});`).join("\n  ") + "\n  " +
    CAPS.map(([, a, b], i) => `tl.fromTo("#cap${i}", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.2, ease: "power2.out" }, ${a});` +
    (b < TOTAL ? `\n  tl.to("#cap${i}", { opacity: 0, duration: 0.15 }, ${f1(b - 0.15)});` : "")).join("\n  ");
  return composition("overlay", TOTAL, svg, js);
}

// ---------- write ----------
mkdirSync(join(proj, "compositions"), { recursive: true });
for (const s of SC) {
  const [inner, js] = S[s.id](s);
  writeFileSync(join(proj, "compositions", `${s.id}.html`), composition(s.id, s.hdur, frame(s.id, inner), camJs(s) + js));
}
writeFileSync(join(proj, "compositions", "passport.html"), passportComp());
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
      ${host("passport", 0, TOTAL, 3, 20)}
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
const cues = { total: TOTAL, vo: VO, ov: OV, scenes: Object.fromEntries(SC.map((s) => [s.id, s.start])), stamps: STAMP_T, beats: {} };
for (const [sid, ks] of Object.entries(K)) for (const [n, vt] of Object.entries(ks)) cues.beats[`${sid}.${n}`] = f1(vt + VO);
mkdirSync(join(proj, "assets", "audio"), { recursive: true });
writeFileSync(join(proj, "assets", "audio", "cues.json"), JSON.stringify(cues, null, 1));
console.log("built", SC.map((s) => `${s.id}@${s.start}`).join(", "), "+ passport, overlay; total", TOTAL, "s");
