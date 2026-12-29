// รปภ.กะดึก ตอนที่ 5: ช่วยขานหน่อย (v2 เวอร์ชันหลอน — แบบที่ 3 ปราบไม่ยอมรับ ไม่คืนเงิน ไม่เดินเข้าบ้านเอง และไม่ทักจนจบ)
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readLines, buildEpisode } from "../../kit/episode.mjs";
import { kit, f1, S, I, P, place, vb, near } from "../../kit/shots.mjs";
import * as X from "../../kit/extras.mjs";
import * as H1 from "../../kit/house1.mjs";
import * as F from "../../kit/finale.mjs";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LN = readLines(ROOT);
const CAPS = {
  "เฮียชัยจอดรถรออยู่หน้าหมู่บ้านแล้ว": ["เฮียชัยจอดรถรออยู่", "หน้าหมู่บ้านแล้ว"],
  "วิ่งออกหลังป้อมไปท้ายซอย": ["วิ่งออกหลังป้อม", "ไปท้ายซอย"],
  "หมอกเย็นแสบจมูกไหลท่วมซอย": ["หมอกเย็นแสบจมูก", "ไหลท่วมซอย"],
  "ไม่ยอมทักกลิ่นแม้แต่คำเดียว": ["ไม่ยอมทักกลิ่น", "แม้แต่คำเดียว"],
  "ข้างหน้ามีรั้วบ้านเปิดแง้มอยู่": ["ข้างหน้ามีรั้วบ้าน", "เปิดแง้มอยู่"],
  "ผมเปิดไฟฉายส่องรอบห้อง": ["ผมเปิดไฟฉาย", "ส่องรอบห้อง"],
  "แต่หมอกพาวนกลับมาบ้านเลขที่หนึ่ง": ["แต่หมอกพาวนกลับมา", "บ้านเลขที่หนึ่ง"],
  "มันไม่เคยกันฉันได้ตั้งแต่คืนแรกแล้ว": ["มันไม่เคยกันฉันได้", "ตั้งแต่คืนแรกแล้ว"],
  "หมึกแดงละลายเหลือแต่เลขที่บ้านทุกหลัง": ["หมึกแดงละลายเหลือแต่", "เลขที่บ้านทุกหลัง"],
  "ไม่มีใครถามว่าผมหายไปไหน": ["ไม่มีใครถามว่า", "ผมหายไปไหน"],
  "ผมยังอยู่กะดึกเหมือนเดิมครับ": ["ผมยังอยู่กะดึก", "เหมือนเดิมครับ"],
};
const { L, cut, at2, talk, wallTalk, SH, shot } = kit(LN);
const rel = (s, t) => f1(t - s.start);
const card = (p, head, text, o = {}) => I.note(`${p}-n`, { head, text, ...o });
const withCard = (o, c, t, g = 0.6) => ({ ...o, css: `${o.css || ""}\n${c.css}`, over: (o.over || "") + c.html, js: [o.js || "", c.js(t)].join("\n"), cues: [...(o.cues || []), ["paper", t, g]] });
const tired = (o) => P.guard({ bags: true, ...o });
const petals = (p, n, x, y, w, k = 1) => Array.from({ length: n }, (_, i) => `<g id="${p}-pf${i}"><g transform="translate(${f1(x + ((i * 0.618) % 1) * w)} ${f1(y - (i % 3) * 60)}) scale(${k})"><path d="M 0 0 C -7 -6 -7 -19 0 -23 C 7 -19 7 -6 0 0 Z" fill="#EFEBD8" stroke="#9A927A" stroke-width="1"/></g></g>`).join("");
const petalsJs = (p, n, t, dy, d = 2.2) => Array.from({ length: n }, (_, i) => { const at = f1(Math.max(0, t + i * 0.13)); return `tl.set("#${p}-pf${i}", { opacity: ${at ? 0 : 1} }, 0); tl.to("#${p}-pf${i}", { opacity: 1, duration: 0.15 }, ${at}); tl.fromTo("#${p}-pf${i}", { y: -40, x: 0, rotation: ${i * 47} }, { y: ${f1(dy * (0.8 + (i % 4) * 0.12))}, x: ${i % 2 ? 70 : -60}, rotation: ${i * 47 + 220}, transformOrigin: "50% 50%", duration: ${f1(d + (i % 3) * 0.4)}, ease: "sine.in" }, ${at});`; }).join("\n");

// ---------- วันพระที่เก้า: ขาดสี่หมื่น เฮียชัยกับลูกน้องมารอแล้ว ----------
shot("s01", 0, (s) => withCard(wallTalk(s, { bags: true, expression: "tired", look: [0, 0.8] }, (a) => a.look(-0.6, 0.7, 0.9)), card(s.id, "คืนวันพระที่ 9", "01:30"), 0.3));
shot("s02", at2(1), (s) => {
  const p = s.id, t0 = 0.05, c = card(p, "ยังขาดอีก", "40,000", { x: 96, y: 60, rot: -1 });
  return withCard({ svg: I.moneyDesk(p, 7), vb: vb(-150, -70, 1980), js: Array.from({ length: 7 }, (_, i) => `tl.fromTo("#${p}-m${i}", { opacity: 0, y: -50 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.in" }, ${f1(t0 + i * 0.1)});`).join("\n"), push: { anchor: [52, 50] }, cues: [["cash", 0.1]] }, c, 0.95, 0.7);
});
shot("s03", cut(2), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "left45", expression: "worried", look: [-0.8, 0.1] });
  return { svg: F.carGate(p, m, { thugs: true }), vb: vb(30, 170, 1860), js: `${m.act().idle(0, s.dur).js()}\ntl.fromTo("#${p}-lt", { opacity: .86 }, { opacity: 1, duration: 0.09, repeat: ${Math.floor(s.dur / 0.18) * 2 - 1}, yoyo: true, ease: "sine.inOut" }, 0); tl.fromTo("#${p}-car", { y: 0 }, { y: 1.6, duration: 0.06, repeat: ${Math.floor(s.dur / 0.12) * 2 - 1}, yoyo: true, ease: "none" }, 0); tl.fromTo("#${p}-men", { x: -45, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55, ease: "power2.out" }, 0.35);`, push: { anchor: [56, 58], rate: 0.03 }, cues: [["engine", 0], ["door", 0.35, 0.9]] };
});
shot("s04", f1(L(2).start + 1.45), (s) => {
  const p = s.id, b = wallTalk(s, { bags: true, view: "left45", expression: "scared", look: [-0.8, 0] }, (a) => a.look(-0.2, 0.9, 1.05));
  return { ...b, svg: b.svg + F.headlight(p), js: `${b.js}\ntl.fromTo("#${p}-hl", { x: -1500 }, { x: 0, duration: 0.45, ease: "power2.out" }, 0); tl.to("#${p}-hl", { x: -14, duration: 0.09, repeat: 11, yoyo: true, ease: "sine.inOut" }, 0.5);`, cues: [["engine", 0, 0.7]] };
});
shot("s05", cut(3), (s) => {
  const p = s.id, first = I.sheet(`${p}a`, { head: "คืนวันพระที่ 9", date: "" });
  return { svg: `${I.targetTable(p, [1, 2, 3, 4, 5, 6, 7])}<g id="${p}-lf">${first}</g>${I.penHand(`${p}-h`, 1210, 560, I.RED)}`, vb: vb(400, 100, 1150), js: `tl.fromTo("#${p}-lf", { scaleX: 1, transformOrigin: "0% 50%" }, { scaleX: 0, duration: 0.26, ease: "power2.in" }, 0.25); tl.set("#${p}-lf", { opacity: 0 }, 0.52); tl.set("#${p}-h", { x: 700, y: 420 }, 0); tl.to("#${p}-h", { x: 0, y: 0, duration: 0.5, ease: "power2.out" }, ${rel(s, at2(3))}); tl.to("#${p}-h", { x: 30, y: 60, duration: 0.9, ease: "sine.inOut" }, ${f1(rel(s, at2(3)) + 0.6)});`, push: { anchor: [58, 60] }, cues: [["flip", 0.25, 1.2]] };
});
shot("s06", cut(4), (s) => {
  const p = s.id, t = rel(s, at2(4));
  return { svg: `${I.targetTable(p, [1, 2, 3, 4, 5, 6, 7])}${F.ninth(p)}${I.penHand(`${p}-h`, 1290, 800, I.RED)}`, vb: vb(760, 500, 960), js: `tl.fromTo("#${p}-nine", { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "sine.inOut" }, ${f1(t - 0.15)}); tl.fromTo("#${p}-h", { x: -30, y: -40 }, { x: 0, y: 0, duration: ${f1(t - 0.1)}, ease: "power1.out" }, 0); tl.to("#${p}-h", { x: 330, y: 200, duration: 0.45, ease: "power3.out" }, ${t});`, push: { anchor: [58, 58], rate: 0.03 } };
});
shot("s07", cut(5), (s) => withCard({ svg: F.nineClose(s.id), vb: vb(140, 80, 1640), js: `tl.fromTo("#${s.id}-gw", { opacity: .35 }, { opacity: .82, duration: ${s.dur}, ease: "sine.inOut" }, 0);`, push: { anchor: [52, 56], rate: 0.034 } }, card(s.id, "ช่องที่ 9", "เลขที่ 1", { x: 110, y: 86, rot: -1.5 }), 0.25, 0.5));

// ---------- ขีดฆ่าทิ้ง ตบสมุดปิด กวาดแสนสี่หนีออกหลังป้อม ----------
shot("s08", cut(6), (s) => {
  const p = s.id, tSlam = rel(s, at2(6));
  const slash = `<path id="${p}-x1" pathLength="1" d="M 430 820 Q 950 560 1510 310" fill="none" stroke="${I.RED}" stroke-width="28" stroke-linecap="round" stroke-dasharray="1 2" stroke-dashoffset="1.1"/><path id="${p}-x2" pathLength="1" d="M 450 320 Q 970 570 1480 830" fill="none" stroke="${I.RED}" stroke-width="26" stroke-linecap="round" stroke-dasharray="1 2" stroke-dashoffset="1.1"/>`;
  return { svg: `${F.nineClose(p)}${slash}${I.penHand(`${p}-h`, 440, 810, I.RED)}<g id="${p}-cov" opacity="0">${I.cover()}</g>`, vb: vb(120, 60, 1680),
    js: `tl.to("#${p}-x1", { strokeDashoffset: 0, duration: 0.26, ease: "power2.inOut" }, 0.16); tl.to("#${p}-h", { x: 1050, y: -500, duration: 0.26, ease: "power2.inOut" }, 0.16);
tl.to("#${p}-h", { x: 10, y: -490, duration: 0.14, ease: "power1.inOut" }, 0.46); tl.to("#${p}-x2", { strokeDashoffset: 0, duration: 0.24, ease: "power2.inOut" }, 0.62); tl.to("#${p}-h", { x: 1040, y: 20, duration: 0.24, ease: "power2.inOut" }, 0.62);
tl.set("#${p}-h", { opacity: 0 }, ${f1(tSlam + 0.15)}); tl.fromTo("#${p}-cov", { opacity: 0, scale: 1.08, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.12, ease: "power3.in" }, ${f1(tSlam + 0.15)});`,
    push: { anchor: [50, 50], rate: 0.028 }, cues: [["penslash", 0.16, 1.1], ["penslash", 0.62, 1.1], ["bang", f1(tSlam + 0.25), 1.15]] };
});
shot("s09", cut(7), (s) => {
  const p = s.id, c = card(p, "หอบหนี", "140,000", { x: 1120, y: 74, rot: 1.5 });
  return withCard({ svg: F.packCash(p) + I.penHand(`${p}-h`, 1180, 520, null),
    js: [`tl.fromTo("#${p}-h", { x: 460, y: 120 }, { x: 0, y: 0, duration: 0.24, ease: "power2.out" }, 0.04); tl.to("#${p}-h", { x: -420, y: -130, duration: 0.42, ease: "power2.in" }, 0.34); tl.to("#${p}-h", { x: 60, y: 140, duration: 0.24, ease: "power2.out" }, 0.8); tl.to("#${p}-h", { x: -420, y: -160, duration: 0.44, ease: "power2.in" }, 1.08);`,
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => `tl.to("#${p}-b${i}", { x: -480, y: ${-120 - (i % 3) * 40}, scale: .35, opacity: 0, duration: 0.36, ease: "power2.in" }, ${f1(0.36 + (i < 4 ? i * 0.07 : 0.72 + (i - 4) * 0.08))});`)].join("\n"),
    push: { anchor: [46, 48], rate: 0.03 }, cues: [["cash", 0.32, 1.1], ["cloth", 0.95, 0.9]] }, c, 0.65, 0.6);
});
shot("s10", cut(8), (s) => {
  const p = s.id, g = tired({ id: `${p}g`, view: "back", expression: "scared" });
  const beams = `<g id="${p}-ch" style="mix-blend-mode:screen"><defs><radialGradient id="${p}-cg"><stop offset="0" stop-color="#FFFDF2" stop-opacity=".85"/><stop offset=".5" stop-color="#FFE6AA" stop-opacity=".3"/><stop offset="1" stop-color="#FFE6AA" stop-opacity="0"/></radialGradient></defs><path d="M 140 1080 L 720 420 L 960 460 L 420 1080 Z" fill="url(#${p}-cg)"/><path d="M 1780 1080 L 1060 430 L 1280 470 L 1540 1080 Z" fill="url(#${p}-cg)"/></g>`;
  return { svg: `${S.soi(p, { dark: S.HOUSES })}<g id="${p}-w">${place(800, 440, 0.44, g.svg, "NIGHT")}</g>${beams}`, vb: vb(240, 180, 1440),
    js: [g.act().idle(0, s.dur).walk(0, s.dur, { steps: 6 }).js(), `tl.fromTo("#${p}-w", { scale: 1.18, svgOrigin: "960 640" }, { scale: 0.52, duration: ${s.dur}, ease: "power1.in" }, 0); tl.fromTo("#${p}-ch", { rotation: -8, svgOrigin: "960 1080" }, { rotation: 8, duration: 0.85, yoyo: true, repeat: 4, ease: "sine.inOut" }, 0);`].join("\n"),
    push: { anchor: [50, 48], rate: 0.032 }, cues: [["bang", 0.05, 1.0], ["run", 0.25, 0.9], ["run", 0.6, 0.85], ["run", 0.95, 0.78], ["run", 1.32, 0.7], ["run", 1.7, 0.62], ["run", 2.1, 0.55]] };
});

// ---------- หมอกเย็นแสบจมูก ปิดปากเงียบ มุดรั้วแง้ม แม่กุญแจงับเอง ----------
shot("s11", cut(9), (s) => {
  const p = s.id, g = tired({ id: `${p}g`, view: "back" });
  const beams = `<g id="${p}-ch" style="mix-blend-mode:screen" opacity=".62"><path d="M 100 1080 L 660 460 L 890 480 L 360 1080 Z" fill="#FFF2CA" opacity=".32"/><path d="M 1760 1080 L 1140 460 L 1360 490 L 1520 1080 Z" fill="#FFF2CA" opacity=".28"/></g>`;
  return { svg: `${S.soi(p, { dark: S.HOUSES })}<g id="${p}-w">${place(830, 470, 0.34, g.svg, "NIGHT")}</g>${X.flow(p, 22, 10, { cold: true })}${X.haze(`${p}h`, 8, 600, 560, { cold: true })}${beams}`,
    js: [g.act().idle(0, s.dur).walk(0, s.dur, { steps: 6 }).js(), X.flowJs(p, s.dur, 22, 10), X.hazeJs(`${p}h`, s.dur, 8, 360, 0.65), `tl.fromTo("#${p}-w", { scale: 1.04, svgOrigin: "960 560" }, { scale: 0.76, duration: ${s.dur}, ease: "none" }, 0); tl.fromTo("#${p}-ch", { x: -160 }, { x: 180, duration: 1.4, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);`].join("\n"),
    push: { anchor: [50, 50], rate: 0.028 }, cues: [["run", 0.12, 0.75], ["run", 0.52, 0.7], ["run", 0.94, 0.65], ["run", 1.38, 0.6], ["run", 1.85, 0.55]] };
});
shot("s12", cut(10), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "front", pose: "coverMouth", expression: "scared", look: [-0.8, 0] });
  return { svg: `${S.soi(p, { dark: S.HOUSES })}${X.haze(p, 6, 560, 540, { cold: true })}${near(m, "NIGHT", 1.72, 960, 120)}${X.coldBreath(p, 965, 588, { s: 1.05 })}${X.haze(`${p}b`, 6, 820, 480, { cold: true })}`, vb: vb(340, 90, 1240),
    js: [m.act().idle(0, s.dur).look(0.9, -0.05, 0.65, 0.16).look(-0.9, 0.1, 1.55, 0.16).look(0.6, 0.15, 2.55, 0.18).express("shocked", 1.6).js(), X.coldBreathJs(p, 0.3, 1.9, 1), X.hazeJs(p, s.dur, 6, 280, 0.6), X.hazeJs(`${p}b`, s.dur, 6, 400, 0.55)].join("\n"),
    push: { anchor: [50, 34], rate: 0.032 }, cues: [["breath", 0.4, 0.85], ["breath", 1.25, 0.8]] };
});
shot("s13", cut(11), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "back", expression: "scared" }), tIn = rel(s, at2(11));
  return { svg: `${S.gateOne(p, { open: true })}${F.cover(`${p}-dk`, "#04060F", 0.42)}${X.haze(p, 8, 660, 520, { cold: true })}<g id="${p}-gy">${place(1070 - 400 * 0.48, 430, 0.48, m.svg, "NIGHT")}</g>${F.gateLeaves(p)}${X.haze(`${p}b`, 6, 760, 460, { cold: true })}`, vb: vb(520, 330, 1140),
    js: [m.act().idle(0, s.dur).walk(0, s.dur, { steps: 5 }).js(), X.hazeJs(p, s.dur, 8, 280, 0.72), X.hazeJs(`${p}b`, s.dur, 6, 360, 0.68), `tl.set("#${p}-gl0", { svgOrigin: "722 860", scaleX: 1, skewY: 0 }, 0); tl.set("#${p}-gl1", { svgOrigin: "1418 860", scaleX: .46, skewY: 10 }, 0); tl.fromTo("#${p}-gy", { x: 260, y: 120, scale: 1.15 }, { x: 0, y: 0, scale: 0.9, duration: ${f1(tIn)}, ease: "power2.out" }, 0); tl.to("#${p}-gy", { y: -40, scale: 0.72, opacity: 0.45, duration: 0.95, ease: "power2.in" }, ${tIn}); tl.to("#${p}-gl1", { scaleX: 1, skewY: 0, duration: 0.5, ease: "power2.inOut" }, ${f1(tIn + 0.6)});`].join("\n"),
    push: { anchor: [54, 56], rate: 0.03 }, cues: [["run", 0.12, 0.85], ["run", 0.48, 0.8], ["gate", f1(tIn + 0.55), 0.95]] };
});
shot("s14", cut(12), (s) => {
  const p = s.id, tLock = rel(s, at2(12)) + 0.28;
  return { svg: F.padlockSnap(p) + X.haze(p, 5, 580, 420, { cold: true }), vb: vb(340, 120, 1240),
    js: [X.hazeJs(p, s.dur, 5, 220, 0.55), `tl.set("#${p}-shk", { y: -64 }, 0); tl.to("#${p}-shk", { y: 0, duration: 0.09, ease: "power3.in" }, ${f1(tLock)});`].join("\n"),
    push: { anchor: [50, 56], rate: 0.034 }, cues: [["lock", f1(tLock + 0.04), 1.3]] };
});
shot("s15", cut(13), (s) => {
  const p = s.id, w = [8, -7, 5, -4, 2.5, -1.5, 0];
  return { svg: `${I.keys(p, { split: true })}${F.cover(`${p}-dk`, "#04060F", 0.52)}${X.beam(p, 460, 0.86)}`, vb: vb(440, 120, 1140),
    js: [`tl.set("#${p}-wk", { opacity: 0 }, 0); tl.set("#${p}-beam", { x: 960, y: 500 }, 0); tl.set("#${p}-ring", { svgOrigin: "960 330", rotation: 0 }, 0);`, ...w.map((r, i) => `tl.to("#${p}-ring", { rotation: ${r}, duration: 0.22, ease: "sine.inOut" }, ${f1(0.1 + i * 0.22)});`)].join("\n"),
    push: { anchor: [50, 52], rate: 0.032 }, cues: [["keys", 0.1, 0.9]] };
});

// ---------- ส่องไฟฉายเจอของในบ้านเลขที่ 1 → วนกลับมาที่เดิม ----------
shot("s16", cut(14), (s) => {
  const p = s.id, tBox = rel(s, at2(14, 1));
  return { svg: H1.hall(p, { dark: 0.64 }) + X.beam(p, 440, 0.94), vb: vb(180, 120, 1520),
    js: `tl.set("#${p}-beam", { opacity: 0 }, 0); tl.set("#${p}-beam", { opacity: 1 }, 0.2); tl.fromTo("#${p}-beam", { x: 420, y: 520 }, { x: 740, y: 780, duration: ${f1(Math.max(0.7, tBox))}, ease: "power2.inOut" }, 0.22); tl.to("#${p}-beam", { x: 670, y: 420, duration: 0.8, ease: "power2.inOut" }, ${f1(tBox + 0.35)});`,
    push: { anchor: [42, 56] }, cues: [["torch", 0.2]] };
});
shot("s16b", at2(14, 2), (s) => {
  const p = s.id;
  return { svg: H1.ruleNote(p) + X.beam(p, 560, 0.86), vb: vb(300, 100, 1460),
    js: `tl.fromTo("#${p}-beam", { x: 760, y: 380 }, { x: 960, y: 520, duration: ${s.dur}, ease: "sine.inOut" }, 0);`,
    push: { anchor: [50, 50], rate: 0.032 } };
});
shot("s17", cut(15), (s) => {
  const p = s.id, tBeat = rel(s, at2(15));
  return { svg: `${H1.hall(p, { dark: 0.66 })}<g transform="translate(936 872) scale(.86)">${H1.sandal}</g>${X.beam(p, 380, 0.93)}`, vb: vb(540, 420, 1080),
    js: `tl.fromTo("#${p}-beam", { x: 1180, y: 620 }, { x: 940, y: 865, duration: ${f1(Math.max(0.5, tBeat))}, ease: "power3.out" }, 0.05);`,
    push: { anchor: [44, 68], rate: 0.036 }, cues: [["boom", f1(tBeat + 0.05), 1.15]] };
});
shot("s18", cut(16), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "front", expression: "shocked", look: [0, 0.2] });
  return { svg: `${H1.hall(p, { dark: 0.72 })}${near(m, "DARK", 1.72, 960, 120)}${X.coldBreath(p, 965, 588, { s: 1.1 })}${X.haze(p, 5, 760, 460, { cold: true })}`, vb: vb(340, 90, 1240),
    js: [m.act().idle(0, s.dur).look(-0.5, 0.2, 0.9).look(0.5, 0.2, 1.8).express("scared", 1.9).js(), X.coldBreathJs(p, 0.25, 2.0, 1), X.hazeJs(p, s.dur, 5, 240, 0.45)].join("\n"),
    push: { anchor: [50, 34], rate: 0.032 }, cues: [["breath", 0.35, 0.75]] };
});

// ---------- เสียงลากขาชิดหลัง → หอมไหมคะ → กัดฟันไม่ทัก → กฎไม่เคยกันฉันได้ตั้งแต่คืนแรก ----------
shot("s19", cut(17), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "front", expression: "shocked", look: [0, 0] });
  const loom = `<g id="${p}-lm" opacity=".76">${I.softShadow(`<path d="M 880 1200 C 860 760 920 510 1060 410 C 1075 245 1215 150 1330 185 C 1440 220 1465 360 1385 480 C 1510 570 1550 820 1540 1200 Z" fill="#04060E"/>`, [800, 100, 820, 1140], 22)}</g>`;
  return { svg: `${H1.hall(p, { dark: 0.76 })}${loom}${near(m, "DARK", 1.56, 860, 160)}`, vb: vb(240, 100, 1440),
    js: [m.act().idle(0, s.dur).look(0.85, -0.05, 1.35, 0.16).js(), `tl.fromTo("#${p}-lm", { x: 240, scale: .88, opacity: 0.1 }, { x: -40, scale: 1.06, opacity: 0.85, duration: 1.45, ease: "power2.out" }, 0.1);`].join("\n"),
    push: { anchor: [56, 36], rate: 0.034 }, cues: [["sandal", 0.12, 0.85], ["drag", 0.44, 0.78], ["sandal", 0.88, 1.15], ["drag", 1.2, 1.0]] };
});
shot("s20", cut(18), (s) => {
  // ปากแก้วไม่ขยับเลย (no talk) คอพับชิดหลังไหล่ปราบ
  const p = s.id, k = P.kaew({ id: `${p}k`, view: "front", pose: "tilt3", pale: true, expression: "neutral", dread: 5 }), g = tired({ id: `${p}g`, view: "front", expression: "shocked", look: [0.9, 0] });
  return { svg: `${H1.hall(p, { dark: 0.82 })}${F.creamGlow(p, 1140, 380, 520, 440, 0.28)}<g id="${p}-kw" style="filter:brightness(.76) saturate(.58)">${near(k, "", 1.46, 1110, 42)}</g>${near(g, "DARK", 1.65, 760, 180)}`, vb: vb(340, 90, 1240),
    js: [g.act().idle(0, s.dur).js(), `tl.fromTo("#${p}-kw", { x: 36, y: 12 }, { x: 0, y: 0, duration: ${s.dur}, ease: "sine.out" }, 0);`].join("\n"),
    push: { anchor: [58, 34], rate: 0.036 }, cues: [["rasp", 0.15, 0.85]] };
});
shot("s21", cut(19), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "front", expression: "worried", look: [0, 0.2] });
  return { svg: `${H1.hall(p, { dark: 0.84 })}${near(m, "DARK", 1.85, 960, 110)}`, vb: vb(560, 220, 800),
    js: m.act().idle(0, s.dur).express("scared", 0.7).look(0.6, 0.1, 1.4).look(0, 0.2, 2.2).js(),
    push: { anchor: [50, 44], rate: 0.036 } };
});
shot("s22", cut(20), (s) => {
  // แก้วคอพับ ปากไม่ขยับ: "ไม่ต้องทักก็ได้ค่ะ"
  const p = s.id, k = P.kaew({ id: `${p}k`, view: "front", pose: "tilt3", pale: true, expression: "neutral", dread: 5 });
  return { svg: `${H1.hall(p, { dark: 0.86 })}${F.creamGlow(p, 960, 390, 560, 440, 0.26)}<g style="filter:brightness(.78) saturate(.56)">${near(k, "", 1.62, 800, -110)}</g>`, vb: vb(480, 130, 960),
    js: "", push: { anchor: [50, 36], rate: 0.038 }, cues: [["rasp", 0.1, 0.82]] };
});
shot("s23", cut(21), (s) => {
  // "กฎของคุณ" → คอพับชิดจอ
  const p = s.id, k = P.kaew({ id: `${p}k`, view: "front", pose: "tilt3", pale: true, expression: "neutral", dread: 5 });
  return { svg: `${H1.hall(p, { dark: 0.88 })}${F.creamGlow(p, 960, 390, 500, 420, 0.24)}<g style="filter:brightness(.76) saturate(.52)">${near(k, "", 1.76, 780, -155)}</g>`, vb: vb(560, 170, 800),
    js: "", push: { anchor: [50, 38], rate: 0.04 } };
});
shot("s23b", at2(21), (s) => {
  // "มันไม่เคยกันฉันได้ตั้งแต่คืนแรกแล้ว" → เงาสีขาวเย็นพุ่งเข้าบังไฟฉายจนมืดสนิท
  const p = s.id, m = tired({ id: `${p}g`, view: "front", expression: "shocked", look: [0, 0] }), tOut = f1(rel(s, L(21).end) + 0.55);
  return { svg: `${H1.hall(p, { dark: 0.84 })}${near(m, "DARK", 1.75, 960, 110)}${X.haze(p, 6, 540, 560, { cold: true })}${F.cover(`${p}-bk`, "#000")}`, vb: vb(380, 100, 1160),
    js: [m.act().idle(0, tOut).js(), X.hazeJs(p, tOut, 6, 420, 0.5), `tl.to("#${p}-bk", { opacity: 1, duration: 0.22, ease: "power3.in" }, ${tOut});`].join("\n"),
    push: { anchor: [50, 34], rate: 0.042 }, cues: [["torch", tOut, 1.15]] };
});

// ---------- 02:20 ล้มตกบันได แสนสี่เกลื่อนพื้น → ร้องเจ็ดนาที 02:20–02:27 ----------
shot("s24", cut(22), (s) => {
  const p = s.id, up = 1.35, c = card(p, "คืนวันพระที่ 9", "02:20", { rot: -1 });
  return withCard({ svg: `${F.scatteredCash(p)}${F.cover(`${p}-bk`, "#000", 1)}`, vb: vb(120, 130, 1680),
    js: `tl.to("#${p}-bk", { opacity: .18, duration: 0.55, ease: "power1.out" }, ${up}); tl.fromTo("#${p}-tb", { opacity: .2 }, { opacity: 1, duration: 0.08, yoyo: true, repeat: 3 }, ${up});`,
    push: { anchor: [50, 66], rate: 0.028 }, cues: [["boom", 0.08, 1.25], ["thud", 0.22], ["thud", 0.42, 0.85], ["thud", 0.62, 0.98], ["thud", 0.9, 1.25], ["cash", 1.15, 0.75]] }, c, 0.12, 0.4);
});
const WOKE = [2, 3, 4, 6, 7, 9, 10], OFF = S.HOUSES.filter((n) => !WOKE.includes(n));
shot("s25", cut(23), (s) => {
  const p = s.id, t0 = 0.45, seq = [3, 6, 2, 9, 4, 7, 10].map((n, i) => [n, t0 + i * 0.22]);
  return { svg: F.lockedGateOut(p, OFF),
    js: [F.lightsOn(p, seq), `tl.fromTo("#${p}-hc", { opacity: 1, scale: 1, svgOrigin: "960 560" }, { opacity: .12, scale: .55, y: -38, duration: 1.8, ease: "power1.inOut" }, ${f1(Math.max(0.9, s.dur - 2.0))});`].join("\n"),
    push: { anchor: [50, 52], rate: 0.026 }, cues: seq.map(([, t], i) => ["switch", t, 0.7 + (i % 3) * 0.1]) };
});
shot("s26", cut(24), (s) => {
  const p = s.id, tm = Array.from({ length: 8 }, (_, i) => I.note(`${p}-t${i}`, { head: "ผมเรียก", text: `02:2${i}`, x: 900, y: 190, size: 190, w: 700, rot: -1.5 })), at = tm.map((_, i) => f1(0.1 + i * 0.2));
  return { svg: F.scatteredCash(p), vb: vb(340, 440, 1180), css: `${tm.map((n) => n.css).join("\n")}\n[id^="${p}-t"] .in { transform: rotate(-1.5deg); }`, over: tm.map((n, i) => `<div id="${p}-h${i}" style="opacity:${i ? 0 : 1}">${n.html}</div>`).join(""), js: at.slice(1).map((t, i) => `tl.set("#${p}-h${i}", { opacity: 0 }, ${t}); tl.set("#${p}-h${i + 1}", { opacity: 1 }, ${t});`).join("\n"), push: { anchor: [48, 66] }, cues: at.slice(1).map((t) => ["click", t, 1.1]) };
});
shot("s27", cut(25), (s) => {
  const p = s.id, t0 = 0.25, seq = [10, 9, 7, 6, 4, 3, 2].map((n, i) => [n, t0 + i * 0.18]);
  return { svg: S.soi(p, { live: true, dark: OFF }), js: S.lightsOut(p, seq), push: { anchor: [50, 56], rate: 0.028 }, cues: [["boom", t0], ...seq.map(([, t], i) => ["switch", t, 0.6 + i * 0.06])] };
});
shot("s28", cut(26), (s) => {
  const p = s.id, at = [0.22, 0.86, 1.5], x = [640, 420, 200, 0];
  return { svg: `${F.scatteredCash(p)}<g id="${p}-wk"><g transform="translate(150 60) scale(.9)" style="filter:brightness(.86) saturate(.75)">${F.kaewFeet(p)}</g></g>`,
    js: [`tl.set("#${p}-wk", { x: ${x[0]} }, 0);`, ...at.map((t, i) => `tl.to("#${p}-wk", { x: ${x[i + 1]}, duration: 0.34, ease: "power2.inOut" }, ${t}); tl.to("#${p}-wk", { y: -14, duration: 0.17, ease: "sine.out", yoyo: true, repeat: 1 }, ${t});`)].join("\n"),
    push: { anchor: [46, 66], rate: 0.028 }, cues: [["sandal", 0.42, 0.82], ["drag", 0.66, 0.74], ["sandal", 1.06, 0.96], ["drag", 1.32, 0.88], ["sandal", 1.72, 1.12]] };
});
shot("s29", cut(27), (s) => {
  // "อยู่นี่ค่ะ" → แขนเปลือยซีดชื้นของแก้วเอื้อมลงมาเหนือเงินที่เกลื่อนพื้น กลีบดอกแก้วช้ำร่วงลงบนธนบัตร แล้วตัดมืดเย็นเฉียบ
  const p = s.id, n = 12, tHand = 0.25, paleHand = I.takeHand(`${p}-kh`, 910, 620, { skin: "#CFC6C0", line: "#6E6466", bare: true, k: 1.08 });
  return { svg: `${F.scatteredCash(p)}${paleHand}${petals(p, n, 520, 420, 920, 1.65)}${F.cover(`${p}-bk`, "#05070E")}`, vb: vb(240, 240, 1440),
    js: [`tl.fromTo("#${p}-kh", { x: 640, y: -260 }, { x: 0, y: 0, duration: 0.75, ease: "power2.out" }, ${tHand});`, petalsJs(p, n, 0.1, 440, 1.9), `tl.to("#${p}-bk", { opacity: 1, duration: 0.85, ease: "power1.in" }, ${f1(s.dur - 0.9)});`].join("\n"),
    push: { anchor: [50, 62], rate: 0.034 }, cues: [["rasp", 0.15, 0.72]] };
});

// ---------- วันพระถัดมา: รปภ.คนใหม่, สมุดหมึกแดงละลาย, ป้าติ๋มรีบปิดสมุดทิ้ง & กระซิบกฏข้อ 1 ----------
shot("s30", cut(28), (s) => {
  const p = s.id, m = P.newGuard({ id: `${p}g`, view: "front", expression: "neutral", look: [0, 0.9] });
  return withCard({ svg: `${F.boothNight(p, m)}${F.cover(`${p}-bk`, "#05070E", 1)}`, vb: vb(600, 150, 1240), js: `${m.act().idle(0, s.dur).js()}\ntl.to("#${p}-bk", { opacity: 0, duration: 0.45, ease: "power1.out" }, 0);`, push: { anchor: [64, 44] } }, card(s.id, "คืนวันพระถัดมา", "02:00"), 0.45);
});
shot("s31", cut(29), (s) => ({ svg: F.dissolvedLogbook(s.id), vb: vb(240, 60, 1440), js: "", push: { anchor: [50, 50], rate: 0.03 }, cues: [["flip", 0.08, 0.65]] }));
const CREW = [["uncle", 290, 0.92, "right45", [0.3, 1], "scared"], ["granny", 505, 0.9, "right45", [0.2, 1], "sad"], ["ponytail", 1440, 0.92, "left45", [-0.3, 1], "scared"], ["chubby", 1660, 0.94, "left45", [0.6, 0.6], "worried"], ["auntie", 740, 0.96, "right45", [0.5, 1], "scared"], ["beard", 1200, 0.94, "left45", [-0.4, 1], "worried"], ["bob", 968, 0.92, "front", [0, 1], "sad"]];
const crowd = (p) => CREW.map(([who, x, k, view, look, expression], i) => ({ x, k, m: P.resident(who, { id: `${p}r${i}`, view, look, expression, shadow: false }) }));
const dayTable = (p, cast) => `<g style="filter:brightness(.82) saturate(.62)">${S.boothOut(p, { day: true })}</g>${cast.map(({ x, k, m }, i) => `<g id="${p}-c${i}" style="filter:saturate(.68)">${place(x - 400 * k, 246, k, m.svg)}</g>`).join("")}${F.bookTable()}`;
shot("s31b", at2(29), (s) => {
  const p = s.id, cast = crowd(p);
  return { svg: dayTable(p, cast), vb: vb(150, 130, 1620), js: cast.map(({ m }, i) => m.act().idle(0, s.dur).look([-0.8, 0.8, -0.8, 0.9, -0.9, 0.7, 0.9][i], 0.75, f1(0.6 + i * 0.14), 0.3).js()).join("\n"), push: { anchor: [50, 50] }, cues: [["birds", 0]] };
});
shot("s32", cut(30), (s) => {
  const p = s.id, tSlam = rel(s, at2(30)) + 0.35;
  const timHand = I.takeHand(`${p}-th`, 1080, 560, { skin: P.SKIN.auntie, sleeve: "#9A4A3E", k: 1.05 });
  return { svg: `${F.dissolvedLogbook(p)}${timHand}<g id="${p}-cov" opacity="0">${I.cover()}</g>`, vb: vb(240, 60, 1440),
    js: `tl.fromTo("#${p}-th", { x: 760, y: 180 }, { x: 0, y: 0, duration: 0.42, ease: "power2.out" }, ${f1(Math.max(0.1, tSlam - 0.5))}); tl.set("#${p}-th", { opacity: 0 }, ${f1(tSlam)}); tl.fromTo("#${p}-cov", { opacity: 0, scale: 1.06, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.14, ease: "power3.in" }, ${f1(tSlam)}); tl.to("#${p}-cov", { y: 420, duration: 0.55, ease: "power2.in" }, ${f1(tSlam + 0.45)});`,
    push: { anchor: [50, 50] }, cues: [["bang", f1(tSlam + 0.04), 1.1], ["cloth", f1(tSlam + 0.45), 0.75]] };
});
shot("s33", cut(31), (s) => {
  const p = s.id, t = P.tim({ id: `${p}t`, view: "left45", pose: "coverMouth", expression: "worried", look: [-0.7, 0.1] }), g = P.newGuard({ id: `${p}g`, view: "right45", expression: "neutral", look: [0.5, 0.2] });
  return { svg: S.boothOut(p, { day: true }) + place(330, 160, 0.95, g.svg) + place(890, 176, 0.95, t.svg), vb: vb(330, 90, 1240), js: [talk(t.act().idle(0, s.dur), s, 31).look(-0.2, 0.2, f1(rel(s, L(31).end) + 0.1)).js(), g.act().idle(0, s.dur).express("worried", 0.9).look(0.2, 0.9, f1(rel(s, L(31).end) + 0.15)).js()].join("\n"), push: { anchor: [52, 34] }, cues: [["whisper", 0.2, 0.8]] };
});

// ---------- 02:30 เงาสะท้อนคู่บนกระจกในป้อม: ปราบ + แก้ว ยืนคอเอียงข้างหลัง รปภ.คนใหม่ ----------
shot("s34", cut(32), (s) => {
  const p = s.id, m = P.newGuard({ id: `${p}g`, view: "left45", expression: "neutral", look: [-0.6, 0.2] }), t = 0.75;
  return { svg: `${X.boothCctv(p, m, "860 236 1040 567", { petals: true, time: "02:30", behind: F.doubleGhostReflect(p, { prapOp: 0.74, kaewOp: 0.78 }), night: X.nightTags(p, [10]) })}<g id="${p}-gl" opacity="0"><rect x="170" y="44" width="1580" height="862" fill="#BFF5D8" opacity=".14"/>${[150, 330, 420, 600, 760].map((y, i) => `<rect x="170" y="${y}" width="1580" height="${[14, 34, 10, 46, 20][i]}" fill="#DFFFEE" opacity="${[0.5, 0.25, 0.6, 0.2, 0.4][i]}"/>`).join("")}</g>`, res: 1.7,
    js: `${m.act().idle(0, s.dur).look(-0.2, 0.4, f1(t + 0.5)).js()}\ntl.set(["#${p}-pref", "#${p}-kref"], { opacity: 0 }, 0); tl.set("#${p}-gl", { opacity: 1 }, ${f1(t - 0.08)}); tl.fromTo("#${p}-gl", { y: -30 }, { y: 40, duration: 0.16, ease: "none", immediateRender: false }, ${f1(t - 0.08)}); tl.set("#${p}-gl", { opacity: 0 }, ${f1(t + 0.08)}); tl.to("#${p}-pref", { opacity: .82, duration: 0.3 }, ${t}); tl.to("#${p}-kref", { opacity: .86, duration: 0.3 }, ${f1(t + 0.12)});`,
    push: { anchor: [56, 46], rate: 0.028 }, cues: [["sandal", 0.18, 0.65], ["drag", 0.48, 0.62], ["click", t, 1.0], ["shoe", 1.1, 0.6], ["drag", 1.45, 0.58], ["hum", f1(t + 0.05), 0.85]] };
});
shot("s35", cut(33), (s) => {
  const p = s.id, m = P.newGuard({ id: `${p}g`, view: "left45", expression: "worried", look: [-0.3, 0.1] });
  return { svg: X.boothCctv(p, m, "1140 344 600 328", { time: "02:30", behind: F.doubleGhostReflect(p, { prapOp: 0.94, kaewOp: 0.90 }), night: X.nightTags(p, [10]) }), res: 2.6,
    js: m.act().idle(0, s.dur).express("scared", 0.3).js(), push: { anchor: [42, 46], rate: 0.036 } };
});
shot("s36", cut(34), (s) => {
  const p = s.id, m = P.newGuard({ id: `${p}g`, view: "left45", expression: "scared", look: [0.1, 0.05] });
  return { svg: X.boothCctv(p, m, "1205 354 520 284", { time: "02:30", behind: F.doubleGhostReflect(p, { prapOp: 0.98, kaewOp: 0.98 }), night: X.nightTags(p, [10]) }), res: 2.9,
    js: m.act().idle(0, s.dur).express("shocked", 0.4).js(), push: { anchor: [56, 46], rate: 0.04 }, cues: [["rasp", 0.18, 0.78]] };
});

// ---------- ซอยตอนตีสอง มุมเดียวกับช็อตแรกของเรื่อง + เสียงลากขาหนึ่งก้าวในความมืด ----------
shot("s37", cut(35), (s) => {
  const p = s.id, seq = [12, 11, 10, 9, 8, 7, 6, 5, 3, 2], t0 = 0.35, st = f1((s.dur - 0.75) / 9), at = seq.map((n, i) => [n, f1(t0 + i * st)]);
  return { svg: S.soi(p, { live: true, mistN: 7 }) + X.haze(p, 5, 700, 480, { cold: true }), js: [S.mistJs(p, s.dur, 7, 420), X.hazeJs(p, s.dur, 5, 260, 0.45), S.lightsOut(p, at)].join("\n"), push: { anchor: [38, 60] }, cues: [["boom", t0, 0.8], ...at.map(([, t], i) => ["switch", t, 0.5 + i * 0.05])] };
});
shot("s38", cut(36), (s) => {
  const p = s.id, t = f1(rel(s, L(36).end) + 0.75);
  return { svg: `${S.soi(p, { live: true, dark: S.HOUSES.filter((n) => n !== 4) })}${F.cover(`${p}-bk`, "#000")}`, vb: vb(1130, 270, 760),
    js: `${S.lightsOut(p, [[4, t]])} tl.set("#${p}-bk", { opacity: .7 }, ${t}); tl.to("#${p}-bk", { opacity: 1, duration: 0.25, ease: "none" }, ${f1(t + 0.04)});`,
    push: { anchor: [52, 46], rate: 0.03 }, cues: [["boom", t], ["switch", t, 0.7], ["drag", f1(t + 1.15), 1.1]] };
});

for (const id of ["s03", "s25", "s28"]) SH.find((x) => x.id === id).clear = true;
await buildEpisode({
  root: ROOT, title: "รปภ.กะดึก ตอนที่ 5: ช่วยขานหน่อย", lines: LN, shots: SH, captions: CAPS,
  watermark: "รปภ.กะดึก",
  audio: (sh) => { const at = (id) => sh.find((s) => s.id === id).start; return {
    bed: [
      ["night", 0, at("s05")],
      ["lair", at("s06"), at("s08")],
      ["night", at("s08"), at("s14")],
      ["lair", at("s14"), at("s17")],
      ["lair", at("s25"), at("s27")],
      ["night", at("s30"), at("s31b")],
      ["day", at("s31b"), at("s34")],
      ["lair", at("s34"), at("s36")],
      ["night", at("s37"), f1(L(36).end + 0.7)],
    ],
  }; },
});
