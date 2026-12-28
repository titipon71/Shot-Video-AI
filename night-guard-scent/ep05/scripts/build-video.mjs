// รปภ.กะดึก ตอนที่ 5: ช่วยขานหน่อย (ตอนจบ) · ช็อตทั้งหมดอิงเวลาจากไฟล์เสียงจริง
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
  "เฮียชัยจอดรถรออยู่หน้าหมู่บ้านแล้ว": ["เฮียชัยจอดรถรออยู่", "หน้าหมู่บ้านแล้ว"], "เธอก็ยืนอยู่ตรงนั้นแล้ว": ["เธอก็ยืนอยู่ตรงนั้นแล้ว"], "ผมเขียนเลขที่บ้านอีกสิบเอ็ดหลัง": ["ผมเขียนเลขที่บ้าน", "อีกสิบเอ็ดหลัง"],
  "แต่ไม่มีใครถามว่าผมหายไปไหน": ["แต่ไม่มีใครถาม", "ว่าผมหายไปไหน"], "ผมยังอยู่กะดึกเหมือนเดิมครับ": ["ผมยังอยู่กะดึก", "เหมือนเดิมครับ"], "แล้วผมก็หยิบกุญแจดอกนั้น": ["แล้วผมก็หยิบ", "กุญแจดอกนั้น"], "ทุกหลังที่ได้ยินเหมือนผม": ["ทุกหลังที่ได้ยิน", "เหมือนผม"],
};
const { L, cut, at2, talk, wallTalk, SH, shot } = kit(LN);
const rel = (s, t) => f1(t - s.start);
const card = (p, head, text, o = {}) => I.note(`${p}-n`, { head, text, ...o });
const withCard = (o, c, t, g = 0.6) => ({ ...o, css: `${o.css || ""}\n${c.css}`, over: (o.over || "") + c.html, js: [o.js || "", c.js(t)].join("\n"), cues: [...(o.cues || []), ["paper", t, g]] });
const tired = (o) => P.guard({ bags: true, ...o });
const petals = (p, n, x, y, w, k = 1) => Array.from({ length: n }, (_, i) => `<g id="${p}-pf${i}"><g transform="translate(${f1(x + ((i * 0.618) % 1) * w)} ${f1(y - (i % 3) * 60)}) scale(${k})"><path d="M 0 0 C -7 -6 -7 -19 0 -23 C 7 -19 7 -6 0 0 Z" fill="#FFFDF2" stroke="#B9B29A" stroke-width="1"/></g></g>`).join("");
const petalsJs = (p, n, t, dy, d = 2.2) => Array.from({ length: n }, (_, i) => { const at = f1(Math.max(0, t + i * 0.13)); return `tl.set("#${p}-pf${i}", { opacity: ${at ? 0 : 1} }, 0); tl.to("#${p}-pf${i}", { opacity: 1, duration: 0.15 }, ${at}); tl.fromTo("#${p}-pf${i}", { y: -40, x: 0, rotation: ${i * 47} }, { y: ${f1(dy * (0.8 + (i % 4) * 0.12))}, x: ${i % 2 ? 70 : -60}, rotation: ${i * 47 + 220}, transformOrigin: "50% 50%", duration: ${f1(d + (i % 3) * 0.4)}, ease: "sine.in" }, ${at});`; }).join("\n");
/** แก้วหน้าช่องป้อม มีหมอกขาวนวลอยู่ข้างหลังและข้างหน้าเธอ */
const kaewAt = (s, o, sc, f, box, extra = "") => {
  const p = s.id, m = P.kaew({ id: `${p}k`, ...o });
  return { svg: S.boothIn(p, { keys: false, guest: `${X.haze(p, 5, 470, 430)}<g id="${p}-in">${place(1040 - 400 * sc, 170, sc, m.svg)}</g>${X.haze(`${p}b`, 5, 690, 380)}` }), vb: box, js: [f(m.act().idle(0, s.dur)).js(), X.hazeJs(p, s.dur, 5, 180, 0.55), X.hazeJs(`${p}b`, s.dur, 5, 260, 0.5), extra].join("\n"), push: { anchor: [48, 34] } };
};
const write = (p, el, hand, t, d, dx) => `tl.fromTo("#${el}", { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% 0% -20% 0%)", duration: ${d}, ease: "none" }, ${t}); tl.fromTo("#${hand}", { x: 0 }, { x: ${dx}, duration: ${d}, ease: "none" }, ${t}); tl.fromTo("#${hand}", { y: 0 }, { y: -20, duration: 0.11, ease: "sine.inOut", yoyo: true, repeat: ${2 * Math.floor(d / 0.22) - 1} }, ${t});`;

// ---------- วันพระที่เก้า ----------
shot("s01", 0, (s) => withCard(wallTalk(s, { bags: true, expression: "tired", look: [0, 0.8] }, (a) => a.look(-0.6, 0.7, 0.9)), card(s.id, "คืนวันพระที่ 9", "01:30"), 0.3));
shot("s02", at2(1), (s) => {
  const p = s.id, t0 = 0.05, c = card(p, "ยังขาดอีก", "40,000", { x: 96, y: 60, rot: -1 });
  return withCard({ svg: I.moneyDesk(p, 7), vb: vb(-150, -70, 1980), js: Array.from({ length: 7 }, (_, i) => `tl.fromTo("#${p}-m${i}", { opacity: 0, y: -50 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.in" }, ${f1(t0 + i * 0.1)});`).join("\n"), push: { anchor: [52, 50] }, cues: [["cash", 0.1]] }, c, 0.95, 0.7);
});
shot("s03", cut(2), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "left45", expression: "worried", look: [-0.8, 0.1] });
  return { svg: F.carGate(p, m), vb: vb(30, 170, 1860), js: `${m.act().idle(0, s.dur).js()}\ntl.fromTo("#${p}-lt", { opacity: .86 }, { opacity: 1, duration: 0.09, repeat: ${Math.floor(s.dur / 0.18) * 2 - 1}, yoyo: true, ease: "sine.inOut" }, 0); tl.fromTo("#${p}-car", { y: 0 }, { y: 1.6, duration: 0.06, repeat: ${Math.floor(s.dur / 0.12) * 2 - 1}, yoyo: true, ease: "none" }, 0);`, push: { anchor: [62, 58], rate: 0.03 }, cues: [["engine", 0]] };
});
shot("s04", f1(L(2).start + 1.45), (s) => {
  // แสงผสมแบบ overlay จึงห้ามใส่ opacity ที่กลุ่ม id-hl (กลุ่มจะแยกชั้น แล้วกลายเป็นหมอกขาว)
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
shot("s07", cut(5), (s) => ({ svg: F.nineClose(s.id), vb: vb(140, 80, 1640), js: `tl.fromTo("#${s.id}-gw", { opacity: .35 }, { opacity: .8, duration: ${s.dur}, ease: "sine.inOut" }, 0);`, push: { anchor: [52, 56], rate: 0.034 } }));
shot("s08", cut(6), (s) => { const t = f1(rel(s, at2(6)) - 0.5); return wallTalk(s, { bags: true, view: "front", expression: "scared", look: [0, 1] }, (a) => a.look(0, -0.05, t, 0.3).express("shocked", f1(t + 0.12))); });
shot("s09", at2(6), (s) => kaewAt(s, { expression: "neutral" }, 0.84, (a) => a, vb(500, 60, 1160)));

// ---------- หอมไหมคะ ----------
shot("s10", cut(7), (s) => { const b = kaewAt(s, { expression: "neutral", look: [0, 0] }, 0.96, (a) => talk(a, s, 7).blink(f1(rel(s, L(7).end) + 0.9)), vb(620, 96, 900)); return { ...b, push: { anchor: [48, 34], rate: 0.03 } }; });
shot("s11", cut(8), (s) => {
  const p = s.id;
  return { svg: I.page(p, { head: "กฎกะดึก", date: "", lines: [["1  ได้กลิ่นหอม ห้ามทัก", 2], ["2  ปิดไฟ อย่ามองออกมา", 4], ["3  ได้ยินเสียงเรียก ห้ามขาน", 6]].map(([t, row]) => ({ t, row, red: true, size: 88 })) }), vb: vb(400, 150, 1000), js: "", push: { anchor: [48, 30], rate: 0.036 }, cues: [["paper", 0.02, 0.5]] };
});
shot("s12", at2(8), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "front", expression: "sad", look: [0, 0.5] }), t = rel(s, L(9).start), a = m.act().idle(0, s.dur).look(0, 0, f1(t - 0.45), 0.3);
  return { svg: S.boothWall() + near(m, "LAMP", 1.72, 960, 96), js: talk(a, s, 9).express("crying", f1(rel(s, L(9).end) + 0.35), 0.5).js(), vb: vb(380, 70, 1180), push: { anchor: [50, 34], rate: 0.03 } };
});
shot("s13", cut(10), (s) => kaewAt(s, { expression: "neutral" }, 0.9, (a) => talk(a.pose("tilt", 0.05, 0.5), s, 10), vb(560, 80, 1040)));
shot("s14", cut(11), (s) => wallTalk(s, { bags: true, view: "front", expression: "sad", look: [0, 0] }, (a) => talk(a, s, 11)));
shot("s15", at2(11), (s) => {
  const p = s.id, n = 12;
  return { svg: S.gateOne(p) + F.creamGlow(p, 520, 520, 620, 460, 0.4) + petals(p, n, 200, 480, 760, 1.2), vb: vb(110, 130, 960), js: petalsJs(p, n, -0.4, 420, 2.4), push: { anchor: [42, 40], rate: 0.028 } };
});
shot("s16", cut(12), (s) => kaewAt(s, { expression: "neutral" }, 0.96, (a) => talk(a.look(0.1, 0.9, 0.25, 0.4), s, 12).express("sad", f1(rel(s, L(12).end) + 0.1), 0.5), vb(620, 96, 900)));

// ---------- หมึกน้ำเงิน ----------
shot("s17", cut(13), (s) => {
  const p = s.id, t = rel(s, at2(13));
  return { svg: `${I.page(p, { head: "คืนวันพระที่ 9", date: "" })}<g id="${p}-r">${F.penDown(1196, 860, -24, I.RED)}</g><g id="${p}-b">${F.penDown(1370, 700, -24, I.INKB)}</g>${I.penHand(`${p}-hr`, 1196, 860, I.RED)}${I.penHand(`${p}-h0`, 1196, 860, null)}${I.penHand(`${p}-hb`, 1370, 700, I.INKB)}`, vb: vb(560, 180, 1240),
    js: `tl.set("#${p}-r", { opacity: 0 }, 0); tl.set("#${p}-h0", { opacity: 0 }, 0); tl.set("#${p}-hb", { opacity: 0 }, 0);
tl.fromTo("#${p}-hr", { x: -330, y: -260 }, { x: 0, y: 0, duration: 0.55, ease: "power2.inOut" }, 0.12); tl.set("#${p}-r", { opacity: 1 }, 0.7); tl.set("#${p}-hr", { opacity: 0 }, 0.7); tl.set("#${p}-h0", { opacity: 1, x: 0, y: 0 }, 0.7);
tl.to("#${p}-h0", { x: 174, y: -160, duration: ${f1(Math.max(0.3, t - 0.75))}, ease: "power2.inOut" }, 0.76); tl.set("#${p}-h0", { opacity: 0 }, ${f1(t + 0.06)}); tl.set("#${p}-b", { opacity: 0 }, ${f1(t + 0.06)}); tl.set("#${p}-hb", { opacity: 1 }, ${f1(t + 0.06)}); tl.to("#${p}-hb", { x: -430, y: -250, duration: 0.7, ease: "power2.inOut" }, ${f1(t + 0.16)});`, push: { anchor: [54, 52] }, cues: [["click", 0.66, 1.4], ["click", f1(t + 0.02), 1.2]] };
});
shot("s18", cut(14), (s) => {
  const p = s.id, t = 0.2, d = f1(Math.max(1.4, rel(s, at2(14)) - 0.1));
  return { svg: F.bluePage(p, { n: 0 }) + I.penHand(`${p}-h`, 540, 418, I.INKB), vb: vb(400, 80, 1180), css: `#${p}-w { clip-path: inset(-20% 100% -20% 0); }`, js: write(p, `${p}-w`, `${p}-h`, t, d, 880), push: { anchor: [48, 36] }, cues: [["pen", t]] };
});
shot("s19", at2(14), (s) => wallTalk(s, { bags: true, view: "front", expression: "crying", look: [0, 1] }, (a) => a.blink(1.5)));
shot("s20", cut(15), (s) => {
  const p = s.id, t0 = 0.25, st = f1((s.dur - 0.7) / 11);
  return { svg: F.bluePage(p) + I.penHand(`${p}-h`, 690, 566, I.INKB), vb: vb(420, 260, 1140), js: [`tl.set("#${p}-h", { x: -100, y: -30 }, 0);`, ...F.HOUSES11.map((_, i) => { const [r, dx] = F.cell(i), t = f1(t0 + i * st); return `tl.set("#${p}-h${i}", { opacity: 0 }, 0); tl.set("#${p}-h${i}", { opacity: 1 }, ${f1(t + 0.12)}); tl.to("#${p}-h", { x: ${dx + 40}, y: ${(r - 4) * 82 - dx * 0.02}, duration: 0.14, ease: "power1.inOut" }, ${t});`; })].join("\n").replaceAll(`"#${p}-h", {`, `"#${p}-h", {`), push: { anchor: [48, 50] }, cues: F.HOUSES11.map((_, i) => ["penshort", f1(t0 + i * st + 0.06), 0.9]) };
});
shot("s21", cut(16), (s) => { const p = s.id, b = H1.crewWindows(p); return { svg: b.svg, js: b.cast.flat().map((m) => m.act().idle(0, s.dur).js()).join("\n"), push: { anchor: [50, 46], rate: 0.03 } }; });
shot("s22", cut(17), (s) => {
  const p = s.id, t0 = 0.15, st = 0.17, c = card(p, "เงินเจ็ดหลัง", "140,000", { x: 1430, y: 150, rot: 1.5 });
  return withCard({ svg: F.bluePage(p) + F.bookCash(p) + F.penDown(560, 975, 58, I.INKB, 0.9), vb: vb(350, 170, 1500), js: Array.from({ length: 7 }, (_, i) => `tl.fromTo("#${p}-m${i}", { opacity: 0, y: -90 }, { opacity: 1, y: 0, duration: 0.14, ease: "power2.in" }, ${f1(t0 + i * st)});`).join("\n"), push: { anchor: [54, 52] }, cues: [["cash", 0.1], ...[0, 2, 4, 6].map((i) => ["paper", f1(t0 + i * st + 0.12), 0.5])] }, c, 1.5, 0.6);
});
shot("s23", cut(18), (s) => {
  const p = s.id, t = f1(rel(s, at2(18)) - 0.6), w = [4, -3.4, 2.6, -1.8, 1, 0];
  return { svg: I.keys(p, { split: true }) + I.takeHand(`${p}-h`, 1112, 668, { sleeve: "#2F4068" }), vb: vb(420, 90, 1300), js: [`tl.fromTo("#${p}-h", { x: 620, y: 330 }, { x: 0, y: 0, duration: 0.6, ease: "power2.out" }, 0.2); tl.to(["#${p}-h", "#${p}-wk"], { x: 420, y: 260, duration: 0.6, ease: "power2.in" }, ${t});`, `tl.set("#${p}-ring", { svgOrigin: "960 330", rotation: 0 }, 0);`, ...w.map((r, i) => `tl.to("#${p}-ring", { rotation: ${r}, duration: 0.2, ease: "sine.inOut" }, ${f1(t + 0.08 + i * 0.2)});`)].join("\n"), push: { anchor: [56, 54] }, cues: [["keys", 0.75]] };
});
shot("s24", at2(18), (s) => {
  const p = s.id;
  return { svg: `<g style="filter:brightness(.42) saturate(.8) blur(7px)">${S.boothWall({ right: S.rackTaken })}</g>${F.creamGlow(p, 900, 620, 620, 520, 0.28)}<g id="${p}-k"><g transform="translate(-440 -330) scale(1.45)">${I.whiteKey()}</g></g>${I.takeHand(`${p}-h`, 942, 440, { k: 1.15 })}`, js: `tl.fromTo("#${p}-k", { rotation: 7, svgOrigin: "952 380" }, { rotation: -5, duration: 0.8, ease: "sine.inOut" }, 0); tl.to("#${p}-k", { rotation: 3, duration: 0.8, ease: "sine.inOut" }, 0.8); tl.to("#${p}-k", { rotation: 0, duration: 0.8, ease: "sine.inOut" }, 1.6);`, push: { anchor: [50, 56], rate: 0.03 }, cues: [["keys", 0.05, 0.5]] };
});

// ---------- บ้านเลขที่ 1 ----------
shot("s25", cut(19), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "back" });
  return { svg: `${S.gateOne(p, { open: true })}${F.cover(`${p}-dk`, "#04060F", 0.3)}${X.upperWindow(p)}${X.haze(p, 6, 800, 380)}${F.gateLeaves(p)}<g id="${p}-gy">${place(1070 - 400 * 0.46, 420, 0.46, m.svg, "NIGHT")}</g>`, vb: vb(440, 180, 1260), js: [m.act().idle(0, s.dur).js(), F.openGate(p, 0.3), X.hazeJs(p, s.dur, 6, 200, 0.35)].join("\n"), push: { anchor: [50, 40], rate: 0.034 }, cues: [["gate", 0.3]] };
});
const CLIMB = (p, m, k = 0.38) => `<g id="${p}-up"><g transform="translate(${f1(H1.tread(1)[0] - 400 * k)} ${f1(H1.tread(1)[1] - 1244 * k)}) scale(${k})" filter="url(#DARK)">${m.svg}</g></g>`;
shot("s26", at2(19), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "right", expression: "neutral", look: [0.4, -0.5], shadow: false }), n = Math.max(3, Math.floor((s.dur - 0.1) / 0.5));
  return { svg: F.lureHall(p, { who: CLIMB(p, m) }), vb: vb(520, 10, 1400), js: [m.act().idle(0, s.dur).walk(0, s.dur, {}).js(), ...Array.from({ length: n }, (_, i) => `tl.to("#${p}-up", { x: ${(i + 1) * 84}, y: ${-(i + 1) * 52}, duration: 0.42, ease: "power1.inOut" }, ${f1(0.05 + i * 0.5)});`)].join("\n"), push: { anchor: [64, 40], rate: 0.028 }, cues: Array.from({ length: n }, (_, i) => ["creak", f1(0.4 + i * 0.5), 0.75 - i * 0.05]) };
});
shot("s27", f1(L(19).next - 0.02), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "right", expression: "neutral", shadow: false }), t = 0.3, up = 1.5, c = card(p, "คืนวันพระที่ 9", "02:20", { rot: -1 });
  return withCard({ svg: `<g id="${p}-hl">${F.lureHall(p, { who: `<g id="${p}-pr">${CLIMB(p, m).replace(`id="${p}-up"`, `id="${p}-up" transform="translate(420 -260)"`)}</g>` })}<g id="${p}-sh">${F.shoe}</g></g>${F.cover(`${p}-bk`, "#000")}`, vb: vb(520, 10, 1400),
    js: `${m.act().idle(0, 0.5).js()}\ntl.set("#${p}-sh", { opacity: 0, scale: .62 }, 0); tl.set("#${p}-bk", { opacity: 1 }, ${t}); tl.set(["#${p}-lure", "#${p}-pr"], { opacity: 0 }, ${t}); tl.set("#${p}-hl", { scale: 2.7, svgOrigin: "700 1090" }, ${up}); tl.set("#${p}-sh", { opacity: 1 }, ${up}); tl.to("#${p}-bk", { opacity: .3, duration: 0.4, ease: "power1.out" }, ${up});
tl.set("#${p}-sh", { x: 1052, y: 822, rotation: -30 }, ${up}); tl.to("#${p}-sh", { x: 990, y: 898, rotation: -190, duration: 0.3, ease: "power1.in" }, ${f1(up + 0.12)}); tl.to("#${p}-sh", { x: 900, y: 926, rotation: -360, duration: 0.42, ease: "power2.out" }, ${f1(up + 0.42)});`,
    push: { anchor: [34, 62], rate: 0.028 }, cues: [["boom", t], ["thud", f1(t + 0.16)], ["thud", f1(t + 0.36), 0.85], ["thud", f1(t + 0.54), 0.95], ["thud", f1(t + 0.84), 1.25], ["thud", f1(up + 0.4), 0.45]] }, c, 0.06, 0.4);
});
const WOKE = [2, 3, 4, 6, 7, 9, 10], OFF = S.HOUSES.filter((n) => !WOKE.includes(n));
shot("s28", cut(21), (s) => {
  const p = s.id, t0 = 0.55, seq = [3, 6, 2, 9, 4, 7, 10].map((n, i) => [n, t0 + i * 0.26]);
  return { svg: S.soi(p, { live: true, dark: OFF }), js: F.lightsOn(p, seq), push: { anchor: [34, 56], rate: 0.028 }, cues: seq.map(([, t], i) => ["switch", t, 0.7 + (i % 3) * 0.1]) };
});
shot("s29", cut(22), (s) => {
  const p = s.id, tm = Array.from({ length: 8 }, (_, i) => I.note(`${p}-t${i}`, { head: "ผมเรียก", text: `02:2${i}`, x: 900, y: 190, size: 190, w: 700, rot: -1.5 })), at = tm.map((_, i) => f1(0.1 + i * 0.2));
  return { svg: `${H1.hall(p, { dark: 0.52 })}<g transform="translate(900 926) scale(.62)">${F.shoe}</g>`, vb: vb(660, 680, 560), css: `${tm.map((n) => n.css).join("\n")}\n[id^="${p}-t"] .in { transform: rotate(-1.5deg); }`, over: tm.map((n, i) => `<div id="${p}-h${i}" style="opacity:${i ? 0 : 1}">${n.html}</div>`).join(""), js: at.slice(1).map((t, i) => `tl.set("#${p}-h${i}", { opacity: 0 }, ${t}); tl.set("#${p}-h${i + 1}", { opacity: 1 }, ${t});`).join("\n"), push: { anchor: [42, 74] }, cues: at.slice(1).map((t) => ["click", t, 1.1]) };
});
shot("s30", cut(23), (s) => {
  const p = s.id, t0 = 0.25, seq = [10, 9, 7, 6, 4, 3, 2].map((n, i) => [n, t0 + i * 0.17]);
  return { svg: S.soi(p, { live: true, dark: OFF }), js: S.lightsOut(p, seq), push: { anchor: [50, 56], rate: 0.028 }, cues: [["boom", t0], ...seq.map(([, t], i) => ["switch", t, 0.6 + i * 0.06])] };
});
shot("s31", at2(23), (s) => {
  const p = s.id, b = H1.crewWindows(p), at = [0.3, 0.75, 1.2];
  return { svg: `${b.svg}${[0, 1, 2].map((i) => `<rect id="${p}-d${i}" x="${148 + i * 580}" y="248" width="444" height="524" fill="#0A1026" opacity="0"/>`).join("")}${F.cover(`${p}-bk`, "#04060F")}`, js: [...b.cast.flat().map((m, i) => m.act().idle(0, s.dur).look(i % 2 ? 0.6 : -0.6, 0.9, 0.1).js()), ...at.map((t, i) => `tl.set("#${p}-d${[2, 0, 1][i]}", { opacity: .95 }, ${t}); tl.set("#${p}-bk", { opacity: ${[0.12, 0.26, 0.5][i]} }, ${t});`), `tl.to("#${p}-bk", { opacity: 1, duration: 0.5, ease: "none" }, ${f1(s.dur - 0.55)});`].join("\n"), push: { anchor: [50, 46] }, cues: at.map((t) => ["switch", t, 1]) };
});

// ---------- คนเดียวที่ขานรับ ----------
shot("s32", cut(24), (s) => {
  const p = s.id, at = [0.25, 0.8, 1.35], x = [620, 400, 200, 0];
  return { svg: `${F.stairFoot()}${F.creamGlow(p, 1330, 560, 700, 560, 0.4)}<g transform="translate(560 812) scale(2.7)">${F.shoe}</g><g id="${p}-wk"><g transform="translate(130 60) scale(.9)" style="filter:brightness(.9) saturate(.9)">${F.kaewFeet(p)}</g></g>`, js: [`tl.set("#${p}-wk", { x: ${x[0]} }, 0);`, ...at.map((t, i) => `tl.to("#${p}-wk", { x: ${x[i + 1]}, duration: 0.32, ease: "power2.inOut" }, ${t}); tl.to("#${p}-wk", { y: -16, duration: 0.16, ease: "sine.out", yoyo: true, repeat: 1 }, ${t});`)].join("\n"), push: { anchor: [46, 66], rate: 0.028 }, cues: at.map((t, i) => ["sandal", f1(t + 0.24), 0.8 + i * 0.12]) };
});
shot("s33", at2(24), (s) => { // กรอบเดียวกับที่ปราบยืนฟังเสียงเรียกในตอน 4 นาทีที่ 1:26
  const p = s.id, m = P.kaew({ id: `${p}k`, view: "front", expression: "neutral", look: [0, 0.6] });
  return { svg: `${H1.hall(p, { dark: 0.55 })}${F.creamGlow(p, 760, 420, 640, 560, 0.5)}<g style="filter:brightness(.88) saturate(.9)">${near(m, "", 1.5, 760, 140)}</g>`, vb: vb(200, 90, 1500), js: m.act().idle(0, s.dur).look(0.3, 1, 0.3, 0.4).express("sad", 0.5, 0.6).js(), push: { anchor: [40, 38], rate: 0.034 } };
});
shot("s34", cut(25), (s) => {
  const p = s.id, m = P.kaew({ id: `${p}k`, view: "right45", pose: "give", expression: "neutral", look: [0.5, 0.9] }), n = 12, e = rel(s, L(25).end), a = talk(m.act().idle(0, s.dur).pose("reach", 0.05, 0.7), s, 25).express("smile", f1(e + 0.1), 0.6);
  return { svg: `${H1.hall(p, { dark: 0.6 })}${F.creamGlow(p, 900, 420, 900, 700, 0.5)}<g id="${p}-ln"><g style="filter:brightness(.92) saturate(.92)">${near(m, "", 1.1, 640, 50)}</g></g>${petals(p, n, 860, 620, 420, 1.7)}${F.cover(`${p}-wh`, X.CREAM)}`, js: [a.js(), `tl.fromTo("#${p}-ln", { rotation: 0, svgOrigin: "640 1500" }, { rotation: 7, duration: 1.3, ease: "power2.out" }, 0);`, petalsJs(p, n, 0.1, 420, 1.9), `tl.to("#${p}-wh", { opacity: 1, duration: 1.0, ease: "power1.in" }, ${f1(s.dur - 1.05)});`].join("\n"), vb: vb(260, 60, 1500), push: { anchor: [56, 60], rate: 0.034 } };
});

// ---------- วันพระถัดมา ----------
shot("s35", cut(26), (s) => {
  const p = s.id, m = P.newGuard({ id: `${p}g`, view: "front", expression: "neutral", look: [0, 0.9] });
  return withCard({ svg: `${F.boothNight(p, m)}${F.cover(`${p}-wh`, X.CREAM, 1)}`, vb: vb(600, 150, 1240), js: `${m.act().idle(0, s.dur).js()}\ntl.to("#${p}-wh", { opacity: 0, duration: 0.45, ease: "power1.out" }, 0);`, push: { anchor: [64, 44] } }, card(s.id, "คืนวันพระถัดมา", "02:00"), 0.45);
});
shot("s36", at2(26), (s) => { const m = P.newGuard({ id: `${s.id}g`, view: "front", expression: "neutral", look: [0, 1] }); return { svg: S.boothWall({ right: S.rackTaken }) + near(m, "LAMP", 1.6, 960, 130), js: m.act().idle(0, s.dur).look(-0.5, 1, 0.5, 0.5).look(0.4, 1, 1.1, 0.5).express("worried", 1.4).look(0, 0, 1.9, 0.25).js(), push: { anchor: [50, 34] }, cues: [["flip", 0.2, 0.7]] }; });
const CREW = [["uncle", 290, 0.92, "right45", [0.3, 1], "worried"], ["granny", 505, 0.9, "right45", [0.2, 1], "sad"], ["ponytail", 1440, 0.92, "left45", [-0.3, 1], "sad"], ["chubby", 1660, 0.94, "left45", [0.6, 0.6], "worried"], ["auntie", 740, 0.96, "right45", [0.5, 1], "worried"], ["beard", 1200, 0.94, "left45", [-0.4, 1], "neutral"], ["bob", 968, 0.92, "front", [0, 1], "sad"]];
const crowd = (p, away) => CREW.map(([who, x, k, view, look, expression], i) => ({ x, k, m: P.resident(who, { id: `${p}r${i}`, view: away ? (x < 960 ? "left" : "right") : view, look: away ? [0.4, 0.6] : look, expression: away ? "neutral" : expression, shadow: false }) }));
const dayTable = (p, cast) => `<g style="filter:brightness(.94)">${S.boothOut(p, { day: true })}</g>${cast.map(({ x, k, m }, i) => `<g id="${p}-c${i}">${place(x - 400 * k, 246, k, m.svg)}</g>`).join("")}${F.bookTable()}`;
shot("s37", cut(27), (s) => {
  const p = s.id, cast = crowd(p);
  return { svg: dayTable(p, cast), vb: vb(150, 130, 1620), js: cast.map(({ m }, i) => m.act().idle(0, s.dur).look([-0.8, 0.8, -0.8, 0.9, -0.9, 0.7, 0.9][i], 0.7, f1(0.9 + i * 0.13), 0.3).js()).join("\n"), push: { anchor: [50, 50] }, cues: [["birds", 0]] };
});
shot("s38", cut(28), (s) => {
  const p = s.id, K = P.SKIN, hand = [[1370, 756, { skin: K.beard, bare: true }], [1160, 768, { skin: K.ponytail, sleeve: "#7E6C9A", flip: true }], [1290, 810, { skin: K.uncle, bare: true }], [1040, 822, { skin: K.auntie, bare: true, flip: true }], [1400, 878, { skin: K.bob, sleeve: "#5E7A6C" }], [930, 872, { skin: K.granny, bare: true, flip: true }], [1180, 856, { skin: K.chubby, bare: true }]], order = [6, 5, 4, 3, 2, 0, 1], t0 = 0.05, st = f1(Math.min(0.26, (s.dur - 0.75) / 7));
  return { svg: `${F.bluePage(p)}${F.bookCash(p)}${hand.map(([x, y, o], i) => I.takeHand(`${p}-k${i}`, x + (o.flip ? 60 : 210), y + 60, o)).join("")}`, vb: vb(350, 170, 1500), js: hand.map(([, , o], i) => { const t = f1(t0 + i * st), d = o.flip ? 1 : 1, b = `#${p}-m${order[i]}`, kx = o.flip ? -900 : 900; return `tl.set("#${p}-k${i}", { x: ${900 * d}, y: 620 }, 0); tl.to("#${p}-k${i}", { x: 0, y: 0, duration: 0.2, ease: "power2.out" }, ${t}); tl.to("#${p}-k${i}", { x: ${900 * d}, y: 620, duration: 0.3, ease: "power2.in" }, ${f1(t + 0.24)}); tl.to("${b}", { x: ${kx}, y: 620, duration: 0.3, ease: "power2.in" }, ${f1(t + 0.24)});`; }).join("\n"), push: { anchor: [52, 46] }, cues: [["cash", 0.15], ...hand.map((_, i) => ["paper", f1(t0 + i * st + 0.2), 0.7])] };
});
shot("s39", at2(28), (s) => { // ทุกคนเดินแยกกันไป เหลือสมุดเปิดค้างอยู่
  const p = s.id, cast = crowd(p, true), t0 = [0.5, 0.25, 0.3, 0.05, 0.1, 0.55, 0.75];
  return { svg: dayTable(p, cast), vb: vb(150, 130, 1620), js: cast.map(({ x, m }, i) => { const d = 1.9, dx = (x < 960 ? -1 : 1) * (x < 960 ? x + 260 : 2060 - x); return `${m.act().idle(0, s.dur).walk(t0[i], f1(t0[i] + d), {}).js()}\ntl.to("#${p}-c${i}", { x: ${f1(dx)}, duration: ${d}, ease: "power1.in" }, ${t0[i]});`; }).join("\n"), push: { anchor: [50, 74], rate: 0.05 }, cues: [["birds", 0], ["shoe", 0.4, 0.4], ["shoe", 1.3, 0.35]] };
});
shot("s40", cut(29), (s) => { // องค์ประกอบเดียวกับที่ปราบกระซิบแม่บ้านในตอน 1 นาทีที่ 0:19
  const p = s.id, t = P.tim({ id: `${p}t`, view: "left45", pose: "coverMouth", expression: "worried", look: [-0.7, 0.1] }), g = P.newGuard({ id: `${p}g`, view: "right45", expression: "neutral", look: [0.5, 0.2] });
  return { svg: S.boothOut(p, { day: true }) + place(330, 160, 0.95, g.svg) + place(890, 176, 0.95, t.svg), vb: vb(330, 90, 1240), js: [talk(t.act().idle(0, s.dur), s, 29).look(-0.2, 0.2, f1(rel(s, L(29).end) + 0.1)).js(), g.act().idle(0, s.dur).express("worried", 0.9).look(0.2, 0.9, f1(rel(s, L(29).end) + 0.15)).js()].join("\n"), push: { anchor: [52, 34] }, cues: [["whisper", 0.2, 0.8]] };
});
shot("s41", cut(30), (s) => {
  const p = s.id, m = P.newGuard({ id: `${p}g`, view: "left45", expression: "neutral", look: [-0.6, 0.2] }), z = P.guard({ id: `${p}z`, view: "right45", shadow: false }), k = 0.44, t = f1(rel(s, L(30).start) + 0.75);
  const ghost = `<g id="${p}-gh" opacity="0"><g style="filter:brightness(0) blur(2.4px)" opacity=".8">${place(1090 - 400 * k, 836 - 1250 * k, k, z.svg)}</g></g>`;
  return { svg: `${X.boothCctv(p, m, "860 236 1040 567", { petals: true, time: "02:00", extra: ghost, night: X.nightTags(p, [10]) })}<g id="${p}-gl" opacity="0"><rect x="170" y="44" width="1580" height="862" fill="#BFF5D8" opacity=".14"/>${[150, 330, 420, 600, 760].map((y, i) => `<rect x="170" y="${y}" width="1580" height="${[14, 34, 10, 46, 20][i]}" fill="#DFFFEE" opacity="${[0.5, 0.25, 0.6, 0.2, 0.4][i]}"/>`).join("")}</g>`, res: 1.7, js: `${m.act().idle(0, s.dur).look(-0.2, 0.4, f1(t + 0.5)).js()}\ntl.set("#${p}-gl", { opacity: 1 }, ${f1(t - 0.08)}); tl.fromTo("#${p}-gl", { y: -30 }, { y: 40, duration: 0.16, ease: "none", immediateRender: false }, ${f1(t - 0.08)}); tl.set("#${p}-gl", { opacity: 0 }, ${f1(t + 0.08)}); tl.set("#${p}-gh", { opacity: 1 }, ${t});`, push: { anchor: [40, 46], rate: 0.028 }, cues: [["click", t, 1.1], ["hum", f1(t + 0.05), 0.8]] };
});

// ---------- ซอยตอนตีสอง มุมเดียวกับช็อตแรกของเรื่อง ----------
shot("s42", cut(31), (s) => {
  const p = s.id, seq = [12, 11, 10, 9, 8, 7, 6, 5, 3, 2], t0 = 0.35, st = f1((s.dur - 0.75) / 9), at = seq.map((n, i) => [n, f1(t0 + i * st)]);
  return { svg: S.soi(p, { live: true, mistN: 7 }), js: [S.mistJs(p, s.dur, 7, 420), S.lightsOut(p, at)].join("\n"), push: { anchor: [38, 60] }, cues: [["boom", t0, 0.8], ...at.map(([, t], i) => ["switch", t, 0.5 + i * 0.05])] };
});
shot("s43", cut(32), (s) => {
  const p = s.id, t = f1(rel(s, L(32).end) + 0.75);
  return { svg: `${S.soi(p, { live: true, dark: S.HOUSES.filter((n) => n !== 4) })}${F.cover(`${p}-bk`, "#000")}`, vb: vb(1130, 270, 760), js: `${S.lightsOut(p, [[4, t]])} tl.set("#${p}-bk", { opacity: .7 }, ${t}); tl.to("#${p}-bk", { opacity: 1, duration: 0.25, ease: "none" }, ${f1(t + 0.04)});`, push: { anchor: [52, 46], rate: 0.03 }, cues: [["boom", t], ["switch", t, 0.7], ["sandal", f1(t + 1.15), 1]] };
});

for (const id of ["s03", "s28", "s32"]) SH.find((x) => x.id === id).clear = true;
await buildEpisode({
  root: ROOT, title: "รปภ.กะดึก ตอนที่ 5: ช่วยขานหน่อย", lines: LN, shots: SH, captions: CAPS,
  watermark: "รปภ.กะดึก", // ใส่ชื่อช่องจริงตรงนี้เมื่อผู้ใช้บอก
  audio: (sh) => { const at = (id) => sh.find((s) => s.id === id).start; return {
    bed: [["night", 0, at("s05")], ["lair", at("s06"), at("s09")], ["night", at("s11"), at("s13")], ["night", at("s17"), at("s25")], ["lair", at("s25") + 0.05, f1(at("s27") + 0.28)], ["lair", at("s29"), at("s30")], ["night", at("s33"), at("s37")], ["day", at("s37"), at("s39")], ["night", at("s39"), at("s42")], ["night", at("s42") + 0.05, f1(L(32).end + 0.7)]],
  }; },
});
