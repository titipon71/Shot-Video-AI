// รปภ.กะดึก ตอนที่ 2: ของหายให้แจ้งที่ป้อม · ช็อตทั้งหมดอิงเวลาจากไฟล์เสียงจริง
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readLines, buildEpisode } from "../../kit/episode.mjs";
import { kit, f1, S, I, P, place, vb, near, HELD, spray, sprayJs, hush, peek } from "../../kit/shots.mjs";
import * as X from "../../kit/extras.mjs";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LN = readLines(ROOT);
const CAPS = {
  "กลิ่นคล้ายหน้าบ้านฉันเลยนะคะ": ["กลิ่นคล้าย", "หน้าบ้านฉันเลยนะคะ"], "ทำงานดีกว่ากล้องวงจรปิดอีก": ["ทำงานดีกว่า", "กล้องวงจรปิดอีก"],
  "คืนนั้นก็ไม่มีใครได้ยินอะไรเลยนะ": ["คืนนั้นก็ไม่มีใคร", "ได้ยินอะไรเลยนะ"], "เป็นบ้านของคนที่เคยเอาพวงมาลัยมาให้ผม": ["เป็นบ้านของคนที่", "เคยเอาพวงมาลัยมาให้ผม"],
  "เมื่อคืนได้ยินเสียงอะไรไหมครับ": ["เมื่อคืน", "ได้ยินเสียงอะไรไหมครับ"], "เงินบ้านเขาหายไปสองหมื่น": ["เงินบ้านเขา", "หายไปสองหมื่น"], "ผมแค่พูดว่าหอมเองนะครับพี่": ["ผมแค่พูดว่า", "หอมเองนะครับพี่"],
  "ผ่านมาเกินครึ่งทางแล้วครับ": ["ผ่านมา", "เกินครึ่งทางแล้วครับ"],
};
const { L, cut, at2, talk, wallTalk, kaewAt, SH, shot } = kit(LN);
const rel = (s, t) => f1(t - s.start);
const card = (p, head, text, o = {}) => I.note(`${p}-n`, { head, text, ...o });
const withCard = (o, c, t, g = 0.6) => ({ ...o, css: c.css, over: c.html, js: [o.js || "", c.js(t)].join("\n"), cues: [...(o.cues || []), ["paper", t, g]] });

// ---------- ต่อจากตอน 1 ----------
shot("s01", 0, (s) => wallTalk(s, { expression: "worried", pose: "pocket" }, (a) => talk(a.express("smile", 0.95), s, 1)));
shot("s02", cut(2), (s) => kaewAt(s, { expression: "smile", pose: "tilt" }, 0.95, (a) => talk(a, s, 2).look(-0.9, 0, 2.2)));
shot("s03", cut(3), (s) => ({ svg: S.boothIn(s.id, { flicker: false }), vb: vb(300, 30, 1500), js: "", push: { anchor: [54, 36] }, cues: [["sandal", 0.15, 0.72], ["drag", 0.44, 0.56], ["sandal", 0.92, 0.5], ["drag", 1.22, 0.36], ["sandal", 1.7, 0.3], ["drag", 1.98, 0.18]] }));
shot("s04", cut(4), (s) => ({ ...wallTalk(s, { expression: "smile", view: "left45", views: ["front"] }, (a) => a.express("suspicious", 0.5).look(-1, 0, 0.6)), vb: vb(380, 90, 1160) }));

// ---------- หลังที่สาม ----------
shot("s05", cut(5), (s) => {
  const p = s.id, c = card(p, "บ้านเลขที่ 10", "02:00"), t0 = 1.35;
  const seq = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2].map((n, i) => [n, t0 + i * 0.13]);
  return withCard({ svg: S.soi(p, { live: true, mistN: 7 }) + spray(p, 420, 800), js: [S.lightsOut(p, seq), S.mistJs(p, s.dur, 7, 420), sprayJs(p, 0.1, 900, 320)].join("\n"), push: { anchor: [50, 52] }, cues: [["spray", 0.1], ["boom", t0], ...seq.map(([, t], i) => ["switch", t, 0.45 + i * 0.05])] }, c, 0.35);
});
// หน้าต่างบ้านเลขที่ 4 มองจากข้างนอก: คนยืนในห้อง กรอบหน้าต่างทับอยู่ข้างหน้า
const window4 = (p, inner, { no = false } = {}) => `${I.litRoom()}<clipPath id="${p}-c"><rect x="430" y="90" width="1060" height="800"/></clipPath><g clip-path="url(#${p}-c)">${inner}</g>${I.litRoomFront()}${no ? S.houseNo(4, 1590, 330, 1.1) : ""}`;
shot("s06", cut(6), (s) => ({ ...hush(s.id, s.dur, 0.3), vb: vb(420, 160, 1080), push: { anchor: [48, 44] }, cues: [["cloth", 0.22, 0.7]] }));
shot("s07", at2(6, 1), (s) => ({ svg: S.curtains(s.id), js: S.curtainsJs(s.id, 0.12), push: { anchor: [50, 45] }, cues: [["curtain", 0.12], ["switch", 0.67, 0.8], ["switch", 0.79, 0.8], ["switch", 0.91, 0.8]] }));
shot("s08", at2(6, 2), (s) => ({ ...peek(s.id, s.dur, [[1, 0, 0.35], [0, 0.2, 0.95]], 1.05, 0.4), push: { anchor: [56, 46] }, cues: [["cloth", 1.05, 0.8]] }));
shot("s09", cut(7), (s) => {
  const p = s.id, m = P.guard({ id: `${p}g`, view: "right", views: ["right45", "front"], x: -900, pose: "stand", expression: "smile" }), t = f1(rel(s, at2(7, 1)) + 0.5);
  return { svg: I.cctv(p, `${S.soi(`${p}v`, { dark: S.HOUSES })}${place(780, 350, 0.45, m.svg)}`, { cam: "CAM 2", time: "02:14", vb: "300 190 1320 742" }), res: 1.3, js: [m.act().idle(0, s.dur).walk(0, t, { distance: 900 }).turn("front", f1(t + 0.05), 0.3).pose("salute", f1(t + 0.4), 0.35).js(), `tl.set("#${p}-rec", { opacity: 0 }, 0.8); tl.set("#${p}-rec", { opacity: 1 }, 1.4); tl.set("#${p}-rec", { opacity: 0 }, 2.0); tl.set("#${p}-rec", { opacity: 1 }, 2.6);`].join("\n"), push: { anchor: [50, 46] } };
});
const drop = (s, a, b) => { const p = s.id; return withCard({ svg: I.bottle(p, a, { lamp: true }), vb: vb(240, 60, 1500), js: `tl.fromTo("#${p}-liq", { attr: { transform: "translate(0 ${I.levelY(a)})" } }, { attr: { transform: "translate(0 ${I.levelY(b)})" }, duration: 0.6, ease: "power1.inOut" }, 0.15);`, push: { anchor: [46, 52] }, cues: [["glass", 0.03]] }, card(p, "ขีดข้างขวด", `เหลือ ${b}`, { y: 110 }), 0.5); };
shot("s10", cut(8), (s) => drop(s, 3, 2));

// ---------- ของหาย แจ้งที่ป้อม ----------
const PAD = `<g transform="translate(40 -50)">${I.heldPad()}</g>`;
const booth2 = (left, right) => `${S.boothOut("b", { day: true })}${S.lostSign(70, 556, 0.92)}${place(300, 170, 0.95, left.svg)}${place(1040, 150, 0.95, right.svg)}`;
shot("s11", cut(9), (s) => {
  const p = s.id, z = P.tim({ id: `${p}z`, view: "right", views: ["right45"], x: -760, expression: "worried" }), g = P.guard({ id: `${p}g`, view: "left45", expression: "neutral", pose: "hold", held: PAD });
  return { svg: booth2(z, g), js: [z.act().idle(0, s.dur).walk(0, 1.4, { distance: 760 }).js(), g.act().idle(0, s.dur).look(-0.6, 0, 0.8).express("smile", 3.1).js()].join("\n"), push: { anchor: [50, 44] }, cues: [["birds", 0]] };
});
shot("s12", cut(10), (s) => {
  const p = s.id, z = P.tim({ id: `${p}z`, view: "right45", expression: "worried" }), g = P.guard({ id: `${p}g`, view: "left45", pose: "hold", held: PAD });
  return { svg: booth2(z, g), vb: vb(340, 120, 960), js: [talk(z.act().idle(0, s.dur), s, 10).pose("explain", 1.7).js(), g.act().idle(0, s.dur).look(-0.5, 0.8, 0.9).look(-0.7, 0, 2.6).js()].join("\n"), push: { anchor: [36, 36] } };
});
const dayNear = (m, x, k = 1.6, y = 150) => S.boothOut("b", { day: true }) + near(m, "", k, x, y);
shot("s13", cut(11), (s) => {
  const m = P.guard({ id: `${s.id}g`, view: "left45", pose: "hold", held: PAD, expression: "suspicious" });
  return { svg: dayNear(m, 1040), js: talk(m.act().idle(0, s.dur), s, 11).js(), push: { anchor: [54, 34] } };
});
shot("s14", cut(12), (s) => {
  const m = P.tim({ id: `${s.id}z`, view: "right45", views: ["front"], expression: "neutral" }), t = rel(s, at2(12, 1));
  return { svg: dayNear(m, 860, 1.6, 78), js: talk(m.act().idle(0, s.dur).express("scared", f1(t - 0.15)).look(-1, 0.3, t).look(-0.4, 0.8, f1(t + 1.7)), s, 12).js(), push: { anchor: [46, 34], rate: 0.028 } };
});
shot("s15", cut(13), (s) => {
  const m = P.guard({ id: `${s.id}g`, view: "left45", pose: "hold", held: PAD, look: [-0.4, 0.8], expression: "neutral" });
  return { svg: dayNear(m, 1000), vb: vb(500, 130, 1060), js: m.act().idle(0, s.dur).look(-0.9, 0, 0.35).express("suspicious", 0.6).js(), push: { anchor: [50, 34] } };
});
shot("s16", cut(14), (s) => {
  const p = s.id, t = f1(rel(s, at2(14, 1)) + 0.1);
  return { svg: I.reports(p, 10, [7]), js: `tl.fromTo("#${p}-new", { y: -860, rotation: -14, transformOrigin: "50% 50%" }, { y: 0, rotation: 0, duration: 0.45, ease: "power2.in" }, ${f1(t - 0.45)});`, push: { anchor: [50, 52] }, cues: [["paper", t, 1.1], ["drawer", f1(t + 0.7)]] };
});

// ---------- หลังที่สี่: คนที่เผลอทัก ----------
shot("s17", cut(15), (s) => {
  const p = s.id, a = P.thee({ id: `${p}a`, view: "right45", expression: "smile" }), b = P.nuch({ id: `${p}b`, view: "left45", expression: "neutral" }), g = P.guard({ id: `${p}g`, view: "right45", expression: "neutral", look: [1, 0], pose: "hold", held: HELD, pocket: false }), c = card(p, "บ้านเลขที่ 4", "02:00", { x: 1240, y: 96, rot: 1 });
  return withCard({ svg: window4(p, place(420, 220, 1.0, a.svg) + place(840, 250, 1.0, b.svg), { no: true }) + place(-230, 210, 1.25, g.svg, "DARK"), js: [a.act().idle(0, s.dur).say(0.5, 1.5).js(), b.act().idle(0, s.dur).say(2.0, 3.0).js(), g.act().idle(0, s.dur).js()].join("\n"), push: { anchor: [48, 42] } }, c, 0.4);
});
shot("s18", cut(16), (s) => {
  const p = s.id, a = P.thee({ id: `${p}a`, view: "front", expression: "neutral" });
  return { svg: window4(p, place(300, 150, 1.1, a.svg)), vb: vb(440, 192, 680), js: a.act().idle(0, s.dur).look(0.6, -0.8, 0.15).express("happy", 0.75).js(), push: { anchor: [46, 44], rate: 0.03 } };
});
shot("s19", cut(17), (s) => {
  const p = s.id, a = P.thee({ id: `${p}a`, view: "front", expression: "happy" }), b = P.muffler(P.nuch({ id: `${p}b`, view: "left", expression: "shocked" }), "side"), t = f1(L(17).end - s.start + 0.02);
  return { svg: window4(p, `${place(300, 150, 1.1, a.svg)}<g id="${p}-nu">${place(647, 190, 1.1, b.svg)}</g>`), vb: vb(280, 90, 1360), js: [talk(a.act().idle(0, s.dur), s, 17).express("shocked", f1(t + 0.12), 0.1).look(1, 0, f1(t + 0.5)).js(), b.act().idle(0, s.dur).pose("muffle", f1(t - 0.12), 0.22).js(), `tl.fromTo("#${p}-nu", { x: 640 }, { x: 0, duration: 0.22, ease: "power3.out" }, ${f1(t - 0.12)});`].join("\n"), push: { anchor: [44, 42] }, cues: [["cloth", f1(t - 0.02), 1.2]] };
});
shot("s20", cut(18), (s) => {
  const p = s.id, t0 = 0.5, seq = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n, i) => [n, t0 + i * 0.075]);
  return { svg: S.soi(p, { live: true }), js: S.lightsOut(p, seq), push: { anchor: [50, 48], rate: 0.03 }, cues: [["boom", t0], ...seq.map(([, t]) => ["switch", t, 0.8])] };
});
shot("s21", cut(19), (s) => {
  const p = s.id, a = P.thee({ id: `${p}a`, view: "right", pose: "give", expression: "sad", look: [0, 0.8] }), b = P.nuch({ id: `${p}b`, view: "left45", pose: "hips", expression: "worried" });
  return { svg: `${S.living(p, { day: true })}<g transform="translate(792 548) scale(.95)">${I.emptyEnvelope()}</g>${place(360, 170, 0.74, a.svg)}${place(930, 190, 0.74, b.svg)}`, vb: vb(380, 120, 1240), js: [a.act().idle(0, s.dur).js(), b.act().idle(0, s.dur).look(-0.8, 0.6, 0.6).js()].join("\n"), push: { anchor: [46, 42] }, cues: [["paper", 0.9, 0.7]] };
});
shot("s22", cut(20), (s) => {
  const p = s.id, a = P.thee({ id: `${p}a`, view: "right45", expression: "scared" }), g = P.guard({ id: `${p}g`, view: "left45", pose: "hold", held: PAD });
  return { svg: booth2(a, g), vb: vb(440, 110, 1260), js: [talk(a.act().idle(0, s.dur).pose("explain", 0.25), s, 20).js(), g.act().idle(0, s.dur).look(-0.6, 0, 0.2).js()].join("\n"), push: { anchor: [42, 34] } };
});
shot("s23", cut(21), (s) => {
  const p = s.id, m = P.guard({ id: `${p}g`, view: "left45", views: ["front"], expression: "neutral" }), a = P.thee({ id: `${p}a`, view: "back" });
  return { svg: dayNear(m, 1130, 1.5) + place(-420, 60, 2.1, a.svg), js: talk(m.act().idle(0, s.dur).pose("explain", 0.2).express("smile", 1.0), s, 21).js() + "\n" + a.act().idle(0, s.dur).js(), push: { anchor: [58, 34] } };
});
shot("s24", cut(22), (s) => {
  const p = s.id, m = [["เมื่อคืนบ้านเลขที่ 4 ทักใช่ไหม", "#7E6C8C"], ["ของหายเลย เห็นไหม", "#B0704A"], ["บอกแล้วว่าห้ามทัก", "#9A4F3E"], ["อย่าไปคุยกับบ้านนั้นนะ", "#4F8A80"], null, ["สาธุๆๆ", "#5A74A8"]].map((x) => (x ? { t: x[0], c: x[1] } : { sys: true, t: "ธีร์ ถูกนำออกจากกลุ่ม" }));
  const at = [0.04, 0.24, 0.44, 0.64, 1.0, 2.55];
  return { svg: I.chat(p, m, { clock: "07:52", at: (i) => `07:${40 + i * 2}` }), js: at.map((t, i) => `tl.fromTo("#${p}-b${i}", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.16, ease: "power2.out" }, ${t});`).join("\n"), push: { anchor: [50, 46] }, cues: at.map((t) => ["ping", t]) };
});
shot("s25", cut(23), (s) => {
  const p = s.id, a = P.thee({ id: `${p}a`, view: "front", expression: "sad", look: [0, 0.6] });
  return { svg: `${S.soiDay()}<g id="${p}-w">${place(772, 330, 0.47, a.svg)}</g>`, vb: vb(260, 150, 1400), js: [a.act().idle(0, s.dur).walk(0, s.dur, {}).js(), `tl.fromTo("#${p}-w", { scale: 0.86, svgOrigin: "960 640" }, { scale: 1.06, duration: ${s.dur}, ease: "none" }, 0);`].join("\n"), push: { anchor: [50, 46] }, cues: [["birds", 0]] };
});
shot("s26", at2(23, 2), (s) => ({ svg: S.curtains(s.id, { day: true }), js: S.curtainsJs(s.id, 0.25).replace(/ tl\.set\([^;]*;/g, ""), push: { anchor: [50, 45] }, cues: [["curtain", 0.25, 1.1]] }));
shot("s27", cut(24), (s) => drop(s, 2, 1));

// ---------- แก้วมาอีก (v2 เวอร์ชันหลอน: คอเอียงชัด + ลากขา + รอยนิ้วชื้นด้านในป้อม) ----------
shot("s28", cut(25), (s) => {
  const p = s.id, c = card(p, "", "02:30", { rot: -1 });
  const lines = [1, 2, 3, 4].map((n) => ({ row: n + (n > 0 ? 0 : 0), t: `คืนที่ ${n}   เหตุการณ์ปกติ`, red: true, size: 62 }));
  return withCard({ svg: `${I.page(p, { head: "", date: "คืนวันพระ", lines })}<g id="${p}-sh" opacity=".56">${I.softShadow(`<path d="M 380 1300 C 360 820 420 560 560 470 C 570 305 705 205 825 232 C 945 262 965 398 886 520 C 1020 600 1070 850 1070 1300 Z" fill="#120A16"/>`, [300, 140, 860, 1200], 16)}</g>${I.penHand(`${p}-h`, 1080, 572, I.RED)}`, vb: vb(330, 60, 1300), js: `tl.fromTo("#${p}-h", { x: -80 }, { x: 0, duration: 0.6, ease: "none" }, 0); tl.fromTo("#${p}-sh", { x: -900, y: 260 }, { x: 60, y: 0, duration: 1.7, ease: "power1.out" }, 0.9);`, push: { anchor: [50, 40] }, cues: [["penshort", 0.05], ["sandal", 0.85, 0.65], ["drag", 1.18, 0.54], ["sandal", 1.68, 0.85], ["drag", 2.02, 0.72], ["sandal", 2.48, 1.05]] }, c, 0.3, 0.5);
});
shot("s29", cut(26), (s) => ({ ...kaewAt(s, { expression: "neutral", pose: "tilt2", pale: true, dread: 2 }, 1.0, (a) => talk(a, s, 26)), vb: vb(640, 90, 900) }));
shot("s30", cut(27), (s) => wallTalk(s, { look: [-0.2, 1], view: "left45", expression: "neutral" }, (a) => talk(a.look(-0.8, 0.1, 1.0).look(-0.2, 1, 1.9), s, 27)));
shot("s31", cut(28), (s) => kaewAt(s, { expression: "smile", pose: "tilt", pale: true, dread: 2 }, 1.0, (a) => talk(a.pose("tilt2", 0.08, 0.42).express("neutral", 0.32, 0.25), s, 28)));
shot("s32", at2(28, 1), (s) => ({ ...kaewAt(s, { expression: "neutral", pose: "tilt2", pale: true, dread: 2 }, 1.0, (a) => talk(a, s, 28)), vb: vb(770, 250, 560), push: { anchor: [48, 46], rate: 0.036 } }));
shot("s33", cut(29), (s) => ({ svg: S.boothIn(s.id, { guest: X.glassSmudge(1220, 450, 0.62) }), vb: vb(500, 60, 1160), js: "", push: { anchor: [60, 44] } }));
shot("s34", f1(L(29).start + 1.35), (s) => {
  const p = s.id, t = rel(s, L(30).start + 0.1);
  return { svg: I.petalDesk(p, 1) + I.penHand(`${p}-h`, 1130, 790, null), vb: vb(460, 330, 1240), js: `tl.fromTo("#${p}-h", { x: 900, y: 120 }, { x: 0, y: 0, duration: 0.5, ease: "power2.out" }, ${f1(t - 0.35)}); tl.to("#${p}-h", { x: 980, y: 60, duration: 0.55, ease: "power2.in" }, ${f1(t + 0.35)});\n${[0, 1, 2, 3].map((i) => `tl.to("#${p}-pt${i}", { x: ${880 - i * 30}, y: ${40 + i * 26}, duration: 0.5, ease: "power2.in" }, ${f1(t + 0.42 + [0, 0.1, 0.05, 0.14][i])});`).join("\n")}`, push: { anchor: [58, 62] }, cues: [["cloth", f1(t + 0.4), 0.8]] };
});
// รอยนิ้วชื้นบนกระจก: ช็อตเดียวต่อเนื่อง มือเช็ดฝั่งนอกไม่ออก → ดึงกลับแล้วมือฝั่งในเช็ดออกเป็นรอยเปียกเย็น
shot("s34b", cut(31), (s) => {
  const p = s.id, tIn = rel(s, at2(31, 1));
  return {
    svg: X.boothGlassClose(p, {
      outsideHand: I.penHand(`${p}-ho`, 820, 560, null),
      insideHand: I.penHand(`${p}-hi`, 800, 535, null),
      wipe: true,
    }),
    vb: vb(300, 100, 1320),
    js: [
      `tl.set("#${p}-hi", { x: 560, y: 420 }, 0);`,
      `tl.fromTo("#${p}-ho", { x: -160, y: 280 }, { x: 0, y: 0, duration: 0.38, ease: "power2.out" }, 0.06);`,
      `tl.to("#${p}-ho", { x: 260, y: -24, duration: 0.44, ease: "sine.inOut" }, 0.48);`,
      `tl.to("#${p}-ho", { x: 18, y: 14, duration: 0.4, ease: "sine.inOut" }, 0.96);`,
      `tl.to("#${p}-ho", { x: -320, y: 340, opacity: 0, duration: 0.32, ease: "power2.in" }, ${f1(Math.max(1.38, tIn - 0.25))});`,
      `tl.to("#${p}-hi", { x: 0, y: 0, duration: 0.36, ease: "power2.out" }, ${f1(tIn + 0.08)});`,
      `tl.to("#${p}-hi", { x: 340, y: 14, duration: 0.58, ease: "power1.inOut" }, ${f1(tIn + 0.52)});`,
      `tl.to(["#${p}-wp", "#${p}-wr"], { strokeDashoffset: 0, duration: 0.58, ease: "power1.inOut" }, ${f1(tIn + 0.52)});`,
      `tl.to("#${p}-hi", { x: 560, y: 380, duration: 0.36, ease: "power2.in" }, ${f1(tIn + 1.48)});`,
    ].join("\n"),
    push: { anchor: [50, 46], rate: 0.028 },
    cues: [["cloth", 0.48, 0.65], ["cloth", 0.96, 0.55], ["cloth", f1(tIn + 0.54), 0.9], ["rasp", f1(tIn + 1.35), 0.42]],
  };
});

// ---------- หลังที่ห้า ----------
shot("s35", cut(32), (s) => {
  const p = s.id, g = P.guard({ id: `${p}g`, view: "back" }), c = card(p, "บ้านเลขที่ 12", "02:00");
  return withCard({ svg: `${S.soi(p, { dark: S.HOUSES, mistN: 5 })}${spray(p, 1040, 640)}<g id="${p}-w">${place(832, 430, 0.32, g.svg, "NIGHT")}</g>`, vb: vb(400, 230, 1120), js: [g.act().idle(0, s.dur).walk(0, s.dur, {}).js(), S.mistJs(p, s.dur, 5, 260), sprayJs(p, 0.7, 330, 160), `tl.fromTo("#${p}-w", { scale: 1.06, svgOrigin: "960 520" }, { scale: 0.8, duration: ${s.dur}, ease: "none" }, 0);`].join("\n"), push: { anchor: [50, 44] }, cues: [["spray", 0.7, 0.8]] }, c, 0.35);
});
shot("s36", cut(33), (s) => {
  const p = s.id, c = card(p, "20,000 × 5 หลัง", "= 100,000", { x: 1404, y: 540, rot: 2 });
  return withCard({ svg: I.moneyDesk(p, 5), js: [0, 1, 2, 3, 4].map((i) => `tl.fromTo("#${p}-m${i}", { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.14, ease: "power2.in" }, ${f1(0.06 + i * 0.17)});`).join("\n"), push: { anchor: [50, 46] }, cues: [["cash", 0.06]] }, c, 1.15);
});
shot("s37", cut(34), (s) => {
  const p = s.id;
  return { svg: I.targetTable(p, [1, 2, 3, 4]) + I.penHand(`${p}-h`, 836, 654, I.RED), vb: vb(330, 290, 1280), js: `tl.fromTo("#${p}-h", { x: 60, y: 60 }, { x: 0, y: 0, duration: 0.25, ease: "power2.out" }, 0.05); tl.to("#${p}-x5", { strokeDashoffset: 0, duration: 0.34, ease: "power1.inOut" }, 0.4); tl.to("#${p}-h", { x: 262, y: -142, duration: 0.34, ease: "power1.inOut" }, 0.4); tl.to("#${p}-h", { x: 620, y: 60, duration: 0.5, ease: "power2.in" }, 1.1);`, push: { anchor: [50, 44] }, cues: [["penslash", 0.4]] };
});
shot("s38", cut(35), (s) => wallTalk(s, { expression: "smile", pose: "hold", held: `<g transform="translate(40 -40)">${I.heldNotes()}</g>`, look: [-0.6, 0.8] }, (a) => a.express("happy", 0.9).look(-0.3, 0.9, 1.3)));
shot("s39", cut(36), (s) => {
  const p = s.id;
  return withCard({ svg: I.looseBottle(p, 830) + I.penHand(`${p}-h`, 1050, 560, null), vb: vb(240, 60, 1500), js: `tl.fromTo("#${p}-liq", { attr: { transform: "translate(0 830)" } }, { attr: { transform: "translate(0 868)" }, duration: 1.0, ease: "power1.in" }, 0.1); tl.fromTo("#${p}-h", { x: 900, y: 200 }, { x: 0, y: 0, duration: 0.45, ease: "power2.out" }, 1.2); tl.to(["#${p}-h", "#${p}-bot"], { x: 1500, y: 120, duration: 0.55, ease: "power2.in" }, 1.85);`, push: { anchor: [48, 54] }, cues: [["glass", 1.85, 0.8]] }, card(p, "ขีดข้างขวด", "เหลือ 0", { y: 110 }), 0.75);
});

await buildEpisode({
  root: ROOT, title: "รปภ.กะดึก ตอนที่ 2: ของหายให้แจ้งที่ป้อม", lines: LN, shots: SH, captions: CAPS,
  watermark: "รปภ.กะดึก", // ใส่ชื่อช่องจริงตรงนี้เมื่อผู้ใช้บอก
  audio: (sh) => { const at = (id) => sh.find((s) => s.id === id).start; return {
    bed: [["lair", 0, at("s05")], ["night", at("s05") + 0.05, at("s11")], ["day", at("s11"), f1(L(12).start - 0.05)], ["day", at("s15"), at("s17")], ["night", at("s17"), f1(L(17).start - 0.05)], ["night", at("s20") + 0.4, at("s21")], ["day", at("s21"), at("s27")], ["night", at("s27"), at("s29")], ["lair", at("s30"), at("s33")], ["night", at("s35"), f1(L(35).end + 0.05)]],
  }; },
});
