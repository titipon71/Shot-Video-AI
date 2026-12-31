// รปภ.กะดึก ตอนที่ 5: ช่วยขานหน่อย (v2 เวอร์ชันหลอน — โทนมืด หมอก 3 ชั้น เป้ดำหอบเงิน และมุมกล้องหลอนเฉพาะตอน 5)
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readLines, buildEpisode } from "../../kit/episode.mjs";
import { kit, f1, S, I, P, place, vb } from "../../kit/shots.mjs";
import * as X from "../../kit/extras.mjs";
import * as H1 from "../../kit/house1.mjs";
import * as F from "../../kit/finale.mjs";
import * as H from "../../kit/ep05-horror.mjs";
import { jumpScare } from "../../kit/jump-scare.mjs";
import { readFileSync, writeFileSync } from "node:fs";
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
const mild = (p, o) => ({ ...o, svg: H.mildGrade(p, o.svg) });

// ---------- วันพระที่เก้า: ขาดสี่หมื่น เฮียชัยกับลูกน้องมารอแล้ว (โทนหม่นเบาๆ ปูเข้าไคลแมกซ์) ----------
shot("s01", 0, (s) => withCard(mild(s.id, wallTalk(s, { bags: true, expression: "tired", look: [0, 0.8] }, (a) => a.look(-0.6, 0.7, 0.9))), card(s.id, "คืนวันพระที่ 9", "01:30"), 0.3));
shot("s02", at2(1), (s) => {
  const p = s.id, t0 = 0.05, c = card(p, "ยังขาดอีก", "40,000", { x: 96, y: 60, rot: -1 });
  return withCard({ svg: H.mildGrade(p, I.moneyDesk(p, 7)), vb: vb(-150, -70, 1980), js: Array.from({ length: 7 }, (_, i) => `tl.fromTo("#${p}-m${i}", { opacity: 0, y: -50 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.in" }, ${f1(t0 + i * 0.1)});`).join("\n"), push: { anchor: [52, 50] }, cues: [["cash", 0.1]] }, c, 0.95, 0.7);
});
shot("s03", cut(2), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "left45", expression: "worried", look: [-0.8, 0.1] });
  return { svg: H.mildGrade(p, F.carGate(p, m, { thugs: true })), vb: vb(30, 170, 1860), js: `${m.act().idle(0, s.dur).js()}\ntl.fromTo("#${p}-lt", { opacity: .86 }, { opacity: 1, duration: 0.09, repeat: ${Math.floor(s.dur / 0.18) * 2 - 1}, yoyo: true, ease: "sine.inOut" }, 0); tl.fromTo("#${p}-car", { y: 0 }, { y: 1.6, duration: 0.06, repeat: ${Math.floor(s.dur / 0.12) * 2 - 1}, yoyo: true, ease: "none" }, 0); tl.fromTo("#${p}-men", { x: -45, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55, ease: "power2.out" }, 0.35);`, push: { anchor: [56, 58], rate: 0.03 }, cues: [["engine", 0], ["door", 0.35, 0.9]] };
});
shot("s04", f1(L(2).start + 1.45), (s) => {
  const p = s.id, b = wallTalk(s, { bags: true, view: "left45", expression: "scared", look: [-0.8, 0] }, (a) => a.look(-0.2, 0.9, 1.05));
  return { ...b, svg: H.mildGrade(p, b.svg + F.headlight(p)), js: `${b.js}\ntl.fromTo("#${p}-hl", { x: -1500 }, { x: 0, duration: 0.45, ease: "power2.out" }, 0); tl.to("#${p}-hl", { x: -14, duration: 0.09, repeat: 11, yoyo: true, ease: "sine.inOut" }, 0.5);`, cues: [["engine", 0, 0.7]] };
});
shot("s05", cut(3), (s) => {
  const p = s.id, first = I.sheet(`${p}a`, { head: "คืนวันพระที่ 9", date: "" });
  return { svg: H.mildGrade(p, `${I.targetTable(p, [1, 2, 3, 4, 5, 6, 7])}<g id="${p}-lf">${first}</g>${I.penHand(`${p}-h`, 1210, 560, I.RED)}`), vb: vb(400, 100, 1150), js: `tl.fromTo("#${p}-lf", { scaleX: 1, transformOrigin: "0% 50%" }, { scaleX: 0, duration: 0.26, ease: "power2.in" }, 0.25); tl.set("#${p}-lf", { opacity: 0 }, 0.52); tl.set("#${p}-h", { x: 700, y: 420 }, 0); tl.to("#${p}-h", { x: 0, y: 0, duration: 0.5, ease: "power2.out" }, ${rel(s, at2(3))}); tl.to("#${p}-h", { x: 30, y: 60, duration: 0.9, ease: "sine.inOut" }, ${f1(rel(s, at2(3)) + 0.6)});`, push: { anchor: [58, 60] }, cues: [["flip", 0.25, 1.2]] };
});
shot("s06", cut(4), (s) => {
  const p = s.id, t = rel(s, at2(4));
  return { svg: H.mildGrade(p, `${I.targetTable(p, [1, 2, 3, 4, 5, 6, 7])}${F.ninth(p)}${I.penHand(`${p}-h`, 1290, 800, I.RED)}`), vb: vb(980, 600, 640), js: `tl.fromTo("#${p}-nine", { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "sine.inOut" }, ${f1(t - 0.15)}); tl.fromTo("#${p}-h", { x: -30, y: -40 }, { x: 0, y: 0, duration: ${f1(t - 0.1)}, ease: "power1.out" }, 0); tl.to("#${p}-h", { x: 330, y: 200, duration: 0.45, ease: "power3.out" }, ${t});`, push: { anchor: [50, 54], rate: 0.03 } };
});
// ---------- ช่องที่ 9: เลขที่ 1 → ขีดฆ่าทิ้ง ตบสมุดปิด (ช็อตเดียวต่อเนื่องไม่ดีดออก) ----------
shot("s07", cut(5), (s) => {
  const p = s.id, t08 = rel(s, cut(6)), tSlam = rel(s, at2(6));
  const slash = `<path id="${p}-x1" pathLength="1" d="M 430 820 Q 950 560 1510 310" fill="none" stroke="${I.RED}" stroke-width="28" stroke-linecap="round" stroke-dasharray="1 2" stroke-dashoffset="1.1"/><path id="${p}-x2" pathLength="1" d="M 450 320 Q 970 570 1480 830" fill="none" stroke="${I.RED}" stroke-width="26" stroke-linecap="round" stroke-dasharray="1 2" stroke-dashoffset="1.1"/>`;
  return withCard({
    svg: H.mildGrade(p, `${F.nineClose(p)}${slash}${I.penHand(`${p}-h`, 440, 810, I.RED)}<g id="${p}-cov" opacity="0">${I.cover()}</g>`),
    vb: vb(140, 80, 1640),
    js: [
      `tl.set("#${p}-h", { x: -720, y: 420 }, 0);`,
      `tl.fromTo("#${p}-gw", { opacity: .35 }, { opacity: .82, duration: ${f1(t08)}, ease: "sine.inOut" }, 0);`,
      `tl.to("#${p}-n", { opacity: 0, duration: 0.16, ease: "power1.in" }, ${t08});`,
      `tl.to("#${p}-h", { x: 0, y: 0, duration: 0.16, ease: "power2.out" }, ${t08});`,
      `tl.to("#${p}-x1", { strokeDashoffset: 0, duration: 0.26, ease: "power2.inOut" }, ${f1(t08 + 0.16)}); tl.to("#${p}-h", { x: 1050, y: -500, duration: 0.26, ease: "power2.inOut" }, ${f1(t08 + 0.16)});`,
      `tl.to("#${p}-h", { x: 10, y: -490, duration: 0.14, ease: "power1.inOut" }, ${f1(t08 + 0.46)}); tl.to("#${p}-x2", { strokeDashoffset: 0, duration: 0.24, ease: "power2.inOut" }, ${f1(t08 + 0.62)}); tl.to("#${p}-h", { x: 1040, y: 20, duration: 0.24, ease: "power2.inOut" }, ${f1(t08 + 0.62)});`,
      `tl.set("#${p}-h", { opacity: 0 }, ${f1(tSlam + 0.15)}); tl.fromTo("#${p}-cov", { opacity: 0, scale: 1.08, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.12, ease: "power3.in" }, ${f1(tSlam + 0.15)});`,
    ].join("\n"),
    push: { anchor: [50, 52], rate: 0.026 },
    cues: [["penslash", f1(t08 + 0.16), 1.1], ["penslash", f1(t08 + 0.62), 1.1], ["bang", f1(tSlam + 0.25), 1.15]],
  }, card(p, "ช่องที่ 9", "เลขที่ 1", { x: 110, y: 86, rot: -1.5 }), 0.25, 0.5);
});
shot("s09", cut(7), (s) => {
  const p = s.id, c = card(p, "หอบหนี", "140,000", { x: 1120, y: 74, rot: 1.5 });
  return withCard({ svg: H.mildGrade(p, H.tintCashPack(p, F.packCash(p)) + I.penHand(`${p}-h`, 1180, 520, null)),
    js: [`tl.fromTo("#${p}-h", { x: 460, y: 120 }, { x: 0, y: 0, duration: 0.24, ease: "power2.out" }, 0.04); tl.to("#${p}-h", { x: -420, y: -130, duration: 0.42, ease: "power2.in" }, 0.34); tl.to("#${p}-h", { x: 60, y: 140, duration: 0.24, ease: "power2.out" }, 0.8); tl.to("#${p}-h", { x: -420, y: -160, duration: 0.44, ease: "power2.in" }, 1.08);`,
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => `tl.to("#${p}-b${i}", { x: -480, y: ${-120 - (i % 3) * 40}, scale: .35, opacity: 0, duration: 0.36, ease: "power2.in" }, ${f1(0.36 + (i < 4 ? i * 0.07 : 0.72 + (i - 4) * 0.08))});`)].join("\n"),
    push: { anchor: [46, 48], rate: 0.03 }, cues: [["cash", 0.32, 1.1], ["cloth", 0.95, 0.9]] }, c, 0.65, 0.6);
});

// ---------- ไคลแมกซ์โทนหลอนเต็มรูปแบบ (s10–s30): หมอก 3 ชั้น + เป้ดำหอบเงิน + แสงหลอน ----------
shot("s10", cut(8), (s) => ({
  ...H.shotS10(s.id, s.dur, tired),
  push: { anchor: [50, 48], rate: 0.032 },
  cues: [["bang", 0.05, 1.0], ["run", 0.25, 0.9], ["run", 0.6, 0.85], ["run", 0.95, 0.78], ["run", 1.32, 0.7], ["run", 1.7, 0.62], ["run", 2.1, 0.55]],
}));
shot("s11", cut(9), (s) => ({
  ...H.shotS11(s.id, s.dur, tired),
  push: { anchor: [50, 50], rate: 0.028 },
  cues: [["run", 0.12, 0.75], ["run", 0.52, 0.7], ["run", 0.94, 0.65], ["run", 1.38, 0.6], ["run", 1.85, 0.55]],
}));
shot("s12", cut(10), (s) => ({
  ...H.shotS12(s.id, s.dur, tired),
  push: { anchor: [50, 34], rate: 0.032 },
  cues: [["breath", 0.4, 0.85], ["breath", 1.25, 0.8]],
}));
shot("s13", cut(11), (s) => {
  const tIn = rel(s, at2(11));
  return {
    ...H.shotS13(s.id, s.dur),
    push: { anchor: [54, 56], rate: 0.03 },
    cues: [["run", 0.12, 0.85], ["run", 0.48, 0.8], ["gate", f1(tIn + 0.55), 0.95]],
  };
});
shot("s14", cut(12), (s) => {
  const p = s.id, tLock = rel(s, at2(12)) + 0.28;
  return {
    svg: `${H.darkGrade(p, `<g id="${p}-jolt">${F.padlockSnap(p)}</g>`, { brightness: 0.72, saturate: 0.48 })}${H.fogLayer(p, "mid", { opacity: 0.50, y: 120, x: -80 })}${H.fogLayer(p, "front", { opacity: 0.42, y: 240, x: 40 })}`,
    vb: vb(340, 120, 1240),
    js: [
      `tl.fromTo("#${p}-fog-mid", { x: -80 }, { x: 140, duration: ${f1(s.dur)}, ease: "none" }, 0);`,
      `tl.fromTo("#${p}-fog-front", { x: 40 }, { x: -200, duration: ${f1(s.dur)}, ease: "none" }, 0);`,
      `tl.set("#${p}-shk", { y: -64 }, 0); tl.to("#${p}-shk", { y: 0, duration: 0.09, ease: "power3.in" }, ${f1(tLock)});`,
      `tl.to("#${p}-jolt", { y: 7, duration: 0.05, ease: "power2.out" }, ${f1(tLock + 0.08)}); tl.to("#${p}-jolt", { y: 0, duration: 0.14, ease: "power2.out" }, ${f1(tLock + 0.13)});`,
    ].join("\n"),
    push: { anchor: [50, 56], rate: 0.034 },
    cues: [["lock", f1(tLock + 0.04), 1.3]],
  };
});
shot("s15", cut(13), (s) => {
  const p = s.id, w = [8, -7, 5, -4, 2.5, -1.5, 0];
  return {
    svg: H.darkGrade(p, `${I.keys(p, { split: true })}${F.cover(`${p}-dk`, "#04060F", 0.56)}${X.beam(p, 460, 0.90)}`, { brightness: 0.80, saturate: 0.52, heavy: true }),
    vb: vb(440, 120, 1140),
    js: [
      `tl.set("#${p}-wk", { opacity: 0 }, 0); tl.set("#${p}-beam", { x: 960, y: 500 }, 0); tl.set("#${p}-ring", { svgOrigin: "960 330", rotation: 0 }, 0);`,
      ...w.map((r, i) => `tl.to("#${p}-ring", { rotation: ${r}, duration: 0.22, ease: "sine.inOut" }, ${f1(0.1 + i * 0.22)});`),
      H.flickerJs(`#${p}-beam`, [0.65]),
    ].join("\n"),
    push: { anchor: [50, 52], rate: 0.032 },
    cues: [["keys", 0.1, 0.9]],
  };
});

// ---------- ส่องไฟฉายเจอของในบ้านเลขที่ 1 → วนกลับมาที่เดิม ----------
shot("s16", cut(14), (s) => {
  const p = s.id, tBox = rel(s, at2(14, 1));
  return {
    svg: H.darkGrade(p, H1.hall(p, { dark: 0.78 }) + X.beam(p, 430, 0.95), { brightness: 0.78, saturate: 0.48, heavy: true }),
    vb: vb(180, 120, 1520),
    js: [
      `tl.set("#${p}-beam", { opacity: 0 }, 0); tl.set("#${p}-beam", { opacity: 1 }, 0.2); tl.fromTo("#${p}-beam", { x: 420, y: 520 }, { x: 740, y: 780, duration: ${f1(Math.max(0.7, tBox))}, ease: "power2.inOut" }, 0.22); tl.to("#${p}-beam", { x: 670, y: 420, duration: 0.8, ease: "power2.inOut" }, ${f1(tBox + 0.35)});`,
      H.flickerJs(`#${p}-beam`, [f1(Math.max(0.55, tBox))]),
    ].join("\n"),
    push: { anchor: [42, 56] },
    cues: [["torch", 0.2]],
  };
});
shot("s16b", at2(14, 2), (s) => {
  const p = s.id;
  return {
    svg: H.darkGrade(p, H1.ruleNote(p) + X.beam(p, 560, 0.88), { brightness: 0.82, saturate: 0.56, heavy: true }),
    vb: vb(300, 100, 1460),
    js: `tl.fromTo("#${p}-beam", { x: 760, y: 380 }, { x: 960, y: 520, duration: ${s.dur}, ease: "sine.inOut" }, 0);`,
    push: { anchor: [50, 50], rate: 0.032 },
  };
});
shot("s17", cut(15), (s) => {
  const tBeat = rel(s, at2(15));
  return {
    ...H.shotS17(s.id, s.dur, tBeat),
    push: { anchor: [44, 68], rate: 0.036 },
    cues: [["boom", f1(tBeat + 0.05), 1.15]],
  };
});
shot("s18", cut(16), (s) => ({
  ...H.shotS18(s.id, s.dur, tired),
  push: { anchor: [50, 34], rate: 0.032 },
  cues: [["breath", 0.35, 0.75]],
}));

// ---------- เสียงลากขาชิดหลัง → หอมไหมคะ (ช็อตเดียวต่อเนื่องเงาเผยเป็นแก้ว) → กัดฟันไม่ทัก → กฎไม่เคยกันฉันได้ ----------
shot("s19", cut(17), (s) => {
  const t20 = rel(s, cut(18));
  return {
    ...H.shotS19(s.id, s.dur, tired, t20),
    push: { anchor: [56, 36], rate: 0.028 },
    cues: [["sandal", 0.12, 0.85], ["drag", 0.44, 0.78], ["sandal", 0.88, 1.15], ["drag", 1.2, 1.0], ["rasp", f1(t20 + 0.15), 0.85]],
  };
});
shot("s21", cut(19), (s) => ({
  ...H.shotS21(s.id, s.dur, tired),
  push: { anchor: [50, 44], rate: 0.036 },
}));
shot("s22", cut(20), (s) => ({
  ...H.shotKaewClose(s.id, s.dur, { scale: 1.62, x: 800, y: -110, vb: "480 190 960 540", grinReveal: { at: rel(s, L(20).start), duration: 0.5 } }),
  push: { anchor: [50, 38], rate: 0.052 },
  cues: [["rasp", 0.1, 0.82]],
}));
shot("s23b", at2(21), (s) => {
  const tOut = f1(rel(s, L(21).end) + 0.55);
  return {
    ...H.shotS23b(s.id, s.dur, tired, tOut),
    push: { anchor: [50, 34], rate: 0.042 },
    cues: [["torch", tOut, 1.15]],
  };
});

// ---------- 02:20 ล้มตกบันได แสนสี่เกลื่อนพื้น → ร้องเจ็ดนาที 02:20–02:27 ----------
shot("s24", cut(22), (s) => {
  const p = s.id, up = 1.35, c = card(p, "คืนวันพระที่ 9", "02:20", { rot: -1 });
  return withCard({
    svg: `${H.darkGrade(p, H.tintCashPack(p, F.scatteredCash(p), true), { brightness: 0.72, saturate: 0.48, heavy: true })}${F.cover(`${p}-bk`, "#000", 1)}`,
    vb: vb(120, 130, 1680),
    js: `tl.to("#${p}-bk", { opacity: .18, duration: 0.55, ease: "power1.out" }, ${up}); tl.fromTo("#${p}-tb", { opacity: .2 }, { opacity: 1, duration: 0.08, yoyo: true, repeat: 3 }, ${up});`,
    push: { anchor: [50, 66], rate: 0.028 },
    cues: [["boom", 0.08, 1.25], ["thud", 0.22], ["thud", 0.42, 0.85], ["thud", 0.62, 0.98], ["thud", 0.9, 1.25], ["cash", 1.15, 0.75]],
  }, c, 0.12, 0.4);
});
const WOKE = [2, 3, 4, 6, 7, 9, 10], OFF = S.HOUSES.filter((n) => !WOKE.includes(n));
shot("s25", cut(23), (s) => {
  const p = s.id, t0 = 0.45, seq = [3, 6, 2, 9, 4, 7, 10].map((n, i) => [n, t0 + i * 0.22]);
  return {
    svg: `${H.darkGrade(p, F.lockedGateOut(p, OFF), { brightness: 0.78, saturate: 0.56 })}${H.fogLayer(p, "mid", { opacity: 0.40, y: 120, x: -60 })}${H.fogLayer(p, "front", { opacity: 0.30, y: 240, x: 40 })}`,
    js: [
      F.lightsOn(p, seq),
      `tl.fromTo("#${p}-fog-mid", { x: -60 }, { x: 140, duration: ${f1(s.dur)}, ease: "none" }, 0);`,
      `tl.fromTo("#${p}-fog-front", { x: 40 }, { x: -200, duration: ${f1(s.dur)}, ease: "none" }, 0);`,
      `tl.fromTo("#${p}-hc", { opacity: 1, scale: 1, svgOrigin: "960 560" }, { opacity: .12, scale: .55, y: -38, duration: 1.8, ease: "power1.inOut" }, ${f1(Math.max(0.9, s.dur - 2.0))});`,
    ].join("\n"),
    push: { anchor: [50, 52], rate: 0.026 },
    cues: seq.map(([, t], i) => ["switch", t, 0.7 + (i % 3) * 0.1]),
  };
});
shot("s26", cut(24), (s) => {
  const p = s.id, tm = Array.from({ length: 8 }, (_, i) => I.note(`${p}-t${i}`, { head: "ผมเรียก", text: `02:2${i}`, x: 900, y: 190, size: 190, w: 700, rot: -1.5 })), at = tm.map((_, i) => f1(0.1 + i * 0.2));
  return {
    svg: H.darkGrade(p, H.tintCashPack(p, F.scatteredCash(p), true), { brightness: 0.70, saturate: 0.46, heavy: true }),
    vb: vb(340, 440, 1180),
    css: `${tm.map((n) => n.css).join("\n")}\n[id^="${p}-t"] .in { transform: rotate(-1.5deg); }`,
    over: tm.map((n, i) => `<div id="${p}-h${i}" style="opacity:${i ? 0 : 1}">${n.html}</div>`).join(""),
    js: [
      ...at.slice(1).map((t, i) => `tl.set("#${p}-h${i}", { opacity: 0 }, ${t}); tl.set("#${p}-h${i + 1}", { opacity: 1 }, ${t});`),
      H.flickerJs(`#${p}-tb`, [0.5, 1.35], { min: 0.45, max: 1 }),
    ].join("\n"),
    push: { anchor: [48, 66] },
    cues: at.slice(1).map((t) => ["click", t, 1.1]),
  };
});
shot("s27", cut(25), (s) => {
  const p = s.id, t0 = 0.25, seq = [10, 9, 7, 6, 4, 3, 2].map((n, i) => [n, t0 + i * 0.18]);
  return {
    svg: `${H.darkGrade(p, S.soi(p, { live: true, dark: OFF }), { brightness: 0.72, saturate: 0.50 })}${H.fogLayer(p, "mid", { opacity: 0.52, y: 70, x: -90 })}${H.fogLayer(p, "front", { opacity: 0.42, y: 200, x: 50 })}`,
    js: [
      S.lightsOut(p, seq),
      `tl.fromTo("#${p}-fog-mid", { x: -90 }, { x: 130, duration: ${f1(s.dur)}, ease: "none" }, 0);`,
      `tl.fromTo("#${p}-fog-front", { x: 50 }, { x: -190, duration: ${f1(s.dur)}, ease: "none" }, 0);`,
    ].join("\n"),
    push: { anchor: [50, 56], rate: 0.028 },
    cues: [["boom", t0], ...seq.map(([, t], i) => ["switch", t, 0.6 + i * 0.06])],
  };
});
shot("s28", cut(26), (s) => {
  const p = s.id, at = [0.22, 0.86, 1.5], x = [640, 420, 200, 0];
  return {
    svg: H.darkGrade(p, `${H.tintCashPack(p, F.scatteredCash(p), true)}<g id="${p}-wk"><g transform="translate(150 60) scale(.9)" style="filter:brightness(.86) saturate(.70)">${F.kaewFeet(p)}</g></g>`, { brightness: 0.72, saturate: 0.48, heavy: true }),
    js: [
      `tl.set("#${p}-wk", { x: ${x[0]} }, 0);`,
      ...at.map((t, i) => `tl.to("#${p}-wk", { x: ${x[i + 1]}, duration: 0.34, ease: "power2.inOut" }, ${t}); tl.to("#${p}-wk", { y: -14, duration: 0.17, ease: "sine.out", yoyo: true, repeat: 1 }, ${t});`),
      H.flickerJs(`#${p}-tb`, [0.95], { min: 0.42, max: 1 }),
    ].join("\n"),
    push: { anchor: [46, 66], rate: 0.028 },
    cues: [["sandal", 0.42, 0.82], ["drag", 0.66, 0.74], ["sandal", 1.06, 0.96], ["drag", 1.32, 0.88], ["sandal", 1.72, 1.12]],
  };
});
shot("s29", cut(27), (s) => {
  // "อยู่นี่ค่ะ" → แขนเปลือยซีดชื้นของแก้วเอื้อมลงมาเหนือเงินที่เกลื่อนพื้น กลีบดอกแก้วช้ำร่วงลงบนธนบัตร แล้วค้างสั้นๆ ก่อนตัดมืด
  const p = s.id, n = 12, tHand = 0.25, paleHand = I.takeHand(`${p}-kh`, 910, 620, { skin: "#CFC6C0", line: "#6E6466", bare: true, k: 1.08 });
  return {
    svg: `${H.darkGrade(p, `${H.tintCashPack(p, F.scatteredCash(p), true)}${paleHand}${petals(p, n, 520, 420, 920, 1.65)}`, { brightness: 0.74, saturate: 0.50, heavy: true })}${F.cover(`${p}-bk`, "#05070E")}`,
    vb: vb(240, 240, 1440),
    js: [`tl.fromTo("#${p}-kh", { x: 640, y: -260 }, { x: 0, y: 0, duration: 0.75, ease: "power2.out" }, ${tHand});`, petalsJs(p, n, 0.1, 440, 1.9), `tl.to("#${p}-bk", { opacity: 1, duration: 0.65, ease: "power2.in" }, ${f1(s.dur - 0.75)});`].join("\n"),
    push: { anchor: [50, 62], rate: 0.034 },
    cues: [["rasp", 0.15, 0.72]],
  };
});

// ---------- วันพระถัดมา: รปภ.คนใหม่, สมุดหมึกแดงละลาย, ป้าติ๋มรีบปิดสมุดทิ้ง & กระซิบกฏข้อ 1 ----------
shot("s30", cut(28), (s) => {
  const p = s.id, m = P.newGuard({ id: `${p}g`, view: "front", expression: "neutral", look: [0, 0.9] });
  return withCard({ svg: `${H.darkGrade(p, F.boothNight(p, m), { brightness: 0.80, saturate: 0.62 })}${F.cover(`${p}-bk`, "#05070E", 1)}`, vb: vb(600, 150, 1240), js: `${m.act().idle(0, s.dur).js()}\ntl.to("#${p}-bk", { opacity: 0, duration: 0.45, ease: "power1.out" }, 0);`, push: { anchor: [64, 44] } }, card(s.id, "คืนวันพระถัดมา", "02:00"), 0.45);
});
shot("s31", cut(29), (s) => ({ svg: H.mildGrade(s.id, F.dissolvedLogbook(s.id)), vb: vb(240, 60, 1440), js: "", push: { anchor: [50, 50], rate: 0.03 }, cues: [["flip", 0.08, 0.65]] }));
const CREW = [["uncle", 290, 0.92, "right45", [0.3, 1], "scared"], ["granny", 505, 0.9, "right45", [0.2, 1], "sad"], ["ponytail", 1440, 0.92, "left45", [-0.3, 1], "scared"], ["chubby", 1660, 0.94, "left45", [0.6, 0.6], "worried"], ["auntie", 740, 0.96, "right45", [0.5, 1], "scared"], ["beard", 1200, 0.94, "left45", [-0.4, 1], "worried"], ["bob", 968, 0.92, "front", [0, 1], "sad"]];
const crowd = (p) => CREW.map(([who, x, k, view, look, expression], i) => ({ x, k, m: P.resident(who, { id: `${p}r${i}`, view, look, expression, shadow: false }) }));
const dayTable = (p, cast) => `<g style="filter:brightness(.82) saturate(.62)">${S.boothOut(p, { day: true })}</g>${cast.map(({ x, k, m }, i) => `<g id="${p}-c${i}" style="filter:saturate(.68)">${place(x - 400 * k, 246, k, m.svg)}</g>`).join("")}${F.bookTable()}`;
shot("s31b", at2(29), (s) => {
  const p = s.id, cast = crowd(p);
  return { svg: H.mildGrade(p, dayTable(p, cast)), vb: vb(150, 130, 1620), js: cast.map(({ m }, i) => m.act().idle(0, s.dur).look([-0.8, 0.8, -0.8, 0.9, -0.9, 0.7, 0.9][i], 0.75, f1(0.6 + i * 0.14), 0.3).js()).join("\n"), push: { anchor: [50, 50] }, cues: [["birds", 0]] };
});
shot("s32", cut(30), (s) => {
  const p = s.id, tSlam = rel(s, at2(30)) + 0.35;
  const timHand = I.takeHand(`${p}-th`, 1080, 560, { skin: P.SKIN.auntie, sleeve: "#9A4A3E", k: 1.05 });
  return { svg: H.mildGrade(p, `${F.dissolvedLogbook(p)}${timHand}<g id="${p}-cov" opacity="0">${I.cover()}</g>`), vb: vb(240, 60, 1440),
    js: `tl.fromTo("#${p}-th", { x: 760, y: 180 }, { x: 0, y: 0, duration: 0.42, ease: "power2.out" }, ${f1(Math.max(0.1, tSlam - 0.5))}); tl.set("#${p}-th", { opacity: 0 }, ${f1(tSlam)}); tl.fromTo("#${p}-cov", { opacity: 0, scale: 1.06, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.14, ease: "power3.in" }, ${f1(tSlam)}); tl.to("#${p}-cov", { y: 420, duration: 0.55, ease: "power2.in" }, ${f1(tSlam + 0.45)});`,
    push: { anchor: [50, 50] }, cues: [["bang", f1(tSlam + 0.04), 1.1], ["cloth", f1(tSlam + 0.45), 0.75]] };
});
shot("s33", cut(31), (s) => {
  const p = s.id, t = P.tim({ id: `${p}t`, view: "left45", pose: "coverMouth", expression: "worried", look: [-0.7, 0.1] }), g = P.newGuard({ id: `${p}g`, view: "right45", expression: "neutral", look: [0.5, 0.2] });
  return { svg: H.mildGrade(p, S.boothOut(p, { day: true }) + place(330, 160, 0.95, g.svg) + place(890, 176, 0.95, t.svg)), vb: vb(330, 90, 1240), js: [talk(t.act().idle(0, s.dur), s, 31).look(-0.2, 0.2, f1(rel(s, L(31).end) + 0.1)).js(), g.act().idle(0, s.dur).express("worried", 0.9).look(0.2, 0.9, f1(rel(s, L(31).end) + 0.15)).js()].join("\n"), push: { anchor: [52, 34] }, cues: [["whisper", 0.2, 0.8]] };
});

// ---------- 02:30 เงาสะท้อนคู่บนกระจกในป้อม: ปราบ + แก้ว ยืนคอเอียงข้างหลัง รปภ.คนใหม่ ----------
shot("s34", cut(32), (s) => {
  const p = s.id, m = P.newGuard({ id: `${p}g`, view: "left45", expression: "neutral", look: [-0.6, 0.2] }), t = 0.75;
  return { svg: `${X.boothCctv(p, m, "860 236 1040 567", { petals: true, time: "02:30", behind: F.doubleGhostReflect(p, { prapOp: 0.74, kaewOp: 0.78 }), night: X.nightTags(p, [10]) })}<g id="${p}-gl" opacity="0"><rect x="170" y="44" width="1580" height="862" fill="#BFF5D8" opacity=".14"/>${[150, 330, 420, 600, 760].map((y, i) => `<rect x="170" y="${y}" width="1580" height="${[14, 34, 10, 46, 20][i]}" fill="#DFFFEE" opacity="${[0.5, 0.25, 0.6, 0.2, 0.4][i]}"/>`).join("")}</g>`, res: 1.7,
    js: `${m.act().idle(0, s.dur).look(-0.2, 0.4, f1(t + 0.5)).js()}\ntl.set(["#${p}-pref", "#${p}-kref"], { opacity: 0 }, 0); tl.set("#${p}-gl", { opacity: 1 }, ${f1(t - 0.08)}); tl.fromTo("#${p}-gl", { y: -30 }, { y: 40, duration: 0.16, ease: "none", immediateRender: false }, ${f1(t - 0.08)}); tl.set("#${p}-gl", { opacity: 0 }, ${f1(t + 0.08)}); tl.to("#${p}-pref", { opacity: .82, duration: 0.3 }, ${t}); tl.to("#${p}-kref", { opacity: .86, duration: 0.3 }, ${f1(t + 0.12)});`,
    push: { anchor: [56, 46], rate: 0.028 }, cues: [["sandal", 0.18, 0.65], ["drag", 0.48, 0.62], ["click", t, 1.0], ["shoe", 1.1, 0.6], ["drag", 1.45, 0.58], ["hum", f1(t + 0.05), 0.85]] };
});
shot("s35", cut(33), (s) => {
  const p = s.id, t36 = rel(s, cut(34)), m = P.newGuard({ id: `${p}g`, view: "left45", expression: "worried", look: [-0.3, 0.1] });
  return {
    svg: X.boothCctv(p, m, "1140 344 600 328", { time: "02:30", behind: F.doubleGhostReflect(p, { prapOp: 0.94, kaewOp: 0.90 }), night: X.nightTags(p, [10]) }),
    res: 2.8,
    js: [
      m.act().idle(0, s.dur).express("scared", 0.3).look(0.1, 0.05, t36, 0.25).express("shocked", f1(t36 + 0.4)).js(),
      `tl.to(["#${p}-pref", "#${p}-kref"], { opacity: 0.98, duration: 0.4, ease: "sine.inOut" }, ${t36});`,
    ].join("\n"),
    push: { anchor: [48, 46], rate: 0.030 },
    cues: [["rasp", f1(t36 + 0.18), 0.78]],
  };
});

// ---------- ซอยตอนตีสอง มุมเดียวกับช็อตแรกของเรื่อง + หมอกละเอียด + ค้างจังหวะสั้นก่อนจอดำ ----------
shot("s37", cut(35), (s) => {
  const p = s.id, seq = [12, 11, 10, 9, 8, 7, 6, 5, 3, 2], t0 = 0.35, st = f1((s.dur - 0.75) / 9), at = seq.map((n, i) => [n, f1(t0 + i * st)]);
  return {
    svg: `${H.darkGrade(p, S.soi(p, { live: true, mistN: 0 }), { brightness: 0.80, saturate: 0.62 })}${H.fogLayer(p, "mid", { opacity: 0.44, y: 120, x: -70 })}${H.fogLayer(p, "front", { opacity: 0.34, y: 240, x: 40 })}`,
    js: [
      `tl.fromTo("#${p}-fog-mid", { x: -70 }, { x: 150, duration: ${f1(s.dur)}, ease: "none" }, 0);`,
      `tl.fromTo("#${p}-fog-front", { x: 40 }, { x: -200, duration: ${f1(s.dur)}, ease: "none" }, 0);`,
      S.lightsOut(p, at),
    ].join("\n"),
    push: { anchor: [38, 60] },
    cues: [["boom", t0, 0.8], ...at.map(([, t], i) => ["switch", t, 0.5 + i * 0.05])],
  };
});
shot("s38", cut(36), (s) => {
  const p = s.id, t = f1(rel(s, L(36).end) + 0.75);
  return {
    svg: `${H.darkGrade(p, S.soi(p, { live: true, dark: S.HOUSES.filter((n) => n !== 4) }), { brightness: 0.80, saturate: 0.62 })}${H.fogLayer(p, "front", { opacity: 0.32, y: 220, x: 20 })}${F.cover(`${p}-bk`, "#000")}`,
    vb: vb(1130, 270, 760),
    js: `${S.lightsOut(p, [[4, t]])} tl.fromTo("#${p}-fog-front", { x: 20 }, { x: -120, duration: ${f1(s.dur)}, ease: "none" }, 0); tl.set("#${p}-bk", { opacity: .65 }, ${t}); tl.to("#${p}-bk", { opacity: 1, duration: 0.18, ease: "none" }, ${f1(t + 0.18)});`,
    push: { anchor: [52, 46], rate: 0.03 },
    cues: [["boom", t], ["switch", t, 0.7], ["drag", f1(t + 1.15), 1.1]],
  };
});

const GRADE = {
  s01: { brightness: 0.90, saturate: 0.82, contrast: 1.05 }, s02: { brightness: 0.90, saturate: 0.82, contrast: 1.05 },
  s03: { brightness: 0.90, saturate: 0.82, contrast: 1.05 }, s04: { brightness: 0.90, saturate: 0.82, contrast: 1.05 },
  s05: { brightness: 0.90, saturate: 0.82, contrast: 1.05 }, s06: { brightness: 0.90, saturate: 0.82, contrast: 1.05 },
  s07: { brightness: 0.90, saturate: 0.82, contrast: 1.05 },
  s09: { brightness: 0.90, saturate: 0.82, contrast: 1.05 },
  s14: { brightness: 0.72, saturate: 0.48, contrast: 1.14 }, s15: { brightness: 0.80, saturate: 0.52, contrast: 1.12 },
  s16: { brightness: 0.78, saturate: 0.48, contrast: 1.14 }, s16b: { brightness: 0.82, saturate: 0.56, contrast: 1.10 },
  s24: { brightness: 0.72, saturate: 0.48, contrast: 1.14 }, s25: { brightness: 0.78, saturate: 0.56, contrast: 1.12 },
  s26: { brightness: 0.70, saturate: 0.46, contrast: 1.14 }, s27: { brightness: 0.72, saturate: 0.50, contrast: 1.14 },
  s28: { brightness: 0.72, saturate: 0.48, contrast: 1.14 }, s29: { brightness: 0.74, saturate: 0.50, contrast: 1.14 },
  s30: { brightness: 0.80, saturate: 0.62, contrast: 1.10 },
  s31: { brightness: 0.90, saturate: 0.80, contrast: 1.05 }, s31b: { brightness: 0.90, saturate: 0.80, contrast: 1.05 },
  s32: { brightness: 0.90, saturate: 0.80, contrast: 1.05 }, s33: { brightness: 0.90, saturate: 0.80, contrast: 1.05 },
  s37: { brightness: 0.80, saturate: 0.62, contrast: 1.10 }, s38: { brightness: 0.80, saturate: 0.62, contrast: 1.10 },
};
for (const s of SH) if (GRADE[s.id]) { const orig = s.draw; s.draw = (x) => { const o = orig(x); return { ...o, css: `${o.css || ""}\n${H.gradeCss(s.id, GRADE[s.id])}` }; }; }
for (const id of ["s03", "s25", "s28"]) SH.find((x) => x.id === id).clear = true;
await buildEpisode({
  root: ROOT, title: "รปภ.กะดึก ตอนที่ 5: ช่วยขานหน่อย", lines: LN, shots: SH, captions: CAPS,
  watermark: "รปภ.กะดึก",
  audio: (sh) => { const at = (id) => sh.find((s) => s.id === id).start; return {
    bed: [
      ["night", 0, at("s05")],
      ["lair", at("s06"), cut(6)],
      ["night", cut(6), at("s14")],
      ["lair", at("s14"), at("s17")],
      ["lair", at("s25"), at("s27")],
      ["night", at("s30"), at("s31b")],
      ["day", at("s31b"), at("s34")],
      ["lair", at("s34"), cut(34)],
      ["night", at("s37"), f1(L(36).end + 0.7)],
    ],
  }; },
});

// ---------- ภาพหลอก (jump scare) ก่อนแก้วพูด "ไม่ต้องทักก็ได้ค่ะ" ----------
// วางช่วงปูพื้นกับภาพหลอกไว้ท้าย s21 และต้น s22 ก่อนเสียงแก้วเริ่ม (72.93) โดยไม่เลื่อนเสียง ซับ หรือความยาวตอน
// ภาพหลอกอยู่ใน overlay เพราะคร่อมรอยต่อ s21 → s22 (72.81)
{
  const FPS = 30, HIT = 2180 / FPS, FRAMES = 8, BUILD = 0.8;
  const J = jumpScare("ep05js", { at: HIT, build: BUILD, frames: FRAMES, fps: FPS, intensity: 1, face: "kaewTornGrin", flash: "white", flashFrames: 1 });
  const ovPath = join(ROOT, "compositions/overlay.html");
  let ov = readFileSync(ovPath, "utf8");
  if (!ov.includes('id="ep05js"')) {
    ov = ov.replace("</style>", J.css + "\n  </style>");
    ov = ov.replace("\n    </div>\n  </div>\n  <script>", "\n      " + J.html + "\n    </div>\n  </div>\n  <script>");
    ov = ov.replace('window.__timelines["overlay"] = tl;', J.js + '\n    window.__timelines["overlay"] = tl;');
    writeFileSync(ovPath, ov);
  }
  const shotStart = (id) => JSON.parse(readFileSync(join(ROOT, "assets/audio/cues.json"), "utf8")).shots.find((x) => x[0] === id)[1];
  const addJs = (id, lines) => {
    const f = join(ROOT, "compositions/" + id + ".html");
    let h = readFileSync(f, "utf8");
    if (h.includes("/* jump-scare */")) return;
    h = h.replace('window.__timelines["' + id + '"] = tl;', "/* jump-scare */\n" + lines.join("\n") + '\n    window.__timelines["' + id + '"] = tl;');
    writeFileSync(f, h);
  };
  // กล้องค่อยๆ เคลื่อนเข้าในช่วงปูพื้น (ท้าย s21) ใช้ #s21-clip เพื่อไม่ชนกับ push-in ของ #s21-cam
  const s21 = shotStart("s21");
  addJs("s21", [
    'tl.fromTo("#s21-clip", { scale: 1, transformOrigin: "46% 42%" }, { scale: 1.09, duration: ' + f1(J.timing.hit - J.timing.buildStart) + ', ease: "power1.in", immediateRender: false }, ' + f1(J.timing.buildStart - s21) + ");",
  ]);
  // กลับเข้าฉากแล้วภาพยังสั่นค้างสั้นๆ
  const s22 = shotStart("s22");
  const settle = [];
  for (let i = 0; i < 5; i++) {
    const k = 1 - i / 5, dx = (i % 2 ? 1 : -1) * 16 * k, dy = (i % 3 === 0 ? -1 : 1) * 9 * k;
    settle.push('tl.set("#s22-clip", { x: ' + f1(dx) + ", y: " + f1(dy) + " }, " + f1(J.timing.end - s22 + i / FPS) + ");");
  }
  settle.push('tl.set("#s22-clip", { x: 0, y: 0 }, ' + f1(J.timing.end - s22 + 5 / FPS) + ");");
  addJs("s22", settle);
  console.log("jump scare", J.timing);
}
