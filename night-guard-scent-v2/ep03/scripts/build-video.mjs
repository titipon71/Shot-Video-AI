// รปภ.กะดึก ตอนที่ 3: คนที่เดินตาม (v2 เวอร์ชันหลอน) · ช็อตทั้งหมดอิงเวลาจากไฟล์เสียงจริง
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readLines, buildEpisode } from "../../kit/episode.mjs";
import { kit, f1, S, I, P, place, vb, near } from "../../kit/shots.mjs";
import * as X from "../../kit/extras.mjs";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LN = readLines(ROOT);
const CAPS = {
  "ในบ้านหลังนั้น": ["ในบ้านหลังนั้น"],
  "แต่จ้องข้ามไหล่ผมไปข้างหลัง": ["แต่จ้องข้ามไหล่ผม", "ไปข้างหลัง"],
  "มีรอยเท้าเปล่าเปียกๆ ข้างเดียว": ["มีรอยเท้าเปล่าเปียกๆ", "ข้างเดียว"],
  "คนในซอยบอกว่ากลิ่นอยู่ถึงหกโมง": ["คนในซอยบอกว่า", "กลิ่นอยู่ถึงหกโมง"],
  "ว่าในซอยมีผู้หญิงผมยาวอยู่บ้านไหน": ["ว่าในซอยมีผู้หญิงผมยาว", "อยู่บ้านไหน"],
  "คืนวันพระแรกได้ไหมคะ": ["คืนวันพระแรก", "ได้ไหมคะ"],
  "กล้องไม่ได้เสียหรอกครับ": ["กล้องไม่ได้เสีย", "หรอกครับ"],
  "มีรูปจากงานศพวางอยู่": ["มีรูปจากงานศพ", "วางอยู่"],
  "ผมต้องผ่านบ้านเลขที่หนึ่ง": ["ผมต้องผ่าน", "บ้านเลขที่หนึ่ง"],
  "กฎที่ผมแต่งไว้หลอกคนอื่น": ["กฎที่ผมแต่งไว้", "หลอกคนอื่น"],
  "ผมแค่อยากเห็นหน้าเธอชัดๆ": ["ผมแค่อยาก", "เห็นหน้าเธอชัดๆ"],
  "แต่เงาสะท้อนบนกระจกในป้อม": ["แต่เงาสะท้อน", "บนกระจกในป้อม"],
  "เธอยืนคอเอียงอยู่ข้างหลังผม": ["เธอยืนคอเอียง", "อยู่ข้างหลังผม"],
};
const { L, cut, at2, talk, wallTalk, kaewAt, SH, shot } = kit(LN);
const rel = (s, t) => f1(t - s.start);
const card = (p, head, text, o = {}) => I.note(`${p}-n`, { head, text, ...o });
const withCard = (o, c, t, g = 0.6) => ({ ...o, css: c.css, over: c.html, js: [o.js || "", c.js(t)].join("\n"), cues: [...(o.cues || []), ["paper", t, g]] });
const EMPTY = `<g transform="translate(40 -50) rotate(-3)">${I.heldBottle({ empty: true })}</g>`;
const tired = (o) => P.guard({ bags: true, ...o }); // ตั้งแต่กลางตอนนี้เขานอนไม่หลับ
const night = (el, o = 0.35) => `<rect id="${el}" x="-600" y="-600" width="3200" height="2400" fill="#04060F" opacity="${o}"/>`;

// ---------- คืนที่หก: ขวดแห้ง แต่หมอกเย็นกลิ่นน้ำอบหน้าโลงไหลท่วม ----------
shot("s01", 0, (s) => {
  const p = s.id, m = P.guard({ id: `${p}g`, view: "left45", x: 330, expression: "neutral", look: [-0.6, 0], pose: "hold", held: EMPTY, pocket: false });
  return withCard({ svg: S.soi(p) + place(640, 250, 0.56, m.svg, "NIGHT"), vb: vb(330, 236, 1160), js: m.act().idle(0, s.dur).walk(0, 1.5, { distance: 330 }).js(), push: { anchor: [48, 46] } }, card(p, "บ้านเลขที่ 3", "02:00"), 0.35);
});
shot("s02", cut(2), (s) => {
  const m = P.guard({ id: `${s.id}g`, view: "left45", expression: "neutral", look: [-0.8, -0.1], pose: "hold", held: EMPTY, pocket: false });
  return { svg: S.soi(s.id) + near(m, "NIGHT", 1.5, 1010, 150), js: m.act().idle(0, s.dur).look(-1, -0.2, 0.7).js(), push: { anchor: [48, 36] } };
});
shot("s03", f1(L(2).end - 0.28), (s) => {
  const p = s.id, a = f1(rel(s, L(2).end) + 0.12), hit = (t) => `tl.to("#${p}-noz", { y: 22, duration: 0.06, ease: "power2.in" }, ${f1(t)}); tl.to("#${p}-noz", { y: 0, duration: 0.14 }, ${f1(t + 0.18)});`;
  return { svg: `<g transform="translate(-200 -260) scale(1.5)">${S.soi(p)}</g><g transform="translate(1330 470) scale(-.82 .82) translate(-880 -160)">${I.sprayHand(`${p}-noz`, { empty: true })}</g>`, js: [hit(a), hit(a + 0.55)].join("\n"), res: 1.5, push: { anchor: [66, 40], rate: 0.03 }, cues: [["dry", a], ["dry", f1(a + 0.55), 0.9]] };
});
shot("s04", cut(3), (s) => {
  const p = s.id, t0 = rel(s, at2(3)), seq = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2].map((n, i) => [n, t0 + i * 0.12]);
  return { svg: S.soi(p, { live: true }) + X.flow(p, 18, 9, { cold: true }), js: [S.lightsOut(p, seq), X.flowJs(p, s.dur, 18, 9)].join("\n"), push: { anchor: [42, 54], rate: 0.028 }, cues: [["boom", t0], ...seq.map(([, t], i) => ["switch", t, 0.45 + i * 0.05])] };
});
shot("s05", cut(4), (s) => {
  const p = s.id, m = P.guard({ id: `${p}g`, view: "front", expression: "worried", look: [-0.6, 0.1] }), t = rel(s, at2(4));
  return { svg: S.soi(p, { dark: S.HOUSES }) + X.haze(p, 6, 560, 520, { cold: true }) + place(560, 210, 1, m.svg, "NIGHT") + X.coldBreath(p, 968, 548, { s: 0.95 }) + X.haze(`${p}b`, 6, 800, 460, { cold: true }), vb: vb(330, 120, 1240), js: [m.act().idle(0, s.dur).look(-0.2, -0.5, 0.55).pose("coverMouth", f1(t - 0.12), 0.35).express("scared", t).look(0.5, 0, f1(t + 0.7)).js(), X.coldBreathJs(p, 0.25, 1.8, 1), X.hazeJs(p, s.dur, 6, 300, 0.55), X.hazeJs(`${p}b`, s.dur, 6, 460, 0.48)].join("\n"), push: { anchor: [50, 34] }, cues: [["cloth", f1(t - 0.1), 0.9]] };
});
shot("s06", cut(5), (s) => {
  const p = s.id, b = X.bedPair(p), t = rel(s, at2(5));
  return { svg: b.svg + X.doorGap(p), js: [b.a.act().idle(0, s.dur).look(0.3, 0, f1(t + 0.5), 0.5).js(), b.b.act().idle(0, s.dur).look(-0.4, 0, f1(t + 0.65), 0.5).js(), `tl.fromTo("#${p}-door", { x: -690 }, { x: 130, duration: 1.5, ease: "power2.out" }, 0.1);`].join("\n"), push: { anchor: [50, 44] }, cues: [["creak", 0.35, 0.8]] };
});
// ลุงกับยายจ้องข้ามไหล่ปราบไปข้างหลังด้วยความกลัวสุดขีด
shot("s07", cut(6), (s) => {
  const p = s.id, b = X.bedPair(p, { expression: "scared", look: [0.1, 0] });
  return { svg: b.svg, vb: vb(300, 232, 920), js: [b.a.act().idle(0, s.dur).express("shocked", 0.35).look(0.95, -0.22, 0.45, 0.18).js(), b.b.act().idle(0, s.dur).express("shocked", 0.42).look(0.95, -0.22, 0.52, 0.18).js()].join("\n"), push: { anchor: [50, 44], rate: 0.03 } };
});
shot("s07b", at2(6), (s) => {
  const p = s.id, b = X.bedPair(p, { expression: "shocked", look: [0.95, -0.22], mistN: 0 });
  const loom = `<g id="${p}-lm" opacity=".62">${I.softShadow(`<path d="M 1490 1180 C 1480 820 1530 620 1640 530 C 1650 385 1760 300 1860 330 C 1955 360 1980 480 1910 580 C 2010 660 2040 880 2040 1180 Z" fill="#050812"/>`, [1400, 260, 680, 960], 24)}</g>`;
  return { svg: b.svg + X.haze(p, 6, 660, 460, { cold: true }) + loom, vb: vb(340, 236, 1260), js: [b.a.act().idle(0, s.dur).js(), b.b.act().idle(0, s.dur).js(), X.hazeJs(p, s.dur, 6, 300, 0.45), `tl.fromTo("#${p}-lm", { x: 180, opacity: 0.15 }, { x: -20, opacity: 0.68, duration: ${s.dur}, ease: "sine.out" }, 0);`].join("\n"), push: { anchor: [56, 40], rate: 0.032 }, cues: [["breath", 0.15, 0.9], ["breath", 0.95, 1.0], ["breath", 1.75, 0.85]] };
});
// พอส่องไฟลงพื้น มีรอยเท้าเปล่าเปียกๆ ข้างเดียว เดินตามเข้ามา
shot("s08", cut(7), (s) => {
  const p = s.id;
  return { svg: X.wetFootprints(p) + X.beam(p, 440, 0.91), js: `tl.set("#${p}-beam", { opacity: 0 }, 0); tl.set("#${p}-beam", { opacity: 1 }, 0.18); tl.fromTo("#${p}-beam", { x: 260, y: 400 }, { x: 760, y: 510, duration: ${f1(s.dur - 0.2)}, ease: "power1.inOut" }, 0.2);`, push: { anchor: [40, 48] }, cues: [["torch", 0.18]] };
});
shot("s08b", at2(7, 1), (s) => {
  const p = s.id;
  return { svg: X.wetFootprints(p) + X.beam(p, 460, 0.91), vb: vb(480, 220, 1280), js: `tl.fromTo("#${p}-beam", { x: 860, y: 530 }, { x: 1450, y: 676, duration: ${f1(Math.min(2.6, s.dur * 0.62))}, ease: "power2.inOut" }, 0.05);`, push: { anchor: [66, 58], rate: 0.034 } };
});

// ---------- ตอนเช้า ----------
shot("s09", cut(8), (s) => ({ svg: S.soiDay() + X.haze(s.id, 7, 640, 460, { cold: true }), js: X.hazeJs(s.id, s.dur, 7, 120, 0.8), push: { anchor: [48, 48] }, cues: [["birds", 0]] }));
shot("s10", at2(8), (s) => {
  const p = s.id, m = [["เมื่อคืนมาถึงห้องนอนเลย", "#5A74A8"], ["บ้านพี่ปิดจมูกกันทั้งบ้าน", "#7E6C8C"], ["ยังไม่หายเลยค่ะ", "#4F8A80"], ["หกโมงแล้วนะ", "#B0704A"], ["กลัวแล้ว", "#A4525E"]].map(([t, c]) => ({ t, c })), at = [0.05, 0.6, 1.2, 1.75, 2.5], hm = ["05:41", "05:44", "05:52", "06:00", "06:01"];
  return { svg: I.chat(p, m, { members: 23, clock: "06:02", at: (i) => hm[i] }), js: at.map((t, i) => `tl.fromTo("#${p}-b${i}", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.16, ease: "power2.out" }, ${t});`).join("\n"), push: { anchor: [50, 42] }, cues: at.map((t) => ["ping", t]) };
});
shot("s11", cut(9), (s) => {
  const p = s.id, c = card(p, "20,000 × 6 หลัง", "= 120,000", { x: 1404, y: 540, rot: 2 });
  return withCard({ svg: I.moneyDesk(p, 6), js: `tl.fromTo("#${p}-m5", { opacity: 0, y: -160, rotation: -9 }, { opacity: 1, y: 0, rotation: 0, duration: 0.24, ease: "power2.in" }, 0.3);`, push: { anchor: [46, 46] }, cues: [["cash", 0.36]] }, c, 0.95);
});
shot("s12", at2(9), (s) => {
  const m = tired({ id: `${s.id}g`, view: "front", expression: "tired", pose: "holdHead", look: [0, 1] });
  return { svg: `<g style="filter:brightness(1.22) saturate(.86)">${S.boothWall({ day: true })}</g>${near(m, "", 1.5, 960, 190)}<path d="M -80 -40 L 560 -40 L 1500 1120 L 420 1120 Z" fill="#FFF6DC" opacity=".2" style="mix-blend-mode:screen"/>`, js: m.act().idle(0, s.dur).look(0, 0.4, 0.9, 0.5).look(0, 1, 1.7, 0.5).js(), push: { anchor: [50, 36] }, cues: [["cloth", 0.6, 0.6]] };
});
const booth2 = (left, right) => `${S.boothOut("b", { day: true })}${place(300, 170, 0.95, left)}${place(1040, 150, 0.95, right)}`;
const timBag = (o, pre = "q-") => P.carry(P.tim({ pose: "hold", ...o }), pre, "fist", P.GROCERY);
shot("s13", cut(10), (s) => {
  const p = s.id, z = timBag({ id: `${p}z`, view: "right45", expression: "smile" }), g = tired({ id: `${p}g`, view: "left45", expression: "neutral" }), t = rel(s, at2(10));
  return { svg: booth2(z.svg, g.svg), vb: vb(380, 104, 1400), js: [g.act().idle(0, s.dur).pose("explain", 0.35).look(-0.7, 0.1, 0.4).express("worried", t).js(), z.act().idle(0, s.dur).look(0.5, 0, 0.5).express("neutral", f1(t + 1.7), 0.5).js()].join("\n"), push: { anchor: [48, 36] }, cues: [["birds", 0]] };
});
shot("s14", cut(11), (s) => {
  const m = P.tim({ id: `${s.id}z`, view: "right45", expression: "smile", look: [0.5, 0] }), t = rel(s, at2(11));
  return { svg: S.boothOut("b", { day: true }) + near(m, "", 1.7, 880, 70), js: talk(m.act().idle(0, s.dur), s, 11).express("worried", f1(t - 0.25), 0.18).look(-0.8, 0.5, f1(t - 0.1)).js(), push: { anchor: [46, 34], rate: 0.03 } };
});
shot("s15", f1(L(11).end + 0.1), (s) => {
  const p = s.id, z = timBag({ id: `${p}z`, view: "left", expression: "worried" }, "s-"), g = tired({ id: `${p}g`, view: "left45", expression: "suspicious", look: [-1, 0] });
  return { svg: booth2(z.svg, g.svg), vb: vb(60, 60, 1640), js: [z.act().idle(0, s.dur).walk(0, s.dur, { distance: 700 }).js(), g.act().idle(0, s.dur).js()].join("\n"), push: { anchor: [60, 40] }, cues: [["shoe", 0.05, 0.5]] };
});

// ---------- แก้วกับคำถามใหม่ (คอพับ 34° + พูดโดยปากไม่ขยับ) ----------
shot("s16", cut(12), (s) => withCard({ svg: I.sandals(s.id), js: `tl.fromTo("#${s.id}-fe", { x: -300 }, { x: 0, duration: 0.45, ease: "power2.out" }, 0.55);\n${[0, 1, 2, 3].map((i) => `tl.fromTo("#${s.id}-pt${i}", { y: ${-500 - i * 90}, x: ${i % 2 ? 60 : -60} }, { y: 0, x: 0, duration: ${f1(1.2 + i * 0.16)}, ease: "sine.out" }, ${f1(0.8 + i * 0.12)});`).join("\n")}`, push: { anchor: [50, 60] }, cues: [["sandal", 0.05, 0.72], ["drag", 0.36, 0.62], ["sandal", 0.76, 1.05], ["drag", 1.08, 0.85]] }, card(s.id, "", "02:30", { rot: -1 }), 0.3, 0.5));
shot("s17", cut(13), (s) => { const b = kaewAt(s, { view: "front", expression: "neutral", pale: true, dread: 3 }, 0.95, (a) => talk(a.pose("point", 0.15, 0.4), s, 13), "", vb(50, 56, 1440)); return { ...b, js: b.js.replaceAll(`#${s.id}k-upb`, `#${s.id}k-upa`).replaceAll(`#${s.id}k-lob`, `#${s.id}k-loa`).replaceAll(`#${s.id}k-hab`, `#${s.id}k-haa`).replaceAll(`#${s.id}k-hb-`, `#${s.id}k-ha-`), push: { anchor: [44, 40] } }; });
shot("s18", at2(13), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "front", expression: "worried", look: [-0.2, 0] }), t = f1(rel(s, L(14).start) - 0.42);
  return { svg: X.boothCam() + `<g id="${p}-mv">${near(m, "LAMP", 1.6, 700, 130)}</g>`, js: [talk(m.act().idle(0, s.dur).look(1, 0.1, 0.5, 0.2).express("shocked", 0.6).look(-0.2, 0, 1.5).express("smile", f1(t + 0.1)), s, 14).js(), `tl.fromTo("#${p}-mv", { x: 0 }, { x: 772, duration: 0.5, ease: "power2.inOut" }, ${t}); tl.to("#${p}-mv", { y: 12, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, ${t});`].join("\n"), push: { anchor: [60, 36] }, cues: [["creak", f1(t + 0.1), 0.6], ["cloth", t, 0.7]] };
});
shot("s19", cut(15), (s) => ({ ...kaewAt(s, { expression: "neutral", pose: "tilt3", pale: true, dread: 3 }, 1.0, (a) => talk(a, s, 15)), vb: vb(680, 90, 920) }));
shot("s20", cut(16), (s) => {
  // ปากไม่ขยับเลยขณะเสียง "หอมไหมคะ" ดังขึ้น · คอพับเกือบชนไหล่ (tilt3) + ไฟโคมหรี่ลง + เสียงหายใจฟืดฟาด
  const p = s.id, b = kaewAt(s, { expression: "neutral", pose: "tilt3", pale: true, dread: 3 }, 1.0, (a) => a), t = rel(s, L(16).end + 0.15);
  return { ...b, svg: b.svg + night(`${p}-dm`, 0.08), js: `${b.js}\ntl.to("#${p}-dm", { opacity: .54, duration: 0.05 }, ${t}); tl.to("#${p}-dm", { opacity: .12, duration: 0.05 }, ${f1(t + 0.12)}); tl.to("#${p}-dm", { opacity: .52, duration: 0.5 }, ${f1(t + 0.24)});`, vb: vb(765, 224, 680), push: { anchor: [50, 46], rate: 0.038 }, cues: [["rasp", 0.12, 0.85], ["bulb", t], ["rasp", f1(t + 0.2), 0.75]] };
});
shot("s20b", cut(17), (s) => {
  const p = s.id, b = wallTalk(s, { bags: true, expression: "shocked", view: "front", look: [0, -0.05] }, (a) => a.express("scared", 1.2));
  return { ...b, svg: b.svg + night(`${p}-dm`, 0.34), vb: vb(500, 120, 920), push: { anchor: [50, 34], rate: 0.034 } };
});
shot("s21", cut(18), (s) => { const b = wallTalk(s, { bags: true, expression: "scared", view: "front" }, (a) => a.look(0, 0, 0).look(-0.6, 0.9, 0.8, 0.25)); return { ...b, svg: b.svg + night(`${s.id}-dm`, 0.32), vb: vb(430, 110, 1060), push: { anchor: [50, 32], rate: 0.03 } }; });
const CAM1 = [1, 2, 3, 4, 5, 6].map((n) => ({ night: `คืนวันพระที่ ${n}`, time: n === 1 ? "02:20" : "02:00", tag: n === 1 ? "ยังไม่ได้เปิด" : "เปิดแล้ว", hot: n === 1 }));
const go = (p, a, b, t, d) => `tl.fromTo("#${p}-cur", { x: ${a[0]}, y: ${a[1]} }, { x: ${b[0]}, y: ${b[1]}, duration: ${d}, ease: "power2.inOut" }, ${t});`;
shot("s22", cut(19), (s) => ({ svg: X.camFiles(s.id, { rows: CAM1 }), js: [go(s.id, [1500, 860], [1370, 640], 0.1, 0.9)].join("\n"), push: { anchor: [50, 40] } }));
shot("s23", at2(19), (s) => { const p = s.id; return { svg: X.camFiles(p, { rows: CAM1 }), vb: vb(300, 240, 1240), js: [go(p, [1370, 640], [1000, 352], 0.05, 0.6), `tl.set("#${p}-hl", { opacity: 1 }, 0.5);`, ...[0.85, 1.0, 1.15, 1.3].map((t, i) => `tl.to("#${p}-cur", { x: ${1000 + (i % 2 ? -5 : 6)}, y: ${352 + (i % 2 ? 4 : -3)}, duration: 0.14, ease: "sine.inOut" }, ${t});`), `tl.to("#${p}-cur", { x: 1330, y: 760, duration: 0.55, ease: "power2.in" }, 1.75); tl.set("#${p}-hl", { opacity: 0 }, 1.95);`].join("\n"), push: { anchor: [46, 22], rate: 0.032 } }; });

// ---------- คืนที่เจ็ด: รูปจากงานศพ ----------
const SOCKS = { shoes: "#A9AEC4" };
const other = (svg) => `<g style="filter:hue-rotate(-28deg) saturate(.72) brightness(.92)">${svg}</g>`;
shot("s24", cut(20), (s) => {
  const p = s.id, k = 0.66, m = P.carry(tired({ id: `${p}g`, view: "right", pose: "give", expression: "neutral", look: [0, 0.6], colors: SOCKS }), "s-", "fist", P.TORCH);
  return withCard({ svg: `${other(S.living(p))}<g id="${p}-mv">${place(630, 210, k, m.svg, "DARK")}<g style="mix-blend-mode:screen" transform="translate(110 0)"><path d="M 1010 566 L 1400 860 L 1090 930 Z" fill="#FFE2A8" opacity=".2"/><ellipse cx="1262" cy="902" rx="215" ry="42" fill="url(#POOL)"/><ellipse cx="1262" cy="902" rx="150" ry="28" fill="#FFE9BE" opacity=".4"/></g></g>`, vb: vb(390, 130, 1300), js: [m.act().idle(0, s.dur).walk(0, 1.3, {}).look(0, 0.5, 1.4).js(), `tl.fromTo("#${p}-mv", { x: -300 }, { x: 0, duration: 1.3, ease: "none" }, 0);`].join("\n"), push: { anchor: [58, 48] }, cues: [["creak", 0.5, 0.9], ["creak", 1.2, 0.7]] }, card(p, "บ้านเลขที่ 9", "02:00"), 0.4);
});
shot("s25", cut(21), (s) => { const p = s.id, t = rel(s, at2(21)); return { svg: X.funeral(p) + X.beam(p, 420, 0.93), js: `tl.fromTo("#${p}-beam", { x: 200, y: 900 }, { x: 930, y: 900, duration: ${f1(t + 0.2)}, ease: "power2.inOut" }, 0.1); tl.to("#${p}-beam", { x: 985, y: 836, duration: 1.7, ease: "sine.inOut" }, ${f1(t + 0.5)});`, vb: vb(300, 290, 1400), push: { anchor: [50, 58] } }; });
shot("s26", cut(22), (s) => { const p = s.id, t = 0.62; return { svg: X.funeral(p) + I.penHand(`${p}-h`, 1210, 720, null) + X.beam(p, 440, 0.9), vb: vb(300, 290, 1400), js: `tl.set("#${p}-beam", { x: 985, y: 836 }, 0); tl.to("#${p}-beam", { y: 720, duration: 0.3 }, ${f1(t + 0.16)}); tl.fromTo("#${p}-h", { x: 760, y: 220 }, { x: 0, y: 0, duration: 0.42, ease: "power2.out" }, 0.12); tl.fromTo("#${p}-fr", { scaleX: 1, svgOrigin: "980 540" }, { scaleX: 0, duration: 0.16, ease: "power2.in" }, ${t}); tl.set("#${p}-bk", { opacity: 1 }, ${f1(t + 0.16)}); tl.fromTo("#${p}-bk", { scaleX: 0, svgOrigin: "980 540" }, { scaleX: 1, duration: 0.16, ease: "power2.out", immediateRender: false }, ${f1(t + 0.16)}); tl.to("#${p}-h", { x: -330, y: 30, duration: 0.32, ease: "power1.inOut" }, ${t});`, push: { anchor: [50, 54], rate: 0.03 }, cues: [["cloth", 0.15, 0.5], ["frame", f1(t + 0.3)]] }; });
shot("s27", at2(22), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "front", head: "left45", views: ["left45"], expression: "scared", look: [-1, 0] });
  return { svg: `${other(S.living(p))}<g style="filter:brightness(.8)">${near(m, "DARK", 1.6, 960, 140)}</g><ellipse cx="960" cy="1060" rx="620" ry="420" fill="url(#POOL)" style="mix-blend-mode:screen"/>`, js: m.act().idle(0, s.dur).look(-1, 0.3, 0.6).js(), push: { anchor: [50, 34] } };
});

// ---------- บ้านเลขที่หนึ่ง ----------
shot("s28", cut(23), (s) => { const p = s.id, t = rel(s, at2(23)); return { svg: S.gateOne(p) + X.beam(p, 400, 0.8), js: `tl.fromTo("#${p}-beam", { x: 120, y: 960 }, { x: 560, y: 520, duration: ${f1(t)}, ease: "power1.inOut" }, 0); tl.to("#${p}-beam", { x: 1070, y: 780, duration: 0.7, ease: "power2.inOut" }, ${f1(t + 0.1)}); tl.to("#${p}-beam", { x: 1600, y: 750, duration: 0.6, ease: "power2.inOut" }, ${f1(t + 1.15)});`, push: { anchor: [58, 62] }, cues: [["shoe", 0.05, 0.6]] }; });
shot("s29", cut(24), (s) => { const p = s.id; return { svg: X.meter(p) + X.beam(p, 640, 0.86), vb: vb(330, 90, 1500), js: `tl.fromTo("#${p}-beam", { x: 640, y: 420 }, { x: 1240, y: 520, duration: 1.1, ease: "power2.inOut" }, 0.25); tl.fromTo("#${p}-tag", { rotation: -1.6, svgOrigin: "838 250" }, { rotation: 1.4, duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: 2 }, 0);`, push: { anchor: [58, 48] }, cues: [["paper", 0.7, 0.5]] }; });
shot("s30", cut(25), (s) => { const p = s.id, t = rel(s, at2(25)); return { svg: S.gateOne(p) + X.beam(p, 420, 0.74) + X.upperWindow(p), vb: vb(560, 110, 1140), js: `tl.fromTo("#${p}-beam", { x: 1090, y: 760 }, { x: 1150, y: 640, duration: 1.0, ease: "power1.out" }, 0); tl.set("#${p}-win", { opacity: 0 }, 0); tl.set("#${p}-win", { opacity: 1 }, ${t}); tl.set("#${p}-win", { opacity: .15 }, ${f1(t + 0.07)}); tl.set("#${p}-win", { opacity: 1 }, ${f1(t + 0.19)});`, push: { anchor: [54, 30] }, cues: [["bulb", t, 1.1], ["hum", f1(t + 0.2)]] }; });
shot("s31", f1(L(25).end + 0.06), (s) => { const p = s.id, b = X.whoWindow(p, s.dur, 0.45); return { svg: b.svg, js: `${b.js}\ntl.fromTo("#${p}-who", { x: -14 }, { x: 10, duration: ${s.dur}, ease: "sine.inOut" }, 0);`, push: { anchor: [50, 40], rate: 0.036 }, cues: [["hum", 0, 1.25]] }; });
const lids = (id, v, t, d = 0.12) => ["a", "b"].map((e) => `tl.to("#${id}-eye${e}", { attr: { transform: "scale(1 ${v})" }, duration: ${d}, ease: "power1.inOut" }, ${f1(t)});`).join(" ");
const sway = (id, t, d) => `tl.fromTo("#${id}", { y: 0 }, { y: -4, duration: ${f1(d / 2)}, ease: "sine.inOut", yoyo: true, repeat: 1, immediateRender: false }, ${f1(t)});`;
const under = (p, m, off = "") => `${S.gateOne(p)}<rect x="-600" y="-600" width="3200" height="2400" fill="#04060F" opacity=".5"/>${X.upperWindow(p)}${off}<g id="${p}-gy">${place(400, 236, 1, m.svg, "DARK")}</g>`;
shot("s32", cut(26), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "back", views: ["right45", "front"], expression: "scared" }), t = f1(rel(s, L(26).parts[0].end) - 0.35), u = rel(s, at2(26));
  return { svg: under(p, m, `<g id="${p}-tb" style="mix-blend-mode:screen"><path d="M 830 860 L 1010 560 L 1320 640 Z" fill="#FFE2A8" opacity=".16"/><ellipse cx="1150" cy="640" rx="260" ry="170" fill="url(#POOL)"/></g>`), vb: vb(330, 170, 1160), js: [m.act().idle(0, f1(u + 0.3)).turn("front", f1(u - 0.1), 0.4).express("worried", f1(u + 0.5), 0.3).look(0, 1, f1(u + 0.35), 0.35).js(), `tl.set("#${p}-tb", { opacity: 0 }, ${t}); tl.to("#${p}-gy", { y: 16, duration: 0.5, ease: "power2.inOut" }, ${f1(u + 0.4)}); tl.to("#${p}g-head", { attr: { transform: "translate(0 20) rotate(4)" }, duration: 0.5, ease: "power2.inOut" }, ${f1(u + 0.45)});`, lids(`${p}g`, 0.06, rel(s, L(26).parts[2].start) - 0.2)].join("\n"), push: { anchor: [46, 34] }, cues: [["torch", t], ["cloth", f1(u + 0.1), 0.5]] };
});
shot("s33", cut(27), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "front", expression: "worried", look: [0, 1] });
  return { svg: under(p, m) + night(`${p}-dm`, 0.18), vb: vb(560, 196, 800), js: [m.act().express("scared", 0.6, 0.12).look(1, -0.1, 0.8, 0.14).look(0, 1, 1.75, 0.3).express("worried", 1.9, 0.25).js(), `tl.set("#${p}g-head", { attr: { transform: "translate(0 20) rotate(4)" } }, 0); tl.set("#${p}g-eyea", { attr: { transform: "scale(1 0.06)" } }, 0); tl.set("#${p}g-eyeb", { attr: { transform: "scale(1 0.06)" } }, 0); tl.to("#${p}g-head", { attr: { transform: "translate(0 6) rotate(1)" }, duration: 0.2, ease: "power2.out" }, 0.62); tl.to("#${p}g-head", { attr: { transform: "translate(0 20) rotate(4)" }, duration: 0.35, ease: "power2.inOut" }, 1.8);`, lids(`${p}g`, 1, 0.6, 0.1), lids(`${p}g`, 0.06, 2.02, 0.14), sway(`${p}-gy`, 0, s.dur)].join("\n"), push: { anchor: [58, 40], rate: 0.03 } };
});
shot("s34", cut(28), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "front", expression: "worried", look: [0, 1] });
  return { svg: `${S.gateOne(p)}<rect x="-600" y="-600" width="3200" height="2400" fill="#04060F" opacity=".6"/>${near(m, "DARK", 1.6, 960, 130)}`, vb: vb(680, 462, 560), js: m.act().idle(0, s.dur).express("tired", 0.3, 0.3).js(), push: { anchor: [50, 50], rate: 0.04 } };
});
shot("s35", cut(29), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "front", expression: "sad", look: [0, 0.8] }), t = rel(s, at2(29));
  const R = [["กฎข้อที่ 1", "ได้กลิ่นหอม ห้ามทัก", 560, 56, -2, 760], ["กฎข้อที่ 2", "ปิดไฟ อย่ามองออกมา", 640, 226, 1.6, 810], ["กฎข้อที่ 3", "ได้ยินเสียงเรียก ห้ามขาน", 540, 396, -1.2, 890]].map(([head, text, x, y, rot, w], i) => I.note(`${p}-n${i}`, { head, text, x, y, rot, w, red: true }));
  const at = [0.15, 0.72, 1.3], tick = [0, 1, 2].map((i) => f1(t + i * 0.42)), TX = [[1186, 96], [1322, 290], [1306, 446]];
  return { svg: S.soi(p, { dark: S.HOUSES }) + place(560, 520, 1, m.svg, "DARK"), css: `${R.map((r) => r.css).join("\n")}\n#${p}-tk { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }`,
    over: `${R.map((r) => r.html).join("")}<svg id="${p}-tk" viewBox="0 0 1920 1080">${TX.map(([x, y], i) => `<path id="${p}-t${i}" pathLength="1" d="M ${x} ${y + 34} L ${x + 28} ${y + 70} L ${x + 92} ${y - 24}" fill="none" stroke="${I.INKB}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 2" stroke-dashoffset="1.1"/>`).join("")}</svg>`,
    js: [m.act().idle(0, s.dur).express("worried", 1.4).look(0, -1, 1.5).express("scared", f1(t + 0.9)).look(0, 0, f1(t + 1.5)).js(), ...R.map((r, i) => r.js(at[i])), ...tick.map((q, i) => `tl.to("#${p}-t${i}", { strokeDashoffset: 0, duration: 0.24, ease: "power1.inOut" }, ${q});`)].join("\n"), push: { anchor: [50, 46], rate: 0.018 }, cues: [...at.map((q, i) => ["paper", q, 0.7 + i * 0.12]), ...tick.map((q) => ["penshort", q])] };
});

// ---------- ภาพจากกล้องหน้าป้อม + เงาสะท้อนบนกระจกในป้อม (v2 หักมุมย่อย) ----------
shot("s36", cut(30), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "right", expression: "scared", x: -1000 });
  return withCard({ svg: S.boothOut("b") + place(930, 176, 0.56, m.svg, "NIGHT"), vb: vb(330, 120, 1340), js: m.act().idle(0, s.dur).walk(0, s.dur, { distance: 1000, steps: 4 }).js(), push: { anchor: [60, 48] }, cues: [["shoe", 0.02], ["shoe", 0.5, 0.9]] }, card(p, "", "02:40", { rot: -1 }), 0.2, 0.5);
});
const POM = [2, 3, 4, 5, 6].map((n) => ({ night: `คืนวันพระที่ ${n}`, time: "02:30", tag: "ยังไม่ได้เปิด", hot: true }));
shot("s37", at2(30), (s) => { const p = s.id; return { svg: X.camFiles(p, { cam: "CAM ป้อม", place: "หน้าช่องป้อม", rows: POM }) + `<rect id="${p}-wh" x="170" y="44" width="1580" height="862" fill="#C9F5DC" opacity="0"/>`, vb: vb(280, 70, 1500), js: [go(p, [1240, 700], [980, 352], 0, 0.5), `tl.set("#${p}-hl", { opacity: 1 }, 0.52); tl.to("#${p}-cur", { scale: .86, duration: 0.05, yoyo: true, repeat: 3 }, 0.6); tl.to("#${p}-wh", { opacity: .55, duration: 0.12 }, ${f1(s.dur - 0.16)});`].join("\n"), push: { anchor: [46, 34], rate: 0.034 }, cues: [["click", 0.6], ["click", 0.76]] }; });
shot("s38", cut(31), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "front", expression: "worried", look: [-0.3, 0.3] }), t = rel(s, at2(31));
  return { svg: `${S.boothWall()}${night(`${p}-dk`, 0.62)}<g style="filter:brightness(.74) saturate(.7) hue-rotate(18deg)">${near(m, "", 1.6, 960, 130)}</g><ellipse id="${p}-gl" cx="960" cy="1010" rx="900" ry="760" fill="url(#${p}-sg)" style="mix-blend-mode:screen"/><defs><radialGradient id="${p}-sg"><stop offset="0" stop-color="#58F0A8" stop-opacity=".55"/><stop offset=".5" stop-color="#2FAE74" stop-opacity=".24"/><stop offset="1" stop-color="#2FAE74" stop-opacity="0"/></radialGradient></defs>`,
    js: [m.act().idle(0, s.dur).look(0.4, 0.3, 0.8).look(-0.4, 0.4, 1.5).look(0, 0.2, t).express("suspicious", f1(t + 0.1)).js(), `tl.fromTo("#${p}-gl", { opacity: .75 }, { opacity: 1, duration: 0.35, yoyo: true, repeat: ${Math.floor(s.dur / 0.35) - 1}, ease: "sine.inOut" }, 0);`].join("\n"), vb: vb(330, 80, 1260), push: { anchor: [50, 34], rate: 0.034 } };
});
const leaner = (p, o = {}) => P.guard({ id: `${p}g`, view: "left45", expression: "smile", look: [-0.7, 0.1], ...o });
shot("s39", cut(32), (s) => {
  const p = s.id, m = leaner(p), t = rel(s, at2(32)), ns = [2, 3, 4, 5, 6], at = ns.slice(1).map((_, i) => f1(t + 0.05 + i * 0.36)), ex = ["neutral", "smile", "suspicious", "happy"], a = m.act().idle(0, s.dur);
  at.forEach((q, i) => a.express(ex[i], q, 0.02));
  return { svg: X.boothCctv(p, m, "926 236 980 535", { behind: X.kaewReflect(p, { opacity: 0.45 }), night: `${X.nightTags(p, ns)}<rect id="${p}-gx" x="170" y="44" width="1580" height="862" fill="#C9F5DC" opacity="0"/>` }), res: 1.7, js: [a.js(), ...at.map((q, i) => `tl.set("#${p}-nt${i}", { opacity: 0 }, ${q}); tl.set("#${p}-nt${i + 1}", { opacity: 1 }, ${q}); tl.set("#${p}-lean", { x: ${[-14, 10, -22, 0][i]}, y: ${[6, 0, 8, 2][i]} }, ${q}); tl.fromTo("#${p}-gx", { opacity: .32 }, { opacity: 0, duration: 0.12, immediateRender: false }, ${q});`)].join("\n"), push: { anchor: [48, 44] }, cues: at.map((q) => ["click", q, 0.7]) };
});
shot("s40", cut(33), (s) => {
  const p = s.id, m = leaner(p, { expression: "neutral" }), P1 = L(33).parts, a = m.act().idle(0, s.dur), t1 = rel(s, P1[1].start), t2 = rel(s, P1[2].start);
  a.express("smile", 0.15).say(f1(t1 - 0.05), f1(t1 + 0.75)).pose("explain", f1(t1 - 0.1), 0.3).pose("stand", f1(t2 - 0.1), 0.35).look(-0.7, 0.7, f1(t2 + 0.5), 0.14).look(-0.7, 0, f1(t2 + 0.72), 0.14).look(-0.7, 0.7, f1(t2 + 0.95), 0.14).look(-0.7, 0, f1(t2 + 1.17), 0.14).express("happy", f1(t2 + 1.3));
  return { svg: X.boothCctv(p, m, "1130 330 580 316", { behind: X.kaewReflect(p, { opacity: 0.52 }), night: X.nightTags(p, [6]) }), res: 2.6, js: a.js(), push: { anchor: [46, 44], rate: 0.018 } };
});
shot("s41", cut(34), (s) => {
  const p = s.id, m = leaner(p, { expression: "smile" });
  return { svg: X.boothCctv(p, m, "600 250 1240 677", { petals: true, behind: X.kaewReflect(p, { opacity: 0.56 }) }), res: 1.6, js: m.act().idle(0, s.dur).js(), push: { anchor: [44, 62], rate: 0.03 } };
});
// ซูมเข้าไปที่เงาสะท้อนบนกระจกในป้อม: แก้วคอพับยืนอยู่ข้างหลังปราบตั้งแต่คืนที่ 2 แล้วตัดดำ
shot("s42", cut(35), (s) => {
  const p = s.id, m = leaner(p, { expression: "smile" });
  return { svg: X.boothCctv(p, m, "1140 344 620 338", { behind: X.kaewReflect(p, { opacity: 0.84 }), night: `${X.nightTags(p, [6])}<rect id="${p}-gx" x="170" y="44" width="1580" height="862" fill="#C9F5DC" opacity="0"/>` }), res: 2.5, js: [m.act().idle(0, s.dur).js(), `tl.fromTo("#${p}-gx", { opacity: .38 }, { opacity: 0, duration: 0.16 }, 0.08);`].join("\n"), push: { anchor: [66, 48], rate: 0.034 }, cues: [["click", 0.08, 0.9]] };
});
shot("s43", cut(36), (s) => {
  const p = s.id, m = leaner(p, { expression: "smile" }), ns = [6, 5, 4, 3, 2], t2 = rel(s, at2(36)), at = [0.2, 0.55, 0.9, 1.25].map((d) => f1(t2 + d)), cutBlk = f1(rel(s, L(36).end) + 0.35);
  return { svg: `${X.boothCctv(p, m, "1255 344 470 256", { behind: X.kaewReflect(p, { opacity: 0.98 }), night: `${X.nightTags(p, ns)}<rect id="${p}-gx" x="170" y="44" width="1580" height="862" fill="#C9F5DC" opacity="0"/>` })}<rect id="${p}-blk" x="-600" y="-600" width="3200" height="2400" fill="#000" opacity="0"/>`, res: 3.1,
    js: [m.act().idle(0, cutBlk).js(), ...at.map((q, i) => `tl.set("#${p}-nt${i}", { opacity: 0 }, ${q}); tl.set("#${p}-nt${i + 1}", { opacity: 1 }, ${q}); tl.fromTo("#${p}-gx", { opacity: .28 }, { opacity: 0, duration: 0.1, immediateRender: false }, ${q});`), `tl.set("#${p}-blk", { opacity: 1 }, ${cutBlk});`].join("\n"),
    push: { anchor: [62, 46], rate: 0.038 }, cues: [...at.map((q) => ["click", q, 0.85]), ["boom", cutBlk, 1.25]] };
});

await buildEpisode({
  root: ROOT, title: "รปภ.กะดึก ตอนที่ 3: คนที่เดินตาม", lines: LN, shots: SH, captions: CAPS,
  watermark: "รปภ.กะดึก",
  audio: (sh) => { const at = (id) => sh.find((s) => s.id === id).start; return {
    bed: [["night", 0, at("s08b")], ["day", at("s09") + 0.05, f1(L(11).start - 0.05)], ["lair", at("s16"), at("s20")], ["night", at("s22"), f1(at("s30") + 1.2)], ["lair", at("s32"), f1(L(28).end + 0.1)], ["night", at("s35"), at("s39")], ["lair", at("s39"), f1(L(33).end + 0.1)]],
  }; },
});
