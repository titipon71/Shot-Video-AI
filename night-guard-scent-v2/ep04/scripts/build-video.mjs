// รปภ.กะดึก ตอนที่ 4: บ้านหลังแรก · ช็อตทั้งหมดอิงเวลาจากไฟล์เสียงจริง
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readLines, buildEpisode } from "../../kit/episode.mjs";
import { kit, f1, S, I, P, place, vb, near } from "../../kit/shots.mjs";
import * as X from "../../kit/extras.mjs";
import * as H1 from "../../kit/house1.mjs";
import { cctvStatic } from "../../kit/cctv-static.mjs";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LN = readLines(ROOT);
const CAPS = {
  "เงาข้างหลังผมก็ยังยืนอยู่ที่เดิม": ["เงาข้างหลังผม", "ก็ยังยืนอยู่ที่เดิม"],
  "เหลืออีกสองวันพระนะน้อง": ["เหลืออีก", "สองวันพระนะน้อง"],
  "คืนที่เก้าพี่พาลูกน้องไปลากเอง": ["คืนที่เก้าพี่พาลูกน้อง", "ไปลากเอง"],
  "ผมออกจากป้อมก่อนตีสองห้านาที": ["ผมออกจากป้อม", "ก่อนตีสองห้านาที"],
  "ที่ผมบอกว่าไม่มีใครอยู่แล้ว": ["ที่ผมบอกว่า", "ไม่มีใครอยู่แล้ว"],
  "มีต้นแก้วอยู่ต้นเดียวในซอย": ["มีต้นแก้ว", "อยู่ต้นเดียวในซอย"],
  "คืนนั้นเธอได้ยินผมเดินอยู่ข้างล่าง": ["คืนนั้นเธอได้ยิน", "ผมเดินอยู่ข้างล่าง"],
  "รองเท้าแตะหลุดอยู่ข้างหนึ่ง": ["รองเท้าแตะหลุด", "อยู่ข้างหนึ่ง"],
  "ทุกบ้านพูดเหมือนกันหมด": ["ทุกบ้านพูดเหมือนกันหมด"],
  "แต่คนที่ได้ยินชัดที่สุด": ["แต่คนที่", "ได้ยินชัดที่สุด"],
};
const { L, cut, at2, talk, wallTalk, SH, shot } = kit(LN);
const rel = (s, t) => f1(t - s.start);
const card = (p, head, text, o = {}) => I.note(`${p}-n`, { head, text, ...o });
const withCard = (o, c, t, g = 0.6) => ({ ...o, css: c.css, over: c.html, js: [o.js || "", c.js(t)].join("\n"), cues: [...(o.cues || []), ["paper", t, g]] });
const tired = (o) => P.guard({ bags: true, ...o }); // ปัจจุบัน: นอนไม่หลับ
const first = (o) => P.guard({ ...o });             // คืนแรก: ยังไม่มีถุงใต้ตา
const shade = (el, o) => `<rect id="${el}" x="-600" y="-600" width="3200" height="2400" fill="#04060F" opacity="${o}"/>`;
const lids = (id, v, t, d = 0.12) => ["a", "b"].map((e) => `tl.to("#${id}-eye${e}", { attr: { transform: "scale(1 ${v})" }, duration: ${d}, ease: "power1.inOut" }, ${f1(t)});`).join(" ");
const go = (p, a, b, t, d) => `tl.fromTo("#${p}-cur", { x: ${a[0]}, y: ${a[1]} }, { x: ${b[0]}, y: ${b[1]}, duration: ${d}, ease: "power2.inOut" }, ${t});`;

// ---------- ต่อจากตอน 3: ภาพกล้องเดิมซ้ำๆ ----------
const leaner = (p, o = {}) => P.guard({ id: `${p}g`, view: "left45", expression: "smile", look: [-0.7, 0.1], ...o });

// ---------- จอกล้องวงจรปิดซ่า: สลับภาพมี/ไม่มีแก้วในกระจกข้างหลังปราบ (s01–s02) ----------
// เวลาเป็นวินาทีของตอน · ช่วงแรกแก้วโผล่แค่ 2–3 เฟรมระหว่างสัญญาณเสีย แล้วถี่และนานขึ้น จบด้วยเห็นแก้วชัดก่อนตัดไปฉากโทรศัพท์
const fr = (f) => f / 30;
const CCTV_STATIC = {
  fps: 30,
  bursts: [
    { at: fr(19), frames: 3 },
    { at: fr(34), frames: 3 },
    { at: fr(49), frames: 4 },
    { at: fr(64), frames: 4 },
    { at: fr(80), frames: 5, loss: 1 },
    { at: fr(97), frames: 5, loss: 1 },
    { at: fr(113), frames: 4 },
    { at: fr(125), frames: 3, loss: 1 },
  ],
  shows: [
    { at: fr(19), frames: 3 },
    { at: fr(34), frames: 3 },
    { at: fr(49), frames: 5 },
    { at: fr(64), frames: 6 },
    { at: fr(80), frames: 8 },
    { at: fr(97), frames: 10 },
    { at: fr(113), frames: 10 },
    { at: fr(128), frames: 14, hold: true },
  ],
};
shot("s01", 0, (s) => {
  const p = s.id, m = leaner(p), a = m.act().idle(0, s.dur), at = [0.5, 1.0, 1.5];
  a.say(0.05, 0.4).say(0.62, 0.9).say(1.12, 1.4).say(1.62, 1.95);
  const lines = `<g id="${p}-rw" opacity="0"><rect x="170" y="44" width="1580" height="862" fill="#BFF5D8" opacity=".16"/>${[150, 330, 420, 600, 760].map((y, i) => `<rect x="170" y="${y}" width="1580" height="${[14, 34, 10, 46, 20][i]}" fill="#DFFFEE" opacity="${[0.5, 0.25, 0.6, 0.2, 0.4][i]}"/>`).join("")}<path d="M 1010 420 L 900 490 L 1010 560 Z M 1120 420 L 1010 490 L 1120 560 Z" fill="#E9FFF3"/></g>`;
  const CS1 = cctvStatic(p, { ...CCTV_STATIC, shotStart: s.start, dur: s.dur, kaewOpacity: 0.92 });
  const tags = [1, 2, 3, 4].map((n, i) => `<g id="${p}-rt${i}" opacity="${i ? 0 : 1}"><text x="226" y="178" font-family="Kanit" font-weight="600" font-size="40" fill="#9FD9BA">ดูซ้ำรอบที่ ${n}</text></g>`).join("");
  return { svg: X.boothCctv(p, m, "860 236 1040 567", { petals: true, behind: X.kaewReflect(p, { opacity: 0.92, dread: 4, dreadMask: false }), night: tags + lines }) + CS1.svg, res: 1.7, js: [a.js(), CS1.js, ...at.map((q, i) => `tl.set("#${p}-rw", { opacity: 1 }, ${f1(q - 0.1)}); tl.fromTo("#${p}-rw", { y: -30 }, { y: 40, duration: 0.18, ease: "none", immediateRender: false }, ${f1(q - 0.1)}); tl.set("#${p}-rw", { opacity: 0 }, ${f1(q + 0.08)}); tl.set("#${p}-rt${i}", { opacity: 0 }, ${q}); tl.set("#${p}-rt${i + 1}", { opacity: 1 }, ${q}); tl.set("#${p}-lean", { x: ${[-10, 8, 0][i]} }, ${q});`)].join("\n"), push: { anchor: [48, 44] }, cues: at.map((q) => ["click", f1(q - 0.1), 0.9]) };
});
shot("s02", at2(1), (s) => {
  const p = s.id, m = leaner(p, { expression: "happy" }), b = tired({ id: `${p}b`, view: "back" });
  const CS2 = cctvStatic(p, { ...CCTV_STATIC, shotStart: s.start, dur: s.dur, kaewOpacity: 0.96 });
  return { svg: `<rect x="-20" y="-20" width="1960" height="1120" fill="#181B23"/><g transform="translate(330 30) scale(.86)">${X.boothCctv(p, m, "920 260 920 502", { petals: true, behind: X.kaewReflect(p, { opacity: 0.96, dread: 4, dreadMask: false }) })}${CS2.svg}</g><g style="filter:brightness(.34) saturate(.6) hue-rotate(20deg)">${place(700 - 400 * 1.5, 250, 1.5, b.svg)}</g><path d="M 560 560 C 590 420 800 420 834 560" stroke="#7CF0B4" stroke-width="0" fill="none"/>`, res: 1.7, js: [m.act().idle(0, s.dur).js(), b.act().idle(0, s.dur).js(), CS2.js].join("\n"), push: { anchor: [64, 42], rate: 0.032 } };
});

// ---------- เฮียชัยทวงเงิน ----------
shot("s03", f1(L(1).end + 0.06), (s) => {
  const p = s.id;
  return { svg: I.debtDesk(p), vb: vb(620, 130, 1240), js: Array.from({ length: 12 }, (_, i) => `tl.set("#${p}-ph", { x: ${i === 11 ? 0 : i % 2 ? 8 : -8}, rotation: ${i === 11 ? 0 : i % 2 ? 0.9 : -0.9} }, ${f1(0.06 + i * 0.055)});`).join(" "), push: { anchor: [66, 44], rate: 0.04 }, cues: [["buzz", 0.05]] };
});
shot("s04", cut(2), (s) => wallTalk(s, { bags: true, pose: "call", expression: "worried", look: [0.1, 0.3] }, (a) => a.look(-0.4, 0.8, 1.2)));
shot("s05", at2(2), (s) => {
  const m = tired({ id: `${s.id}g`, view: "right45", pose: "call", expression: "scared", look: [0.6, 0.7] });
  return { svg: S.boothWall() + near(m, "LAMP", 1.6, 920, 120), vb: vb(440, 110, 980), js: m.act().idle(0, s.dur).look(0.3, 1, 0.4).express("sad", 1.6).js(), push: { anchor: [48, 36], rate: 0.03 } };
});
shot("s06", cut(3), (s) => {
  const p = s.id, t = rel(s, at2(3)), c = card(p, "มีแล้ว / ต้องจ่าย", "140,000 / 180,000", { x: 80, y: 30, size: 52, rot: -1 });
  return withCard({ svg: I.cashDrawer(p, 7), vb: vb(100, 34, 1640), js: [0, 1].map((i) => `tl.fromTo("#${p}-e${i}", { opacity: .35 }, { opacity: 1, duration: 0.24, yoyo: true, repeat: 3, ease: "sine.inOut" }, ${f1(t + i * 0.18)});`).join("\n"), push: { anchor: [52, 60] }, cues: [["drawer", 0.05]] }, c, 0.7);
});
shot("s07", cut(4), (s) => {
  const p = s.id, b = wallTalk(s, { bags: true, pose: "holdHead", expression: "tired", look: [0, 0.8] }, (a) => a);
  return { ...b, svg: b.svg + shade(`${p}-dm`, 0.12), js: `${b.js}\ntl.to("#${p}g-head", { attr: { transform: "translate(0 22) rotate(0)" }, duration: 0.6, ease: "power2.inOut" }, 0.35);`, vb: vb(300, 80, 1320), cues: [["drawer", 0.02, 0.9]] };
});
shot("s08", cut(5), (s) => {
  const p = s.id, at = (x, d, off) => { const i = d - 1 + off; return [x + 72 + (i % 7) * 83, 394 + Math.floor(i / 7) * 116]; };
  const done = [...[1, 8, 16, 23].map((d) => at(280, d, 2)), ...[1, 8, 16].map((d) => at(1000, d, 4))], t0 = 0.12;
  const cross = done.map(([x, y], i) => `<path id="${p}-k${i}" pathLength="1" d="M ${x - 34} ${y + 30} Q ${x} ${y - 4} ${x + 36} ${y - 34}" fill="none" stroke="${I.RED}" stroke-width="11" stroke-linecap="round" stroke-dasharray="1 2" stroke-dashoffset="1.1"/>`).join("");
  return { svg: I.calendar(p) + cross, js: [`tl.set(${JSON.stringify([3, 4, 5, 6, 7, 8, 9].map((k) => `#${p}-o${k}`))}, { strokeDashoffset: 0 }, 0);`, ...done.map((_, i) => `tl.to("#${p}-k${i}", { strokeDashoffset: 0, duration: 0.16, ease: "none" }, ${f1(t0 + i * 0.29)});`)].join("\n"), push: { anchor: [54, 46] }, cues: done.map((_, i) => ["penshort", f1(t0 + i * 0.29)]) };
});
shot("s09", cut(6), (s) => {
  const p = s.id, m = leaner(p), r = tired({ id: `${p}r`, view: "front", expression: "tired" }), k = P.kaew({ id: `${p}kr`, view: "front", pose: "tilt3", pale: true, expression: "neutral", shadow: false, dread: 4, dreadMask: false }), t = f1(rel(s, at2(6)) + 0.55);
  return { svg: `<g id="${p}-on">${X.boothCctv(p, m, "860 236 1040 567", { behind: X.kaewReflect(p, { opacity: 0.88, dread: 4, dreadMask: false }) })}</g><g id="${p}-off" opacity="0"><rect x="170" y="44" width="1580" height="862" fill="#06090B"/><svg x="170" y="44" width="1580" height="862" viewBox="170 44 1580 862"><g style="filter:brightness(.34) contrast(1.25) saturate(.2)" opacity=".46">${near(k, "", 1.38, 1280, 150)}</g><g style="filter:brightness(.5) saturate(.45)" opacity=".64">${near(r, "", 1.7, 940, 110)}</g></svg>${I.bezel()}</g><rect id="${p}-ln" x="170" y="468" width="1580" height="10" fill="#E9FFF3" opacity="0"/>`, res: 1.7,
    js: [m.act().idle(0, s.dur).say(0.1, 1.2).js(), r.act().idle(0, s.dur).js(), `tl.set("#${p}-on", { opacity: 0 }, ${t}); tl.set("#${p}-off", { opacity: 1 }, ${t}); tl.set("#${p}-ln", { opacity: 1 }, ${t}); tl.fromTo("#${p}-ln", { scaleY: 40, transformOrigin: "50% 50%" }, { scaleY: 1, duration: 0.1, ease: "power2.in", immediateRender: false }, ${t}); tl.to("#${p}-ln", { scaleX: 0, duration: 0.16, ease: "power2.in" }, ${f1(t + 0.1)}); tl.set("#${p}-ln", { opacity: 0 }, ${f1(t + 0.27)});`].join("\n"), push: { anchor: [50, 44] }, cues: [["torch", t, 1.1]] };
});

// ---------- คืนที่แปด: ซอยที่นั่งรอ ----------
shot("s10", cut(7), (s) => {
  const p = s.id, g = tired({ id: `${p}g`, view: "back" });
  return withCard({ svg: `${S.soi(p)}<g id="${p}-w">${place(790, 330, 0.46, g.svg, "NIGHT")}</g>`, vb: vb(330, 190, 1240), js: [g.act().idle(0, s.dur).walk(0, s.dur, {}).js(), `tl.fromTo("#${p}-w", { scale: 1.12, svgOrigin: "960 520" }, { scale: 0.76, duration: ${s.dur}, ease: "none" }, 0);`].join("\n"), push: { anchor: [50, 44] }, cues: [["shoe", 0.05, 0.5]] }, card(p, "บ้านเลขที่ 6", "01:55"), 0.35);
});
shot("s11", cut(8), (s) => ({ svg: S.soi(s.id), js: "", push: { anchor: [50, 46], rate: 0.03 } }));
shot("s12", cut(9), (s) => { const p = s.id, b = H1.crewWindows(p); return { svg: b.svg, js: b.cast.flat().map((m) => m.act().idle(0, s.dur).js()).join("\n"), push: { anchor: [50, 46] } }; });
shot("s13", at2(9), (s) => { const p = s.id, b = H1.crewWindows(p); return { svg: b.svg, vb: vb(1190, 404, 640), js: b.cast.flat().map((m) => m.act().js()).join("\n"), push: { anchor: [52, 44], rate: 0.034 } }; });
shot("s14", cut(10), (s) => { const m = tired({ id: `${s.id}g`, view: "front" }); return { svg: S.soi(s.id) + near(m, "NIGHT", 1.6, 960, 130), vb: vb(730, 690, 620), js: m.act().idle(0, s.dur).js(), push: { anchor: [58, 44] } }; });
shot("s15", at2(10), (s) => { const m = tired({ id: `${s.id}g`, view: "front" }); return { svg: `<filter id="${s.id}-nt" x="-20%" y="-10%" width="140%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".80 .03 .02 0 0  .02 .72 .05 0 .005  .03 .07 .84 0 .03  0 0 0 1 0"/></filter>${S.soi(s.id)}<g filter="url(#${s.id}-nt)">${near(m, "", 1.6, 960, -470)}</g>`, vb: vb(850, 512, 660), js: m.act().idle(0, s.dur).js(), push: { anchor: [48, 46] } }; });
shot("s16", cut(11), (s) => ({ svg: S.soi(s.id, { live: true }), vb: vb(690, 370, 560), res: 1, js: S.lightsOut(s.id, [[12, 0.62]]), push: { anchor: [50, 44], rate: 0.03 }, cues: [["boom", 0.62], ["switch", 0.62, 0.6]] }));
shot("s17", cut(12), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "back", views: ["right45", "front"], expression: "scared" }), t0 = 0.2, end = rel(s, L(12).end), d = f1((end - t0) / 10), seq = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2].map((n, i) => [n, t0 + i * d]);
  return { svg: S.soi(p, { live: true, dark: [1, 12] }) + place(960 - 400 * 0.3, 470, 0.3, m.svg, "NIGHT"), js: [S.lightsOut(p, seq), m.act().idle(0, s.dur).turn("front", f1(end + 0.05), 0.4).js()].join("\n"), push: { anchor: [50, 56], rate: 0.028 }, cues: seq.map(([, t], i) => ["switch", t, 0.5 + i * 0.06]) };
});
shot("s18", cut(13), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "front", expression: "scared", look: [-0.8, 0.8] });
  return { svg: S.soi(p, { dark: S.HOUSES }) + place(960 - 400 * 0.42, 420, 0.42, m.svg, "NIGHT") + X.flow(p, 18, 10, { cold: true }), vb: vb(130, 280, 1340), js: [m.act().idle(0, s.dur).look(-0.6, 1, 0.8).js(), X.flowJs(p, s.dur, 18, 10)].join("\n"), push: { anchor: [58, 56], rate: 0.028 } };
});
shot("s19", cut(14), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "front", expression: "scared" });
  return { svg: S.soi(p, { dark: S.HOUSES }) + X.haze(p, 6, 560, 520, { cold: true }) + near(m, "NIGHT", 1.7, 960, 110) + X.coldBreath(p, 970, 598, { s: 1.15 }) + X.haze(`${p}b`, 6, 880, 460, { cold: true }), js: [m.act().idle(0, s.dur).look(0, 0, 0.1).express("shocked", 0.5).look(0.4, 1, 1.7).js(), X.coldBreathJs(p, 0.35, 1.8, 1), X.hazeJs(p, s.dur, 6, 260, 0.65), X.hazeJs(`${p}b`, s.dur, 6, 380, 0.55)].join("\n"), vb: vb(330, 90, 1260), push: { anchor: [50, 34], rate: 0.034 } };
});

// ---------- ขวดแห้ง ----------
const torchGlow = (p, cx, cy, r) => `<defs><radialGradient id="${p}-tg"><stop offset="0" stop-color="#FFF6DC" stop-opacity="1"/><stop offset=".22" stop-color="#FFE6AE" stop-opacity=".8"/><stop offset=".6" stop-color="#FFC46C" stop-opacity=".25"/><stop offset="1" stop-color="#FFB14A" stop-opacity="0"/></radialGradient></defs><circle id="${p}-tc" cx="${cx}" cy="${cy}" r="${r}" fill="url(#${p}-tg)"/>`;
shot("s20", cut(15), (s) => {
  const p = s.id, t = rel(s, at2(15)), h = I.sprayHand(`${p}-noz`, { empty: true }), k = h.indexOf("\n<g"), lit = `${h.slice(0, k)}<g id="${p}-gl" opacity="0">${I.glassGlow(`${p}-gg`)}</g>${h.slice(k)}`;
  return { svg: `${S.soi(p, { dark: S.HOUSES })}${shade(`${p}-dk`, 0.5)}${torchGlow(p, 960, 470, 620)}<g id="${p}-hd"><g transform="translate(985 500) scale(-.88 .88) translate(-860 -480)">${lit}</g></g>`, js: `tl.set("#${p}-tc", { opacity: 0 }, 0); tl.fromTo("#${p}-hd", { y: 760, rotation: -7, transformOrigin: "50% 100%" }, { y: 0, rotation: 0, duration: 0.95, ease: "power2.out" }, 0.1); tl.to("#${p}-tc", { opacity: 1, duration: 0.1 }, ${t}); tl.to("#${p}-gl", { opacity: 1, duration: 0.14 }, ${f1(t + 0.02)}); tl.to("#${p}-dk", { opacity: .74, duration: 0.2 }, ${t});`, push: { anchor: [50, 46], rate: 0.028 }, cues: [["cloth", 0.12, 0.7], ["torch", t]] };
});
shot("s21", f1(L(15).next - 0.06), (s) => {
  const p = s.id;
  return withCard({ svg: `<rect x="-600" y="-600" width="3200" height="2400" fill="#0A0B16"/>${torchGlow(p, 850, 560, 900)}<g id="${p}-b">${I.dryBottle()}</g>`, vb: vb(280, 330, 1100), js: `tl.fromTo("#${p}-b", { rotation: -1.6, svgOrigin: "860 880" }, { rotation: 1.4, duration: ${s.dur}, ease: "sine.inOut" }, 0);`, push: { anchor: [52, 60], rate: 0.034 } }, card(p, "ขีดข้างขวด", "เหลือ 0", { x: 110, y: 110 }), 0.7, 0);
});
shot("s22", cut(17), (s) => {
  const p = s.id, t0 = 0.12, bx = (i) => [470 + (i % 3) * 336 + 294, 268 + Math.floor(i / 3) * 214 + 150];
  return { svg: `${I.targetTable(p, [1, 2, 3, 4, 5, 6, 7])}${[0, 1, 2, 3, 4].map((i) => { const [x, y] = bx(i); return `<g id="${p}-bt${i}"><g transform="translate(${x} ${y}) scale(.56)">${I.heldBottle()}</g></g>`; }).join("")}${[5, 6].map((i) => { const [x, y] = [470 + (i % 3) * 336, 268 + Math.floor(i / 3) * 214]; return `<rect id="${p}-q${i}" x="${x - 8}" y="${y - 6}" width="334" height="210" rx="14" fill="none" stroke="${I.INKB}" stroke-width="12" opacity="0"/>`; }).join("")}`, vb: vb(300, 190, 1400), js: [...[0, 1, 2, 3, 4].map((i) => `tl.fromTo("#${p}-bt${i}", { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.16, ease: "power2.in" }, ${f1(t0 + i * 0.26)});`), ...[5, 6].map((i, j) => `tl.to("#${p}-q${i}", { opacity: 1, duration: 0.12 }, ${f1(rel(s, L(17).end) - 0.1 + j * 0.24)});`)].join("\n"), push: { anchor: [52, 52] }, cues: [0, 1, 2, 3, 4].map((i) => ["glass", f1(t0 + 0.14 + i * 0.26), 0.55]) };
});
shot("s23", cut(18), (s) => { // ภาพเดียวกับตอน 3 นาทีที่ 0:04
  const p = s.id, a = f1(rel(s, at2(18)) + 0.35), hit = (t) => `tl.to("#${p}-noz", { y: 22, duration: 0.06, ease: "power2.in" }, ${f1(t)}); tl.to("#${p}-noz", { y: 0, duration: 0.14 }, ${f1(t + 0.18)});`, b = f1(rel(s, L(18).end) + 0.2);
  return { svg: `<g style="filter:saturate(.55) brightness(.9)"><g transform="translate(-200 -260) scale(1.5)">${S.soi(p)}</g><g transform="translate(1330 470) scale(-.82 .82) translate(-880 -160)">${I.sprayHand(`${p}-noz`, { empty: true })}</g></g>`, js: [hit(a), hit(b)].join("\n"), res: 1.5, push: { anchor: [66, 40], rate: 0.03 }, cues: [["dry", a], ["dry", b]] };
});

// ---------- บ้านเลขที่หนึ่ง: ของที่เห็นมาตลอด ----------
shot("s24", cut(19), (s) => ({ svg: S.gateOne(s.id) + shade(`${s.id}-dk`, 0.22), vb: vb(820, 380, 1000), js: "", push: { anchor: [62, 52], rate: 0.03 } }));
shot("s25", at2(19), (s) => {
  const p = s.id;
  return { svg: `${I.page(p, { head: "คืนวันพระที่ 1", date: "ตี 2", lines: [{ row: 2, t: "เหตุการณ์ปกติ", red: true, size: 92 }] })}${shade(`${p}-dm`, 0)}`, vb: vb(380, 90, 1160), js: `tl.to("#${p}-dm", { opacity: .3, duration: 1.4, ease: "none" }, 1.0);`, push: { anchor: [44, 40], rate: 0.036 }, cues: [["flip", 0.02, 0.9]] };
});
shot("s26", cut(20), (s) => {
  const p = s.id, t = f1(rel(s, at2(20)) - 0.12);
  return { svg: `<g id="${p}-tr">${S.gateOne(p)}</g>${[0, 1, 2, 3, 4, 5].map((i) => `<g id="${p}-pf${i}"><path d="M 0 0 C -7 -6 -7 -19 0 -23 C 7 -19 7 -6 0 0 Z" fill="#FFFDF2" stroke="#B9B29A" stroke-width="1"/></g>`).join("")}<g id="${p}-ds"><g transform="translate(-390 -250) scale(.78)">${I.petalDesk(p, 1)}</g></g>`, vb: vb(120, 130, 960), res: 0.8,
    js: [`tl.to("#${p}-ds", { opacity: 0, duration: 0.55, ease: "power1.inOut" }, ${t});`, ...[0, 1, 2, 3, 4, 5].map((i) => `tl.fromTo("#${p}-pf${i}", { x: ${300 + i * 90}, y: ${250 + (i * 71) % 160}, rotation: ${i * 50} }, { x: ${380 + i * 96}, y: ${640 + (i * 37) % 60}, rotation: ${i * 50 + 260}, duration: ${f1(2.1 + (i % 3) * 0.4)}, ease: "sine.in" }, ${f1(t + 0.1 + i * 0.16)});`)].join("\n"), push: { anchor: [48, 40] } };
});
shot("s27", cut(21), (s) => ({ svg: H1.hall(s.id, { dark: 0, lamp: true }), vb: vb(300, 200, 1400), js: "", push: { anchor: [40, 54] } }));
shot("s28", at2(21), (s) => { const p = s.id; return { svg: H1.ruleNote(p), js: `tl.to("#${p}-ul", { strokeDashoffset: 0, duration: 0.5, ease: "power1.inOut" }, 0.95);`, vb: vb(300, 100, 1500), push: { anchor: [46, 52], rate: 0.03 }, cues: [["paper", 0.05, 0.6], ["penslash", 0.95, 0.7]] }; });

// ---------- คืนแรก ----------
const onStep = (p, m, x, y, k, id) => `<g id="${id}">${place(x - 400 * k, y - 1250 * k, k, m.svg, "DARK")}</g>`;
const SOCKS = { shoes: "#A9AEC4" };
shot("s29", cut(22), (s) => {
  const p = s.id, k = P.resident("lady", { id: `${p}k`, view: "left45", expression: "worried", look: [-0.6, 0.6], shadow: false }), g = P.carry(first({ id: `${p}g`, view: "right", pose: "give", expression: "neutral", look: [0, 0.6], colors: SOCKS, shadow: true }), "s-", "fist", P.TORCH);
  return { svg: H1.hall(p, { who: onStep(p, k, 1772, 464, 0.4, `${p}-up`), dark: 0.4, front: `<g id="${p}-mv">${place(330, 214, 0.56, g.svg, "DARK")}<g style="mix-blend-mode:screen"><path d="M 736 520 L 1010 838 L 740 900 Z" fill="#FFE2A8" opacity=".2"/><ellipse cx="880" cy="880" rx="170" ry="32" fill="url(#POOL)"/></g></g>` }), vb: vb(230, 40, 1690),
    js: [g.act().idle(0, s.dur).walk(0, 1.4, {}).look(0, 0.4, 1.5).js(), k.act().idle(0, s.dur).js(), `tl.fromTo("#${p}-mv", { x: -190 }, { x: 0, duration: 1.4, ease: "none" }, 0); tl.fromTo("#${p}-up", { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.6, ease: "power1.out" }, 1.0);`].join("\n"), push: { anchor: [66, 42] }, cues: [["creak", 0.55], ["creak", 1.45, 0.8]] };
});
shot("s30", cut(23), (s) => {
  const p = s.id, k = P.resident("lady", { id: `${p}k`, view: "left45", expression: "worried", look: [-0.5, 0.8], shadow: false }), at = [0.12, 0.62];
  return { svg: H1.hall(p, { who: onStep(p, k, 1772, 464, 0.4, `${p}-dn`), dark: 0.36 }), vb: vb(1120, 10, 800), js: [k.act().idle(0, s.dur).js(), ...at.map((t, i) => `tl.to("#${p}-dn", { x: ${[-88, -172][i]}, y: ${[0, 52][i]}, duration: 0.36, ease: "power1.inOut" }, ${t});`)].join("\n"), push: { anchor: [56, 50] }, cues: at.map((t) => ["creak", f1(t + 0.2), 0.7]) };
});
shot("s31", at2(23), (s) => {
  const p = s.id, k = P.resident("lady", { id: `${p}k`, view: "right45", pose: "point", expression: "worried", shadow: false }), z = 2.3;
  return { svg: `${H1.switchWall()}<g id="${p}-hd">${place(1150 - 800 * z, 505 - 430 * z, z, k.svg, "DARK")}</g>`, vb: vb(520, 210, 1080), js: `tl.fromTo("#${p}-hd", { x: -330, y: 60 }, { x: 0, y: 0, duration: 0.5, ease: "power2.out" }, 0); tl.to("#${p}-hd", { x: -10, y: 4, duration: 0.3, ease: "sine.inOut" }, 0.55); tl.to("#${p}-hd", { x: -520, y: 90, duration: 0.55, ease: "power2.inOut" }, 0.98);`, push: { anchor: [56, 46], rate: 0.03 }, cues: [["cloth", 0.02, 0.5], ["cloth", 1.0, 0.7]] };
});
shot("s32", cut(24), (s) => {
  const p = s.id, t = f1(rel(s, at2(24)) - 0.1), up = f1(rel(s, L(24).end) + 0.12), c = card(p, "คืนวันพระที่ 1", "02:20", { rot: -1 });
  // เงาร่างแก้วคอพับนอนนิ่งข้างตีนบันได (ใช้ตัวละครจริงในเงามืด ไม่มีภาพรุนแรง)
  const fk = P.kaew({ id: `${p}fk`, view: "front", pose: "tilt3", pale: true, expression: "neutral", shadow: false, dread: 4, dreadMask: false });
  const fallenShadow = `<g id="${p}-fl" opacity="0"><g transform="translate(1310 855) rotate(-82) scale(.34)" style="filter:brightness(.18) saturate(.35)" opacity=".88">${fk.svg}</g></g>`;
  return withCard({ svg: `<g id="${p}-hl">${H1.hall(p, { dark: 0.44 })}${fallenShadow}<g id="${p}-sd">${H1.sandal}</g></g>${shade(`${p}-bk`, 0)}`, vb: vb(640, 330, 1080), js: `tl.set("#${p}-sd", { x: 940, y: 872, rotation: 0, scale: .8 }, 0); tl.set("#${p}-hl", { scale: 2.0, svgOrigin: "920 970" }, ${up}); tl.set("#${p}-sd", { opacity: 0 }, 0); tl.set("#${p}-bk", { opacity: 1 }, ${t}); tl.set(["#${p}-sd", "#${p}-fl"], { opacity: 1 }, ${up}); tl.to("#${p}-bk", { opacity: .14, duration: 0.5, ease: "power1.out" }, ${up}); tl.fromTo("#${p}-sd", { x: 990, rotation: 26 }, { x: 936, rotation: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ${up});`, push: { anchor: [38, 62], rate: 0.028 }, cues: [["thud", f1(t + 0.02)], ["thud", f1(t + 0.24), 0.8], ["thud", f1(t + 0.42), 0.95], ["thud", f1(t + 0.7), 1.25]] }, c, 0.2, 0.5);
});
const ENV = `<g transform="translate(6 -52) rotate(-8) scale(1.15)">${I.emptyEnvelope().replace(/^/, "")}</g>`;
shot("s33", cut(25), (s) => {
  const p = s.id, m = first({ id: `${p}g`, view: "right45", pose: "hold", held: ENV, pocket: false, expression: "shocked", look: [0.8, 0] }), t = rel(s, at2(25));
  return { svg: H1.hall(p, { dark: 0.5 }) + near(m, "DARK", 1.5, 760, 170), vb: vb(200, 90, 1500), js: m.act().idle(0.6, s.dur).look(1, 0.1, 0.3).look(-0.8, 0.1, f1(t + 0.6), 0.2).look(1, 0.2, f1(t + 1.5), 0.25).express("scared", f1(t + 0.6)).js(), push: { anchor: [44, 38], rate: 0.028 } };
});
shot("s34", cut(26), (s) => {
  const p = s.id, tm = Array.from({ length: 8 }, (_, i) => I.note(`${p}-t${i}`, { head: "เธอเรียก", text: `02:2${i}`, x: 900, y: 190, size: 190, w: 700, rot: -1.5 })), at = tm.map((_, i) => f1(0.1 + i * 0.2));
  return { svg: `${H1.hall(p, { dark: 0.52 })}<g transform="translate(936 872) scale(.8)">${H1.sandal}</g>`, vb: vb(690, 590, 620), css: `${tm.map((n) => n.css).join("\n")}\n[id^="${p}-t"] .in { transform: rotate(-1.5deg); }`, over: tm.map((n, i) => `<div id="${p}-h${i}" style="opacity:${i ? 0 : 1}">${n.html}</div>`).join(""), js: at.slice(1).map((t, i) => `tl.set("#${p}-h${i}", { opacity: 0 }, ${t}); tl.set("#${p}-h${i + 1}", { opacity: 1 }, ${t});`).join("\n"), push: { anchor: [38, 60] }, cues: at.slice(1).map((t) => ["click", t, 1.1]) };
});
shot("s35", cut(27), (s) => {
  const p = s.id, t0 = rel(s, at2(27)), seq = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n, i) => [n, t0 + i * 0.1]);
  return { svg: S.soi(p, { live: true }), js: S.lightsOut(p, seq), push: { anchor: [30, 60], rate: 0.028 }, cues: [["boom", t0], ...seq.map(([, t], i) => ["switch", t, 0.9 - i * 0.04])] };
});
shot("s36", cut(28), (s) => {
  const p = s.id, t = rel(s, L(28).parts[1].start + 0.25);
  return { svg: `${S.gateOne(p)}${shade(`${p}-dk`, 0.2)}<g transform="translate(1108 806) scale(.44)">${I.penHand(`${p}-h`, 0, 0, null)}</g>`, vb: vb(760, 580, 640), js: `tl.fromTo("#${p}-h", { x: 120, y: 60 }, { x: 0, y: 0, duration: 0.45, ease: "power2.out" }, 0.05); tl.to("#${p}-h", { x: -26, y: -20, duration: 0.1, ease: "power2.in" }, ${f1(t - 0.1)}); tl.to("#${p}-h", { x: 760, y: 340, duration: 0.5, ease: "power2.in" }, ${f1(t + 0.35)});`, push: { anchor: [50, 52], rate: 0.03 }, cues: [["keys", 0.15, 0.6], ["lock", t]] };
});
shot("s37", at2(28, 2, -0.12), (s) => {
  const p = s.id, g = first({ id: `${p}g`, view: "left", expression: "neutral", look: [0, 0.5], x: 0 });
  return { svg: `${S.gateOne(p)}${shade(`${p}-dk`, 0.16)}${place(960, 372, 0.52, g.svg, "NIGHT")}`, vb: vb(200, 130, 1500), js: g.act().idle(0, s.dur).walk(0, s.dur, { distance: f1(s.dur * 520) }).js(), push: { anchor: [52, 46] }, cues: [["shoe", 0.05, 0.6], ["shoe", 1.1, 0.45]] };
});

// ---------- เช้าวันนั้น (ช็อตเดียวต่อเนื่อง ม่านทั้ง 3 บานปิดไล่กันครบโดยไม่ตัดครอปเด้ง) ----------
shot("s38", cut(29), (s) => {
  const p = s.id, b = H1.crewWindows(p, { day: true }), P2 = L(29).parts, t0 = rel(s, P2[1].start), t1 = rel(s, P2[1].end), t39 = rel(s, at2(29, 2)), e = rel(s, L(29).end);
  return {
    svg: b.svg,
    js: [
      H1.openCurtains(p),
      ...b.cast.flat().map((m, i) => m.act().idle(0, s.dur).say(t0, t1).look(i % 2 ? 0.5 : -0.5, 0.3, f1(t1 + 0.05)).look(i % 2 ? 0.8 : -0.8, 0.6, f1(t39 + 0.1)).js()),
      H1.closeCurtain(p, 0, f1(e - 0.75)),
      H1.closeCurtain(p, 1, f1(e - 0.45)),
      H1.closeCurtain(p, 2, e),
    ].join("\n"),
    push: { anchor: [50, 44] },
    cues: [["birds", 0], ["curtain", f1(e - 0.45), 0.9], ["curtain", e, 1.1]],
  };
});
shot("s40", cut(30), (s) => {
  const p = s.id, m = tired({ id: `${p}g`, view: "left45", views: ["front"], expression: "sad", look: [-0.7, 0.7] }), t = rel(s, at2(30));
  return { svg: S.soi(p, { dark: S.HOUSES }) + X.haze(p, 6, 640, 480) + near(m, "NIGHT", 1.65, 960, 120), vb: vb(300, 80, 1320), js: [m.act().idle(0, f1(t - 0.3)).turn("front", f1(t - 0.2), 0.36).express("neutral", f1(t - 0.1), 0.4).look(0, 0, f1(t - 0.05), 0.2).blink(f1(t + 1.9)).js(), X.hazeJs(p, s.dur, 6, 220, 0.5)].join("\n"), push: { anchor: [50, 33], rate: 0.034 } };
});

SH.find((x) => x.id === "s03").clear = true;
await buildEpisode({
  root: ROOT, title: "รปภ.กะดึก ตอนที่ 4: บ้านหลังแรก", lines: LN, shots: SH, captions: CAPS,
  watermark: "รปภ.กะดึก", // ใส่ชื่อช่องจริงตรงนี้เมื่อผู้ใช้บอก
  audio: (sh) => { const at = (id) => sh.find((s) => s.id === id).start; return {
    bed: [["lair", 0, at("s03")], ["night", at("s04") + 0.1, at("s10")], ["night", at("s10") + 0.05, at("s16")], ["lair", at("s18"), at("s19")], ["lair", at("s22"), at("s24")], ["night", at("s24") + 0.05, f1(L(24).parts[1].start - 0.15)], ["lair", at("s34"), at("s38")], ["night", at("s38"), f1(L(30).end + 0.05)]],
  }; },
});
