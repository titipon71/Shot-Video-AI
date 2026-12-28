// ตัวช่วยประกอบช็อตที่ใช้ทุกตอน: เวลา ปากขยับ ละออง และมุมคุยในป้อม
import { f1 } from "./episode.mjs";
import * as S from "./sets.mjs";
import * as I from "./inserts.mjs";
import * as P from "./people.mjs";
export { f1, S, I, P };
export const { place } = P;
export const vb = (x, y, w) => `${x} ${y} ${w} ${f1((w * 9) / 16)}`;
export const near = (m, light, s = 1.6, x = 960, y = 136) => place(x - 400 * s, y, s, m.svg, light); // ภาพครึ่งตัว
export const HELD = `<g transform="translate(40 -50) rotate(-3)">${I.heldBottle()}</g>`;
export const spray = (p, x, y, n = 16) => `<g transform="translate(${x} ${y})">${Array.from({ length: n }, (_, i) => `<circle id="${p}-sp${i}" cx="0" cy="0" r="${26 + (i * 7) % 34}" fill="url(#WHITEG)" opacity="0"/>`).join("")}</g>`;
export const sprayJs = (p, t, dx, dy = 200, n = 16) => Array.from({ length: n }, (_, i) => { const k = (i + 0.5) / n, a = (i * 0.618) % 1; return `tl.fromTo("#${p}-sp${i}", { x: 0, y: 0, scale: 0.2, opacity: 1 }, { x: ${f1(dx * (0.35 + 0.75 * a))}, y: ${f1((k - 0.6) * dy)}, scale: ${f1(1.6 + 3.2 * a)}, opacity: 0, duration: ${f1(1.3 + a * 0.9)}, ease: "power2.out", immediateRender: false }, ${f1(t + k * 0.35)});`; }).join("\n");
/** บ้านนิรนามที่ได้กลิ่นหอม: ภรรยากำลังจะทัก สามีที่กลัวพอกันรีบเอาฝ่ามือปิดปากไว้ · t = วินาทีที่มือถึงปาก */
export function hush(p, dur, t, { dim = 0.7, talk = null } = {}) {
  const w = P.resident("bob", { id: `${p}a`, view: "front", expression: "neutral", look: [0.2, -0.5] });
  const h = P.muffler(P.resident("beard", { id: `${p}b`, view: "left45", expression: "scared" }), "q"), go = Math.max(0, f1(t - 0.3)); // go = เริ่มพุ่งเข้ามา
  const a = w.act().idle(0, dur); if (talk) a.say(...talk); a.express("shocked", f1(t + 0.06), 0.1).look(0.9, 0, f1(t + 0.4));
  return {
    svg: `${I.litRoom()}<clipPath id="${p}-c"><rect x="430" y="90" width="1060" height="800"/></clipPath><g clip-path="url(#${p}-c)"><g style="filter:brightness(${dim}) saturate(.8)">${place(230, 170, 1.25, w.svg)}<g id="${p}-him">${place(600, 176, 1.22, h.svg)}</g></g></g>${I.litRoomFront()}`,
    js: [a.js(), h.act().idle(0, dur).look(-1, 0.1, go).pose("muffle", go, 0.32).js(), `tl.fromTo("#${p}-him", { x: 460 }, { x: 0, duration: 0.34, ease: "power3.out" }, ${go});`].join("\n"),
  };
}
/** ป้าติ๋มนอนคลุมโปง ได้ยินแต่ไม่ขาน · looks = [[x, y, วินาที], ...] กลอกตาไปตามเสียง · hide = วินาทีที่ดึงผ้าห่มขึ้นบังตา */
export function peek(p, dur, looks, hide, rise = 0.5) {
  const k = 2.7, cx = 1090, m = P.tim({ id: `${p}t`, view: "front", expression: "scared" }), a = m.act().idle(0, dur), lit = "filter:brightness(.88) saturate(.92)";
  for (const [x, y, t] of looks) a.look(x, y, t, 0.12);
  a.express("shocked", looks[0][2], 0.12);
  const [ln, sk] = ["#9e664d", P.SKIN.auntie], grip = [cx - 298, cx + 298].map((x) => `<g transform="translate(${x} 580) scale(${k})">${I.gripFingers(sk, ln)}</g>`).join("");
  return {
    svg: `${I.bedHead(cx)}<g style="${lit}">${place(cx - 400 * k, 512 - 275 * k, k, m.svg)}</g><g id="${p}-sheet">${I.bedSheet(`<g style="${lit}">${grip}</g>`)}</g>`,
    js: [a.js(), `tl.fromTo("#${p}-sheet", { y: 0 }, { y: -138, duration: ${rise}, ease: "power2.inOut" }, ${hide});`].join("\n"),
  };
}
/** ผูกกับบทของตอนหนึ่ง */
export function kit(LN) {
  const L = (n) => LN[n - 1], cut = (n, d = 0) => f1(L(n).start - 0.12 + d);
  const at2 = (n, k = 1, d = 0) => f1(L(n).parts[k].start - 0.06 + d); // ตัดตรงต้นวลีที่ k ของบรรทัด n
  // ปากขยับเฉพาะตอนมีเสียง หยุดตามช่วงพักจริง
  const talk = (a, s, n) => L(n).parts.reduce((q, p) => { const t0 = f1(Math.max(0, p.start - s.start)), t1 = f1(Math.min(s.dur - 0.1, p.end - s.start)); return t1 - t0 > 0.12 ? q.say(t0, t1) : q; }, a);
  const wallTalk = (s, o, f, x = 960) => { const m = P.guard({ id: `${s.id}g`, ...o }); return { svg: S.boothWall() + near(m, "LAMP", 1.6, x, 130), js: f(m.act().idle(0, s.dur)).js(), push: { anchor: [50, 34] } }; };
  const kaewAt = (s, o, sc, f, extra = "", box = vb(500, 60, 1160)) => {
    const p = s.id, m = P.kaew({ id: `${p}k`, ...o });
    return { svg: S.boothIn(p, { keys: false, guest: `<g id="${p}-in">${place(1040 - 400 * sc, 170, sc, m.svg)}</g>` }), vb: box, js: `${f(m.act().idle(0, s.dur)).js()}\n${extra}`, push: { anchor: [48, 34] } };
  };
  const SH = [];
  return { L, cut, at2, talk, wallTalk, kaewAt, SH, shot: (id, at, draw) => SH.push({ id, at, draw }) };
}
