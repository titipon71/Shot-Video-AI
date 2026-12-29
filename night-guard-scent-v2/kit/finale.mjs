// ของที่ใช้ในตอนจบ: ช่องที่ 9, หน้าหมึกน้ำเงิน, รั้วที่เปิดได้, รองเท้าของปราบ, ลูกบ้านรอบสมุดเวร · p = คำนำหน้า id ของช็อต
import { f1, rng, esc } from "../../shared/serial-kit/util.mjs";
import * as S from "./sets.mjs";
import * as I from "./inserts.mjs";
import * as P from "./people.mjs";
import * as H1 from "./house1.mjs";
import { sh, plate, groundTex } from "./plates.mjs";
import { CREAM } from "./extras.mjs";
const { W, H } = S;
const T = (x, y, s, t, fill, font = "Hand TH", w = 400, a = "start") => `<text x="${x}" y="${y}" font-family="${font}" font-weight="${w}" font-size="${s}" fill="${fill}" text-anchor="${a}">${esc(t)}</text>`;
const petal = (x, y, r, s = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${s})"><path d="M -18 0 C -8 -13 12 -11 19 0 C 12 9 -8 11 -18 0 Z" fill="#FFFDF2" stroke="#B9B29A" stroke-width="1.4"/><path d="M -14 0 C -4 -3 8 -3 15 0" stroke="#CFC8AE" stroke-width="2" fill="none"/></g>`;
const creamG = (id, o = 0.7) => `<radialGradient id="${id}"><stop offset="0" stop-color="${CREAM}" stop-opacity="${o}"/><stop offset=".5" stop-color="${CREAM}" stop-opacity="${f1(o * 40) / 100}"/><stop offset="1" stop-color="${CREAM}" stop-opacity="0"/></radialGradient>`;
/** แสงขาวนวลของแก้ว วงเดียว · o = ความสว่างกลางวง */
export const creamGlow = (p, x, y, rx, ry = rx, o = 0.7) => `<defs>${creamG(`${p}-cg`, o)}</defs><ellipse id="${p}-cgl" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${p}-cg)" style="mix-blend-mode:screen"/>`;
export const cover = (id, fill, o = 0) => `<rect id="${id}" x="-600" y="-600" width="3200" height="2400" fill="${fill}" opacity="${o}"/>`;

// ---------- เฮียชัยรออยู่หน้าหมู่บ้าน ----------
/** รถจอดหน้าป้อม ไฟหน้าส่องเข้าช่องป้อม เห็นแค่เงาคนขับ · m = ปราบในป้อม · id-lt = ลำแสง */
export function carGate(p, m, { thugs = false } = {}) {
  const k = 0.43, s = 1.36, x = 96, y = 560, hx = x + 590 * s, hy = y + 154 * s;
  const men = thugs ? (() => {
    const t1 = P.carry(P.resident("beard", { id: `${p}t1`, view: "right", pose: "give", expression: "neutral", shadow: false }), "s-", "fist", P.TORCH);
    const t2 = P.carry(P.resident("chubby", { id: `${p}t2`, view: "right45", pose: "give", expression: "neutral", shadow: false }), "q-", "fist", P.TORCH);
    return `<g id="${p}-men"><g style="mix-blend-mode:screen"><path d="M 968 620 L 1460 410 L 1510 580 Z" fill="#FFF8E2" opacity=".32"/><path d="M 1072 648 L 1580 430 L 1620 595 Z" fill="#FFF8E2" opacity=".24"/></g><g style="filter:brightness(.22) contrast(1.25) saturate(.45)">${P.place(760, 480, 0.36, t1.svg)}${P.place(868, 500, 0.35, t2.svg)}</g></g>`;
  })() : "";
  return `${S.boothOut(p)}<clipPath id="${p}-sl"><rect x="1000" y="200" width="760" height="398"/></clipPath><g clip-path="url(#${p}-sl)">${P.place(1410 - 400 * k, 380, k, m.svg)}</g>${sill()}
<g transform="translate(${x} ${y}) scale(${s})"><g style="filter:brightness(.4) saturate(.8) hue-rotate(10deg)">${S.car(`${p}-car`)}</g><clipPath id="${p}-wn"><path d="M 140 110 C 176 50 210 40 292 40 V 110 Z M 312 40 C 400 40 430 64 464 110 H 312 Z"/></clipPath><g clip-path="url(#${p}-wn)"><rect x="120" y="30" width="360" height="90" fill="#7A5230" opacity=".55"/><path d="M 340 130 C 338 104 352 96 366 92 C 356 82 354 62 372 58 C 392 56 398 74 390 90 C 408 96 418 108 420 130 Z" fill="#06070D"/><circle cx="402" cy="80" r="2.6" fill="#FF9A4A"/><path d="M 392 81 L 402 80" stroke="#D9D2C2" stroke-width="2"/></g></g>${men}
<g id="${p}-lt" style="mix-blend-mode:screen"><defs><linearGradient id="${p}-hb"><stop offset="0" stop-color="#FFF6DC" stop-opacity="1"/><stop offset=".35" stop-color="#FFE9B4" stop-opacity=".6"/><stop offset="1" stop-color="#FFE2A0" stop-opacity=".3"/></linearGradient><radialGradient id="${p}-hg"><stop offset="0" stop-color="#FFFDF2" stop-opacity="1"/><stop offset=".25" stop-color="#FFEFC2" stop-opacity=".65"/><stop offset="1" stop-color="#FFE2A0" stop-opacity="0"/></radialGradient></defs><path d="M ${f1(hx)} ${f1(hy - 14)} L 1960 300 V 1000 L ${f1(hx)} ${f1(hy + 14)} Z" fill="url(#${p}-hb)" filter="url(#${p}-bl)"/><filter id="${p}-bl"><feGaussianBlur stdDeviation="10"/></filter><circle cx="${f1(hx)}" cy="${f1(hy)}" r="170" fill="url(#${p}-hg)"/></g>`;
}
const sill = () => plate(`<rect x="1262" y="592" width="428" height="20" fill="#8E87AC"/><rect x="1262" y="592" width="428" height="5" fill="#EBD49A"/><rect x="1262" y="612" width="428" height="12" fill="#04060F" opacity=".5"/>`, { alpha: true, box: [1250, 580, 460, 60] });
/** ป้อมจากข้างนอกตอนกลางคืน มีคนนั่งอยู่ในช่อง */
export const boothNight = (p, m, k = 0.43, dx = 0) => `${S.boothOut(p)}<clipPath id="${p}-sl"><rect x="1000" y="200" width="760" height="398"/></clipPath><g clip-path="url(#${p}-sl)"><g id="${p}-in">${P.place(1410 + dx - 400 * k, 380, k, m.svg)}</g></g>${sill()}`;
/** แสงไฟหน้ารถกวาดเข้ามาในป้อม (id-hl) */
export const headlight = (p) => `<g id="${p}-hl"><defs><radialGradient id="${p}-hr"><stop offset="0" stop-color="#FFF6DC" stop-opacity="1"/><stop offset=".5" stop-color="#FFE3A4" stop-opacity=".6"/><stop offset="1" stop-color="#FFD88A" stop-opacity="0"/></radialGradient></defs><ellipse cx="560" cy="420" rx="1000" ry="800" fill="url(#${p}-hr)" style="mix-blend-mode:overlay"/><ellipse cx="420" cy="420" rx="760" ry="620" fill="url(#${p}-hr)" opacity=".2" style="mix-blend-mode:screen"/></g>`;

// ---------- ช่องที่ 9 ----------
const kaewHand = (x, y, s, t, o = 1) => `<g transform="translate(${x} ${y}) skewX(-10)" opacity="${o}"><text x="3" y="5" font-family="Hand TH" font-size="${s}" fill="#3E2F55" text-anchor="middle" opacity=".6">${t}</text><text font-family="Hand TH" font-size="${s}" fill="#FFFEF6" stroke="#7E6C92" stroke-width="${f1(s * 0.016)}" text-anchor="middle">${t}</text></g>`;
/** วางทับ targetTable ในพิกัดเดียวกัน · id-nine = ตัวหนังสือของเธอ */
export const ninth = (p) => `<g transform="rotate(-1.2 960 540)"><g id="${p}-nine"><defs>${creamG(`${p}-n9`, 0.95)}</defs><rect x="1146" y="700" width="310" height="188" fill="#6E5F86" opacity=".42"/><ellipse cx="1301" cy="796" rx="190" ry="110" fill="url(#${p}-n9)" opacity=".5"/>${kaewHand(1304, 828, 80, "เลขที่ 1")}</g></g>`;
/** ช่องที่ 9 เต็มจอ ตัวหนังสือเหมือนกลีบดอกไม้แห้งทาบไว้บนกระดาษ */
export function nineClose(p) {
  const r = rng(63), around = Array.from({ length: 9 }, (_, i) => petal(330 + i * 150 + r() * 70, i % 2 ? 860 + r() * 60 : 250 + r() * 50, r() * 360, 1.2 + r() * 0.5)).join("");
  return `${plate(`${sh('rect x="-20" y="-20" width="1960" height="1120"', I.PAPER, "paper_grain", { s: 620, o: 0.7 })}<rect width="${W}" height="${H}" fill="url(#t_plaster_clean_1100)" opacity=".3" style="mix-blend-mode:multiply"/>${[96, 400, 704, 1008].map((y) => `<path d="M -20 ${y} H 1940" stroke="#8FA8D6" stroke-width="7" opacity=".7"/>`).join("")}<path d="M 196 130 L 1748 118 L 1742 962 L 206 972 Z M 204 142 L 1740 126" fill="none" stroke="${I.INKB}" stroke-width="17" stroke-linejoin="round"/>${T(250, 270, 130, "9", "#7E8BB0")}<ellipse cx="980" cy="580" rx="1000" ry="520" fill="#43345E" opacity=".5" filter="url(#b60)"/>`)}<defs>${creamG(`${p}-n9`, 0.8)}</defs><ellipse id="${p}-gw" cx="980" cy="590" rx="860" ry="430" fill="url(#${p}-n9)" opacity=".55"/><g id="${p}-nine">${plate(`${kaewHand(990, 690, 330, "เลขที่ 1")}${around}`, { alpha: true })}</g>`;
}

// ---------- หมึกแดงกับหมึกน้ำเงิน ----------
const penArt = (ink) => `<g opacity=".5" filter="url(#b8)" transform="translate(8 16)"><path d="M 0 0 L 300 -300 L 270 -330 Z" fill="#0A0502"/></g><path d="M 6 -6 L 26 -16 L 300 -300 L 270 -330 L 0 -26 Z" fill="#1E2536"/><path d="M 8 -22 L 278 -322" stroke="#8E9CC8" stroke-width="5" opacity=".8"/><path d="M 24 -14 L 298 -300" stroke="#05070F" stroke-width="5" opacity=".7"/><path d="M 0 0 L 22 -12 L -4 -22 Z" fill="${ink}"/><path d="M 22 -12 L -4 -22 L 20 -50 L 48 -40 Z" fill="#C9A35C"/><path d="M 196 -262 L 240 -216" stroke="#C9A35C" stroke-width="9"/><path d="M 262 -322 L 226 -262" stroke="#D9C08A" stroke-width="7" stroke-linecap="round"/><path d="M 292 -290 L 262 -322 L 276 -338 Q 298 -340 310 -322 Q 316 -308 308 -304 Z" fill="${ink}" stroke="#05070F" stroke-width="3"/>`;
/** ปากกาวางอยู่ ปลายที่ x,y หันตามองศา rot (0 = ชี้ซ้ายล่างเหมือนตอนอยู่ในมือ) */
export const penDown = (x, y, rot, ink, k = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${plate(penArt(ink), { alpha: true, box: [-40, -370, 400, 420] })}</g>`;
export const HOUSES11 = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
/** ตำแหน่งบ้านแต่ละหลังในหน้าหมึกน้ำเงิน [แถว, เลื่อนขวา] */
export const cell = (i) => [4 + Math.floor(i / 4), (i % 4) * 248];
/** หน้าความจริง หมึกน้ำเงินทั้งหน้า · n = จำนวนเลขที่บ้านที่เขียนแล้ว · id-w = ประโยคแรก id-h0.. = เลขที่บ้าน */
export const bluePage = (p, { first = true, n = 11 } = {}) => I.page(p, { head: "คืนวันพระที่ 9", date: "", lines: [...(first ? [{ row: 2, t: "คืนแรก 02:20 ผมได้ยิน", size: 96, id: `${p}-w` }] : []), ...HOUSES11.slice(0, n).map((h, i) => ({ row: cell(i)[0], dx: cell(i)[1], t: `เลขที่ ${h}`, size: 62, id: `${p}-h${i}` }))] });
export const CASH = [[930, 872, -2], [1180, 856, 3], [1400, 878, -5], [1040, 822, 4], [1290, 810, -3], [1160, 768, 2], [1370, 756, 6]];
/** เงินเจ็ดปึกวางทับมุมล่างของสมุด (id-m0..) */
export const bookCash = (p, n = 7) => Array.from({ length: n }, (_, i) => { const [x, y, r] = CASH[i]; return `<g id="${p}-m${i}"><g transform="translate(${x} ${y}) rotate(${r}) scale(.86)">${I.bundlePlate()}</g></g>`; }).join("");

// ---------- รั้วบ้านเลขที่ 1 ที่เปิดออก ----------
/** บานรั้วสองบาน วางทับ gateOne({ open: true }) · เปิดด้วย openGate */
export const gateLeaves = (p) => [0, 1].map((k) => { const x0 = k ? 1070 : 720; return `<g id="${p}-gl${k}">${plate(`${Array.from({ length: 7 }, (_, i) => { const x = 742 + (i + k * 7) * 49.5; return `<path d="M ${x} 586 V 896" stroke="#171E40" stroke-width="13"/><path d="M ${x - 3} 590 V 896" stroke="#6A78B8" stroke-width="2.4" opacity=".7"/><path d="M ${x} 556 C ${x + 10} 572 ${x + 8} 584 ${x} 590 C ${x - 8} 584 ${x - 10} 572 ${x} 556 Z" fill="#222B55"/>${i % 3 ? `<path d="M ${x} ${640 + ((i * 53) % 150)} v ${22 + ((i * 17) % 30)}" stroke="#7A4A3A" stroke-width="9" opacity=".7"/>` : ""}<circle cx="${x + 25}" cy="690" r="17" fill="none" stroke="#171E40" stroke-width="6"/>`; }).join("")}<path d="M ${x0} 640 h 350 M ${x0} 850 h 350" stroke="#1B2348" stroke-width="18"/><path d="M ${x0} 633 h 350 M ${x0} 843 h 350" stroke="#6A78B8" stroke-width="2.6" opacity=".7"/>`, { alpha: true, box: [x0 - 10, 540, 370, 370] })}</g>`; }).join("");
export const openGate = (p, t, d = 1.1) => `tl.set("#${p}-gl0", { svgOrigin: "722 860", scaleX: 1, skewY: 0 }, 0); tl.set("#${p}-gl1", { svgOrigin: "1418 860", scaleX: 1, skewY: 0 }, 0); tl.to("#${p}-gl0", { scaleX: .2, skewY: -14, duration: ${d}, ease: "power2.inOut" }, ${f1(t)}); tl.to("#${p}-gl1", { scaleX: .2, skewY: 14, duration: ${d}, ease: "power2.inOut" }, ${f1(t + 0.12)});`;

// ---------- รองเท้าของปราบ ----------
/** รองเท้าหนังหุ้มส้นข้างเดียว มองด้านข้าง ปลายชี้ขวา · 0,0 = กลางพื้นรองเท้า กว้างราว 120 */
export const shoe = `<ellipse cx="0" cy="3" rx="70" ry="8" fill="#04060F" opacity=".7"/><path d="M -58 -4 V -46 C -58 -58 -44 -60 -34 -56 C -20 -50 -8 -50 2 -56 C 10 -44 24 -34 42 -30 C 58 -26 64 -16 62 -4 Z" fill="#1B2030" stroke="#05070F" stroke-width="3"/><path d="M -56 -50 C -46 -40 -14 -40 0 -54 C -10 -50 -22 -48 -34 -55 C -44 -60 -54 -58 -56 -50 Z" fill="#05070F"/><path d="M 40 -29 C 34 -20 34 -12 38 -5" stroke="#05070F" stroke-width="2.4" fill="none"/><path d="M 44 -24 C 54 -22 58 -16 58 -11" stroke="#8FA0D0" stroke-width="4" stroke-linecap="round" fill="none" opacity=".85"/><path d="M -52 -40 V -14" stroke="#5A6A98" stroke-width="4" stroke-linecap="round" opacity=".7"/><path d="M 4 -48 l 12 -8 M 12 -42 l 12 -8 M 21 -37 l 11 -8" stroke="#D8DCEA" stroke-width="3" stroke-linecap="round"/><path d="M 16 -56 C 26 -64 34 -58 28 -50 M 14 -58 C 8 -70 20 -72 22 -60" stroke="#D8DCEA" stroke-width="2.4" fill="none"/><path d="M -60 -6 H 63 V 3 Q 62 6 56 6 H -22 V 3 H -30 V 8 H -56 Q -60 8 -60 3 Z" fill="#0A0C14"/><path d="M -58 -5 H 62" stroke="#4A5478" stroke-width="2"/>`;
/** พื้นหน้าบันไดบ้านเลขที่ 1 มองใกล้: ขั้นล่างสุดอยู่ขวา */
export const stairFoot = () => plate(`<rect x="-20" y="-20" width="1960" height="1120" fill="#222B50"/><rect width="${W}" height="560" fill="url(#t_plaster_clean_900)" opacity=".9" style="mix-blend-mode:overlay"/>${sh('rect y="470" width="1920" height="92"', "#3B3550", "wood_table", { s: "420r", o: 1 })}<rect y="468" width="${W}" height="5" fill="#8F8FC0" opacity=".6"/><rect y="560" width="${W}" height="520" fill="url(#FLOOR)"/>${groundTex("floorclose", 0, 560, W, 520, 1)}<rect y="556" width="${W}" height="60" fill="#04060F" opacity=".5" filter="url(#b16)"/><path d="M 1440 620 V 330 H 1960 V 700 H 1440 Z" fill="#04060F" opacity=".5" filter="url(#b16)"/>${sh('path d="M 1460 640 V 352 H 1960 V 640 Z"', "#5E4448", "wood_planks", { s: 620, o: 0.9 })}${sh('rect x="1650" y="60" width="320" height="300"', "#5E4448", "wood_planks", { s: 620, o: 0.9 })}${sh('rect x="1424" y="322" width="560" height="40" rx="6"', "#B07E66", "wood_table", { s: 420, o: 0.9 })}<rect x="1424" y="322" width="560" height="8" fill="#F0C6A8" opacity=".7"/><rect x="1460" y="362" width="500" height="26" fill="#04060F" opacity=".45"/>${sh('rect x="1614" y="30" width="400" height="40" rx="6"', "#B07E66", "wood_table", { s: 420, o: 0.9 })}<rect x="1460" y="600" width="480" height="60" fill="#04060F" opacity=".5" filter="url(#b8)"/><path d="M 300 0 L 800 0 L 900 1080 L -100 1080 Z" fill="url(#MOONBEAM)" style="mix-blend-mode:screen" filter="url(#b16)"/><rect x="-20" y="-20" width="1960" height="1120" fill="#070B1E" opacity=".28"/>`);
/** เท้าแก้วจากฉากหน้าป้อม เอาแต่ตัวคน (id-fe) มาวางบนพื้นอื่น */
export const kaewFeet = (p) => { const s = I.sandals(p), a = s.indexOf(`<g id="${p}-fe">`), b = s.indexOf("</g>", a) + 4; return s.slice(a, b); };

// ---------- ไฟในซอยติดขึ้นทีละหลัง ----------
export const lightsOn = (p, seq) => seq.map(([n, t]) => `tl.set("#${p}-h${n}", { opacity: 0 }, 0); tl.set("#${p}-h${n}", { opacity: 1 }, ${f1(t)});`).join("\n");

// ---------- ลูกบ้านรอบสมุดเวร ----------
/** โต๊ะหน้าป้อมกลางวัน สมุดเวรเปิดหน้าหมึกน้ำเงิน · ขอบโต๊ะบนอยู่ที่ y ราว 742 */
export const bookTable = () => plate(`<path d="M 300 1090 L 340 800 H 1580 L 1620 1090 Z" fill="#2A160A" opacity=".45" filter="url(#b16)"/>${sh('path d="M 380 744 H 1540 L 1640 880 H 280 Z"', "#A8744A", "wood_table", { s: "620r", o: 1 })}<path d="M 380 744 H 1540" stroke="#F0CFA0" stroke-width="4" opacity=".8"/>${sh('rect x="280" y="880" width="1360" height="220"', "#7E5232", "wood_table", { s: "620r", o: 1 })}<rect x="280" y="880" width="1360" height="9" fill="#F0CFA0" opacity=".7"/><rect x="280" y="889" width="1360" height="40" fill="#1C0E06" opacity=".3" filter="url(#b8)"/>
<path d="M 700 862 L 742 762 H 1178 L 1220 862 Z" fill="#1C0E06" opacity=".5" transform="translate(6 12)" filter="url(#b8)"/><path d="M 690 862 L 734 758 H 1186 L 1230 862 Z" fill="#2A4078"/>${sh('path d="M 706 850 C 760 836 900 836 960 852 L 960 762 C 900 748 790 748 746 760 Z"', I.PAPER, "paper_grain", { s: 260, o: 0.5 })}${sh('path d="M 1214 850 C 1160 836 1020 836 960 852 L 960 762 C 1020 748 1130 748 1174 760 Z"', I.PAPER, "paper_grain", { s: 260, o: 0.5 })}<path d="M 960 762 V 852" stroke="#8E7E5C" stroke-width="5"/>${[0, 1, 2, 3].map((i) => `<path d="M ${742 - i * 9} ${776 + i * 20} C ${800 - i * 6} ${764 + i * 20} 900 ${766 + i * 20} 956 ${776 + i * 20}" stroke="#B0524C" stroke-width="3" fill="none" opacity="${i === 1 ? 0.9 : 0.25}"/>`).join("")}<path d="M 992 784 q 14 -12 26 0 t 26 0 t 26 0 t 26 0 t 26 0" stroke="${I.INKB}" stroke-width="7" fill="none" stroke-linecap="round"/>${[0, 1, 2].map((i) => [0, 1, 2, 3].filter((j) => i < 2 || j < 3).map((j) => `<path d="M ${994 + j * 47 + i * 3} ${806 + i * 15} q 8 -7 15 0 t 14 0" stroke="${I.INKB}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`).join("")).join("")}`, { alpha: true, box: [240, 700, 1440, 380] });
/** โถงชั้นล่างที่ไฟขาวนวลค้างอยู่หัวบันได แสงอยู่หลังคน (id-lure) คนจึงไม่โปร่ง */
export const lureHall = (p, { who = "", ...o } = {}) => `${H1.hall(p, { dark: 0.3, ...o, who: `<g id="${p}-lure">${creamGlow(p, 1720, 200, 820, 620, 1)}</g>${who}` })}`;

// ---------- ตอนจบแบบที่ 3 (v2 เวอร์ชันหลอน): ยัดเงินใส่เป้, แม่กุญแจงับเอง, เงินเกลื่อน, สมุดหมึกแดงละลาย, เงาสะท้อนคู่ ----------
/** เป้ดำเปิดปากบนโต๊ะ + เงิน 7 ปึก (id-b0..6) เตรียมกวาดยัดใส่เป้ */
export function packCash(p) {
  const bag = plate(`<ellipse cx="620" cy="600" rx="330" ry="370" fill="#05040A" opacity=".65" filter="url(#b16)"/>
    ${sh('path d="M 360 320 C 360 180 490 130 620 130 C 750 130 880 180 880 320 L 910 830 C 910 910 840 940 760 940 H 480 C 400 940 330 910 330 830 Z"', "#1D212D", "denim", { s: 420, o: 0.85, extra: 'stroke="#0A0C14" stroke-width="8"' })}
    <path d="M 386 300 C 470 230 770 230 854 300 C 830 420 410 420 386 300 Z" fill="#07080E" stroke="#3E465C" stroke-width="7"/>
    <path d="M 404 294 C 490 242 750 242 836 294" stroke="#8C96AE" stroke-width="5" stroke-dasharray="10 8" fill="none"/>
    <path d="M 410 560 H 830 V 840 H 410 Z" fill="#151924" stroke="#0A0C14" stroke-width="6"/><path d="M 430 590 H 810" stroke="#7A849E" stroke-width="6" stroke-dasharray="12 6"/>
    <path d="M 530 130 C 530 62 710 62 710 130" stroke="#151924" stroke-width="32" fill="none" stroke-linecap="round"/><path d="M 530 130 C 530 62 710 62 710 130" stroke="#3B4256" stroke-width="6" fill="none" stroke-linecap="round"/>`, { alpha: true, box: [260, 40, 720, 960] });
  const pos = [[1050, 240, -6], [1370, 250, 5], [1090, 430, 4], [1410, 445, -7], [1030, 625, -4], [1355, 640, 7], [1190, 790, -2]];
  return `${I.desk()}${bag}${pos.map(([x, y, r], i) => `<g id="${p}-b${i}"><g transform="translate(${x} ${y}) rotate(${r}) scale(.9)">${I.bundlePlate()}</g></g>`).join("")}`;
}

/** แม่กุญแจเหล็กด้านนอกรั้วงับล็อกเอง (id-shk = ห่วงเหล็กขยับลงปิดล็อกเอง) */
export function padlockSnap(p) {
  const bg = plate(`<rect width="${W}" height="${H}" fill="#0A1024"/>
    <svg x="0" y="0" width="${W}" height="${H}" viewBox="200 220 1520 855" preserveAspectRatio="xMidYMid slice">${S.soiArt({ dark: S.HOUSES })}</svg>
    <rect width="${W}" height="${H}" fill="#050816" opacity=".62"/>
    ${[340, 640, 960, 1280, 1580].map((x) => `<rect x="${x - 24}" y="0" width="48" height="${H}" fill="#141B36"/><rect x="${x - 20}" y="0" width="9" height="${H}" fill="#6A78B8" opacity=".5"/><rect x="${x + 12}" y="0" width="12" height="${H}" fill="#050712" opacity=".7"/>`).join("")}
    <rect x="0" y="210" width="${W}" height="56" fill="#182040"/><rect x="0" y="210" width="${W}" height="8" fill="#6A78B8" opacity=".45"/>
    <rect x="0" y="830" width="${W}" height="56" fill="#182040"/><rect x="0" y="830" width="${W}" height="8" fill="#6A78B8" opacity=".45"/>
    <path d="M 620 470 H 1300" stroke="#2D354A" stroke-width="52" stroke-linecap="round"/><path d="M 620 470 H 1300" stroke="#7E8BA6" stroke-width="14" stroke-dasharray="60 32" stroke-linecap="round"/>`);
  const shackle = plate(`<path d="M 862 560 V 412 C 862 308 1058 308 1058 412 V 560" fill="none" stroke="#181D28" stroke-width="56" stroke-linecap="round"/><path d="M 862 560 V 412 C 862 308 1058 308 1058 412 V 560" fill="none" stroke="#9BA6B8" stroke-width="38" stroke-linecap="round"/><path d="M 852 548 V 412 C 852 320 1030 318 1044 402" fill="none" stroke="#E4ECF8" stroke-width="10" stroke-linecap="round" opacity=".7"/>`, { alpha: true, box: [780, 250, 360, 360] });
  const body = plate(`<rect x="812" y="544" width="320" height="310" rx="28" fill="#050710" opacity=".6" filter="url(#b16)"/>
    ${sh('rect x="796" y="530" width="328" height="304" rx="26"', "#9A7A3A", "tarnished_metal", { s: 320, o: 0.9, extra: 'stroke="#2E220C" stroke-width="8"' })}
    <rect x="814" y="546" width="54" height="270" rx="14" fill="#F0D48C" opacity=".32"/><rect x="1064" y="546" width="44" height="270" rx="14" fill="#2E2008" opacity=".4"/>
    <circle cx="960" cy="662" r="24" fill="#181410"/><path d="M 948 674 H 972 L 978 746 H 942 Z" fill="#181410"/>`, { alpha: true, box: [760, 500, 420, 390] });
  return `${bg}<g id="${p}-shk">${shackle}</g>${body}`;
}

/** เงิน 140,000 + เป้ดำ + รองเท้าหนังปราบเกลื่อนพื้นตีนบันไดบ้านเลขที่ 1 พร้อมลำแสงไฟฉายตกพื้น */
export function scatteredCash(p) {
  const bills = [[260, 810, -24], [470, 880, 16], [690, 795, -12], [875, 905, 34], [1085, 835, -19], [1280, 910, 11], [1485, 825, -28]];
  const bag = plate(`<g transform="translate(150 610) rotate(-32)"><ellipse cx="140" cy="190" rx="180" ry="70" fill="#04060F" opacity=".7" filter="url(#b8)"/><path d="M 40 50 C 40 10 220 10 220 50 L 245 210 C 245 235 20 235 20 210 Z" fill="#1A1E2B" stroke="#080A12" stroke-width="5"/><ellipse cx="130" cy="56" rx="84" ry="28" fill="#07080F" stroke="#424B64" stroke-width="4"/></g>`, { alpha: true, box: [40, 540, 460, 380] });
  const torch = `<g transform="translate(490 770) rotate(12) scale(1.1)"><path d="M -34 -20 H 60 L 84 -34 H 118 V 34 H 84 L 60 20 H -34 Z" fill="#2B2F3A" stroke="#0E1018" stroke-width="5"/><rect x="108" y="-34" width="14" height="68" rx="4" fill="#FFF3CF"/></g><g id="${p}-tb" style="mix-blend-mode:screen"><defs><radialGradient id="${p}-tg"><stop offset="0" stop-color="#FFEBB8" stop-opacity=".62"/><stop offset=".55" stop-color="#FFD07A" stop-opacity=".22"/><stop offset="1" stop-color="#FFD07A" stop-opacity="0"/></radialGradient></defs><path d="M 615 760 L 1660 640 L 1660 1080 L 615 840 Z" fill="url(#${p}-tg)"/></g>`;
  return `${stairFoot()}${bag}${bills.map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(.68)">${I.bundlePlate()}</g>`).join("")}<g transform="translate(960 904) scale(1.85)">${shoe}</g>${torch}`;
}

/** มองจากข้างในรั้วบ้านเลขที่ 1 ที่ถูกล็อกออกไปซอย: มือปราบเกาะซี่กรง (นิ้วครบข้อ + แขนเสื้อ) ไฟบ้านในซอยติดแล้วไฟฉายเฮียชัยหยุดถอยหายไป */
export function lockedGateOut(p, darkHouses) {
  const gripBar = (x, side) => `<g transform="translate(${x} 620) scale(${side} 1)">
    <path d="M -28 28 C -92 64 -150 180 -220 460 L -60 460 C -26 240 2 146 30 92 Z" fill="#18223A" stroke="#080C18" stroke-width="5"/>
    <path d="M -60 36 C -112 100 -150 220 -196 460" stroke="#4D6296" stroke-width="7" opacity=".4" fill="none"/>
    <path d="M -38 -18 C -46 -46 -22 -74 16 -74 L 46 -72 C 58 -72 62 -46 46 -42 L 54 -38 C 68 -36 68 -8 52 -4 L 54 0 C 66 4 64 32 48 34 L 42 38 C 54 44 50 68 32 70 L -24 68 C -44 62 -48 20 -38 -18 Z" fill="#9E6E4E" stroke="#361E12" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M -34 -34 C -4 -42 26 -42 46 -42 M -38 -2 C -4 -6 26 -6 52 -4 M -34 32 C -2 32 24 34 48 34" stroke="#361E12" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${[[-56, 36], [-18, 42], [18, 40], [52, 30]].map(([y, rx]) => `<path d="M ${rx - 14} ${y - 10} C ${rx - 4} ${y - 12} ${rx + 2} ${y - 6} ${rx + 2} ${y} C ${rx + 2} ${y + 7} ${rx - 4} ${y + 11} ${rx - 14} ${y + 10} Z" fill="#C99E7E" stroke="#4A2A1A" stroke-width="1.8" opacity=".82"/><path d="M 10 ${y - 8} q 4 8 0 16" stroke="#4A2A1A" stroke-width="2" fill="none" opacity=".5"/>`).join("")}
    <path d="M -34 -42 C -12 -82 26 -96 42 -80 C 50 -70 36 -56 14 -54 C -4 -52 -18 -38 -24 -18" fill="#A67452" stroke="#361E12" stroke-width="4.5" stroke-linejoin="round"/>
  </g>`;
  const bars = plate(`<g>${[170, 480, 790, 1100, 1410, 1720].map((x) => `<rect x="${x - 24}" y="0" width="48" height="${H}" fill="#11172C"/><rect x="${x - 19}" y="0" width="7" height="${H}" fill="#5A689E" opacity=".5"/><rect x="${x + 12}" y="0" width="12" height="${H}" fill="#04060E" opacity=".75"/>`).join("")}
    <rect x="0" y="130" width="${W}" height="46" fill="#151C36"/><rect x="0" y="880" width="${W}" height="52" fill="#151C36"/>
    <path d="M 790 478 H 1100" stroke="#22293C" stroke-width="26" stroke-linecap="round"/><path d="M 790 478 H 1100" stroke="#7A86A2" stroke-width="7" stroke-dasharray="32 18" stroke-linecap="round"/>
    <g transform="translate(945 480)">
      <path d="M -42 -12 V -74 C -42 -118 42 -118 42 -74 V -12" fill="none" stroke="#181D28" stroke-width="26"/>
      <path d="M -42 -12 V -74 C -42 -118 42 -118 42 -74 V -12" fill="none" stroke="#9AA6B8" stroke-width="17"/>
      <path d="M -46 -18 V -74 C -46 -112 24 -112 34 -78" fill="none" stroke="#E4ECF8" stroke-width="4" opacity=".65"/>
      <rect x="-58" y="-12" width="128" height="122" rx="14" fill="#050710" opacity=".55" filter="url(#b8)"/>
      ${sh('rect x="-64" y="-18" width="128" height="122" rx="14"', "#9A7A3A", "tarnished_metal", { s: 220, o: 0.9, extra: 'stroke="#261C0A" stroke-width="5"' })}
      <rect x="-56" y="-10" width="22" height="104" rx="6" fill="#F0D48C" opacity=".32"/><circle cx="0" cy="34" r="10" fill="#14100A"/><path d="M -5 40 H 5 L 8 70 H -8 Z" fill="#14100A"/>
    </g>
    ${gripBar(480, 1)}${gripBar(1410, -1)}
  </g>`, { alpha: true });
  const hia = `<g id="${p}-hc" style="mix-blend-mode:screen"><defs><radialGradient id="${p}-hcg"><stop offset="0" stop-color="#FFFDF0" stop-opacity="1"/><stop offset=".35" stop-color="#FFE6AA" stop-opacity=".55"/><stop offset="1" stop-color="#FFE6AA" stop-opacity="0"/></radialGradient></defs><circle cx="910" cy="560" r="88" fill="url(#${p}-hcg)"/><circle cx="1008" cy="568" r="76" fill="url(#${p}-hcg)"/></g>`;
  return `${S.soi(p, { live: true, dark: darkHouses })}${hia}${bars}`;
}

/** สมุดเวรเปิดค้างเปียกน้ำ: หมึกแดงเดิมละลายจาง เหลือลายมือเปียกน้ำ "02:20–02:27 ทุกคนได้ยิน" + เลขที่บ้าน 2–12 */
export function dissolvedLogbook(p) {
  const redSmear = plate(`<g transform="rotate(-1.2 960 540)">
    <ellipse cx="950" cy="520" rx="420" ry="260" fill="#B5C8DC" opacity=".26" filter="url(#b30)"/>
    <ellipse cx="860" cy="390" rx="340" ry="72" fill="#C94E52" opacity=".22" filter="url(#b16)"/>
    <path d="M 550 382 C 740 374 960 392 1280 378 M 620 420 C 810 434 1020 412 1260 426" stroke="#B3262B" stroke-width="26" stroke-linecap="round" fill="none" opacity=".18" filter="url(#b8)"/>
    <ellipse cx="640" cy="680" rx="190" ry="120" fill="#9EB8D4" opacity=".22" filter="url(#b16)"/>
    <ellipse cx="1290" cy="610" rx="170" ry="110" fill="#A4BCD8" opacity=".22" filter="url(#b16)"/>
    ${[[610, 320], [1340, 290], [720, 770], [1240, 810], [990, 250]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#B6CEE6" opacity=".48" filter="url(#b2)"/>`).join("")}
    ${petal(1335, 345, 28, 1.85)}${petal(645, 810, -42, 1.65)}
  </g>`, { alpha: true });
  return `${I.page(p, {
    head: "คืนวันพระที่ 1", date: "02:20–02:27",
    lines: [
      { row: 1, t: "เหตุการณ์ปกติ", red: true, size: 78, id: `${p}-rm` },
      { row: 3, t: "02:20–02:27 ทุกคนได้ยิน", size: 84 },
      { row: 5, t: "เลขที่ 2   3   4   5   6   7", size: 60 },
      { row: 6, t: "เลขที่ 8   9   10   11   12", size: 60 },
    ],
  }).replace(`id="${p}-rm"`, `id="${p}-rm" opacity=".24"`)}${redSmear}`;
}

/** เงาสะท้อนคู่บนกระจกในป้อม: ปราบคอเอียง + แก้วคอพับยืนชิดอยู่ข้างหลัง รปภ.คนใหม่ (สำหรับ boothCctv({ behind })) */
export function doubleGhostReflect(p, { prapOp = 0.86, kaewOp = 0.90 } = {}) {
  const gp = P.guard({ id: `${p}pr`, view: "front", pose: "tilt2", expression: "neutral", shadow: false, colors: { skin: "#C8BEB8" } });
  const gk = P.kaew({ id: `${p}kr`, view: "front", pose: "tilt3", pale: true, expression: "neutral", shadow: false, dread: 5 });
  const kp = 0.40, kk = 0.41;
  return `<rect x="1280" y="360" width="390" height="230" fill="#071210" opacity=".42"/>
    <g id="${p}-pref" opacity="${prapOp}"><g style="filter:brightness(.44) contrast(1.36) saturate(.24)">${P.place(1322 - 400 * kp, 378, kp, gp.svg)}</g></g>
    <g id="${p}-kref" opacity="${kaewOp}"><g style="filter:brightness(.42) contrast(1.42) saturate(.22)">${P.place(1548 - 400 * kk, 372, kk, gk.svg)}</g></g>
    <path d="M 1290 560 L 1430 360 H 1474 L 1326 590 Z M 1510 560 L 1630 360 H 1670 L 1546 590 Z" fill="#C9F5DC" opacity=".12"/>`;
}
