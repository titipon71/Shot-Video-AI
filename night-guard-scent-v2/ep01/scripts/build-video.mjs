// รปภ.กะดึก ตอนที่ 1: กฎที่ผมแต่งเอง · ช็อตทั้งหมดอิงเวลาจากไฟล์เสียงจริง
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readLines, buildEpisode, f1 } from "../../kit/episode.mjs";
import * as S from "../../kit/sets.mjs";
import * as I from "../../kit/inserts.mjs";
import * as P from "../../kit/people.mjs";
import { hush, peek } from "../../kit/shots.mjs";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { place } = P;

const LN = readLines(ROOT);
const CAPS = { "ได้กลิ่นหอมหน้าบ้านตอนตีสอง": ["ได้กลิ่นหอมหน้าบ้าน", "ตอนตีสอง"], "เป็น รปภ.กะดึกของหมู่บ้านร่มบุหงา": ["เป็น รปภ.กะดึก", "ของหมู่บ้านร่มบุหงา"], "ผมเล่าให้แม่บ้านฟังแค่คนเดียว": ["ผมเล่าให้แม่บ้าน", "ฟังแค่คนเดียว"], "แล้วผมก็เดินเข้าบ้านเขา": ["แล้วผมก็เดินเข้าบ้านเขา"], "หลังแรกคือบ้านเลขที่หนึ่ง": ["หลังแรก", "คือบ้านเลขที่หนึ่ง"], "ผมเขียนสมุดเวรเหมือนเดิม": ["ผมเขียนสมุดเวร", "เหมือนเดิม"], "แล้วก็มีเสียงเดิน": ["แล้วก็มีเสียงเดิน"], "ตอนนี้ไม่มีใครอยู่แล้ว": ["ตอนนี้", "ไม่มีใครอยู่แล้ว"] };
const L = (n) => LN[n - 1], cut = (n, d = 0) => f1(L(n).start - 0.12 + d);
const at2 = (n, k = 1, d = 0) => f1(L(n).parts[k].start - 0.06 + d); // ตัดตรงต้นวลีที่ k ของบรรทัด n
const vb = (x, y, w) => `${x} ${y} ${w} ${f1((w * 9) / 16)}`;
const BOT = `<g transform="translate(40 -50) rotate(-3)">${I.heldBottle()}</g>`;
const near = (m, light, s = 1.6, x = 960, y = 136) => place(x - 400 * s, y, s, m.svg, light); // ภาพครึ่งตัว
// ปากขยับเฉพาะตอนมีเสียง หยุดตามช่วงพักจริง
const talk = (a, s, n) => L(n).parts.reduce((q, p) => { const t0 = f1(Math.max(0, p.start - s.start)), t1 = f1(Math.min(s.dur - 0.1, p.end - s.start)); return t1 - t0 > 0.12 ? q.say(t0, t1) : q; }, a);
const spray = (p, x, y, n = 16) => `<g transform="translate(${x} ${y})">${Array.from({ length: n }, (_, i) => `<circle id="${p}-sp${i}" cx="0" cy="0" r="${26 + (i * 7) % 34}" fill="url(#WHITEG)" opacity="0"/>`).join("")}</g>`;
const sprayJs = (p, t, dx, dy = 200, n = 16) => Array.from({ length: n }, (_, i) => { const k = (i + 0.5) / n, a = (i * 0.618) % 1; return `tl.fromTo("#${p}-sp${i}", { x: 0, y: 0, scale: 0.2, opacity: 1 }, { x: ${f1(dx * (0.35 + 0.75 * a))}, y: ${f1((k - 0.6) * dy)}, scale: ${f1(1.6 + 3.2 * a)}, opacity: 0, duration: ${f1(1.3 + a * 0.9)}, ease: "power2.out", immediateRender: false }, ${f1(t + k * 0.35)});`; }).join("\n");

const SH = [];
const shot = (id, at, draw) => SH.push({ id, at, draw });

// ---------- เปิดเรื่อง: กฎสามข้อ ----------
shot("s01", 0, (s) => {
  const p = s.id, c = I.note(`${p}-n`, { head: "กฎข้อที่ 1", text: "ได้กลิ่นหอม ห้ามทัก", red: true }), k = I.note(`${p}-k`, { x: 96, y: 262, text: "02:00", size: 58, rot: 1 });
  return { svg: S.soi(p, { mistN: 7 }) + spray(p, 420, 800), css: c.css + k.css, over: c.html + k.html, js: [S.mistJs(p, s.dur, 7, 420), sprayJs(p, 0.05, 900, 320), k.js(0.35), c.js(at2(1, 1, -0.9))].join("\n"), push: { anchor: [38, 60] }, cues: [["spray", 0.05], ["paper", at2(1, 1, -0.9), 0.6]] };
});
shot("s02", cut(2), (s) => ({ ...hush(s.id, s.dur, 1.0, { talk: [0.35, 0.9] }), push: { anchor: [48, 44] } }));
shot("s03", cut(3), (s) => {
  const p = s.id, c = I.note(`${p}-n`, { head: "กฎข้อที่ 2", text: "ปิดไฟ อย่ามองออกมา", red: true }), t0 = 0.75;
  const seq = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2].map((n, i) => [n, t0 + i * 0.2]);
  return { svg: S.soi(p, { live: true }), css: c.css, over: c.html, js: [S.lightsOut(p, seq), c.js(0.35)].join("\n"), push: { anchor: [50, 48] }, cues: [["paper", 0.35, 0.6], ["boom", t0], ...seq.map(([, t], i) => ["switch", t, 0.45 + i * 0.05])] };
});
shot("s04", cut(4), (s) => {
  const p = s.id, c = I.note(`${p}-n`, { head: "กฎข้อที่ 3", text: "ได้ยินเสียงเรียก ห้ามขาน", red: true, size: 60 });
  const b = peek(p, s.dur, [[1, 0, 0.9], [-1, 0, 1.9], [0, 0.2, 2.8]], 3.0);
  return { svg: b.svg, css: c.css, over: c.html, js: [c.js(0.45), b.js].join("\n"), push: { anchor: [56, 46] }, cues: [["paper", 0.45, 0.6], ["cloth", 3.0, 0.8]] };
});
shot("s05", cut(5), (s) => {
  const p = s.id, m = P.guard({ id: `${p}g`, view: "front", head: "right45", views: ["right45"], pose: "hold", held: BOT, pocket: false });
  return { svg: S.soi(p, { dark: S.HOUSES }) + `${I.softShadow(`<path d="M 800 -60 L 1080 -60 L 1360 1080 L 520 1080 Z" fill="url(#CONE)"/>`, [330, 0, 1240, 1080], 30)}<ellipse cx="960" cy="1000" rx="560" ry="90" fill="url(#POOL)"/>` + place(560, 210, 1, m.svg, "NIGHT"), vb: vb(330, 120, 1240),
    js: talk(m.act().idle(0, s.dur).turnHead("front", 0.35).express("smirk", 1.3), s, 5).js(), push: { anchor: [50, 34] } };
});
shot("s06", f1(L(5).end + 0.04), (s) => ({ svg: I.cover(), push: { anchor: [52, 48], rate: 0.03 }, cues: [["book", 0]] }));

// ---------- กฎเดินทางเอง ----------
shot("s07", cut(6), (s) => {
  const p = s.id, m = P.guard({ id: `${p}g`, pose: "salute", expression: "smile" });
  return { svg: S.boothOut(p, { day: true }) + near(m, "", 1.55, 900, 150), js: talk(m.act().idle(0, s.dur), s, 6).js(), push: { anchor: [50, 36] }, cues: [["birds", 0]] };
});
shot("s08", at2(6, 1, 0.45), (s) => {
  const p = s.id, m = P.guard({ id: `${p}g`, pose: "salute", expression: "smile", view: "front" });
  return { svg: S.boothOut(p, { day: true }) + place(840, 400, 0.4, m.svg) + `<g transform="translate(0 830) scale(.92)">${S.car(`${p}-car`)}</g>`, js: [m.act().idle(0, s.dur).pose("stand", 2.05).js(), `tl.fromTo("#${p}-car", { x: -640 }, { x: 1900, duration: ${f1(s.dur)}, ease: "none" }, 0);`].join("\n"), push: { anchor: [40, 40] }, cues: [["carpass", 0.2]] };
});
shot("s09", cut(7), (s) => {
  const p = s.id, m = P.guard({ id: `${p}g`, view: "left45", pose: "coverMouth", expression: "suspicious" }), w = P.maid({ id: `${p}w`, view: "back", head: "right" });
  return { svg: S.boothOut(p, { day: true }) + place(900, 160, 0.95, m.svg) + place(330, 190, 0.95, w.svg.replace(/<\/g>$/, `${I.broom()}</g>`)), vb: vb(330, 90, 1240), js: [talk(m.act().idle(0, s.dur), s, 7).look(1, 0, 0.7).look(-1, 0, 1.3).js(), w.act().idle(0, s.dur).express("shocked", 1.4).js()].join("\n"), push: { anchor: [52, 34] }, cues: [["whisper", 0.3]] };
});
shot("s10", cut(8), (s) => {
  const p = s.id, m = [["ได้กลิ่นหอม ห้ามทักนะคะ", "#7E6C8C"], ["บ้านพี่ก็ได้กลิ่นค่ะ", "#4F8A80"], ["ปิดไฟแล้วอย่ามองนะ", "#B0704A"], ["เมื่อคืนมีเสียงเรียกด้วย", "#5A74A8"], ["อย่าขานเด็ดขาด!!", "#A4525E"], ["สาธุๆๆ", "#7D828B"]].map(([t, c]) => ({ t, c }));
  const at = m.map((_, i) => f1(0.12 + i * 0.32));
  return { svg: I.chat(p, m), js: at.map((t, i) => `tl.fromTo("#${p}-b${i}", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.16, ease: "power2.out" }, ${t});`).join("\n"), push: { anchor: [50, 40] }, cues: at.map((t) => ["ping", t]) };
});
shot("s11", cut(9), (s) => {
  const p = s.id, a = P.thee({ id: `${p}a`, view: "right", pose: "give", expression: "scared" }), g = P.guard({ id: `${p}g`, view: "left", pose: "stand" });
  return { svg: S.boothOut(p, { day: true }) + `<g transform="translate(978 612) scale(.7)">${S.garland(`${p}-gl`)}</g>` + place(420, 170, 0.95, a.svg) + place(860, 150, 0.95, g.svg), vb: vb(420, 128, 1200), js: [a.act().idle(0, s.dur).say(0.5, 2.1).pose("explain", 1.55, 0.3).js(), g.act().idle(0, s.dur).pose("explain", 0.9).pose("give", 1.4, 0.3).look(0, 0.6, 1.6).js(), `tl.fromTo("#${p}-gl", { x: 0, y: 0 }, { x: 118, y: -26, duration: 0.35, ease: "power2.inOut" }, 1.5);`].join("\n"), push: { anchor: [52, 38] } };
});

// ---------- วิธีทำงาน ----------
shot("s12", cut(10), (s) => {
  const p = s.id, t = f1(at2(10, 2) - s.start), t13 = f1(cut(11) - s.start);
  const c1 = I.note(`${p}-n1`, { x: 1180, y: 250, head: "ขีดข้างขวด", text: "เหลือ 5", rot: 2 });
  const c2 = I.note(`${p}-n2`, { x: 1210, y: 280, head: "ขีดข้างขวด", text: "เหลือ 4", rot: 2 });
  return {
    svg: I.bottle(p, 5) + I.priceTag(`${p}-tag`) + I.penHand(`${p}-h`, 1080, I.levelY(5), null),
    css: c1.css + c2.css,
    over: c1.html + c2.html,
    js: [
      `tl.set("#${p}-h", { x: 760, y: 280 }, 0);`,
      `tl.fromTo("#${p}-tag", { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.25, ease: "power3.out" }, ${t});`,
      c1.js(1.0),
      `tl.to(["#${p}-tag", "#${p}-n1"], { opacity: 0, duration: 0.22, ease: "power1.in" }, ${t13});`,
      `tl.to("#${p}-h", { x: 0, y: 0, duration: 0.42, ease: "power2.out" }, ${f1(t13 + 0.08)});`,
      `tl.fromTo("#${p}-liq", { attr: { transform: "translate(0 ${I.levelY(5)})" } }, { attr: { transform: "translate(0 ${I.levelY(4)})" }, duration: 0.7, ease: "power1.inOut" }, ${f1(t13 + 0.5)});`,
      `tl.to("#${p}-h", { y: 86, duration: 0.55, ease: "power2.inOut" }, ${f1(t13 + 0.7)});`,
      `tl.to("#${p}-h", { x: 760, y: 300, duration: 0.6, ease: "power2.in" }, ${f1(t13 + 1.7)});`,
      c2.js(f1(t13 + 1.5)),
    ].join("\n"),
    push: { anchor: [48, 46] },
    cues: [["glass", 0.05], ["paper", 1.0, 0.6], ["paper", t, 0.5], ["paper", f1(t13 + 1.5), 0.6]],
  };
});
shot("s14", cut(12), (s) => {
  const p = s.id;
  return { svg: `<g transform="translate(-200 -260) scale(1.5)">${S.soi(p, { dark: [1] })}</g><g transform="translate(1500 560) scale(-.62 .62) translate(-880 -160)">${I.sprayHand(`${p}-noz`)}</g>${spray(p, 1440, 520, 26)}${spray(`${p}b`, 1440, 520, 26)}`,
    js: [sprayJs(p, 0.35, -1150, 520, 26), sprayJs(`${p}b`, 0.7, -1200, 460, 26), `tl.to("#${p}-noz", { y: 22, duration: 0.08 }, 0.3); tl.to("#${p}-noz", { y: 0, duration: 0.14 }, 0.95);`].join("\n"), res: 1.3, push: { anchor: [62, 52] }, cues: [["spraylong", 0.33]] };
});
shot("s15", cut(12, 1.75), (s) => ({ svg: S.curtains(s.id), js: S.curtainsJs(s.id, 0.2), push: { anchor: [50, 45] }, cues: [["curtain", 0.2], ["switch", 0.75, 0.8], ["switch", 0.87, 0.8], ["switch", 0.99, 0.8]] }));
const SOCKS = { shoes: "#A9AEC4" };
shot("s16", cut(13), (s) => {
  const p = s.id, m = P.guard({ id: `${p}g`, view: "right", x: -430, colors: SOCKS });
  return { svg: S.living(p) + S.shoes(196, 862) + place(330, 130, 0.62, m.svg, "DARK"), js: m.act().idle(0, s.dur).walk(0.1, 2.1, { distance: 860 }).look(0, 0.4, 2.3).js(), push: { anchor: [40, 55] }, cues: [["shoe", 0.05], ["creak", 1.0], ["creak", 1.9, 0.8]] };
});
shot("s17", cut(14), (s) => ({ svg: S.bedroom(s.id), js: S.breathJs(s.id, s.dur, 1.1, 0.05), push: { anchor: [56, 60] }, cues: [["door", 0.1], ["breath", 1.0, 0.7]] }));
shot("s18", cut(15), (s) => ({ svg: I.feet(s.id), js: `tl.fromTo("#${s.id}-f0", { x: -260, y: -40 }, { x: 0, y: 0, duration: 0.5, ease: "power2.out" }, 0.15); tl.fromTo("#${s.id}-f1", { x: 0, y: 0 }, { x: 240, y: 0, duration: 0.55, ease: "power2.inOut" }, 1.05);`, push: { anchor: [44, 66] }, cues: [["creak", 0.6], ["creak", 1.55, 1.1]] }));
shot("s19", at2(15), (s) => ({ svg: S.bedroom(s.id, { door: false }), vb: vb(560, 380, 1000), js: S.breathJs(s.id, s.dur, 0.62, 0.075), push: { anchor: [50, 50] }, cues: [0.1, 0.72, 1.34, 1.96].map((t) => ["breath", t]) }));
shot("s20", cut(16), (s) => ({ svg: S.bedroom(s.id, { door: false, mistN: 5 }), js: [S.breathJs(s.id, s.dur, 0.62, 0.06, 1.3), S.mistJs(s.id, s.dur, 5, -420)].join("\n"), push: { anchor: [66, 36] }, cues: [["breath", 0.1], ["breath", 0.72, 0.8]] }));
shot("s21", cut(17), (s) => ({ svg: I.drawer(s.id), js: `tl.fromTo("#${s.id}-cash", { y: 0 }, { y: -620, duration: 0.7, ease: "power2.in" }, 1.1);`, push: { anchor: [50, 50] }, cues: [["cash", 0.25], ["cash", 0.7, 0.9], ["paper", 1.25]] }));
shot("s22", at2(17), (s) => {
  const p = s.id, m = P.guard({ id: `${p}g`, view: "right45", pose: "hold", expression: "neutral", colors: SOCKS });
  // เงาบนผนังยืดยาว ผมลงมาถึงเอว ไม่ตรงกับเจ้าของ
  return { svg: S.living(p) + `<g id="${p}-sh" opacity=".72">${I.softShadow(`<path d="M 1000 1000 C 960 760 930 560 960 420 C 920 250 1000 110 1130 110 C 1270 110 1330 250 1290 430 C 1330 560 1330 780 1290 1000 Z" fill="#070A1A"/><path d="M 985 420 C 900 520 880 640 850 760 M 850 760 l -36 60 M 850 760 l -10 74 M 850 760 l 22 66" stroke="#070A1A" stroke-width="34" fill="none" stroke-linecap="round"/>`, [780, 60, 620, 980])}</g>` + place(430, 230, 0.7, m.svg, "DARK"), vb: vb(420, 60, 1280), js: [m.act().idle(0, s.dur).look(0, 0.7, 0.1).js(), `tl.fromTo("#${p}-sh", { scaleY: 1, transformOrigin: "50% 100%" }, { scaleY: 1.09, duration: ${s.dur}, ease: "none" }, 0);`].join("\n"), push: { anchor: [60, 40] } };
});
shot("s23", cut(18), (s) => {
  const p = s.id, m = P.guard({ id: `${p}g`, view: "right", pose: "fists", look: [0, 0.8], expression: "neutral", colors: SOCKS });
  return { svg: S.living(p) + place(930, 250, 0.66, m.svg, "DARK"), vb: vb(900, 170, 1000), js: m.act().idle(0, s.dur).js(), push: { anchor: [58, 36] } };
});
shot("s24", at2(18), (s) => {
  const p = s.id, m = P.guard({ id: `${p}g`, view: "front", head: "right45", views: ["right45"], expression: "neutral" });
  return { svg: S.living(p) + near(m, "DARK", 1.55, 960, 150), js: m.act().idle(0, s.dur).turnHead("front", 0.15).express("smirk", 0.8).say(0.1, L(18).end - s.start).js(), push: { anchor: [50, 34] }, cues: [["drawer", 1.7]] };
});

// ---------- หนี้ ----------
shot("s25", cut(19), (s) => {
  const p = s.id, b = [0.3, 1.7];
  return { svg: I.debtDesk(p), js: b.map((t) => Array.from({ length: 12 }, (_, i) => `tl.set("#${p}-ph", { x: ${i === 11 ? 0 : i % 2 ? 7 : -7}, rotation: ${i === 11 ? 0 : i % 2 ? 0.8 : -0.8} }, ${f1(t + i * 0.066)});`).join(" ")).join("\n"), push: { anchor: [56, 50] }, cues: b.map((t) => ["buzz", t]) };
});
shot("s26", cut(20), (s) => {
  const p = s.id, m = P.guard({ id: `${p}g`, pose: "call", expression: "worried" }), c = I.note(`${p}-n`, { y: 500, head: "หนี้", text: "180,000 บาท" });
  return { svg: S.boothWall() + near(m, "LAMP", 1.6, 1080, 130), css: c.css, over: c.html, js: [m.act().idle(0, s.dur).express("tired", 1.0).look(0, 0.7, 1.6).js(), c.js(0.35)].join("\n"), push: { anchor: [56, 34] }, cues: [["paper", 0.35, 0.6]] };
});
shot("s27", cut(21), (s) => {
  const p = s.id, c = I.note(`${p}-n`, { x: 60, y: 420, head: "20,000 × 9 หลัง", text: "= 180,000", size: 66, rot: -2 });
  return { svg: I.targetTable(p, [1]), vb: vb(-200, -30, 1920), css: c.css, over: c.html, js: c.js(1.1), push: { anchor: [54, 48] }, cues: [["flip", 0], ["paper", 1.1, 0.6]] };
});
shot("s28", cut(22), (s) => ({ svg: I.calendar(s.id), js: [3, 4, 5, 6, 7, 8, 9].map((k, i) => `tl.to("#${s.id}-o${k}", { strokeDashoffset: 0, duration: 0.2, ease: "none" }, ${f1(0.25 + i * 0.3)});`).join("\n"), push: { anchor: [50, 44] }, cues: [0, 1, 2, 3, 4, 5, 6].map((i) => ["penshort", 0.25 + i * 0.3]) }));
shot("s29", cut(23), (s) => ({ svg: S.gateOne(s.id), push: { anchor: [46, 44] }, js: "" }));
shot("s30", cut(24), (s) => {
  const p = s.id, t = f1(L(24).end - s.start + 0.1);
  const next = I.page(`${p}b`, { head: "คืนวันพระที่ 2", date: "" }), first = I.sheet(`${p}a`, { head: "คืนวันพระที่ 1", date: "ตี 2", lines: [{ row: 2, t: "เหตุการณ์ปกติ", red: true, size: 92 }] });
  return { svg: next + `<g id="${p}-lf">${first}</g>`, js: `tl.fromTo("#${p}-lf", { scaleX: 1, transformOrigin: "0% 50%" }, { scaleX: 0, duration: 0.24, ease: "power2.in" }, ${t});`, push: { anchor: [48, 34] }, cues: [["flip", t, 1.3]] };
});
shot("s31", cut(25), (s) => {
  const p = s.id;
  return { svg: I.targetTable(p, [1]) + I.penHand(`${p}-h`, 836, 440, I.RED), vb: vb(330, 90, 1280), js: `tl.fromTo("#${p}-h", { x: 60, y: 60 }, { x: 0, y: 0, duration: 0.3, ease: "power2.out" }, 0.1); tl.to("#${p}-x2", { strokeDashoffset: 0, duration: 0.34, ease: "power1.inOut" }, 0.5); tl.to("#${p}-h", { x: 262, y: -142, duration: 0.34, ease: "power1.inOut" }, 0.5);`, push: { anchor: [50, 34] }, cues: [["penslash", 0.5]] };
});
shot("s32", cut(26), (s) => {
  const p = s.id;
  return { svg: I.targetTable(p, [1, 2]) + I.penHand(`${p}-h`, 1290, 800, I.RED), vb: vb(990, 610, 640), js: `tl.fromTo("#${p}-h", { x: 40, y: 30 }, { x: 0, y: 0, duration: 0.5, ease: "power2.out" }, 0.1); tl.to("#${p}-h", { x: 6, y: -5, duration: 0.9, ease: "sine.inOut" }, 0.7); tl.to("#${p}-h", { x: 260, y: 160, duration: 0.6, ease: "power2.in" }, 2.0);`, push: { anchor: [50, 52] } };
});
shot("s33", cut(27), (s) => {
  const p = s.id, w = [7, -6, 4.5, -3.4, 2.4, -1.5, 0.8, 0];
  return { svg: I.keys(p) + I.penHand(`${p}-h`, 1010, 600, null), js: [`tl.fromTo("#${p}-ring", { svgOrigin: "960 330", rotation: 0 }, { rotation: ${w[0]}, duration: 0.18, ease: "sine.out" }, 0.1);`, ...w.slice(1).map((r, i) => `tl.to("#${p}-ring", { rotation: ${r}, duration: 0.26, ease: "sine.inOut" }, ${f1(0.28 + i * 0.26)});`), `tl.fromTo("#${p}-h", { x: 0, y: 0 }, { x: 70, y: -50, duration: 0.3, ease: "power2.out" }, 0.35); tl.to("#${p}-h", { x: 620, y: 260, duration: 0.6, ease: "power2.in" }, 0.95);`].join("\n"), push: { anchor: [52, 52] }, cues: [["keys", 0.08], ["keys", 0.55, 0.6], ["keys", 1.1, 0.35], ["keys", 1.6, 0.18]] };
});

// ---------- คนที่กล้าทัก ----------
shot("s34", cut(28), (s) => {
  const p = s.id, c = I.note(`${p}-n`, { x: 96, y: 110, head: "ขีดข้างขวด", text: "เหลือ 3" });
  return { svg: I.bottle(p, 3, { lamp: true }), css: c.css, over: c.html, js: c.js(0.5), push: { anchor: [46, 52] }, cues: [["glass", 0.03], ["paper", 0.5, 0.6]] };
});
const writing = (p, id) => I.page(p, { head: "คืนวันพระที่ 2", date: "ตี 2 ครึ่ง", lines: [{ row: 2, t: "เหตุการณ์ปกติ", red: true, size: 92, id }] });
shot("s35", cut(29), (s) => {
  const p = s.id, w = `${p}-w`, d = f1(s.dur - 0.9);
  return { svg: writing(p, w) + I.penHand(`${p}-h`, 540, 418, I.RED), vb: vb(330, 60, 1300), css: `#${w} { clip-path: inset(-20% 100% -20% 0); }`,
    js: `tl.fromTo("#${w}", { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% 0% -20% 0%)", duration: ${d}, ease: "none" }, 0.35); tl.fromTo("#${p}-h", { x: 0 }, { x: 560, duration: ${d}, ease: "none" }, 0.35); tl.fromTo("#${p}-h", { y: 0 }, { y: -20, duration: 0.11, ease: "sine.inOut", yoyo: true, repeat: ${2 * Math.floor(d / 0.22) - 1} }, 0.35);`, push: { anchor: [50, 36] }, cues: [["pen", 0.35]] };
});
shot("s36", cut(30), (s) => {
  const p = s.id, k = I.note(`${p}-k`, { x: 96, y: 96, text: "02:30", size: 66, rot: -1 }), L0 = `[id^="${p}-lp"]`;
  return { svg: S.boothIn(p, { flicker: true }), vb: vb(240, 20, 1560), css: k.css, over: k.html, js: [k.js(0.25), `tl.set('${L0}', { opacity: 0.12 }, 1.15); tl.set('${L0}', { opacity: 0.9 }, 1.22); tl.set('${L0}', { opacity: 0.2 }, 1.3); tl.set('${L0}', { opacity: 1 }, 1.42);`].join("\n"), push: { anchor: [52, 36] }, cues: [["paper", 0.25, 0.5], ["bulb", 1.15]] };
});
shot("s37", cut(31), (s) => {
  const p = s.id;
  // เงาคนทอดยาวและเอียงหัวผิดรูปเข้ามาบนหน้าสมุด พร้อมเสียงรองเท้าแตะข้างเดียวสลับลากขา 'ตึ้บ... แกรก...'
  return { svg: writing(p, `${p}-w`) + `<g id="${p}-sh" opacity=".56">${I.softShadow(`<path d="M 380 1300 C 360 820 420 560 560 470 C 510 310 610 175 735 190 C 865 205 935 330 895 478 C 1040 580 1080 840 1080 1300 Z" fill="#120816"/>`, [300, 140, 860, 1200], 16)}</g>` + I.penHand(`${p}-h`, 1100, 404, I.RED), vb: vb(330, 60, 1300), js: `tl.fromTo("#${p}-h", { x: -90 }, { x: 0, duration: 0.45, ease: "none" }, 0); tl.fromTo("#${p}-sh", { x: -920, y: 260, rotation: -4 }, { x: 55, y: 0, rotation: 3, duration: 2.0, ease: "power1.out" }, 0.4);`, push: { anchor: [50, 36] }, cues: [["pen", -0.02, 0.0], ["sandal", 0.5, 0.85], ["drag", 1.1, 0.95], ["sandal", 1.95, 0.95]] };
});
const wallTalk = (s, o, f) => { const m = P.guard({ id: `${s.id}g`, ...o }); return { svg: S.boothWall() + near(m, "LAMP", 1.6, 960, 130), js: f(m.act().idle(0, s.dur)).js(), push: { anchor: [50, 34] } }; };
shot("s38a", at2(31, 1, 0.4), (s) => ({ ...wallTalk(s, { expression: "worried", view: "front", look: [0, 0.7] }, (a) => a.look(-0.4, 0.9, 0.2, 0.5).look(0.25, 0.95, 1.4, 0.5)), vb: vb(420, 100, 1080), push: { anchor: [50, 34] }, cues: [["drag", 0.35, 0.85]] }));
shot("s38", at2(32), (s) => ({ svg: I.sandals(s.id, { oneBare: true }), js: `tl.fromTo("#${s.id}-fe", { x: -340 }, { x: 0, duration: 1.2, ease: "power2.out" }, 0);\ntl.fromTo("#${s.id}-drag", { opacity: 0 }, { opacity: 0.68, duration: 1.0, ease: "power1.out" }, 0.15);\n${[0, 1, 2, 3].map((i) => `tl.fromTo("#${s.id}-pt${i}", { y: ${-500 - i * 90}, x: ${i % 2 ? 60 : -60} }, { y: 0, x: 0, duration: ${1.2 + i * 0.16}, ease: "sine.out" }, ${0.3 + i * 0.1});`).join("\n")}`, push: { anchor: [52, 62] }, cues: [["drag", 0.18, 1.05], ["sandal", 1.05, 0.95]] }));
shot("s39", cut(33), (s) => ({ ...wallTalk(s, { look: [0, 0.9], view: "left45", views: ["front"] }, (a) => talk(a.look(0, 0, 0.1, 0.5).express("smile", 0.6), s, 33)), cues: [["bookshut", 1.5]] }));
const kaewAt = (s, o, sc, f, extra = "") => {
  const p = s.id, m = P.kaew({ id: `${p}k`, wet: true, ...o }), y = 170;
  return { svg: S.boothIn(p, { keys: false, guest: `<g id="${p}-in">${place(1040 - 400 * sc, y, sc, m.svg)}</g>` }), vb: vb(500, 60, 1160), js: `${f(m.act().idle(0, s.dur)).js()}\n${extra}`, push: { anchor: [48, 34] } };
};
shot("s40", cut(34), (s) => kaewAt(s, { expression: "neutral", pose: "tilt" }, 0.88, (a) => talk(a, s, 34).express("smile", 1.35), `tl.fromTo("#${s.id}-in", { scale: 0.9, y: -6, svgOrigin: "1040 690" }, { scale: 1.08, y: 0, duration: 2.2, ease: "power2.inOut" }, 0.1);`));
shot("s41", cut(35), (s) => ({ ...wallTalk(s, { expression: "worried", view: "front" }, (a) => a.look(0, 0, 0).look(0.7, 1, 1.0, 0.25)), push: { anchor: [50, 30] }, vb: vb(430, 110, 1060) }));
shot("s42", at2(35, 1, 0.45), (s) => ({ ...wallTalk(s, {}, (a) => a), vb: vb(700, 716, 640), push: { anchor: [60, 46] } }));
shot("s43", cut(36), (s) => ({ ...wallTalk(s, { expression: "smile" }, (a) => talk(a, s, 36).pose("pocket", 0.7)), vb: vb(130, 130, 1690), cues: [["cloth", 0.8]] }));
shot("s44", cut(37), (s) => {
  const t45 = f1(cut(38) - s.start);
  return kaewAt(
    s,
    { expression: "smile", pose: "tilt" },
    0.98,
    (a) => talk(talk(a.pose("tilt2", 0.15, 0.55).look(-0.45, 0.8, 0.5), s, 37).look(-0.3, 0.5, f1(t45 + 0.1)), s, 38),
    `tl.fromTo("#${s.id}-in", { scale: 1.0, y: 0, svgOrigin: "1040 650" }, { scale: 1.24, y: -18, duration: ${f1(s.dur - t45)}, ease: "power1.in" }, ${t45});`
  );
});
shot("s46", at2(38, 1), (s) => ({ ...wallTalk(s, { expression: "smile", pose: "pocket" }, (a) => a.express("neutral", 0.45, 0.6).express("scared", 1.35, 0.7)), vb: vb(420, 100, 1080), push: { anchor: [50, 34], rate: 0.03 } }));

await buildEpisode({
  root: ROOT, title: "รปภ.กะดึก ตอนที่ 1: กฎที่ผมแต่งเอง", lines: LN, shots: SH, captions: CAPS,
  watermark: "รปภ.กะดึก", // ใส่ชื่อช่องจริงตรงนี้เมื่อผู้ใช้บอก
  audio: (sh, total) => { const at = (id) => sh.find((s) => s.id === id).start; return {
    bed: [["night", 0, at("s06") - 0.25], ["day", at("s06") + 0.4, at("s12")], ["night", at("s12"), at("s36")], ["lair", at("s36"), at("s40")], ["lair", at("s41"), f1(L(38).end + 0.05)]],
    crickets: [[0, at("s06")], [at("s14"), at("s16")], [at("s25"), at("s36") + 1.0]],
  }; },
});
