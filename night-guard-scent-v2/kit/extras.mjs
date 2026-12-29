// ฉากและของที่เพิ่มในตอน 3 เป็นต้นไป · p = คำนำหน้า id ของช็อต · ส่วนนิ่งอบเป็นภาพพื้น ส่วนที่ขยับเป็น SVG สด
import { f1, rng, esc } from "../../shared/serial-kit/util.mjs";
import * as S from "./sets.mjs";
import * as I from "./inserts.mjs";
import * as P from "./people.mjs";
import { sh, plate } from "./plates.mjs";
const { W, H } = S;
const T = (x, y, s, t, { fill = "#CFF3DD", a = "start", w = 600, font = "Kanit", extra = "" } = {}) => `<text x="${x}" y="${y}" font-family="${font}" font-weight="${w}" font-size="${s}" fill="${fill}" text-anchor="${a}" ${extra}>${esc(t)}</text>`;
export const CREAM = "#FFF3D2", COLD = "#D6ECFF"; // สีของแก้วและดอกแก้ว + สีหมอกเย็นจัด (v2)

// ---------- หมอกหอม / หมอกเย็นจากต้นซอย ----------
const creamG = (p, cold = false) => { const c = cold ? COLD : CREAM; return `<radialGradient id="${p}-cr"><stop offset="0" stop-color="${c}" stop-opacity="${cold ? ".72" : ".62"}"/><stop offset=".55" stop-color="${c}" stop-opacity="${cold ? ".34" : ".24"}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`; };
const petalArt = `<path d="M 0 0 C -7 -6 -7 -19 0 -23 C 7 -19 7 -6 0 0 Z" fill="#EFEBD8" stroke="#9C957E" stroke-width="1"/>`;
/** หมอกไหลจากหน้าบ้านเลขที่ 1 (ซ้ายล่างใกล้กล้อง) เข้าไปลึกในซอย · n ก้อนหมอก m กลีบ */
export const flow = (p, n = 16, m = 9, { cold = false } = {}) => `<defs>${creamG(p, cold)}</defs>${Array.from({ length: n }, (_, i) => `<g id="${p}-fl${i}" opacity="0"><ellipse rx="${300 + (i * 97) % 160}" ry="${96 + (i * 53) % 60}" fill="url(#${p}-cr)"/></g>`).join("")}${Array.from({ length: m }, (_, i) => `<g id="${p}-fp${i}" opacity="0">${petalArt}</g>`).join("")}`;
export function flowJs(p, dur, n = 16, m = 9) {
  const r = rng(77), o = [];
  for (let i = 0; i < n; i++) { const t0 = (i / n) * dur * 0.45, d = dur * 0.55 + 0.6, x0 = -260 + r() * 620, y0 = 760 + r() * 240, x1 = 800 + r() * 330, y1 = 530 + r() * 110; o.push(`tl.fromTo("#${p}-fl${i}", { x: ${f1(x0)}, y: ${f1(y0)}, scale: ${f1(1.1 + r() * 0.5)} }, { x: ${f1(x1)}, y: ${f1(y1)}, scale: .5, duration: ${f1(d)}, ease: "sine.in" }, ${f1(t0)}); tl.to("#${p}-fl${i}", { opacity: 1, duration: .5, ease: "none" }, ${f1(t0)});`); }
  for (let i = 0; i < m; i++) { const t0 = 0.1 + (i / m) * dur * 0.5, d = 1.5 + r(), x0 = 120 + r() * 420, y0 = 520 + r() * 300; o.push(`tl.fromTo("#${p}-fp${i}", { x: ${f1(x0)}, y: ${f1(y0)}, rotation: ${f1(r() * 360)}, scale: 1.5 }, { x: ${f1(x0 + 520 + r() * 260)}, y: ${f1(y0 - 60 + r() * 120)}, rotation: "+=${f1(200 + r() * 300)}", scale: .5, duration: ${f1(d)}, ease: "sine.in" }, ${f1(t0)}); tl.set("#${p}-fp${i}", { opacity: 1 }, ${f1(t0)});`); }
  return o.join("\n");
}
/** หมอกสีเดียวกันลอยผ่านหน้ากล้องในช็อตใกล้หรือในห้อง */
export const haze = (p, n = 6, y = 620, w = 420, { cold = false } = {}) => { const r = rng(31); return `<defs>${creamG(p, cold)}</defs>${Array.from({ length: n }, (_, i) => `<ellipse id="${p}-hz${i}" cx="${f1((i + r()) * (W / n))}" cy="${f1(y + (r() - 0.5) * 260)}" rx="${f1(w * (0.7 + r() * 0.6))}" ry="${f1(80 + r() * 60)}" fill="url(#${p}-cr)"/>`).join("")}`; };
export const hazeJs = (p, dur, n = 6, dx = 240, from = 0) => Array.from({ length: n }, (_, i) => `tl.fromTo("#${p}-hz${i}", { x: ${-dx / 2 - i * 20}, opacity: ${from} }, { x: ${dx / 2 + i * 14}, opacity: 1, duration: ${f1(dur)}, ease: "none" }, 0);`).join("\n");

// ---------- ลมหายใจเป็นไอขาว (หมอกเย็นจัด) ----------
export const coldBreath = (p, x, y, { s = 1 } = {}) => `<defs><radialGradient id="${p}-brg"><stop offset="0" stop-color="#EAF5FF" stop-opacity=".68"/><stop offset=".5" stop-color="#CFE6FF" stop-opacity=".34"/><stop offset="1" stop-color="#CFE6FF" stop-opacity="0"/></radialGradient></defs><g transform="translate(${x} ${y}) scale(${s})">${[0, 1, 2].map((i) => `<ellipse id="${p}-br${i}" cx="0" cy="0" rx="${62 + i * 18}" ry="${38 + i * 12}" fill="url(#${p}-brg)" opacity="0"/>`).join("")}</g>`;
export const coldBreathJs = (p, t = 0.25, dur = 1.6, dir = 1) => [0, 1, 2].map((i) => {
  const a = f1(t + i * 0.24), d = f1(dur * (0.78 + i * 0.1));
  return `tl.fromTo("#${p}-br${i}", { x: 0, y: 0, scale: .32, opacity: 0 }, { x: ${f1(dir * (95 + i * 42))}, y: ${f1(-26 - i * 18)}, scale: ${f1(1.35 + i * 0.35)}, opacity: .88, duration: ${f1(d * 0.38)}, ease: "power1.out", immediateRender: false }, ${a}); tl.to("#${p}-br${i}", { x: ${f1(dir * (185 + i * 64))}, y: ${f1(-62 - i * 28)}, scale: ${f1(2.1 + i * 0.4)}, opacity: 0, duration: ${f1(d * 0.62)}, ease: "sine.in" }, ${f1(a + d * 0.38)});`;
}).join("\n");

// ---------- รอยนิ้วชื้นบนกระจกช่องป้อม (ด้านในป้อม — ตอนที่ 2) ----------
const smudgeArt = (cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})">
  <ellipse cx="-14" cy="18" rx="195" ry="150" fill="#CFE4FA" opacity=".24" filter="url(#b30)"/>
  <ellipse cx="28" cy="-16" rx="150" ry="130" fill="#E4F2FF" opacity=".18" filter="url(#b30)"/>
  <ellipse cx="-8" cy="36" rx="125" ry="96" fill="#DCEEFF" opacity=".16" filter="url(#b16)"/>
  <g opacity=".55" filter="url(#b8)">
    <path d="M -52 24 C -68 58 -58 106 -14 118 C 36 126 68 92 64 44 C 60 8 30 -6 -6 -4 C -32 -2 -44 6 -52 24 Z" fill="#0B162C"/>
    <path d="M -98 18 C -86 30 -68 54 -56 76" stroke="#0B162C" stroke-width="26" stroke-linecap="round" fill="none"/>
    <path d="M -58 -84 C -54 -48 -48 -18 -42 12" stroke="#0B162C" stroke-width="22" stroke-linecap="round" fill="none"/>
    <path d="M -18 -114 C -16 -72 -14 -34 -12 4" stroke="#0B162C" stroke-width="23" stroke-linecap="round" fill="none"/>
    <path d="M 24 -102 C 22 -64 20 -28 18 8" stroke="#0B162C" stroke-width="22" stroke-linecap="round" fill="none"/>
    <path d="M 60 -68 C 56 -36 52 -6 46 22" stroke="#0B162C" stroke-width="19" stroke-linecap="round" fill="none"/>
  </g>
  <g opacity=".42" filter="url(#b4)">
    <ellipse cx="-99" cy="14" rx="13" ry="17" transform="rotate(-34 -99 14)" fill="#10203A"/>
    <ellipse cx="-58" cy="-88" rx="12" ry="18" transform="rotate(-8 -58 -88)" fill="#10203A"/>
    <ellipse cx="-18" cy="-118" rx="12.5" ry="19" transform="rotate(-2 -18 -118)" fill="#10203A"/>
    <ellipse cx="24" cy="-106" rx="12" ry="18" transform="rotate(6 24 -106)" fill="#10203A"/>
    <ellipse cx="61" cy="-72" rx="10.5" ry="16" transform="rotate(14 61 -72)" fill="#10203A"/>
  </g>
  <g opacity=".34" filter="url(#b2)">
    <path d="M -58 -76 C -57 -24 -54 14 -52 44 M -18 -104 C -18 -56 -16 -14 -14 26 M 24 -92 C 23 -48 22 -12 20 20 M -40 106 V 154 M 18 112 V 162" stroke="#D2E8FF" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    ${[[-52, 48, 3.2], [-14, 32, 3.6], [20, 25, 3.0], [-40, 158, 3.8], [18, 166, 3.4], [54, 44, 2.8]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 0.72}" ry="${r * 1.45}" fill="#DDF0FF"/>`).join("")}
  </g>
</g>`;
/** รอยฝ่ามือ/นิ้วชื้นเล็กบนกระจกช่องป้อมมุมกว้าง (s33) */
export const glassSmudge = (x = 1220, y = 445, s = 0.68) => plate(smudgeArt(x, y, s), { alpha: true, box: [x - 220, y - 220, 440, 460] });
/** ภาพใกล้กระจกช่องป้อมมองออกไปซอยมืด · แยกชั้นนอกกระจก (out) / ชั้นรอยชื้นด้านใน (มี mask เช็ดออกได้จริง) / ชั้นในป้อม (in) */
export function boothGlassClose(p, { outsideHand = "", insideHand = "", wipe = false } = {}) {
  const bg = plate(`<svg x="0" y="0" width="${W}" height="${H}" viewBox="220 200 1480 832" preserveAspectRatio="xMidYMid slice">${S.soiArt({ dark: S.HOUSES })}</svg><rect width="${W}" height="${H}" fill="#081126" opacity=".46"/><rect width="${W}" height="${H}" fill="#9AC4EE" opacity=".06"/>`);
  const glassSheen = plate(`<path d="M 120 1080 L 680 0 H 860 L 300 1080 Z M 1140 1080 L 1640 0 H 1760 L 1260 1080 Z" fill="#DDF0FF" opacity=".075"/><rect x="0" y="0" width="${W}" height="120" fill="url(#SHADET)" opacity=".55"/>${sh('rect x="0" y="882" width="1920" height="200"', "#5A3F29", "wood_table", { s: "520r", o: 1 })}<rect x="0" y="882" width="1920" height="8" fill="#C79A6A" opacity=".7"/><path d="M 160 0 V 882" stroke="#2D2016" stroke-width="44"/><path d="M 1760 0 V 882" stroke="#2D2016" stroke-width="44"/><path d="M 182 0 V 882 M 1738 0 V 882" stroke="#8A6A46" stroke-width="4" opacity=".6"/>`, { alpha: true });
  const smudge = plate(smudgeArt(960, 480, 1.8), { alpha: true, box: [420, 40, 1080, 880] });
  const wipeDefs = wipe ? `<defs><filter id="${p}-wf" filterUnits="userSpaceOnUse" x="640" y="380" width="640" height="240"><feGaussianBlur stdDeviation="9"/></filter><mask id="${p}-wm"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/><path id="${p}-wp" pathLength="1" d="M 790 488 C 910 478 1020 486 1135 504" fill="none" stroke="#000" stroke-width="64" stroke-linecap="round" stroke-dasharray="1 2" stroke-dashoffset="1.1" filter="url(#${p}-wf)"/></mask></defs>` : "";
  const wetRim = wipe ? `<path id="${p}-wr" pathLength="1" d="M 790 526 C 910 516 1020 524 1135 542" fill="none" stroke="#CFE8FF" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 2" stroke-dashoffset="1.1" opacity=".34"/>` : "";
  return `${wipeDefs}${bg}${outsideHand ? `<g style="filter:brightness(.55) saturate(.6) blur(2px)" opacity=".74">${outsideHand}</g>` : ""}${glassSheen}${wipe ? `<g mask="url(#${p}-wm)">${smudge}</g>${wetRim}` : smudge}${insideHand}`;
}

// ---------- รอยเท้าเปล่าเปียกข้างเดียวบนพื้นไม้ (ตอนที่ 3) ----------
export function wetFootprints(p) {
  const bareStep = (x, y, rot, s = 1, o = 0.82) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" opacity="${o}">
    <path d="M -28 66 C -34 26 -24 -12 -32 -44 C -36 -66 -12 -82 12 -78 C 34 -74 44 -48 34 -16 C 24 18 28 52 14 78 C 2 94 -22 90 -28 66 Z" fill="#08101E" filter="url(#b4)"/>
    <path d="M -26 62 C -30 24 -22 -12 -28 -42 C -32 -62 -10 -76 10 -72 C 30 -68 38 -44 30 -16 C 20 16 24 48 12 72 C 2 86 -18 82 -26 62 Z" fill="#182C46" opacity=".65" filter="url(#b2)"/>
    ${[[-22, -96, 13, 17, -10], [-2, -104, 8.5, 13, -4], [14, -99, 7.5, 11.5, 4], [28, -89, 6.5, 10, 10], [39, -74, 5.5, 8.5, 18]].map(([tx, ty, rx, ry, a]) => `<ellipse cx="${tx}" cy="${ty}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${tx} ${ty})" fill="#08101E" filter="url(#b2)"/><ellipse cx="${tx - 2}" cy="${ty - 2}" rx="${rx * 0.45}" ry="${ry * 0.45}" fill="#8EB6DE" opacity=".32"/>`).join("")}
    <path d="M -18 -56 C -4 -66 16 -62 24 -44 M -12 52 C -2 68 12 66 18 50" stroke="#9AC2EB" stroke-width="4" stroke-linecap="round" fill="none" opacity=".34" filter="url(#b2)"/>
  </g>`;
  const floor = plate(`<rect width="${W}" height="${H}" fill="#32232B"/><rect width="${W}" height="${H}" fill="url(#t_wood_planks_900)" opacity=".92" style="mix-blend-mode:overlay"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M 0 ${i * 98} H ${W}" stroke="#12090D" stroke-width="5" opacity=".7"/><path d="M 0 ${i * 98 + 4} H ${W}" stroke="#8C675E" stroke-width="1.8" opacity=".3"/>`).join("")}
    <rect x="0" y="0" width="220" height="${H}" fill="#050812" opacity=".78"/><path d="M 186 0 V ${H}" stroke="#7C96C6" stroke-width="8" opacity=".48" filter="url(#b4)"/>
    <path d="M 220 440 C 520 486 860 546 1620 690" stroke="#08101E" stroke-width="48" stroke-linecap="round" fill="none" opacity=".28" filter="url(#b16)"/>
    ${bareStep(360, 420, 102, 0.88, 0.78)}${bareStep(690, 492, 104, 0.96, 0.86)}${bareStep(1055, 578, 100, 1.05, 0.92)}${bareStep(1450, 676, 105, 1.15, 0.96)}
    ${[[510, 476, 22], [875, 520, -34], [1230, 646, 56], [1345, 594, -18]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(1.35)"><ellipse cx="4" cy="7" rx="20" ry="9" fill="#06080F" opacity=".55" filter="url(#b2)"/><path d="M -20 3 C -18 -11 4 -15 21 -7 C 19 -3 21 0 22 2 C 11 13 -12 14 -20 3 Z" fill="#E8E2CC" stroke="#9A927A" stroke-width="1.2"/></g>`).join("")}
    <rect width="${W}" height="${H}" fill="#060A18" opacity=".32"/>`);
  return floor;
}

// ---------- ลำแสงไฟฉาย: ความมืดที่มีรูสว่าง ขยับทั้งแผ่น ----------
export const beam = (p, r = 330, dark = 0.86, tint = "#FFE2A8") => `<defs><radialGradient id="${p}-bm" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r}"><stop offset="0" stop-color="${tint}" stop-opacity=".2"/><stop offset=".5" stop-color="${tint}" stop-opacity=".1"/><stop offset=".72" stop-color="#050816" stop-opacity="${dark * 0.45}"/><stop offset="1" stop-color="#050816" stop-opacity="${dark}"/></radialGradient></defs><g id="${p}-beam"><rect x="-3400" y="-3000" width="6800" height="6000" fill="url(#${p}-bm)"/></g>`;

// ---------- บ้านเลขที่ 3: สองคนนั่งพิงหัวเตียง ----------
const BLK = "M -60 900 C 180 800 420 812 640 806 C 860 796 1060 800 1280 806 C 1500 812 1740 800 1980 900 V 1140 H -60 Z";
const pil = (cx) => `M ${cx - 250} 790 C ${cx - 290} 600 ${cx - 200} 548 ${cx - 40} 552 C ${cx + 150} 540 ${cx + 276} 588 ${cx + 250} 790 Z`;
const bedBack = () => plate(`<rect width="${W}" height="${H}" fill="url(#ROOM)"/><rect width="${W}" height="${H}" fill="url(#t_plaster_clean_900)" opacity=".85" style="mix-blend-mode:overlay"/>
<g transform="translate(960 216)"><circle cx="6" cy="10" r="92" fill="#04060F" opacity=".5" filter="url(#b8)"/><circle r="88" fill="#5A3E3C"/><circle r="76" fill="#C9CFE6"/>${Array.from({ length: 12 }, (_, i) => `<path d="M 0 -68 V ${i % 3 ? -60 : -52}" transform="rotate(${i * 30})" stroke="#2A3056" stroke-width="${i % 3 ? 3 : 6}"/>`).join("")}<path d="M 0 0 L 37 -20" stroke="#2A3056" stroke-width="8" stroke-linecap="round"/><path d="M 0 0 L 18 -55" stroke="#2A3056" stroke-width="5" stroke-linecap="round"/><circle r="6" fill="#9A3530"/></g>
${sh('path d="M 250 900 V 470 C 420 380 1500 380 1670 470 V 900 Z"', "#5E4038", "wood_table", { s: "560r", o: 1 })}<path d="M 300 900 V 500 C 460 420 1460 420 1620 500 V 900" fill="none" stroke="#1C1014" stroke-width="9" opacity=".6"/><path d="M 250 472 C 420 382 1500 382 1670 472" stroke="#C99A84" stroke-width="7" fill="none" opacity=".55"/>
${[1700, 60].map((x, k) => `<g transform="translate(${x} 640)">${sh('rect y="60" width="180" height="400"', "#5E4038", "wood_table", { s: 260, o: 1 })}<rect x="-8" y="48" width="196" height="16" fill="#8E6244"/>${k ? `<rect x="50" y="-20" width="80" height="68" rx="6" fill="#8E9CC8"/><path d="M 60 -8 V 40" stroke="#fff" stroke-width="5" opacity=".5"/>` : `<path d="M 74 48 L 66 -10 H 114 L 106 48 Z" fill="#8E9CC8"/><path d="M 40 -10 L 64 -92 H 116 L 140 -10 Z" fill="#54587E"/>`}</g>`).join("")}
${[700, 1220].map((cx) => `${sh(`path d="${pil(cx)}"`, "#B9C1DE", "woven_linen", { s: 260, o: 1 })}<path d="M ${cx - 236} 620 C ${cx - 180} 556 ${cx + 160} 552 ${cx + 232} 610" stroke="#fff" stroke-width="5" fill="none" opacity=".5"/><ellipse cx="${cx}" cy="700" rx="190" ry="170" fill="#1C2350" opacity=".5" filter="url(#b30)"/>`).join("")}<rect width="${W}" height="${H}" fill="#070B1E" opacity=".45"/><path d="M 1240 -40 L 1640 -40 L 900 1100 L 240 1100 Z" fill="url(#MOONBEAM)" opacity=".5" style="mix-blend-mode:screen" filter="url(#b30)"/>`);
const bedFront = () => plate(`<path d="${BLK}" transform="translate(0 -18)" fill="#04060F" opacity=".55" filter="url(#b16)"/>${sh(`path d="${BLK}"`, "#4E6E7C", "woven_linen", { s: 260, o: 1 })}<clipPath id="cBk"><path d="${BLK}"/></clipPath><g clip-path="url(#cBk)">${Array.from({ length: 13 }, (_, i) => `<path d="M ${i * 160 - 40} 780 V 1140" stroke="#8FB0B8" stroke-width="9" opacity=".22"/>`).join("")}${[0, 1, 2].map((i) => `<path d="M -60 ${892 + i * 84} C 500 ${840 + i * 84} 1420 ${840 + i * 84} 1980 ${892 + i * 84}" stroke="#8FB0B8" stroke-width="9" fill="none" opacity=".22"/>`).join("")}<g filter="url(#b16)"><path d="M 560 830 C 600 900 580 1000 520 1120 M 900 820 C 920 920 1000 1000 980 1120 M 1340 830 C 1310 920 1360 1020 1420 1120 M 700 860 C 820 900 840 1000 800 1120" stroke="#16283A" stroke-width="40" fill="none" opacity=".6"/><path d="M 600 830 C 640 900 630 1000 580 1120 M 1300 830 C 1270 920 1310 1020 1370 1120" stroke="#A9CBD2" stroke-width="20" fill="none" opacity=".4"/></g></g><path d="M -60 900 C 180 800 420 812 640 806 C 860 796 1060 800 1280 806 C 1500 812 1740 800 1980 900" stroke="#C7E0E4" stroke-width="7" fill="none" opacity=".55"/><path d="${BLK}" fill="#070B1E" opacity=".34"/>`, { alpha: true });
/** ลุงกับยายบ้านเลขที่ 3 · pose/expression ส่งต่อให้ทั้งคู่ */
export function bedPair(p, { expression = "neutral", look = [0, 0.6], mistN = 0 } = {}) {
  const a = P.resident("uncle", { id: `${p}u`, view: "front", expression, look }), b = P.resident("granny", { id: `${p}y`, view: "front", expression, look }), k = 0.95, y = 208;
  return { a, b, svg: `${bedBack()}<g style="filter:brightness(.74) saturate(.76)">${P.place(700 - 400 * k, y, k, a.svg)}${P.place(1220 - 400 * k, y, k, b.svg)}</g>${bedFront()}${mistN ? haze(p, mistN, 640) : ""}` };
}
/** ประตูห้องแง้ม: บานขวาเลื่อนเปิดได้ (id-door) */
export const doorGap = (p) => `<g id="${p}-door">${plate(`${sh('rect x="1330" y="-20" width="1700" height="1120"', "#4A3436", "wood_table", { s: "520r", o: 1 })}<rect x="1420" y="110" width="520" height="380" fill="none" stroke="#1C1014" stroke-width="12" opacity=".7"/><rect x="1420" y="590" width="520" height="520" fill="none" stroke="#1C1014" stroke-width="12" opacity=".7"/><rect x="1330" y="-20" width="26" height="1120" fill="#A9B8EC" opacity=".5"/><circle cx="1394" cy="556" r="21" fill="url(#BRASS)"/><rect x="1330" y="-20" width="1700" height="1120" fill="#04060F" opacity=".45"/>`, { alpha: true, box: [1310, -20, 1740, 1120] })}</g>${plate(`<rect x="-20" y="-20" width="300" height="1120" fill="#0B1024"/>${sh('rect x="280" y="-20" width="74" height="1120"', "#4A3436", "wood_table", { s: "300r", o: 1 })}<path d="M 354 -20 V 1100" stroke="#A9B8EC" stroke-width="5" opacity=".6"/><path d="M 280 -20 V 1100" stroke="#04060F" stroke-width="8"/>`, { alpha: true, box: [-20, -20, 400, 1120] })}`;

// ---------- จอกล้องในป้อม ----------
/** ผนังในป้อมที่มีจอกล้องเปิดอยู่ทางขวา (แทนที่พวงกุญแจ) */
const MON = `<g transform="translate(1210 330)"><rect x="24" y="30" width="560" height="380" rx="20" fill="#04060F" opacity=".55" filter="url(#b16)"/><rect width="560" height="350" rx="20" fill="#23252F"/><rect width="560" height="350" rx="20" fill="url(#t_leather_300)" opacity=".5" style="mix-blend-mode:overlay"/><rect x="20" y="20" width="520" height="292" rx="6" fill="#0A0F10"/><svg x="24" y="24" width="512" height="284" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">${S.soiArt({ lit: [2, 5, 6, 8, 9, 11] })}</svg><rect x="24" y="24" width="512" height="284" fill="#2E9A62" style="mix-blend-mode:color"/><rect x="24" y="24" width="512" height="284" fill="#0F3A26" opacity=".25"/>${Array.from({ length: 46 }, (_, i) => `<path d="M 24 ${26 + i * 6.2} h 512" stroke="#000" stroke-width="1.8" opacity=".3"/>`).join("")}<text x="42" y="60" font-family="Kanit" font-weight="700" font-size="28" fill="#C9F5DC">CAM 1</text><path d="M 24 24 H 300 L 120 308 H 24 Z" fill="#fff" opacity=".05"/><circle cx="512" cy="331" r="6" fill="#58E08A"/><path d="M 220 350 H 340 L 362 430 H 198 Z" fill="#1A1C24"/><rect x="-60" y="428" width="700" height="26" fill="#6A4A30"/><rect x="-60" y="428" width="700" height="5" fill="#C79A6A" opacity=".7"/><ellipse cx="280" cy="160" rx="520" ry="380" fill="#4FE39A" opacity=".10" filter="url(#b60)"/></g>`;
export const boothCam = () => S.boothWall({ right: MON });
const arrow = `<path d="M 0 0 V 46 L 11 36 L 19 54 L 28 50 L 20 33 L 35 32 Z" fill="#fff" stroke="#07130F" stroke-width="4" stroke-linejoin="round"/>`;
/** หน้ารายการไฟล์กล้องเต็มจอ · rows = [{ night, time, tag, hot }] · id-cur = ลูกศรเมาส์ (0,0 = ปลายลูกศร) id-hl = แถบที่เลือกอยู่ */
export function camFiles(p, { cam = "CAM 1", place = "ต้นซอย", rows }) {
  const x = 330, w = 1260, y0 = 300, h = 88;
  return `<rect width="${W}" height="${H}" fill="#07090C"/><rect x="170" y="44" width="1580" height="862" fill="#0B1F17"/><rect x="170" y="44" width="1580" height="150" fill="#123226"/>${T(x, 150, 58, cam, { w: 700 })}${T(x + (cam.length > 5 ? 290 : 190), 148, 42, place, { fill: "#8FCBAA" })}${T(x + w, 148, 38, "ไฟล์ที่บันทึกไว้", { a: "end", fill: "#8FCBAA" })}
${T(x + 30, 262, 32, "คืน", { fill: "#6FA88B" })}${T(x + 480, 262, 32, "เวลา", { fill: "#6FA88B" })}${T(x + 770, 262, 32, "สถานะ", { fill: "#6FA88B" })}<path d="M ${x} 280 H ${x + w}" stroke="#2E5C48" stroke-width="3"/>
<g id="${p}-hl" opacity="0"><rect x="${x}" y="${y0 - 4}" width="${w}" height="${h}" rx="8" fill="#2F8F62" opacity=".55"/><rect x="${x}" y="${y0 - 4}" width="${w}" height="${h}" rx="8" fill="none" stroke="#8CF0BE" stroke-width="4"/></g>
${rows.map((r, i) => { const y = y0 + i * h; return `<g opacity="${r.hot ? 1 : 0.74}">${i ? `<path d="M ${x} ${y - 4} H ${x + w}" stroke="#1D4333" stroke-width="2"/>` : ""}${T(x + 30, y + 56, 48, r.night)}${T(x + 480, y + 56, 48, r.time)}${T(x + 770, y + 55, 42, r.tag, { fill: r.hot ? "#FFD27A" : "#7FB898" })}${r.hot ? `<circle cx="${x + 742}" cy="${y + 41}" r="11" fill="#FFB347"/>` : ""}</g>`; }).join("")}
<g id="${p}-cur">${arrow}</g>${I.bezel()}`;
}
/** ภาพกล้องหน้าป้อม: ปราบโน้มตัวออกมานอกช่อง ไม่มีใครอยู่ตรงหน้า · behind = เงาสะท้อนบนกระจกหลังป้อมด้านใน · vb = กรอบที่กล้องซูม */
export function boothCctv(p, m, vb, { petals = false, night = "", time = "02:30", extra = "", behind = "" } = {}) {
  const k = 0.43, r = rng(12), pt = petals ? Array.from({ length: 11 }, () => `<g transform="translate(${f1(1010 + r() * 200)} ${f1(838 + r() * 46)}) rotate(${f1(r() * 360)}) scale(${f1(1.05 + r() * 0.45)} ${f1(0.7 + r() * 0.25)})">${petalArt}</g>`).join("") : "";
  const behindLayer = behind ? `<clipPath id="${p}-glass"><rect x="1280" y="360" width="390" height="230"/></clipPath><g clip-path="url(#${p}-glass)">${behind}</g>` : "";
  const guy = `<clipPath id="${p}-sill"><rect x="1000" y="200" width="760" height="398"/></clipPath><g clip-path="url(#${p}-sill)">${behindLayer}<g id="${p}-lean">${P.place(1396 - 400 * k, 372, k, m.svg)}</g></g>${plate(`<rect x="1262" y="592" width="428" height="20" fill="#8E87AC"/><rect x="1262" y="592" width="428" height="5" fill="#EBD49A"/><rect x="1262" y="612" width="428" height="12" fill="#04060F" opacity=".5"/>`, { alpha: true, box: [1250, 580, 460, 60] })}`;
  return `${I.cctv(p, `${S.boothOut(`${p}v`)}${pt}${extra}${guy}`, { cam: "CAM ป้อม", time, vb })}${night}`;
}
/** เงาสะท้อนแก้วคอพับด้านในกระจกป้อม (ข้างหลังเก้าอี้ปราบ) สำหรับใส่ใน boothCctv({ behind }) */
export function kaewReflect(p, { x = 1546, y = 374, k = 0.41, opacity = 0.82, dread = 3, dreadMask = false } = {}) {
  const g = P.kaew({ id: `${p}kr`, view: "front", pose: "tilt3", pale: true, expression: "neutral", shadow: false, dread, dreadMask });
  return `<g id="${p}-kref" opacity="${opacity}"><rect x="1480" y="360" width="190" height="230" fill="#081312" opacity=".46"/><g style="filter:brightness(.44) contrast(1.38) saturate(.25)">${P.place(x - 400 * k, y, k, g.svg)}</g><path d="M 1480 540 L 1610 360 H 1656 L 1516 590 Z" fill="#C9F5DC" opacity=".12"/></g>`;
}
export const nightTags = (p, ns) => ns.map((n, i) => `<g id="${p}-nt${i}" opacity="${i ? 0 : 1}">${T(226, 178, 40, `คืนวันพระที่ ${n}`, { fill: "#9FD9BA" })}</g>`).join("");

// ---------- รูปจากงานศพ ----------
/** กรอบรูปผูกโบดำวางบนโต๊ะ หน้าอยู่ในเงามืดเสมอ (id-fr = ด้านหน้า id-bk = ด้านหลังหลังคว่ำ) */
export function funeral(p) {
  const m = P.resident("lady", { id: `${p}k`, view: "front", expression: "neutral" }), x = 700, y = 150, w = 560, h = 690;
  return `${I.desk()}<g id="${p}-fr"><g transform="rotate(4 ${x + w / 2} ${y + h / 2})">${plate(`<rect x="${x - 34}" y="${y - 26}" width="${w + 80}" height="${h + 80}" fill="#0A0502" opacity=".7" filter="url(#b16)"/>${sh(`rect x="${x - 44}" y="${y - 44}" width="${w + 88}" height="${h + 88}" rx="8"`, "#3A2A26", "wood_table", { s: 300, o: 1 })}<rect x="${x - 44}" y="${y - 44}" width="${w + 88}" height="${h + 88}" rx="8" fill="none" stroke="#A98A5A" stroke-width="5"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#8C96AE"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#t_plaster_clean_700)" opacity=".5" style="mix-blend-mode:overlay"/>`, { alpha: true, box: [x - 90, y - 90, w + 200, h + 220] })}<clipPath id="${p}-ph"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${p}-ph)"><g style="filter:grayscale(.75) brightness(.9)">${P.place(x + w / 2 - 400 * 1.5, y - 40, 1.5, m.svg)}</g></g>
${plate(`<rect x="${x}" y="${y}" width="${w}" height="484" fill="#04060F" opacity=".97" filter="url(#b16)"/><path d="M ${x} ${y} H ${x + 330} L ${x + 90} ${y + h} H ${x} Z" fill="#fff" opacity=".06"/><path d="M ${x - 48} ${y + 150} L ${x + 180} ${y - 48} H ${x + 250} L ${x - 48} ${y + 214} Z" fill="#14121A"/><path d="M ${x - 48} ${y + 158} L ${x + 188} ${y - 48}" stroke="#5E5A70" stroke-width="4"/><g transform="translate(${x + 66} ${y + 82}) rotate(-40)"><path d="M 0 0 C -60 -58 -120 -46 -118 0 C -120 46 -60 58 0 0 C 60 -58 120 -46 118 0 C 120 46 60 58 0 0 Z" fill="#1B1822" stroke="#4A4658" stroke-width="4"/><path d="M -8 10 L -66 120 L -30 108 L -16 128 L 10 18 Z M 6 10 L 58 116 L 26 110 L 8 126 L -6 16 Z" fill="#14121A" stroke="#4A4658" stroke-width="3"/><circle r="20" fill="#24202E" stroke="#4A4658" stroke-width="4"/></g>`, { alpha: true, box: [x - 130, y - 130, w + 260, h + 200] })}</g></g>
<g id="${p}-bk" opacity="0"><g transform="rotate(4 ${x + w / 2} ${y + h / 2})">${plate(`<rect x="${x - 34}" y="${y - 26}" width="${w + 80}" height="${h + 80}" fill="#0A0502" opacity=".7" filter="url(#b16)"/>${sh(`rect x="${x - 44}" y="${y - 44}" width="${w + 88}" height="${h + 88}" rx="8"`, "#8A6A44", "hessian", { s: 260, o: 1 })}<rect x="${x - 44}" y="${y - 44}" width="${w + 88}" height="${h + 88}" rx="8" fill="none" stroke="#3A2A1A" stroke-width="7"/><rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" fill="none" stroke="#5E4426" stroke-width="4"/>${sh(`path d="M ${x + w / 2 - 60} ${y + 120} H ${x + w / 2 + 60} L ${x + w / 2 + 96} ${y + h - 20} H ${x + w / 2 - 96} Z"`, "#6E5232", "hessian", { s: 260, o: 1 })}<path d="M ${x + w / 2 - 60} ${y + 126} H ${x + w / 2 + 60}" stroke="#C9A35C" stroke-width="14"/>${[[60, 30], [w - 60, 30], [60, h - 30], [w - 60, h - 30]].map(([a, b]) => `<rect x="${x + a - 22}" y="${y + b - 6}" width="44" height="12" rx="3" fill="#B9BFC9"/>`).join("")}`, { alpha: true, box: [x - 90, y - 90, w + 200, h + 220] })}</g></g>`;
}

// ---------- มิเตอร์กับใบงดจ่ายไฟหน้าบ้านเลขที่ 1 ----------
export const meter = (p) => `${plate(`${S.outerWall}<path d="M 700 -20 V 210 M 700 760 V 1100" stroke="#59638E" stroke-width="34"/><path d="M 692 -20 V 210 M 692 760 V 1100" stroke="#A9B4DA" stroke-width="6" opacity=".7"/><rect x="516" y="206" width="392" height="560" rx="26" fill="#04060F" opacity=".5" filter="url(#b16)"/>${sh('rect x="500" y="190" width="400" height="560" rx="26"', "#8E97A8", "tarnished_metal", { s: 420, o: 0.8 })}<rect x="516" y="206" width="368" height="528" rx="18" fill="none" stroke="#4A5266" stroke-width="5"/><circle cx="700" cy="410" r="176" fill="#2B3142"/><circle cx="700" cy="410" r="160" fill="#E9E6DA"/><circle cx="700" cy="410" r="160" fill="url(#t_paper_grain_300)" opacity=".4" style="mix-blend-mode:overlay"/>
<rect x="588" y="330" width="224" height="66" rx="6" fill="#15171E"/>${[..."04182"].map((d, i) => `<rect x="${594 + i * 43}" y="336" width="39" height="54" rx="3" fill="${i === 4 ? "#A8322C" : "#262A36"}"/><text x="${613 + i * 43}" y="380" text-anchor="middle" font-family="Kanit" font-weight="700" font-size="44" fill="#F4F1E4">${d}</text>`).join("")}<text x="700" y="312" text-anchor="middle" font-family="Kanit" font-weight="600" font-size="26" fill="#3A4256">kWh</text><rect x="566" y="440" width="268" height="30" rx="4" fill="#15171E"/><rect x="566" y="448" width="268" height="13" fill="#A9B2C0"/><rect x="742" y="446" width="26" height="17" fill="#C93A34"/><path d="M 596 520 H 804" stroke="#8C90A0" stroke-width="4"/><path d="M 640 540 H 760" stroke="#8C90A0" stroke-width="4"/>
<path d="M 566 330 C 600 262 680 240 740 252 C 680 268 620 300 590 370 Z" fill="#fff" opacity=".5"/><circle cx="700" cy="410" r="168" fill="none" stroke="#C9CFDC" stroke-width="7"/>${[[530, 220], [870, 220], [530, 720], [870, 720]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#5B6478"/><path d="M ${x - 7} ${y - 7} l 14 14" stroke="#23283A" stroke-width="4"/>`).join("")}<rect x="560" y="640" width="280" height="62" rx="6" fill="#EDE6D2"/><text x="700" y="687" text-anchor="middle" font-family="Kanit" font-weight="700" font-size="44" fill="#2C355E">เลขที่ 1</text>`)}
<g id="${p}-tag">${plate(`<path d="M 838 250 C 900 270 960 250 1012 306" stroke="#E9E0C6" stroke-width="7" fill="none"/><g transform="translate(980 280) rotate(3)"><rect x="12" y="16" width="620" height="420" fill="#04060F" opacity=".55" filter="url(#b16)"/>${sh('rect width="620" height="420" rx="6"', "#F4ECD6", "paper_grain", { s: 360, o: 0.6 })}<rect width="620" height="108" fill="#B3262B"/><circle cx="42" cy="54" r="19" fill="#3A1214"/><circle cx="42" cy="54" r="22" fill="none" stroke="#E9C9B0" stroke-width="5"/><text x="330" y="79" text-anchor="middle" font-family="Kanit" font-weight="700" font-size="68" fill="#FFF6E4">งดจ่ายไฟฟ้า</text><text x="310" y="226" text-anchor="middle" font-family="Kanit" font-weight="700" font-size="84" fill="#2A3558">บ้านเลขที่ 1</text>${[282, 324].map((y, i) => `<path d="M 60 ${y} H ${i ? 420 : 560}" stroke="#8C8A92" stroke-width="7" stroke-linecap="round" stroke-dasharray="${i ? "70 14 40 14" : "90 16 50 16"}"/>`).join("")}<path d="M 380 384 q 26 -44 40 -6 q 12 26 34 -16 q 20 -20 34 6 q 20 10 60 -14" stroke="#27407E" stroke-width="5" fill="none"/><path d="M 620 420 l -46 0 l 46 -40 Z" fill="#CDBF9E"/></g>`, { alpha: true, box: [820, 220, 860, 560] })}</g>`;

// ---------- ไฟชั้นบนของบ้านเลขที่ 1 ----------
/** หน้าต่างชั้นบนขวาของ gateOne สว่างเป็นสีขาวนวล มีเงาคนยืนคอเอียง · วาดทับ gateOne ในพิกัดเดียวกัน (id-win) */
export function upperWindow(p) {
  const x = 1113.8, y = 281.2, w = 147.8, h = 145.6, m = P.kaew({ id: `${p}k`, view: "front", pose: "tilt2", shadow: false }), k = 0.27;
  return `<g id="${p}-win"><defs><radialGradient id="${p}-wg"><stop offset="0" stop-color="${CREAM}" stop-opacity=".75"/><stop offset=".3" stop-color="${CREAM}" stop-opacity=".28"/><stop offset="1" stop-color="${CREAM}" stop-opacity="0"/></radialGradient><clipPath id="${p}-wc"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFF8E4"/><g clip-path="url(#${p}-wc)"><g style="filter:brightness(0)" opacity=".86">${P.place(x + w / 2 + 11 - 400 * k, y + 22, k, m.svg)}</g></g><path d="M ${x + w / 2} ${y} v ${h} M ${x} ${y + h * 0.3} h ${w}" stroke="#3A3F62" stroke-width="7"/><path d="M ${x} ${y} h ${w * 0.2} q 6 ${h * 0.5} -4 ${h} h ${-w * 0.2 + 4} Z M ${x + w} ${y} h ${-w * 0.2} q -6 ${h * 0.5} 4 ${h} h ${w * 0.2 - 4} Z" fill="#E9DDBD" opacity=".9"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="430" fill="url(#${p}-wg)" style="mix-blend-mode:screen"/></g>`;
}
/** หน้าต่างบานเดียวกันมองใกล้: ผ้าม่านบางสีนวล เงาคนยืนคอเอียง (id-who) ยกมือแตะม่านที่วินาที t */
export function whoWindow(p, dur, t = 0.5) {
  const x = 560, y = 90, w = 800, h = 800, m = P.kaew({ id: `${p}k`, view: "front", pose: "tilt2", shadow: false }), k = 1.12, a = m.act();
  const folds = Array.from({ length: 13 }, (_, i) => `<path d="M ${x + 24 + i * 63} ${y} C ${x + 34 + i * 63} ${y + 280} ${x + 12 + i * 63} ${y + 560} ${x + 26 + i * 63} ${y + h}" stroke="${i % 2 ? "#B7A67E" : "#FFFFFF"}" stroke-width="${i % 2 ? 16 : 22}" opacity="${i % 2 ? 0.34 : 0.4}" fill="none" filter="url(#b8)"/>`).join("");
  const js = a.pose("tilt3", t, 0.7).js();
  return { js, svg: `${plate(`${S.outerWall}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFF4D8"/><ellipse cx="960" cy="420" rx="430" ry="430" fill="#FFFFFF" opacity=".8" filter="url(#b60)"/>`)}<clipPath id="${p}-wc"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${p}-wc)"><g id="${p}-who"><g style="filter:brightness(0) blur(5px)" opacity=".74">${P.place(1010 - 400 * k, 196, k, m.svg)}</g></g></g>${plate(`<clipPath id="cWw"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#cWw)"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFF4D8" opacity=".2"/>${folds}</g>${S.winFrame(x, y, w, h, false)}${S.winSill(x - 50, y + h + 24, w + 100)}<path d="M ${x} ${y + h + 60} H ${x + w} L ${x + w + 200} 1090 H ${x - 200} Z" fill="#FFF3D2" opacity=".10" filter="url(#b16)"/>`, { alpha: true })}<circle cx="960" cy="470" r="900" fill="url(#WHITEG)" opacity=".16"/>` };
}
