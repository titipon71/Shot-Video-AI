// อย่าถามว่าซักอะไร — pilot cold open, proof of look for the Real Lens v2 style (1920×1080 master, ~68 s).
// Style: ../real-len-style-v2/style_template_reallens_v2.md · cards: ../shared/serial-kit/
// Writes index.html, compositions/*.html, assets/audio/cues.json and title/index.html (the 9:16 title page).
//
// Timing: no voice yet, so every line is timed from an estimate (14 Thai characters/s while speaking, 0.58 s between
// lines, longer where the script says). Once a voice-over exists, replace start/end in LN with the Whisper word
// timestamps (§15.3 step 4) and every cut, caption, card, mouth shape and sound follows.
import { writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as SK from "../../shared/serial-kit/index.mjs";
import * as D from "./draw.mjs";

const { f1, thaiLen, rng } = SK;
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// ---------------- series (bible, §13) ----------------
const SERIES = {
  title: "อย่าถามว่าซักอะไร", // rule 1 = the title, held on the 9:16 canvas all film
  shop: "ซักรีดตีสอง",
  head: "ซักรีด",
  tagline: "NO STAINS LEFT",
  place: "ซอยหลังตลาดสด · 02:00–04:00",
  narrator: "คราม",
};
// PLACEHOLDER: our own channel name goes here (§8.3: never Real Lens). One constant, used by the overlay only.
const WATERMARK = "Your Channel";

// ---------------- fonts ----------------
// Looped Thai (captions, rule, board, clock day, title, small receipt print): Noto Sans Thai Looped (OFL, variable
// wght 100–900, from google/fonts; licence in assets/fonts/NotoSansThaiLooped-OFL.txt), as the template asks (§8.4).
const FONT_CSS = `
@font-face { font-family: Kanit; font-weight: 500; font-display: block; src: url("assets/fonts/Kanit-Medium.ttf") format("truetype"); }
@font-face { font-family: Kanit; font-weight: 600; font-display: block; src: url("assets/fonts/Kanit-SemiBold.ttf") format("truetype"); }
@font-face { font-family: Kanit; font-weight: 700; font-display: block; src: url("assets/fonts/Kanit-Bold.ttf") format("truetype"); }
@font-face { font-family: Kanit; font-weight: 800; font-display: block; src: url("assets/fonts/Kanit-ExtraBold.ttf") format("truetype"); }
@font-face { font-family: Kanit; font-weight: 900; font-display: block; src: url("assets/fonts/Kanit-Black.ttf") format("truetype"); }
@font-face { font-family: "Looped TH"; font-weight: 100 900; font-stretch: 62% 100%; font-display: block; src: url("assets/fonts/NotoSansThaiLooped-VF.ttf") format("truetype"); }
@font-face { font-family: "Hand TH"; font-weight: 400; font-display: block; src: url("assets/fonts/Itim-Regular.ttf") format("truetype"); }`;
const FONT_VARS = `--sk-head: Kanit, sans-serif; --sk-body: Kanit, sans-serif; --sk-digits: Kanit, sans-serif;
  --sk-looped: "Looped TH", sans-serif; --sk-mono: "IBM Plex Mono", "Looped TH", monospace; --sk-type: "IBM Plex Mono", "Looped TH", monospace;`;

// ---------------- the script as data (§13 line level) ----------------
// [text, pause after (s), captions (breath phrases, numbers as words; omit = whole line, auto-split only past 22 chars)]
const LINES = [
  // hook: "ถ้า… คุณ…" — the whole premise in one question (0–6 s)
  ["ถ้าร้านซักผ้าตอนตีสอง", 0.58],
  ["รับซักรอยที่คุณอยากให้หายไป", 0.58, ["รับซักรอยที่คุณ", "อยากให้หายไป"]],
  ["คุณจะส่งรอยของใครมาซัก", 1.0],
  // rule 1 = the title, spoken over the board, then silence
  ["กฎข้อหนึ่งของร้านผม", 0.58],
  ["อย่าถามว่าซักอะไร", 1.1],
  // self-intro with the pun (ครับ: he is talking to the viewer) while the episode card prints, then 1.7 s silence
  ["ผมชื่อคราม", 0.58],
  ["เปิดร้านซักผ้ามาสิบสองปี", 0.58, ["เปิดร้านซักผ้า", "มาสิบสองปี"]],
  ["รับซักทุกอย่างครับ", 0.58],
  ["ซักจนไม่เหลือรอย", 1.7],
  // the world in numbers, a warm joke, the other two rules
  ["ร้านผมไม่มีป้ายชื่อ", 0.58],
  ["มีแต่ไฟแดงดวงเดียว", 0.58],
  ["อยู่ในซอยหลังตลาดสด", 0.58],
  ["เปิดตีสองถึงตีสี่", 0.8],
  ["ลูกค้าประจำเป็นแม่ค้าในตลาด", 0.58, ["ลูกค้าประจำ", "เป็นแม่ค้าในตลาด"]],
  ["รอยที่ออกยากที่สุดคือน้ำปลา", 0.7, ["รอยที่ออกยากที่สุด", "คือน้ำปลา"]],
  ["ยากกว่ารอยอื่นที่ผมรับเยอะ", 1.0, ["ยากกว่ารอยอื่น", "ที่ผมรับเยอะ"]],
  ["กฎข้อสอง", 0.45],
  ["เขียนรอยที่อยากให้หายได้", 0.58, ["เขียนรอยที่", "อยากให้หายได้"]],
  ["ไม่บังคับ", 0.8],
  ["กฎข้อสาม", 0.45],
  ["ร้านไม่เคยลบรอยเอง", 1.0],
  ["คนอื่นเรียกว่าคราบ", 0.45], // aphorism (contrast)
  ["ผมเรียกว่างาน", 1.6],
  // ritual beat: time header → down to the lair → the signature sound → count → receipt chorus → top stain
  ["ทุกคืนวันพุธ ตีสาม", 0.58],
  ["ผมลงไปห้องอบผ้าชั้นล่าง", 0.58],
  ["เครื่องอบเบอร์สิบสามดังที่สุด", 0.58, ["เครื่องอบเบอร์สิบสาม", "ดังที่สุด"]],
  ["ดังจนกลบได้ทุกเสียง", 1.0],
  ["ผมนับป้ายแดงทีละใบ", 0.8],
  ["เขาโกงค่าแรงแม่ฉันสามปี", 0.58, ["เขาโกงค่าแรง", "แม่ฉันสามปี"]], // chorus: tag 1
  ["หนี้สองแสนที่ไม่เคยคืน", 0.8], // chorus: tag 2
  ["รอยไหนถูกเขียนมากที่สุด", 0.58, ["รอยไหนถูกเขียน", "มากที่สุด"]],
  ["รอยนั้นได้ลงเครื่องก่อน", 0.9, ["รอยนั้นได้", "ลงเครื่องก่อน"]],
  ["คืนนี้ รอยอันดับหนึ่ง", 0.58],
  ["ได้สามร้อยสิบสองใบ", 2.0], // reveal + bass hit, then 2.0 s of silence
  // cliffhanger: a short section ending on a 1–5 word hook, then a 2 s pause
  ["ชื่อที่เขียนบนป้าย", 0.7],
  ["คือชื่อผมเอง", 2.0],
];
const CPS = 14; // Thai characters per second while speaking (§2, §6.2)
let clock = 0.06; // hook starts at 0.06 s, no music lead-in (§10.5)
const LN = LINES.map(([text, pause, captions], i) => {
  const dur = f1(Math.max(0.6, thaiLen(text) / CPS));
  const l = { n: i + 1, text, captions, start: f1(clock), end: f1(clock + dur), dur, pause };
  clock += dur + pause;
  return l;
});
export const TOTAL = f1(LN.at(-1).end + LN.at(-1).pause);
const ls = (n) => LN[n - 1].start, le = (n) => LN[n - 1].end;

// ---------------- shots: cut 0.12 s before the line's voice (0.21 s before its caption, §10.1) ----------------
const SHOTS = [
  ["printer", 1], ["counter", 2], ["ticket", 3], ["board", 4], ["intro", 6], ["drum", 9], ["alley", 10], ["shopfront", 12],
  ["washers", 14], ["apron", 15], ["deadpan", 16], ["rule2", 17], ["write", 18], ["rules", 20], ["aphorism", 22], ["lair", 24],
  ["dryer", 26], ["pipes", 27], ["count", 28], ["chorus", 29], ["rail", 31], ["start", 32], ["holdtags", 33], ["tally", 34],
  ["pile", 35], ["nametag", 36],
];
const SC = SHOTS.map(([id, line], i) => ({ id, line, start: i ? f1(ls(line) - 0.12) : 0 }));
SC.forEach((s, i) => { s.end = SC[i + 1]?.start ?? TOTAL; s.dur = f1(s.end - s.start); });
const SH = Object.fromEntries(SC.map((s) => [s.id, s]));

// sound cues on global time (read by make-audio.py) and the bed plan
const CUES = [];
const cue = (type, t, gain = 1) => CUES.push([type, f1(t), gain]);

// ---------------- narrator helpers ----------------
const NAR_IDS = new Set();
function nar(o) { NAR_IDS.add(o.id || "nar"); return D.narrator(o); }
const place = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
// mouth flaps for every line that overlaps the shot, eyes blink every 2–5 s, breathing at 0.5 %
function performJs(s, nid = "nar", { talk = true, seed = 1, smileAt = [], eyes = "open" } = {}) {
  const id = D.gid(nid), out = [];
  if (talk) {
    for (const l of LN) {
      if (l.end <= s.start || l.start >= s.end) continue;
      for (const [t, v] of D.visemeKeys(l.text, l.start - s.start, l.dur)) if (t >= 0 && t < s.dur) out.push(`tl.set("#${id}-mouth", { attr: { href: "#${id}-m${v}" } }, ${f1(t)});`);
    }
  }
  for (const [t, d] of smileAt) out.push(`tl.set("#${id}-mouth", { attr: { href: "#${id}-mS" } }, ${f1(t)}); tl.set("#${id}-mouth", { attr: { href: "#${id}-mX" } }, ${f1(t + d)});`);
  const r = rng(seed * 31 + 7);
  for (let t = 0.5 + r() * 1.5; t < s.dur - 0.2; t += 2 + r() * 3) {
    out.push(`tl.set("#${id}-eyes", { attr: { href: "#${id}-eclosed" } }, ${f1(t)}); tl.set("#${id}-eyes", { attr: { href: "#${id}-e${eyes}" } }, ${f1(t + 0.1)});`);
  }
  out.push(`tl.to("#${id}-breath", { scale: 1.005, transformOrigin: "50% 100%", duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: ${Math.max(1, Math.ceil(s.dur / 1.7))} }, 0);`);
  return out.join("\n");
}
// pose swap for a gesture (2-frame cross-fade both ways)
const gesture = (nid, side, t0, t1) => { const id = D.gid(nid); return `tl.to("#${id}-arm${side}w", { opacity: 0, duration: 0.07 }, ${f1(t0)}); tl.to("#${id}-arm${side}2w", { opacity: 1, duration: 0.07 }, ${f1(t0)});
tl.to("#${id}-arm${side}w", { opacity: 1, duration: 0.07 }, ${f1(t1)}); tl.to("#${id}-arm${side}2w", { opacity: 0, duration: 0.07 }, ${f1(t1)});`; };
const vb = (x, y, w) => `${x} ${y} ${w} ${f1((w * 9) / 16)}`;

// ---------------- the cards (serial-kit) ----------------
const RULE = () => SK.ruleSign({ id: `${D.gid("rs")}`, label: "กฎข้อ 1", text: SERIES.title, x: 96, y: 150, drips: 3, seed: 4 });
const CARD = () => SK.receiptCard({
  id: D.gid("rc"), head: SERIES.head, tagline: SERIES.tagline, place: SERIES.place, ep: 1, title: "รอยที่ไม่ยอมออก",
  queue: ["ใบที่", "208"], time: "คืนวันอังคาร 02:13", item: ["1 × ซักอบ", "60"], nameLine: "รอยที่อยากให้หาย (ไม่บังคับ)",
  thanks: "ขอบคุณครับ", stamp: ["ตอน", "1"], rest: 1, seed: 208,
});
const CLOCK = () => SK.clockTicket({ id: D.gid("ck"), header: SERIES.shop, day: "คืนวันพุธ", time: "03:00", digits: "red", x: 96, y: 46 });
const BOARD = (h = 1080) => SK.priceBoard({
  id: D.gid("pb"), title: SERIES.shop, sub: "เปิด 02:00 – 04:00 · ซอยหลังตลาดสด",
  items: [["ซักธรรมดา (ถังละ)", "40"], ["ซัก + อบแห้ง", "60"], ["ผ้านวม · ผ้าห่ม", "120"], ["รีด (ตัวละ)", "15"], ["ขจัดคราบฝังแน่น", "ตามตกลง"]],
  rules: ["กฎข้อ 1: อย่าถามว่าซักอะไร", "กฎข้อ 2: เขียนรอยที่อยากให้หายได้ ไม่บังคับ", "กฎข้อ 3: ร้านไม่เคยลบรอยเอง"], seed: 12, h,
});

// ---------------- the shots ----------------
// each returns { vb, svg, cam (html inside the camera), over (overlay html), css, js, cues, push: { anchor, rate } }
const S = {};

// 1 · insert: the ticket printer, red bokeh; a blank ticket prints slowly. Soft beep ~1.65 s (§10.5)
S.printer = (s) => ({
  vb: vb(-96, -54, 2112), svg: D.printerInsert(),
  js: D.printJs(0, s.dur, 40, 250), push: { anchor: [52, 46] },
  cues: [["feed", 0.15, 0.7], ["beep", 1.65]],
});

// 2 · the narrator behind the counter; the rule-1 sign types in top-left right after the cut (source: +0.3 s)
S.counter = (s) => {
  const rule = RULE();
  const n = nar({ id: "nar", eyes: "open", brows: "normal", armL: { a1: 6, a2: 8, hand: "open" }, armR: { a1: 6, a2: 8, hand: "open" } });
  return {
    vb: vb(560, 60, 1080), svg: D.shopWorld({ nar: place(...D.SHOP.narrator, 1, n), blurBg: 7 }),
    over: rule.html, css: rule.css, js: [rule.js(0.15), performJs(s, "nar", { seed: 2 }), D.spinJs(s.dur), D.atmosJs(s.dur, 2)].join("\n"),
    push: { anchor: [60, 38] },
  };
};

// 3 · insert: the printed ticket now carries a handwritten name; the printer feeds with a grind
S.ticket = (s) => ({
  vb: vb(-96, -54, 2112), svg: D.printerInsert({ written: true }),
  js: D.printJs(0.25, 0.9, 300, 470), push: { anchor: [50, 34] }, cues: [["feed", 0.25]],
});

// 4 · the board (shop, hours, five prices, three rules in red): rule 1 is spoken here, then ~1.1 s of silence
S.board = () => { const b = BOARD(); return { cam: b.html, css: b.css, push: { anchor: [50, 40] } }; };

// 5 · self-intro under the red bulb; the episode card prints in 0.57 s after the cut (§9.1) and leaves ~3.8 s later
S.intro = (s) => {
  const card = CARD();
  const n = nar({ id: "nar", eyes: "open", brows: "normal", armL: { a1: 6, a2: 8, hand: "open" }, armR: { a1: 6, a2: 8, hand: "open" }, altArmR: { a1: 14, a2: 118, hand: "open" } });
  const tIn = 0.57;
  return {
    vb: vb(360, 30, 1440), svg: D.shopWorld({ nar: place(...D.SHOP.narrator, 1, n), blurBg: 4 }),
    over: card.html, css: card.css,
    js: [card.js(tIn, tIn + 3.8), performJs(s, "nar", { seed: 5, smileAt: [[le(8) - s.start - 0.05, 0.5]] }), gesture("nar", "R", ls(7) - s.start - 0.1, ls(8) - s.start + 0.2), D.spinJs(s.dur), D.atmosJs(s.dur, 5)].join("\n"),
    push: { anchor: [62, 40] }, cues: [["bulbtick", 0.4, 0.5]],
  };
};

// 6 · insert: the washer door — the water runs red, then clear ("ซักจนไม่เหลือรอย"), then 1.7 s of silence
S.drum = (s) => ({
  vb: vb(-96, -54, 2112), svg: D.drumInsert(),
  js: [`tl.to("#${D.gid("tumble")}", { rotation: ${f1(260 * s.dur)}, transformOrigin: "50% 50%", duration: ${s.dur}, ease: "none" }, 0);`,
    `tl.to("#${D.gid("redwater")}", { opacity: 0, duration: 1.6, ease: "power1.inOut" }, 0.4);`,
    `tl.to("#${D.gid("bub")}", { y: -60, duration: ${s.dur}, ease: "none" }, 0);`].join("\n"),
  push: { anchor: [50, 50] }, cues: [["swish", 0, 0.9]],
});

// 7 · exterior: the lane behind the market at night; one red light. A one-frame flicker (§10.3)
S.alley = (s) => ({
  vb: vb(-96, -54, 2112), svg: D.alleyWorld(),
  js: [D.atmosJs(s.dur, 44, 5, 16), `tl.set("#${s.id}-cam svg", { opacity: 0.55 }, 1.6); tl.set("#${s.id}-cam svg", { opacity: 1 }, ${f1(1.6 + 1 / 30)});`].join("\n"),
  push: { anchor: [64, 46] }, cues: [["bulbtick", 1.6, 0.8]],
});

// 8 · the shopfront close: painted name, hours on the door, the drop slot under the red bulb
S.shopfront = (s) => ({ vb: vb(780, 230, 900), svg: D.alleyWorld(), js: D.atmosJs(s.dur, 44, 5, 16), push: { anchor: [62, 40] } });

// 9 · wide interior: four drums turning, the narrator at the counter (regulars are market vendors)
S.washers = (s) => {
  const n = nar({ id: "nar", eyes: "half", brows: "normal", gaze: [0, 6], armL: { a1: 4, a2: 40, hand: "fist" }, armR: { a1: 4, a2: 40, hand: "fist" } });
  return { vb: vb(-96, -54, 2112), svg: D.shopWorld({ nar: place(...D.SHOP.narrator, 1, n) }), js: [performJs(s, "nar", { talk: false, seed: 9, eyes: "half" }), D.spinJs(s.dur), D.atmosJs(s.dur, 9)].join("\n"), push: { anchor: [40, 48] } };
};

// 10 · deadpan close-up on the joke
S.deadpan = (s) => {
  const n = nar({ id: "nar", eyes: "half", brows: "raised", armL: { a1: 6, a2: 8 }, armR: { a1: 6, a2: 8 } });
  return { vb: vb(700, 60, 960), svg: D.shopWorld({ nar: place(...D.SHOP.narrator, 1, n), blurBg: 10 }), js: [performJs(s, "nar", { seed: 10, smileAt: [[s.dur - 0.75, 0.6]], eyes: "half" }), D.atmosJs(s.dur, 10)].join("\n"), push: { anchor: [55, 36] } };
};

// 11 · insert: a customer writes on the "(ไม่บังคับ)" line of a fresh ticket
S.write = (s) => ({ vb: vb(-96, -54, 2112), svg: D.ticketWriteInsert(), js: D.writeJs(0.2, LN[17].dur + 0.3), push: { anchor: [46, 58] }, cues: [["pen", 0.2, 0.8]] });

// 10b · insert: a vendor's apron, the fish-sauce stain under the brush
S.apron = (s) => ({ vb: vb(-96, -54, 2112), svg: D.apronInsert(), js: `tl.to("#${D.gid("brush")}", { x: -110, y: 40, duration: 0.22, ease: "sine.inOut", yoyo: true, repeat: ${Math.max(1, Math.floor(s.dur / 0.22)) | 1} }, 0.1);`, push: { anchor: [50, 55] }, cues: [["scrub", 0.1, 0.7]] });

// 11a · the board again, close on rule 2
const boardZoom = (tx, ty, k = 1.62) => { const b = BOARD(1400); return { cam: `<div class="zoomb" style="transform: translate(${tx}px, ${ty}px) scale(${k})">${b.html}</div>`, css: `${b.css} .zoomb { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0; }` }; };
S.rule2 = () => ({ ...boardZoom(-324, -590, 1.35), push: { anchor: [50, 50], rate: SK.PUNCH_RATE } }); // 1–1.5 s accent shot: punch-in (§10.2)

// 12 · back to the board, close on the three rules
S.rules = () => ({ ...boardZoom(-478, -658, 1.45), push: { anchor: [30, 40] } }); // rows measured on the board: rules at y 539–772, last price row 458–482 stays clear of the watermark

// 13 · the aphorism, to camera
S.aphorism = (s) => {
  const n = nar({ id: "nar", eyes: "open", brows: "normal", gaze: [0, 2], armL: { a1: 6, a2: 8 }, armR: { a1: 6, a2: 8 } });
  return { vb: vb(640, 70, 1000), svg: D.shopWorld({ nar: place(...D.SHOP.narrator, 1, n), blurBg: 7 }), js: [performJs(s, "nar", { seed: 13 }), D.spinJs(s.dur), D.atmosJs(s.dur, 13)].join("\n"), push: { anchor: [58, 40] } };
};

// 14 · the lair, wide; the red ritual clock ticket swings in ("คืนวันพุธ 03:00")
S.lair = (s) => {
  const ck = CLOCK();
  const n = nar({ id: "nar", eyes: "half", gaze: [0, 8], rim: "#FFB060", rimSide: 1, armL: { a1: 4, a2: 34, hand: "fist" }, armR: { a1: 4, a2: 34, hand: "fist" } });
  return { vb: vb(-96, -54, 2112), svg: D.lairWorld({ nar: place(...D.LAIR.narrator, 0.9, n) }), over: ck.html, css: ck.css, js: [ck.js(0.3), performJs(s, "nar", { talk: false, seed: 14, eyes: "half" }), D.drumJs(s.dur), D.atmosJs(s.dur, 63, 6, 20)].join("\n"), push: { anchor: [36, 50] } };
};

// 15 · insert: dryer No. 13 — the sound that drowns out every other sound
S.dryer = (s) => ({ vb: vb(-96, -54, 2112), svg: D.dryerInsert(), js: [D.drumJs(s.dur, 0.6), D.atmosJs(s.dur, 101, 4, 0)].join("\n"), push: { anchor: [52, 52] }, cues: [["clunk", 0.1, 0.6]] });

// 15b · the pipes and the stair rattle with the dryer ("ดังจนกลบได้ทุกเสียง")
S.pipes = (s) => ({
  vb: vb(-96, -54, 1150), svg: D.lairWorld({ dryerOn: 1 }),
  js: [D.drumJs(s.dur), D.atmosJs(s.dur, 63, 6, 20), `tl.to("#${s.id}-cam svg", { x: 3, y: -2, duration: 0.045, ease: "sine.inOut", yoyo: true, repeat: ${Math.floor(s.dur / 0.045) | 1} }, 0);`].join("\n"),
  push: { anchor: [40, 40] },
});

// 16 · counting the red tags with the hand tally (click, click)
S.count = (s) => {
  const n = nar({ id: "nar", eyes: "half", brows: "normal", gaze: [0, 9], rim: "#FFB060", rimSide: 1, armL: { a1: 6, a2: 10 }, armR: { a1: 55, a2: 200, hand: "hold", prop: "tally" } });
  const clicks = [0.35, 0.8, 1.15, 1.6, 1.95].filter((t) => t < s.dur - 0.1);
  return {
    vb: vb(920, 130, 1000), svg: D.lairWorld({ nar: place(...D.LAIR.narrator, 1, n), blurBg: 7 }),
    js: [performJs(s, "nar", { seed: 16, eyes: "half" }), D.drumJs(s.dur), D.atmosJs(s.dur, 63, 6, 20)].join("\n"),
    push: { anchor: [58, 44] }, cues: clicks.map((t) => ["click", t]),
  };
};

// 17 · the receipt chorus: two tags, read in the narrator's voice (the second slides in on its line)
S.chorus = (s) => ({
  vb: vb(-96, -54, 2112), svg: D.chorusInsert(["เขาโกงค่าแรง", "แม่ฉัน 3 ปี"], ["หนี้ 200,000", "ไม่เคยคืน"]),
  js: [`tl.fromTo("#${D.gid("tagB")}", { opacity: 0, x: 420 }, { opacity: 1, x: 0, duration: 0.24, ease: "power3.out" }, ${f1(ls(30) - s.start - 0.15)});`,
    `tl.to("#${D.gid("tagA")}", { opacity: 0.55, duration: 0.3 }, ${f1(ls(30) - s.start - 0.1)});`].join("\n"),
  push: { anchor: [50, 46] }, cues: [["slide", ls(30) - s.start - 0.15, 0.6]],
});

// 18 · the rail of tagged sacks; on "ลงเครื่อง" dryer 13's window lights up
S.rail = (s) => ({ vb: vb(1000, 110, 1040), svg: D.lairWorld({ dryerOn: 0.4 }), js: [D.drumJs(s.dur, 0.3), D.atmosJs(s.dur, 63, 6, 20)].join("\n"), push: { anchor: [56, 36] } });

// 18b · "รอยนั้นได้ลงเครื่องก่อน": dryer 13 starts, its window lights up
S.start = (s) => {
  const t = 0.75;
  return {
    vb: vb(110, 150, 980), svg: D.lairWorld({ dryerOn: 0 }),
    js: [`tl.to("#${D.gid("dwin")}", { opacity: 1, duration: 0.5, ease: "power2.out" }, ${f1(t)});`, `tl.to("#${D.gid("dglow")}", { opacity: 1, duration: 0.6, ease: "power2.out" }, ${f1(t)});`,
      D.drumJs(s.dur - t, 0.8, t), D.atmosJs(s.dur, 63, 6, 20)].join("\n"),
    push: { anchor: [48, 46] }, cues: [["clunk", t - 0.05]],
  };
};

// 19 · tonight's top stain: he holds up the bundle
S.holdtags = (s) => {
  const n = nar({ id: "nar", eyes: "open", brows: "raised", gaze: [6, -2], rim: "#FFB060", rimSide: 1, armL: { a1: 6, a2: 10 }, armR: { a1: 58, a2: 206, hand: "hold", prop: "tags" } });
  return { vb: vb(920, 100, 1000), svg: D.lairWorld({ nar: place(...D.LAIR.narrator, 1, n), blurBg: 7 }), js: [performJs(s, "nar", { seed: 19 }), D.drumJs(s.dur), D.atmosJs(s.dur, 63, 6, 20)].join("\n"), push: { anchor: [60, 40] } };
};

// 20 · the tally rolls to 0312 on the line; bass hit at the line's end, then 2.0 s of silence
S.tally = (s) => {
  const t0 = ls(34) - s.start, d = LN[33].dur;
  const presses = [0.1, 0.32, 0.55, 0.8, 1.05].map((k) => t0 + k * d).filter((t) => t < t0 + d);
  return {
    vb: vb(-96, -54, 2112), svg: D.tallyInsert("0271"),
    js: [D.tallyJs(t0, d, 271, 312), ...presses.map((t) => `tl.to("#${D.gid("btn")}", { y: 14, duration: 0.05, yoyo: true, repeat: 1, ease: "power1.inOut" }, ${f1(t)});`)].join("\n"),
    push: { anchor: [50, 46] }, cues: [...presses.map((t) => ["click", t, 0.9]), ["boom", t0 + d + 0.02]],
  };
};

// 21 · the heap of tags: every one carries the same name
S.pile = (s) => ({ vb: vb(-96, -54, 2112), svg: D.tagPileInsert(SERIES.narrator), push: { anchor: [48, 52] }, js: "" });

// 22 · one tag, close: "คราม". Bass hit as the line ends, a one-frame dip of the bulb, then 2 s and out
S.nametag = (s) => {
  const t = le(36) - s.start + 0.02;
  return {
    vb: vb(-96, -54, 2112), svg: D.nameTagInsert(SERIES.narrator),
    js: `tl.set("#${D.gid("dark")}", { opacity: 1 }, ${f1(t + 0.05)}); tl.set("#${D.gid("dark")}", { opacity: 0 }, ${f1(t + 0.05 + 2 / 30)});`,
    push: { anchor: [44, 50] }, cues: [["boom", t], ["bulbtick", t + 0.05, 0.7]],
  };
};

// ---------------- composition template ----------------
function composition(id, dur, { svg = "", viewBox = "", cam = "", over = "", css = "", js = "", bg = "#0B0710" }) {
  return `<template>
  <style>
${FONT_CSS}
#root { position: absolute; inset: 0; overflow: hidden; background: ${bg}; ${FONT_VARS} }
.clip { position: absolute; inset: 0; }
.cam { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
svg.scene { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
${SK.VIGNETTE_CSS}
${css}
  </style>
  <div data-hf-id="hf-${id}" id="root" data-composition-id="${id}" data-width="1920" data-height="1080" data-layout-allow-overflow data-layout-allow-overlap>
    <div data-hf-id="hf-${id}-clip" id="${id}-clip" class="clip" data-start="0" data-duration="${f1(dur)}" data-track-index="1">
      <div class="cam" id="${id}-cam">${svg ? `<svg class="scene" data-layout-allow-occlusion xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="1920" height="1080" preserveAspectRatio="xMidYMid slice">${D.defs()}${svg}</svg>` : ""}${cam}</div>
      ${svg || cam ? `<div class="sk-vig" data-layout-allow-occlusion></div>` : ""}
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
}

// ---------------- write ----------------
mkdirSync(join(ROOT, "compositions"), { recursive: true });
mkdirSync(join(ROOT, "assets/audio"), { recursive: true });
mkdirSync(join(ROOT, "title"), { recursive: true });
const pushLog = [];
for (const s of SC) {
  D.setPrefix(s.id);
  const out = S[s.id](s);
  const push = { anchor: [62, 42], rate: SK.PUSH_RATE, ...(out.push || {}) };
  const camJs = SK.pushIn(`#${s.id}-cam`, s.dur, push); // every shot pushes in, reset at the cut (§10.2)
  pushLog.push(`${s.id} ${push.anchor.join("/")} ×${f1(1 + push.rate * s.dur)}`);
  writeFileSync(join(ROOT, "compositions", `${s.id}.html`), composition(s.id, s.dur, { svg: out.svg, viewBox: out.vb, cam: out.cam || "", over: out.over || "", css: out.css || "", js: [camJs, out.js || ""].join("\n") }));
  (out.cues || []).forEach(([type, t, g = 1]) => cue(type, s.start + t, g));
}

// captions (from the script) and the watermark, both on global time
// one caption per breath line (16–19 chars, §5.2), only longer lines split: median ≈14 chars, ≈1.4 s on screen (§8.3)
const cap = SK.captionTrack(LN.map((l) => ({ text: l.text, start: l.start, end: l.end, captions: l.captions })), { maxChars: 22 });
writeFileSync(join(ROOT, "compositions/captions.html"), composition("captions", TOTAL, { over: cap.html, css: cap.css, js: cap.js, bg: "transparent" }));
const wm = SK.watermark({ text: WATERMARK });
writeFileSync(join(ROOT, "compositions/overlay.html"), composition("overlay", TOTAL, { over: wm.html, css: wm.css, bg: "transparent" }));

const hosts = SC.map((s, i) => `      <div data-hf-id="hf-clip-${s.id}" id="${s.id}" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${s.start}" data-duration="${s.dur}" data-track-index="${1 + (i % 2)}" data-track-kind="graphics" data-width="1920" data-height="1080" style="z-index:${i + 1}"></div>`).join("\n");
writeFileSync(join(ROOT, "index.html"), `<!doctype html>
<html lang="th">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1920px; height: 1080px; overflow: hidden; background: #000; }
    </style>
  </head>
  <body>
    <div data-hf-id="hf-main" id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1920" data-height="1080">
${hosts}
      <div data-hf-id="hf-clip-overlay" id="overlay" data-composition-id="overlay" data-composition-src="compositions/overlay.html" data-start="0" data-duration="${TOTAL}" data-track-index="3" data-track-kind="graphics" data-width="1920" data-height="1080" style="z-index:50"></div>
      <div data-hf-id="hf-clip-captions" id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${TOTAL}" data-track-index="4" data-track-kind="captions" data-width="1920" data-height="1080" style="z-index:60"></div>
      <audio data-hf-id="hf-clip-mix" id="mix" class="clip" src="assets/audio/mix.wav" data-start="0" data-duration="${TOTAL}" data-track-index="5"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);

// the 9:16 title page (rendered to a transparent PNG by scripts/make-title.mjs)
const TITLE_FONT_CSS = FONT_CSS.split("\n").filter((l) => l.includes('"Looped TH"')).join("\n"); // the title page only needs the looped face
mkdirSync(join(ROOT, "title/assets/fonts"), { recursive: true });
copyFileSync(join(ROOT, "assets/fonts/NotoSansThaiLooped-VF.ttf"), join(ROOT, "title/assets/fonts/NotoSansThaiLooped-VF.ttf")); // the title page is its own little project
// 62 px: consonants ≈36 px at 1080 wide (§8.2); on the source's own title string this font measures 491 px wide (source ≈496)
writeFileSync(join(ROOT, "title/index.html"), SK.titlePageHtml({ title: SERIES.title, fontFaceCss: TITLE_FONT_CSS, family: `"Looped TH", sans-serif`, sizePx: 62, centerY: 471, dy: 0 }));
writeFileSync(join(ROOT, "title/hyperframes.json"), JSON.stringify({ $schema: "https://hyperframes.heygen.com/schema/hyperframes.json", paths: { blocks: "compositions", assets: "assets" } }, null, 2) + "\n");

// audio plan: bed cues by story state, drop-out on the shock line (§11.4)
CUES.sort((a, b) => a[1] - b[1]);
const lairAt = SH.lair.start, dropAt = f1(le(36) + 0.02);
writeFileSync(join(ROOT, "assets/audio/cues.json"), JSON.stringify({
  total: TOTAL,
  voice_ref_dbfs: -18, // speech RMS the bed is staged against (§11.2)
  bed: [["night", 0, lairAt], ["lair", lairAt, dropAt]],
  dropout: [dropAt, TOTAL],
  shots: Object.fromEntries(SC.map((s) => [s.id, s.start])),
  lines: LN.map((l) => [l.n, l.start, l.end, l.text]),
  cues: CUES,
}, null, 1));

// report
const speech = LN.reduce((a, l) => a + l.dur, 0);
const cutGaps = SC.slice(1).map((s) => { const c = cap.cues.find((q) => q.on >= s.start - 0.5); return c ? f1(c.on - s.start) : null; });
console.log(`total ${TOTAL}s · ${SC.length} shots (mean ${f1(TOTAL / SC.length)}s, ${f1((SC.length - 1) / (TOTAL / 60))} cuts/min) · ${cap.cues.length} captions · speech ${f1((100 * speech) / TOTAL)}%`);
console.log(`caption lengths: ${cap.cues.map((c) => thaiLen(c.text)).join(" ")}`);
console.log(`cut → next caption (s): ${cutGaps.join(" ")}`);
console.log(SC.map((s) => `${s.id}@${s.start}+${s.dur}`).join("  "));
console.log(pushLog.join(" · "));
