import { applyKaewDread, parseDread } from "./kaew-dread.mjs";
import { applyKaewHang } from "./kaew-hang.mjs";
import { applyTornGrin } from "./kaew-grin.mjs";
// ตัวละครของเรื่อง รปภ.กะดึก: สีเสื้อผ้า เครื่องแบบ และของในมือ วางทับ shared/cast โดยไม่แก้ไฟล์กลาง
import { createMan, POSES } from "../../shared/cast/man.mjs";
import { SIDE_POSES } from "../../shared/cast/man-views.mjs";
import { Q_POSES } from "../../shared/cast/man-view45.mjs";
import { WOMAN } from "../../shared/cast/woman.mjs";
import { createCast, PEOPLE } from "../../shared/cast/people.mjs";
import { muffleHand } from "./inserts.mjs";

// ท่าเพิ่มของเรื่องนี้ (หน้าตรง) เติมตอนรัน ไม่แตะ shared/cast
POSES.hold = { a: POSES.fists.a, b: POSES.stand.b };
POSES.pocket = { a: POSES.stand.a, b: { e: [214, 566], w: [256, 520], h: -112, s: "flat" } };
POSES.salute = { a: { e: [168, 446], w: [276, 262], h: -158, s: "flat" }, b: POSES.stand.b };
POSES.tilt = { a: POSES.stand.a, b: POSES.stand.b, head: 11 };
POSES.tilt2 = { a: POSES.stand.a, b: POSES.stand.b, head: 21 };
POSES.tilt3 = { a: POSES.stand.a, b: POSES.stand.b, head: 34 };

// ยื่นของ: แขนเดียวกับท่า explain แต่กำมือ
for (const R of [POSES, SIDE_POSES, Q_POSES]) R.give = { ...R.explain, a: { ...R.explain.a, s: "fist" } };

// เอื้อมแขนใกล้ไปปิดปากคนข้างหน้า: มุมเฉียง 45 กับด้านข้าง (หน้าตรงไม่ได้ใช้ มีไว้ให้ชื่อท่าครบ)
const MUFFLE = { front: POSES.coverMouth.a, q: { e: [467, 487], w: [597, 409], h: -121, s: "flat" }, side: { e: [533, 311], w: [650, 205], h: -130, s: "flat" } };
POSES.muffle = { a: MUFFLE.front, b: POSES.stand.b }; Q_POSES.muffle = { a: MUFFLE.q, b: Q_POSES.stand.b }; SIDE_POSES.muffle = { a: MUFFLE.side, b: SIDE_POSES.stand.b };

// ยื่นมือลงไปหาคนที่นอนอยู่ข้างล่าง (มุมเฉียง 45)
const REACH = { front: POSES.explain.a, q: { e: [445, 499], w: [575, 574], h: -75, s: "openPalm" }, side: SIDE_POSES.explain.a };
for (const [R, k] of [[POSES, "front"], [Q_POSES, "q"], [SIDE_POSES, "side"]]) R.reach = { a: REACH[k], b: R.stand.b };
for (const R of [SIDE_POSES, Q_POSES]) { R.hold = { a: R.fists.a, b: R.stand.b }; R.pocket = { a: R.stand.a, b: R.fists.b }; R.salute = R.call; R.tilt = { ...R.stand, head: 11 }; R.tilt2 = { ...R.stand, head: 21 }; R.tilt3 = { ...R.stand, head: 34 }; }

for (const d of [WOMAN, ...Object.values(PEOPLE)]) for (const [rn, r] of Object.entries(d.rigs)) for (const [n, own] of [["muffle", (q) => ({ a: MUFFLE[rn] || MUFFLE.front, b: q.stand.b })], ["reach", (q) => ({ a: REACH[rn] || REACH.front, b: q.stand.b })], ["tilt", (q) => ({ ...q.stand, head: 11 })], ["tilt2", (q) => ({ ...q.stand, head: 21 })], ["tilt3", (q) => ({ ...q.stand, head: 34 })], ["give", (q) => ({ ...q.explain, a: { ...q.explain.a, s: "fist" } })], ["hold", (q) => ({ a: q.fists.a, b: q.stand.b })], ["pocket", (q) => ({ a: q.stand.a, b: q.stand.b })], ["salute", (q) => ({ ...q.call })]]) if (!r.poses[n]) r.poses[n] = own(r.poses);

// หา <g id="..."> แล้วคืนตำแหน่งปิดที่คู่กัน
function span(svg, id) {
  const at = svg.indexOf(`<g id="${id}"`);
  if (at < 0) return null;
  const re = /<g[\s>]|<\/g>/g;
  re.lastIndex = at;
  let depth = 0, m;
  while ((m = re.exec(svg))) {
    depth += m[0] === "</g>" ? -1 : 1;
    if (!depth) return { at, close: m.index, end: m.index + 4 };
  }
  return null;
}
export function inside(svg, id, art) { const s = span(svg, id); return s ? svg.slice(0, s.close) + art + svg.slice(s.close) : svg; }
export function before(svg, id, art) { const s = span(svg, id); return s ? svg.slice(0, s.at) + art + svg.slice(s.at) : svg; }

const NAVY = "#2C3C60", INK = "#141C30", GOLD = "#D9B45B";
export const GUARD = { shirt: NAVY, tee: "#26355A", pants: "#1D2538", shoes: "#15171E", skin: "#D49B70" };

const capFront = `<path d="M -113 -172 C -120 -254 -72 -300 0 -302 C 72 -300 120 -254 113 -172 Z" fill="${NAVY}" stroke="${INK}" stroke-width="3.5"/>
<path d="M -60 -286 C -88 -262 -98 -230 -99 -200" fill="none" stroke="#5A6E9C" stroke-width="5" stroke-linecap="round" opacity=".6"/>
<path d="M -113 -196 C -60 -210 60 -210 113 -196 L 113 -172 C 60 -186 -60 -186 -113 -172 Z" fill="${INK}"/>
<path d="M -108 -178 C -60 -194 60 -194 108 -178 C 98 -154 52 -150 0 -150 C -52 -150 -98 -154 -108 -178 Z" fill="#0E1322"/><path d="M -80 -168 C -40 -178 40 -178 80 -168" fill="none" stroke="#6E7FA8" stroke-width="3" opacity=".5"/>
<path d="M 0 -262 L 20 -254 C 20 -234 12 -224 0 -217 C -12 -224 -20 -234 -20 -254 Z" fill="${GOLD}" stroke="#7E6227" stroke-width="2.5"/>`;
const capSide = `<path d="M -104 -168 C -114 -262 -58 -302 8 -300 C 72 -298 104 -254 104 -178 Z" fill="${NAVY}" stroke="${INK}" stroke-width="3.5"/>
<path d="M -106 -190 L 104 -200 L 104 -178 L -104 -168 Z" fill="${INK}"/><path d="M 62 -198 L 166 -170 C 168 -158 156 -154 144 -156 L 62 -176 Z" fill="#0E1322"/>
<path d="M 66 -264 L 82 -256 C 83 -240 77 -231 68 -226 C 60 -232 57 -240 57 -256 Z" fill="${GOLD}"/>`;
const capQ = `<path d="M -106 -170 C -116 -258 -62 -302 6 -302 C 76 -300 114 -254 110 -174 Z" fill="${NAVY}" stroke="${INK}" stroke-width="3.5"/>
<path d="M -107 -192 C -50 -208 60 -208 110 -198 L 110 -174 C 60 -188 -50 -186 -106 -170 Z" fill="${INK}"/>
<path d="M -52 -184 C 10 -198 84 -194 124 -176 C 126 -156 78 -148 34 -150 C -8 -152 -46 -162 -52 -184 Z" fill="#0E1322"/>
<path d="M 40 -262 L 58 -254 C 59 -236 52 -226 41 -219 C 30 -226 23 -236 23 -254 Z" fill="${GOLD}" stroke="#7E6227" stroke-width="2.5"/>`;
const capBack = `<path d="M -113 -158 C -120 -254 -72 -300 0 -302 C 72 -300 120 -254 113 -158 C 60 -148 -60 -148 -113 -158 Z" fill="${NAVY}" stroke="${INK}" stroke-width="3.5"/><path d="M -113 -184 C -60 -172 60 -172 113 -184 L 113 -158 C 60 -148 -60 -148 -113 -158 Z" fill="${INK}"/>`;
// กระเป๋าอกด้านขวาจอมีขวดตุงอยู่ เห็นหัวฉีดโผล่
const uniFront = (pocket) => `<path d="M 400 412 L 400 704" stroke="${INK}" stroke-width="4"/>${[450, 505, 560, 615, 670].map((y) => `<circle cx="409" cy="${y}" r="4" fill="#93A3C6"/>`).join("")}
<path d="M 352 352 L 400 414 L 372 446 L 334 372 Z M 448 352 L 400 414 L 428 446 L 466 372 Z" fill="#34466F" stroke="${INK}" stroke-width="3"/>
<rect x="296" y="466" width="70" height="18" rx="3" fill="#E9E4D4"/><rect x="304" y="473" width="54" height="4" fill="#5B6072"/>
${pocket ? `<g transform="translate(470 470)"><rect x="-13" y="-36" width="26" height="24" rx="4" fill="#E9E4D4"/><rect x="-7" y="-46" width="20" height="11" rx="3" fill="#F6F2E6"/><rect x="-17" y="-16" width="34" height="30" rx="5" fill="#7A431C"/></g>` : ""}
<path d="M 436 476 L 506 476 L 506 548 L 471 560 L 436 548 Z" fill="#30426A" stroke="${INK}" stroke-width="3"/>${pocket ? `<path d="M 452 488 C 446 510 448 532 456 546 M 490 488 C 496 510 494 532 488 546" fill="none" stroke="#50659A" stroke-width="4"/>` : `<path d="M 436 476 L 506 476 L 506 494 L 471 506 L 436 494 Z" fill="#354A78" stroke="${INK}" stroke-width="3"/>`}
<path d="M 296 386 C 312 402 322 420 320 438" fill="none" stroke="#F2EEE2" stroke-width="6" stroke-linecap="round"/><rect x="308" y="436" width="24" height="14" rx="6" fill="#C9CED9"/>`;
const uniQ = `<path d="M 330 470 L 382 470 L 382 486 L 330 486 Z" fill="#E9E4D4"/><path d="M 330 396 C 360 430 384 470 370 516" fill="none" stroke="#F2EEE2" stroke-width="6" stroke-linecap="round"/>`;
const uniSide = `<path d="M 392 396 C 424 424 440 470 428 506" fill="none" stroke="#F2EEE2" stroke-width="6" stroke-linecap="round"/>`;

// มือกำของทรงกระบอกแนวตั้ง: ฝ่ามืออยู่หลังของ สี่นิ้วโอบด้านหน้า · ข้อมืออยู่ที่ 0,0 ของตั้งตรง ใช้แทนรูปกำปั้นในกลุ่มมือ จึงขยับตามแขนเอง
function gripHand(svg, id, pre, art) {
  const hand = span(svg, `${id}-${pre}haa`), fist = span(svg, `${id}-${pre}ha-fist`);
  if (!hand || !fist) return svg;
  const turn = +svg.slice(hand.at, hand.at + 200).match(/rotate\((-?[\d.]+)\)/)[1];
  const [LINE, SKIN] = [...new Set([...svg.slice(fist.at, fist.end).matchAll(/stroke="(#\w+)"/g)].map((m) => m[1]))];
  const caps = (list) => [[LINE, 5], [SKIN, 0]].map(([c, w]) => list.map(([x1, y1, x2, y2, r]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${r + w}" stroke-linecap="round"/>`).join("")).join("");
  const fingers = [[13, -45, 64, -48], [11, -32, 68, -34], [11, -19, 67, -20], [14, -7, 62, -7]];
  const grip = `${caps([[14, -44, 25, -72, 14]])}${caps([[-4, 12, 4, -10, 34], [10, -20, 12, -34, 34]])}${art}
${fingers.map(([a, b, c, d]) => caps([[a, b, c, d, 13]])).join("")}${caps([[4, -8, 6, -40, 14]]).replace(new RegExp(`<line[^>]*stroke="${LINE}"[^>]*/>`, "g"), "")}
${fingers.map(([, , x, y]) => `<path d="M ${x + 5} ${y - 4} q -8 0 -8 4 q 0 4 8 4" fill="#F0CDB0" stroke="${LINE}" stroke-width="1.4"/>`).join("")}${fingers.map(([, , x, y]) => `<path d="M ${x - 26} ${y - 5} q -3 5 0 10" fill="none" stroke="${LINE}" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>`).join("")}`;
  return `${svg.slice(0, svg.indexOf(">", fist.at) + 1)}<g transform="rotate(${-turn})">${grip}</g>${svg.slice(fist.close)}`;
}

// ถุงใต้ตา: นอนไม่หลับตั้งแต่ตอน 3 · พิกัดเดียวกับหมวก (0,0 = คอ)
const BAGS = { front: `<path d="M -68 -99 Q -45 -72 -22 -97 Q -45 -86 -68 -99 Z M 22 -99 Q 45 -72 68 -97 Q 45 -86 22 -99 Z" fill="#5E3346" opacity=".34"/>`,
  q: `<path d="M -12 -99 Q 9 -72 30 -97 Q 9 -86 -12 -99 Z M 54 -99 Q 69 -72 84 -97 Q 69 -86 54 -99 Z" fill="#5E3346" opacity=".34"/>` };
/** วางของไว้หลังมือที่กำอยู่ (ไฟฉาย หูถุง) art วาดในแกนตั้งตรง 0,0 = ข้อมือ · hand = ชื่อรูปมือ เช่น fist, relaxed */
export function carry(m, pre, hand, art) {
  let s = m.svg; const g = span(s, `${m.id}-${pre}haa`), k = span(s, `${m.id}-${pre}ha-${hand}`);
  if (!g || !k) throw new Error(`carry: ไม่มีมือ ${pre}${hand}`);
  const turn = +s.slice(g.at, g.at + 200).match(/rotate\((-?[\d.]+)\)/)[1], at = s.indexOf(">", k.at) + 1;
  return { ...m, svg: s.slice(0, at) + `<g transform="rotate(${-turn})">${art}</g>` + s.slice(at) };
}
export const TORCH = `<path d="M -34 -20 H 60 L 84 -34 H 118 V 34 H 84 L 60 20 H -34 Z" fill="#2B2F3A" stroke="#0E1018" stroke-width="5"/><path d="M -28 -12 H 60 L 88 -26 H 112" stroke="#8791A2" stroke-width="5" fill="none"/><rect x="108" y="-34" width="14" height="68" rx="4" fill="#FFF3CF"/><path d="M -12 -20 V 20 M 6 -20 V 20" stroke="#0E1018" stroke-width="4"/>`;
/** ถุงกับข้าวหิ้วจากมือที่ปล่อยข้างตัว */
export const GROCERY = `<path d="M -22 40 C -30 90 -40 120 -52 150 M 30 40 C 36 90 48 120 60 150" stroke="#E8EEF0" stroke-width="9" fill="none"/><path d="M -62 146 C -30 134 40 134 70 146 C 92 230 90 300 72 336 C 40 352 -36 352 -66 336 C -86 300 -84 220 -62 146 Z" fill="#E4ECEC" stroke="#8FA3A6" stroke-width="4"/><path d="M -40 200 C -20 170 20 176 26 210 C 40 250 -30 262 -40 200 Z" fill="#C8603A" opacity=".55"/><path d="M 6 238 C 30 214 64 226 60 260 C 56 296 6 290 6 238 Z" fill="#5F8F4A" opacity=".55"/><path d="M -50 270 C -24 250 6 262 2 296 C -6 322 -52 312 -50 270 Z" fill="#E0B84C" opacity=".55"/><path d="M -52 160 C -66 220 -66 280 -54 326 M -20 150 C -26 180 -24 200 -30 220" stroke="#fff" stroke-width="6" fill="none" opacity=".7"/>`;
export function guard(o) {
  const { pocket = true, held = "", bags = false, make = createMan, ...rest } = o; // make = ตัวละครอื่นที่ใส่เครื่องแบบเดียวกัน เช่น รปภ.คนใหม่
  const m = make({ ...rest, colors: { ...GUARD, ...(o.colors || {}) } });
  let s = m.svg;
  // ชื่อกลุ่มหัวของแต่ละมุมมาจาก cast เอง จึงหา id ที่มีอยู่จริงแทนการเดา
  for (const [rig, art] of [["front", capFront], ["side", capSide], ["q", capQ], ["back", capBack]]) {
    const g = span(s, `${m.id}-v-head-${rig}`);
    if (!g) continue;
    const id = s.slice(g.at, g.end).match(new RegExp(`<g id="(${m.id}-(?:[a-z]-)?head)"`))?.[1];
    if (id) s = s.slice(0, g.at) + inside(s.slice(g.at, g.end), id, (bags && BAGS[rig] || "") + art) + s.slice(g.end);
  }
  s = inside(s, `${m.id}-v-torso-front`, uniFront(pocket));
  s = inside(s, `${m.id}-v-torso-q`, uniQ);
  s = inside(s, `${m.id}-v-torso-side`, uniSide);
  if (held) for (const pre of ["", "q-", "s-"]) s = gripHand(s, m.id, pre, held);
  return { ...m, svg: s };
}

/** คนที่จะเอามือปิดปากคนข้างหน้า: สลับมือแบนของท่า muffle เป็นมือปิดปากแบบละเอียด แขนกับแขนเสื้อเป็นของตัวละครเอง จึงหนาเท่าตัวและต่อจากไหล่
 *  วางตัวนี้ทับหน้าคนที่ถูกปิด แล้วสั่ง act().pose("muffle", เวลา) · k = ขนาดมือ (0.46 ใหญ่กว่ามือปกติของตัวละครนิดเดียว) */
export function muffler(m, rig, k = 0.46) {
  const id = `${m.id}-${rig === "q" ? "q-" : "s-"}ha-flat`, g = span(m.svg, id);
  if (!g) throw new Error(`muffler: ไม่มี ${id}`);
  const [LINE, SKIN] = [...new Set([...m.svg.slice(g.at, g.end).matchAll(/stroke="(#\w+)"/g)].map((x) => x[1]))];
  const hand = `<g transform="rotate(${-MUFFLE[rig].h}) scale(${-k} ${k}) translate(-147 -69)">${muffleHand(SKIN, LINE)}</g>`; // ตัวละครวาดหันขวา มือวาดหันซ้าย จึงกลับด้าน
  return { ...m, svg: m.svg.slice(0, m.svg.indexOf(">", g.at) + 1) + hand + m.svg.slice(g.close) };
}

const petal = (x, y, r, damp = false) => `<ellipse cx="${x}" cy="${y}" rx="8.5" ry="4.8" transform="rotate(${r} ${x} ${y})" fill="${damp ? "#E9E3CB" : "#FFFDF2"}" stroke="${damp ? "#948C74" : "#CFC8AE"}" stroke-width="1.5"/>`;
const wetWisps = {
  front: `<path d="M -86 -178 C -96 -140 -86 -94 -76 -48 C -72 -32 -78 -16 -84 -4 M -76 -184 C -84 -150 -76 -116 -66 -86 M 84 -176 C 94 -138 86 -92 76 -46 C 72 -30 78 -14 82 -2 M 74 -184 C 80 -148 74 -116 64 -84" fill="none" stroke="#15121D" stroke-width="3.2" stroke-linecap="round" opacity=".72"/><path d="M -68 -96 Q -44 -76 -20 -94 Q -44 -86 -68 -96 Z M 20 -94 Q 44 -76 68 -96 Q 44 -86 20 -94 Z" fill="#4E3852" opacity=".28"/>`,
  q: `<path d="M -72 -176 C -80 -138 -72 -92 -62 -46 M 72 -174 C 80 -136 74 -90 64 -44" fill="none" stroke="#15121D" stroke-width="3.2" stroke-linecap="round" opacity=".72"/><path d="M -12 -96 Q 9 -76 30 -94 Q 9 -86 -12 -96 Z M 54 -94 Q 69 -76 84 -96 Q 69 -86 54 -94 Z" fill="#4E3852" opacity=".28"/>`,
  side: `<path d="M -26 -176 C -34 -138 -26 -92 -16 -46 M 32 -174 C 40 -136 36 -90 26 -44" fill="none" stroke="#15121D" stroke-width="3.2" stroke-linecap="round" opacity=".72"/>`,
};
// ---------- ตัวละครของเรื่อง: แต่ละคนมาจาก shared/cast/people.mjs หน้า ผม รูปร่าง และชุดไม่ซ้ำกัน ----------
function baseKaew(o) {
  const { wet = true, pale = false, ...rest } = o;
  const colors = pale ? { skin: "#D6CEC8", ...(o.colors || {}) } : o.colors;
  const m = createCast("lady", { ...rest, ...(colors ? { colors } : {}) });
  let s = m.svg;
  for (const [rig, x, y] of [["front", 296, 322], ["q", 302, 318], ["side", 312, 322]]) {
    s = inside(s, `${m.id}-v-head-${rig}`, petal(x, y, -20, wet) + petal(x + 13, y + 17, 35, wet)); // กลีบดอกแก้วช้ำติดผมตรงไหล่
    if (wet) {
      const g = span(s, `${m.id}-v-head-${rig}`);
      const hid = g && s.slice(g.at, g.end).match(new RegExp(`<g id="(${m.id}-(?:[a-z]-)?head)"`))?.[1];
      if (hid) s = s.slice(0, g.at) + inside(s.slice(g.at, g.end), hid, wetWisps[rig]) + s.slice(g.end);
    }
  }
  return { ...m, svg: s };
}
const defaultKaew = (o) => applyKaewDread(baseKaew, o);
/** expression: "tornGrin" adds an eerie wide grin and crescent eyes; optional grinReveal animates it. */
export const kaew = (o = {}) => applyKaewHang(o.expression === "tornGrin"
  ? applyTornGrin(defaultKaew, o, parseDread(o.dread))
  : defaultKaew(o), o);
export const thee = (o) => createCast("chubby", o);
export const nuch = (o) => createCast("ponytail", o);
export const tim = (o) => createCast("auntie", o);
export const maid = (o) => createCast("cleaner", o);
/** ลูกบ้านไม่มีชื่อ: uncle, beard, bob, granny */
export const resident = (who, o) => createCast(who, o);
/** รปภ.คนใหม่ ชุดเดียวกับปราบ */
export const newGuard = (o) => guard({ pocket: false, ...o, make: (x) => createCast("rookie", x), colors: { skin: PEOPLE.rookie.colors.skin, hair: PEOPLE.rookie.colors.hair, ...(o.colors || {}) } });
export const SKIN = Object.fromEntries(Object.entries(PEOPLE).map(([k, d]) => [k, d.colors.skin]));

// แสงกลางคืน: ย้อมทั้งตัวแล้วเติมขอบแสงด้านเดียว
export const lightDefs = `<filter id="CCTV" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".26 .5 .1 0 .0  .4 .78 .16 0 .035  .3 .58 .13 0 .02  0 0 0 1 0"/></filter><filter id="NIGHT" x="-20%" y="-10%" width="140%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values=".80 .03 .02 0 0  .02 .72 .05 0 .005  .03 .07 .84 0 .03  0 0 0 1 0" result="c"/><feOffset in="SourceAlpha" dx="-6" dy="3" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feFlood flood-color="#FFB45E" flood-opacity=".75"/><feComposite in2="e" operator="in" result="r"/><feMerge><feMergeNode in="c"/><feMergeNode in="r"/></feMerge></filter>
<filter id="DARK" x="-20%" y="-10%" width="140%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values=".60 .03 .03 0 0  .02 .60 .06 0 .005  .04 .08 .78 0 .035  0 0 0 1 0" result="c"/><feOffset in="SourceAlpha" dx="5" dy="3" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feFlood flood-color="#9DBBEA" flood-opacity=".7"/><feComposite in2="e" operator="in" result="r"/><feMerge><feMergeNode in="c"/><feMergeNode in="r"/></feMerge></filter>
<filter id="LAMP" x="-20%" y="-10%" width="140%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values=".92 .05 0 0 .01  .03 .8 .02 0 0  .02 .04 .68 0 .01  0 0 0 1 0"/></filter>`;
export const place = (x, y, s, svg, light = "") => `<g transform="translate(${x} ${y}) scale(${s})"${light ? ` filter="url(#${light})"` : ""}>${svg}</g>`;
