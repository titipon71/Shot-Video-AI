// promptpay-world — shared drawing helpers (storyboard now, video later). All output is SVG markup
// strings for a 1080x1920 panel. Same "Riso" look as the earlier clips: thick ink outlines, a small fixed
// palette, halftone dots and paper grain. The host is a young Thai traveller with a bucket hat, a
// backpack and a phone; a passport strip on the left collects one stamp per country.
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const proj = join(dirname(fileURLToPath(import.meta.url)), "..");
export const repo = join(proj, "..");
const FONT = "Kanit, sans-serif";
export const f1 = (n) => +(+n).toFixed(1);

let seed = 7;
export const reseed = (s) => { seed = s; };
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export const C = {
  ink: "#12232e", paper: "#f3ead8", navy: "#1d3f72", blue: "#2f6fd0", sky: "#8fd0f0", teal: "#1f8a8a",
  lime: "#c8f04a", red: "#ff3d5a", orange: "#f29a52", rust: "#d9662b", yellow: "#ffd23f", green: "#3fa35a",
  purple: "#9b6bff", wood: "#8a5632", woodDk: "#5a3420",
};
export const ink = (w = 8) => `stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round"`;

// ---------- text ----------
const THAI_MARKS = /[ัิ-ฺ็-๎]/g;
export const tw = (s, size) => String(s).replace(THAI_MARKS, "").length * size * 0.56;
export const T = (x, y, s, o = {}) => {
  const { size = 60, weight = 800, fill = "#fff", anchor = "middle", stroke = "", sw = 0, op = 1, rot = 0 } = o;
  const st = stroke ? ` stroke="${stroke}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` : "";
  const tr = rot ? ` transform="rotate(${rot} ${x} ${y})"` : "";
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${FONT}" font-weight="${weight}" font-size="${size}" fill="${fill}" opacity="${op}"${st}${tr}>${s}</text>`;
};

// big two-line title: first line paper, second line lime
export const title = (a, b, y = 210, size = 84) =>
  `${T(570, y, a, { size, weight: 900, fill: C.paper, stroke: C.ink, sw: 18 })}` +
  (b ? T(570, y + size * 1.15, b, { size: size * 1.12, weight: 900, fill: C.lime, stroke: C.ink, sw: 18 }) : "");

// sticker label: offset ink shadow, slight tilt
export function sticker(x, y, text, { size = 40, bg = C.paper, fg = C.ink, rot = -3 } = {}) {
  const w = tw(text, size) + size * 1.3, h = size * 1.75;
  return `<g transform="translate(${x} ${y}) rotate(${rot})">
    <rect x="${f1(-w / 2 + 8)}" y="${f1(-h / 2 + 8)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2.6)}" fill="${C.ink}"/>
    <rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2.6)}" fill="${bg}" stroke="${C.ink}" stroke-width="6"/>
    ${T(0, f1(size * 0.36), text, { size, weight: 800, fill: fg })}</g>`;
}

// subtitle as it will appear in the video (46px at 1080 wide, bottom safe area)
export const subtitle = (lines) => lines.map((l, i) =>
  T(540, 1735 + (i - (lines.length - 1)) * 62, l, { size: 46, weight: 700, fill: "#fff", stroke: C.ink, sw: 12 })).join("");

export const grain = () => `<rect width="1080" height="1920" filter="url(#grain)" opacity=".13" style="mix-blend-mode:multiply"/>`;

// ---------- passport strip: one stamp per country, fills downward ----------
export const STEPS = [["TH", "ไทย"], ["IN", "อินเดีย"], ["CN", "จีน"], ["KE", "เคนยา"], ["BR", "บราซิล"], ["EU", "ยุโรป"], ["US", "อเมริกา"], ["TH", "กลับบ้าน"]];
const STAMP_COL = ["#d8324a", "#c45f1f", "#c8322b", "#2f8a4a", "#1f8a8a", "#2f6fd0", "#7a4ee0", "#d8324a"];
export const STEP_DY = +(1068 / (STEPS.length - 1)).toFixed(1);
export function stamp(x, y, i, r = 30, rot = -12) {
  const [code] = STEPS[i], c = STAMP_COL[i];
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><circle r="${r}" fill="${C.paper}" stroke="${c}" stroke-width="${f1(r * 0.17)}"/>
    <circle r="${f1(r * 0.72)}" fill="none" stroke="${c}" stroke-width="${f1(r * 0.06)}" stroke-dasharray="${f1(r * 0.14)} ${f1(r * 0.1)}"/>
    ${T(0, f1(r * 0.3), code, { size: f1(r * 0.82), weight: 900, fill: c })}</g>`;
}
export function passport(active) {
  const x = 80, y0 = 430, dy = STEP_DY, y1 = y0 + dy * (STEPS.length - 1);
  let s = `<rect x="26" y="${y0 - 130}" width="108" height="${f1(y1 - y0 + 220)}" rx="26" fill="${C.navy}" stroke="${C.ink}" stroke-width="6" opacity=".92"/>
    <rect x="38" y="${y0 - 118}" width="84" height="${f1(y1 - y0 + 196)}" rx="18" fill="none" stroke="${C.yellow}" stroke-width="3" opacity=".6"/>
    ${T(x, y0 - 96, "PASS", { size: 24, weight: 800, fill: C.yellow })}${T(x, y0 - 70, "PORT", { size: 24, weight: 800, fill: C.yellow })}`;
  STEPS.forEach(([, lab], i) => {
    const y = f1(y0 + i * dy);
    if (i < active) s += stamp(x, y, i, 34, -14 + (i % 3) * 10);
    else if (i === active) {
      const w = tw(lab, 38) + 40;
      s += `<circle cx="${x}" cy="${y}" r="70" fill="url(#limeGlow)"/>${stamp(x, y, i, 46, -10)}
        <rect x="132" y="${f1(y - 36)}" width="${f1(w)}" height="72" rx="36" fill="${C.lime}" stroke="${C.ink}" stroke-width="6"/>
        ${T(152, f1(y + 13), lab, { size: 38, weight: 800, fill: C.ink, anchor: "start" })}`;
    } else s += `<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${C.paper}" stroke-width="4" stroke-dasharray="8 8" opacity=".45"/>`;
  });
  return s;
}

// ---------- the traveller: a young Thai man, chibi proportions, same thick-ink Riso style ----------
// (x, y) = point between the feet; s = scale (s 1 ≈ 1160 px tall incl. hat). Shoulders at (±190, -640).
const ARMS = {
  down: [["M-190 -640 Q-270 -520 -255 -390", -255, -390], ["M190 -640 Q270 -520 255 -390", 255, -390]],
  up: [["M-190 -650 Q-290 -760 -280 -940", -280, -940], ["M190 -650 Q290 -760 280 -940", 280, -940]],
  point: [["M-190 -640 Q-270 -520 -255 -390", -255, -390], ["M190 -640 Q320 -690 410 -800", 410, -800]],
  wave: [["M-190 -640 Q-270 -520 -255 -390", -255, -390], ["M190 -650 Q290 -760 280 -940", 280, -940]],
  phone: [["M-190 -640 Q-270 -520 -255 -390", -255, -390], ["M190 -640 Q340 -600 350 -730", 350, -730]],
};
const HEAD = -900;
function face(mood, eid = "") {
  const y = HEAD + 10;
  const E = (a) => (eid ? `<g id="${eid}" transform="translate(0 ${y}) scale(1 1) translate(0 ${-y})">${a}</g>` : a);
  const eye = (cx, dx = 0, dy = 0, r = 17, ry = 34) => `<ellipse cx="${cx}" cy="${y}" rx="28" ry="${ry}" fill="#fff" stroke="${C.ink}" stroke-width="7"/>
    <circle cx="${cx + dx}" cy="${y + 6 + dy}" r="${r}" fill="${C.ink}"/><circle cx="${cx + dx + 6}" cy="${y - 2 + dy}" r="6" fill="#fff"/>`;
  const brow = (d, w = 11) => `<path d="${d}" stroke="${C.ink}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const B = (l, r) => brow(l) + brow(r);
  switch (mood) {
    case "curious": return `${E(eye(-82, -8, -6) + eye(82, -8, -6))}${B(`M-118 ${y - 58} Q-84 ${y - 80} -48 ${y - 62}`, `M48 ${y - 56} L118 ${y - 54}`)}
      <path d="M-24 ${y + 112} Q0 ${y + 100} 26 ${y + 108}" stroke="${C.ink}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    case "wow": return `${E(eye(-82, 0, -4, 15, 40) + eye(82, 0, -4, 15, 40))}${B(`M-116 ${y - 72} Q-84 ${y - 96} -50 ${y - 76}`, `M50 ${y - 76} Q84 ${y - 96} 116 ${y - 72}`)}
      <ellipse cx="0" cy="${y + 118}" rx="34" ry="30" fill="${C.ink}"/><ellipse cx="0" cy="${y + 130}" rx="18" ry="10" fill="#ff8fa3"/>`;
    case "shock": return `${E(eye(-82, 0, 0, 9, 40) + eye(82, 0, 0, 9, 40))}${B(`M-116 ${y - 74} Q-84 ${y - 98} -50 ${y - 80}`, `M50 ${y - 80} Q84 ${y - 98} 116 ${y - 74}`)}
      <ellipse cx="0" cy="${y + 124}" rx="24" ry="34" fill="${C.ink}"/>
      <path d="M150 ${y - 130} q14 30 0 46 q-14 -16 0 -46 Z" fill="#9fe3ff" stroke="${C.ink}" stroke-width="5"/>`;
    case "smug": return `${brow(`M-112 ${y + 4} Q-82 ${y - 18} -52 ${y + 4}`, 10)}${brow(`M52 ${y + 4} Q82 ${y - 18} 112 ${y + 4}`, 10)}
      <path d="M-52 ${y + 92} Q0 ${y + 160} 52 ${y + 92} Z" fill="${C.ink}"/>`;
    default: return `${E(eye(-82) + eye(82))}${B(`M-114 ${y - 62} Q-82 ${y - 80} -50 ${y - 64}`, `M50 ${y - 64} Q82 ${y - 80} 114 ${y - 62}`)}
      <path d="M-52 ${y + 92} Q0 ${y + 160} 52 ${y + 92} Z" fill="${C.ink}"/><path d="M-22 ${y + 122} Q0 ${y + 138} 22 ${y + 122} Q0 ${y + 130} -22 ${y + 122} Z" fill="#ff8fa3"/>`;
  }
}
// QR finder pattern centred at (x, y)
export const finder = (x, y, a, c = C.ink, bg = "#fff") => `<rect x="${f1(x - a / 2)}" y="${f1(y - a / 2)}" width="${a}" height="${a}" rx="${f1(a * 0.12)}" fill="${c}"/>
  <rect x="${f1(x - a * 0.36)}" y="${f1(y - a * 0.36)}" width="${f1(a * 0.72)}" height="${f1(a * 0.72)}" rx="${f1(a * 0.06)}" fill="${bg}"/>
  <rect x="${f1(x - a * 0.22)}" y="${f1(y - a * 0.22)}" width="${f1(a * 0.44)}" height="${f1(a * 0.44)}" rx="${f1(a * 0.05)}" fill="${c}"/>`;
// a block of QR modules in a box (deterministic)
export function modules(x, y, w, h, cell, sd = 5, c = C.ink, p = 0.5) {
  reseed(sd); let s = "";
  for (let j = 0; j < Math.floor(h / cell); j++) for (let i = 0; i < Math.floor(w / cell); i++)
    if (rnd() < p) s += `<rect x="${f1(x + i * cell)}" y="${f1(y + j * cell)}" width="${cell}" height="${cell}" fill="${c}"/>`;
  return s;
}
// a full QR code sign (w x w), centre (x, y)
export function qr(x, y, w, { c = C.ink, bg = "#fff", sd = 11, frame = true } = {}) {
  const a = w * 0.26, m = w * 0.06, cell = f1(w / 21);
  return `<g>${frame ? `<rect x="${f1(x - w / 2 - m)}" y="${f1(y - w / 2 - m)}" width="${f1(w + 2 * m)}" height="${f1(w + 2 * m)}" rx="${f1(m)}" fill="${bg}" ${ink(6)}/>` : ""}
    ${modules(x - w / 2, y - w / 2, w, w, cell, sd, c, 0.48)}
    ${[[-1, -1], [1, -1], [-1, 1]].map(([dx, dy]) => `<rect x="${f1(x + dx * (w / 2 - a / 2) - a / 2 - cell / 2)}" y="${f1(y + dy * (w / 2 - a / 2) - a / 2 - cell / 2)}" width="${f1(a + cell)}" height="${f1(a + cell)}" fill="${bg}"/>${finder(x + dx * (w / 2 - a / 2), y + dy * (w / 2 - a / 2), a, c, bg)}`).join("")}</g>`;
}
// a smartphone, centre (x, y), height h, with optional screen markup in a 100x200 box
export function phone(x, y, h, screen = "", { rot = 0, body = C.ink } = {}) {
  const w = h * 0.5, sc = h / 230;
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(w * 0.18)}" fill="${body}" stroke="${C.ink}" stroke-width="${f1(h * 0.025)}"/>
    <g transform="scale(${f1(sc * 100) / 100})"><rect x="-50" y="-100" width="100" height="200" rx="10" fill="#fff"/>${screen}</g></g>`;
}
// a keypad phone (old Nokia style), centre (x, y), height h, screen markup in a 100x80 box at top
export function keypadPhone(x, y, h, screen = "", rot = 0) {
  const sc = h / 300;
  let keys = "";
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) keys += `<rect x="${-42 + i * 30}" y="${36 + j * 24}" width="24" height="17" rx="7" fill="#d9dde0" stroke="${C.ink}" stroke-width="2.5"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${f1(sc * 100) / 100})">
    <rect x="-62" y="-150" width="124" height="300" rx="46" fill="#3c5566" ${ink(6)}/><rect x="-46" y="-118" width="92" height="96" rx="8" fill="#b6d68a" ${ink(4)}/>
    <g transform="translate(0 -70)">${screen}</g>
    <path d="M-30 6 L30 6" stroke="#d9dde0" stroke-width="10" stroke-linecap="round"/>${keys}</g>`;
}

const SKIN = "#f4c7a1", SHIRT = "#1fa58a", SHIRT_DK = "#16806b", PANTS = "#2c3550";
export function traveller(x, y, s = 1, { mood = "happy", pose = "down", rot = 0, hat = true, pack = true, hand = "", id = "", glow = true } = {}) {
  const [L, R] = ARMS[pose];
  const arm = ([d, hx, hy], side) => { const [, sx, sy] = d.match(/^M(-?\d+) (-?\d+)/);
    return `<g transform="translate(${sx} ${sy})"><g${id ? ` id="${id}-arm${side}"` : ""} transform="rotate(0)"><g transform="translate(${-sx} ${-sy})"><path d="${d}" pathLength="1" stroke-dasharray="0 .2 2" stroke="${C.ink}" stroke-width="70" fill="none" stroke-linecap="round"/>
    <path d="${d}" pathLength="1" stroke-dasharray="0 .2 2" stroke="${SKIN}" stroke-width="50" fill="none" stroke-linecap="round"/>
    <path d="${d}" pathLength="1" stroke-dasharray=".3 2" stroke="${C.ink}" stroke-width="84" fill="none" stroke-linecap="round"/>
    <path d="${d}" pathLength="1" stroke-dasharray=".3 2" stroke="${SHIRT}" stroke-width="64" fill="none" stroke-linecap="round"/>
    <circle cx="${hx}" cy="${hy}" r="40" fill="${SKIN}" stroke="${C.ink}" stroke-width="9"/>${side === "R" ? hand : ""}</g></g></g>`; };
  const H = HEAD;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    ${glow ? `<circle cx="0" cy="-560" r="600" fill="url(#limeGlow)"/>` : ""}
    <ellipse cx="0" cy="8" rx="230" ry="32" fill="${C.ink}" opacity=".3"/>
    ${pack ? `<rect x="-240" y="-700" width="480" height="420" rx="80" fill="${C.orange}" ${ink(11)}/><rect x="-240" y="-520" width="480" height="70" fill="${C.rust}" ${ink(8)}/>` : ""}
    ${[-68, 68].map((lx) => `<rect x="${lx - 46}" y="-330" width="92" height="300" rx="20" fill="${PANTS}" ${ink(10)}/>
      <path d="M${lx + (lx < 0 ? -66 : -50)} -10 Q${lx + (lx < 0 ? -66 : -50)} -64 ${lx} -64 Q${lx + (lx < 0 ? 50 : 66)} -64 ${lx + (lx < 0 ? 50 : 66)} -10 Z" fill="#fff" ${ink(9)}/>
      <path d="M${lx + (lx < 0 ? -66 : -50)} -22 H${lx + (lx < 0 ? 50 : 66)}" stroke="${C.red}" stroke-width="9"/>`).join("")}
    <path d="M-190 -660 Q-200 -680 -150 -690 L150 -690 Q200 -680 190 -660 L210 -330 Q210 -300 180 -300 L-180 -300 Q-210 -300 -210 -330 Z" fill="${SHIRT}" ${ink(12)}/>
    <path d="M120 -680 L190 -660 L210 -330 Q210 -300 180 -300 L140 -300 Z" fill="${SHIRT_DK}" opacity=".6"/>
    <path d="M-210 -360 L210 -360" stroke="${C.ink}" stroke-width="9"/><rect x="-26" y="-372" width="52" height="24" rx="5" fill="${C.yellow}" ${ink(5)}/>
    <path d="M-70 -690 L0 -600 L70 -690" fill="${C.paper}" ${ink(8)}/>
    <path d="M0 -600 V-380" stroke="${C.ink}" stroke-width="6" stroke-dasharray="2 34" stroke-linecap="round"/>
    ${pack ? `<path d="M-150 -688 L-150 -440 M150 -688 L150 -440" stroke="${C.ink}" stroke-width="32" stroke-linecap="round"/><path d="M-150 -688 L-150 -440 M150 -688 L150 -440" stroke="${C.rust}" stroke-width="16" stroke-linecap="round"/>` : ""}
    <rect x="-46" y="-730" width="92" height="70" fill="${SKIN}" ${ink(9)}/>
    <ellipse cx="-226" cy="${H + 20}" rx="34" ry="46" fill="${SKIN}" ${ink(9)}/><ellipse cx="226" cy="${H + 20}" rx="34" ry="46" fill="${SKIN}" ${ink(9)}/>
    <ellipse cx="0" cy="${H}" rx="230" ry="215" fill="${SKIN}" ${ink(12)}/>
    <path d="M-226 ${H + 10} Q-236 ${H - 150} -150 ${H - 190} Q0 ${H - 250} 150 ${H - 190} Q236 ${H - 150} 226 ${H + 10} Q214 ${H - 80} 180 ${H - 100} L140 ${H - 60} L120 ${H - 110} L60 ${H - 70} L40 ${H - 120} L-30 ${H - 74} L-60 ${H - 120} L-120 ${H - 74} L-150 ${H - 110} Q-210 ${H - 60} -226 ${H + 10} Z" fill="#1b1312" ${ink(9)}/>
    <path d="M-120 ${H - 190} Q-60 ${H - 226} 10 ${H - 222}" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".35"/>
    <ellipse cx="-150" cy="${H + 92}" rx="36" ry="20" fill="#ff8fa3" opacity=".6"/><ellipse cx="150" cy="${H + 92}" rx="36" ry="20" fill="#ff8fa3" opacity=".6"/>
    ${face(mood, id ? id + "-eyes" : "")}
    ${hat ? `<g ${ink(11)}><path d="M-200 ${H - 150} Q-190 ${H - 330} 0 ${H - 332} Q190 ${H - 330} 200 ${H - 150} Z" fill="${C.lime}"/><path d="M-250 ${H - 150} Q0 ${H - 190} 250 ${H - 150} Q240 ${H - 112} 0 ${H - 124} Q-240 ${H - 112} -250 ${H - 150} Z" fill="${C.lime}"/></g>
      <path d="M-196 ${H - 180} Q0 ${H - 206} 196 ${H - 180}" stroke="${C.ink}" stroke-width="22" fill="none"/><path d="M-196 ${H - 180} Q0 ${H - 206} 196 ${H - 180}" stroke="${C.navy}" stroke-width="12" fill="none"/>
      <path d="M-110 ${H - 270} Q-50 ${H - 316} 30 ${H - 318}" stroke="#fff" stroke-width="11" fill="none" stroke-linecap="round" opacity=".55"/>` : ""}
    ${arm(L, "L")}${arm(R, "R")}
  </g>`;
}
// phone in the traveller's hand (use as traveller(..., { pose: "phone", hand: inHand(...) }))
export const inHand = (screen = "", hx = 350, hy = -730) => `<g transform="translate(${hx} ${hy - 100})">${phone(0, 0, 230, screen, { rot: 8 })}</g><circle cx="${hx}" cy="${hy}" r="40" fill="${SKIN}" stroke="${C.ink}" stroke-width="9"/>`;
export const scrPaid = `<rect x="-50" y="-100" width="100" height="40" rx="10" fill="${C.green}"/><circle cx="0" cy="10" r="30" fill="${C.green}"/><path d="M-14 10 L-3 22 L16 -2" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
export const scrScan = `<rect x="-38" y="-60" width="76" height="76" fill="none" stroke="${C.ink}" stroke-width="5" stroke-dasharray="20 36" stroke-dashoffset="10"/>${qr(0, -22, 50, { frame: false, sd: 3 })}<rect x="-38" y="-24" width="76" height="4" fill="${C.red}"/>`;

// ---------- props ----------
function particles(n, x0, x1, y0, y1, fill, op = 0.5, rmax = 7) {
  return [...Array(n)].map(() => `<circle cx="${f1(x0 + rnd() * (x1 - x0))}" cy="${f1(y0 + rnd() * (y1 - y0))}" r="${f1(2 + rnd() * rmax)}" fill="${fill}" opacity="${f1(op * (0.4 + rnd() * 0.6))}"/>`).join("");
}
// striped stall awning across [x0, x1] at top y
function awning(x0, x1, y, c1, c2, n = 7, h = 110) {
  const w = (x1 - x0) / n;
  let s = `<rect x="${x0 - 6}" y="${y - 16}" width="${x1 - x0 + 12}" height="24" rx="8" fill="${C.ink}"/>`;
  for (let i = 0; i < n; i++) s += `<path d="M${f1(x0 + i * w)} ${y} L${f1(x0 + (i + 1) * w)} ${y} L${f1(x0 + (i + 1) * w)} ${y + h} Q${f1(x0 + (i + 0.5) * w)} ${y + h + 44} ${f1(x0 + i * w)} ${y + h} Z" fill="${i % 2 ? c2 : c1}" ${ink(7)}/>
    <path d="M${f1(x0 + i * w + 8)} ${y + 10} L${f1(x0 + i * w + 8)} ${y + h - 6}" stroke="#fff" stroke-width="8" opacity=".25" stroke-linecap="round"/>`;
  return s + `<path d="M${x0} ${y + 22} H${x1}" stroke="${C.ink}" stroke-width="5" opacity=".25"/>`;
}
// standing sign with a QR and a label, centre-bottom (x, y)
export function qrStand(x, y, label, { s = 1, bg = C.paper, c = C.ink, lab = C.ink, sd = 11 } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0 L-20 -60 L20 -60 L60 0" fill="none" stroke="${C.ink}" stroke-width="12"/>
    <rect x="-110" y="-330" width="220" height="280" rx="18" fill="${bg}" ${ink(8)}/>${qr(0, -210, 150, { c, sd })}
    ${T(0, -78, label, { size: 34, weight: 900, fill: lab })}</g>`;
}
const counter = (y, top = C.wood, front = C.woodDk) => `<rect y="${y}" width="1080" height="${1920 - y}" fill="${front}"/><rect y="${y}" width="1080" height="${1920 - y}" fill="url(#dotsInk)" opacity=".2"/>
  <rect y="${y + 30}" width="1080" height="40" fill="${C.ink}" opacity=".18"/>
  <rect x="-10" y="${y - 14}" width="1100" height="44" fill="${top}" ${ink(8)}/><path d="M0 ${y - 2} H1080" stroke="#fff" stroke-width="6" opacity=".3"/>`;
// soft Riso cloud
const cloud = (x, y, s = 1, c = "#fff", op = 0.95) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><path d="M-150 40 Q-160 -10 -110 -14 Q-100 -70 -40 -60 Q-10 -110 50 -80 Q110 -100 120 -30 Q170 -24 160 40 Z" fill="${c}" ${ink(7)}/>
  <path d="M-130 40 H150" stroke="${C.ink}" stroke-width="5" opacity=".15"/></g>`;
// sun rays (wedges) around (cx, cy)
const rays = (cx, cy, n, r0, r1, c, op = 0.18, spin = 0) => [...Array(n)].map((_, i) => {
  const a = spin + (i / n) * Math.PI * 2, b = a + Math.PI / n * 0.55;
  return `<path d="M${f1(cx + Math.cos(a) * r0)} ${f1(cy + Math.sin(a) * r0)} L${f1(cx + Math.cos(a) * r1)} ${f1(cy + Math.sin(a) * r1)} L${f1(cx + Math.cos(b) * r1)} ${f1(cy + Math.sin(b) * r1)} L${f1(cx + Math.cos(b) * r0)} ${f1(cy + Math.sin(b) * r0)} Z" fill="${c}" opacity="${op}"/>`; }).join("");
// bunting flags on a sagging line
function bunting(x0, y0, x1, y1, sag, cols, n = 12) {
  let s = `<path d="M${x0} ${y0} Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}" stroke="${C.ink}" stroke-width="5" fill="none"/>`;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + sag * 2) + t * t * y1;
    s += `<path d="M${f1(x - 24)} ${f1(y)} L${f1(x + 24)} ${f1(y)} L${f1(x)} ${f1(y + 54)} Z" fill="${cols[i % cols.length]}" ${ink(5)}/>`;
  }
  return s;
}
// string of glowing bulbs
function bulbs(x0, y0, x1, y1, sag, n, c = C.yellow) {
  let s = `<path d="M${x0} ${y0} Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}" stroke="${C.ink}" stroke-width="4" fill="none"/>`;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + sag * 2) + t * t * y1;
    s += `<circle cx="${f1(x)}" cy="${f1(y + 14)}" r="30" fill="url(#warmGlow)"/><circle cx="${f1(x)}" cy="${f1(y + 14)}" r="10" fill="${c}" stroke="${C.ink}" stroke-width="3"/>`;
  }
  return s;
}
function palm(x, y, s = 1, lean = 0, c = "#2f6a3e") {
  const leaf = (a, l) => `<path d="M0 0 Q${f1(Math.cos(a) * l * 0.5)} ${f1(Math.sin(a) * l * 0.5 - 60)} ${f1(Math.cos(a) * l)} ${f1(Math.sin(a) * l)} Q${f1(Math.cos(a) * l * 0.55)} ${f1(Math.sin(a) * l * 0.5 - 10)} 0 0 Z" fill="${c}" ${ink(6)}/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q${lean * 0.5} -300 ${lean} -620" stroke="${C.ink}" stroke-width="44" fill="none" stroke-linecap="round"/><path d="M0 0 Q${lean * 0.5} -300 ${lean} -620" stroke="#a8763f" stroke-width="30" fill="none" stroke-linecap="round" stroke-dasharray="16 10"/>
    <g transform="translate(${lean} -620)">${[-2.9, -2.3, -1.7, -1.1, -0.5, 0.1].map((a, i) => leaf(a, 210 + (i % 2) * 40)).join("")}<circle cx="-10" cy="16" r="18" fill="#6b4a2a" ${ink(5)}/><circle cx="16" cy="20" r="18" fill="#6b4a2a" ${ink(5)}/></g></g>`;
}
const bird = (x, y, s = 1) => `<path d="M${x - 22 * s} ${y} Q${x - 10 * s} ${y - 14 * s} ${x} ${y} Q${x + 10 * s} ${y - 14 * s} ${x + 22 * s} ${y}" stroke="${C.ink}" stroke-width="${f1(5 * s)}" fill="none" stroke-linecap="round"/>`;
const steam = (x, y, h = 160, op = 0.55) => `<path d="M${x} ${y} Q${x - 26} ${y - h * 0.3} ${x} ${y - h * 0.55} Q${x + 26} ${y - h * 0.8} ${x} ${y - h}" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" opacity="${op}"/>`;
const vignette = () => `<rect width="1080" height="1920" fill="url(#vignette)"/>`;
// props that animate in the video: P(key, svg) records the markup in PARTS and leaves it out of the background
// while bare() is running, so scripts/build-video.mjs can place and move each one on its own
export const PARTS = {};
let FULL = true;
const P = (key, s) => { PARTS[key] = s; return FULL ? s : ""; };
export const bare = (fn) => { FULL = false; try { return fn(); } finally { FULL = true; } };

// 1 · hook: Bangkok street at night — skytrain, tangled wires, neon, a moo-ping cart with a QR stand
export function hook() {
  reseed(3);
  let far = "", bld = "";
  for (let x = -40; x < 1120; x += 70 + rnd() * 50) far += `<rect x="${f1(x)}" y="${f1(460 + rnd() * 260)}" width="${f1(60 + rnd() * 50)}" height="900" fill="#262356"/>`;
  [[150, 380, 240, "#1b2c4f"], [400, 520, 200, "#20335a"], [860, 430, 260, "#1b2c4f"]].forEach(([x, top, w, c]) => {
    bld += `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${1300 - top}" fill="${c}" ${ink(6)}/><rect x="${x - w / 2 - 10}" y="${top - 18}" width="${w + 20}" height="24" fill="${c}" ${ink(5)}/>`;
    for (let yy = top + 40; yy < 1180; yy += 70) for (let xx = x - w / 2 + 30; xx < x + w / 2 - 30; xx += 56) {
      const lit = rnd() < 0.45;
      bld += `<rect x="${f1(xx)}" y="${yy}" width="30" height="36" rx="4" fill="${lit ? (rnd() < 0.3 ? "#ff9fb2" : C.yellow) : "#2b416b"}" opacity="${lit ? 0.9 : 1}"/>`;
    }
  });
  const wires = [0, 1, 2, 3, 4].map((k) => `<path d="M-20 ${560 + k * 12} Q520 ${640 + k * 22} 1100 ${540 + k * 14}" stroke="${C.ink}" stroke-width="${4 + (k % 2) * 2}" fill="none"/>`).join("") +
    `<path d="M-20 600 Q300 700 520 660 Q700 630 1100 690" stroke="${C.ink}" stroke-width="5" fill="none"/>`;
  const train = `<g><rect x="380" y="664" width="760" height="96" rx="30" fill="#e9eef2" ${ink(8)}/><rect x="380" y="730" width="760" height="16" fill="${C.green}"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${430 + i * 110}" y="684" width="80" height="36" rx="8" fill="${C.yellow}" opacity=".9" ${ink(4)}/>`).join("")}
    <path d="M400 690 Q382 712 400 740" stroke="${C.ink}" stroke-width="6" fill="none"/></g>`;
  const skewer = (x) => `<path d="M${x} 1196 L${x + 60} 1110" stroke="#c9a46a" stroke-width="8" stroke-linecap="round"/>${[0, 1, 2].map((k) => `<ellipse cx="${x + 18 + k * 16}" cy="${1172 - k * 22}" rx="20" ry="14" transform="rotate(-55 ${x + 18 + k * 16} ${1172 - k * 22})" fill="#a8461f" stroke="${C.ink}" stroke-width="4"/>`).join("")}`;
  const neon = (x, y, w, h, txt, c, glow, rot, size) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-w / 2 - 20}" y="${-h / 2 - 20}" width="${w + 40}" height="${h + 40}" rx="30" fill="${glow}" opacity=".25"/>
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="20" fill="#1a1030" stroke="${c}" stroke-width="10"/>${T(0, size * 0.36, txt, { size, weight: 900, fill: c, stroke: "#fff", sw: 2 })}</g>`;
  return `<rect width="1080" height="1920" fill="url(#nightSky)"/>${particles(40, 0, 1080, 30, 460, C.paper, 0.6, 3)}
  <circle cx="970" cy="390" r="130" fill="url(#moonGlow)"/><circle cx="970" cy="390" r="54" fill="${C.paper}" ${ink(6)}/><circle cx="950" cy="378" r="10" fill="#d8ccb2"/><circle cx="986" cy="408" r="8" fill="#d8ccb2"/>
  ${far}<rect y="700" width="1080" height="600" fill="url(#hazeNight)"/>
  ${bld}
  <rect x="300" y="760" width="40" height="540" fill="#3b4556" ${ink(6)}/><rect x="-20" y="756" width="1120" height="46" fill="#4a5566" ${ink(7)}/>
  ${P("h.train", train)}
  <rect x="190" y="430" width="22" height="870" fill="#3b4556" ${ink(5)}/>
  ${wires}
  <g id="hn1">${neon(255, 600, 240, 96, "หมูปิ้ง", C.red, C.red, -4, 58)}</g>
  <g id="hn2">${neon(880, 540, 200, 80, "ข้าวเหนียว", "#5cf0e0", "#5cf0e0", 3, 38)}</g>
  <rect y="1290" width="1080" height="630" fill="#3b4556"/><rect y="1290" width="1080" height="70" fill="#56606e" ${ink(6)}/>
  ${[...Array(12)].map((_, i) => `<path d="M${i * 100} 1290 V1360" stroke="${C.ink}" stroke-width="4" opacity=".4"/>`).join("")}
  <rect y="1360" width="1080" height="560" fill="url(#dotsInk)" opacity=".2"/>
  <path d="M0 1560 L1080 1560" stroke="${C.yellow}" stroke-width="10" stroke-dasharray="70 50" opacity=".55"/>
  <ellipse cx="300" cy="1830" rx="220" ry="34" fill="${C.red}" opacity=".22"/><ellipse cx="820" cy="1860" rx="180" ry="26" fill="#5cf0e0" opacity=".18"/>
  <g transform="translate(0 40)">
    <circle cx="740" cy="1180" r="200" fill="url(#warmGlow)"/>
    ${awning(560, 1040, 900, C.red, "#fff", 6)}
    ${bulbs(560, 886, 1040, 886, 18, 7)}
    <rect x="590" y="1010" width="14" height="230" fill="${C.ink}"/><rect x="996" y="1010" width="14" height="230" fill="${C.ink}"/>
    <rect x="560" y="1200" width="480" height="210" rx="14" fill="#c8322b" ${ink(8)}/><rect x="560" y="1300" width="480" height="20" fill="${C.ink}" opacity=".2"/><rect x="580" y="1220" width="440" height="40" rx="8" fill="#5a5f66" ${ink(5)}/>
    <path d="M600 1240 h400" stroke="${C.orange}" stroke-width="8" stroke-dasharray="10 14"/>
    ${steam(680, 1100, 180, 0.35)}${steam(780, 1090, 200, 0.3)}
    ${[640, 700, 760, 820].map(skewer).join("")}
    <circle cx="620" cy="1440" r="40" fill="#333" ${ink(6)}/><circle cx="620" cy="1440" r="14" fill="#888"/><circle cx="980" cy="1440" r="40" fill="#333" ${ink(6)}/><circle cx="980" cy="1440" r="14" fill="#888"/>
  </g>
  ${qrStand(960, 1250, "สแกนจ่าย", { s: 0.62, sd: 4 })}
  ${T(1000, 1066, "10฿", { size: 40, weight: 900, fill: C.yellow, stroke: C.ink, sw: 8 })}
  ${vignette()}`;
}

// 2 · Thailand: a temple skyline, palms and a market stall — the account number gives way to a phone number
export function thailand() {
  reseed(4);
  const scr = `<rect x="-50" y="-100" width="100" height="34" rx="10" fill="${C.navy}"/>${T(0, -77, "โอนเงิน", { size: 14, weight: 800, fill: "#fff" })}
    ${T(-40, -46, "ไปที่", { size: 10, weight: 600, fill: C.ink, anchor: "start", op: 0.6 })}
    <rect x="-46" y="-38" width="92" height="26" rx="6" fill="#eef3fb" stroke="${C.blue}" stroke-width="2"/>${T(0, -20, "08X-XXX-XXXX", { size: 9.5, weight: 800, fill: C.navy })}
    ${T(-40, 6, "จำนวน", { size: 10, weight: 600, fill: C.ink, anchor: "start", op: 0.6 })}${T(40, 30, "฿40", { size: 22, weight: 900, fill: C.ink, anchor: "end" })}
    <rect x="-42" y="58" width="84" height="28" rx="14" fill="${C.green}"/>${T(0, 77, "โอนเลย", { size: 13, weight: 800, fill: "#fff" })}`;
  // temple roof: stacked gables with chofa horns
  const roof = (x, y, w, h, c) => `<path d="M${x - w / 2} ${y} L${x} ${y - h} L${x + w / 2} ${y} Z" fill="${c}" ${ink(6)}/><path d="M${x} ${y - h} q-6 -40 18 -50" stroke="${C.ink}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M${x - w / 2} ${y} q-24 -10 -30 -44 M${x + w / 2} ${y} q24 -10 30 -44" stroke="${C.ink}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  const temple = `<g opacity=".95">${roof(330, 1080, 420, 170, "#e0782b")}${roof(330, 990, 300, 140, "#2f8a6a")}${roof(330, 910, 190, 110, "#e0782b")}
    <rect x="150" y="1080" width="360" height="220" fill="#f3ead8" ${ink(6)}/>${[190, 260, 330, 400, 470].map((x) => `<rect x="${x - 12}" y="1100" width="24" height="200" fill="#e9c27a" ${ink(4)}/>`).join("")}</g>`;
  const chedi = `<g transform="translate(990 1300)"><path d="M-120 0 L-100 -60 L100 -60 L120 0 Z" fill="#fff4d8" ${ink(6)}/><path d="M-90 -60 Q-100 -200 0 -230 Q100 -200 90 -60 Z" fill="#fff4d8" ${ink(6)}/>
    <path d="M-16 -228 L0 -470 L16 -228 Z" fill="#e0b64a" ${ink(5)}/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${-14 + i * 2.6} ${-250 - i * 40} h${28 - i * 5.2}" stroke="${C.ink}" stroke-width="4"/>`).join("")}</g>`;
  const garland = (x, y0, n) => `${[...Array(n)].map((_, i) => `<circle cx="${x}" cy="${y0 + i * 22}" r="14" fill="${i % 4 === 3 ? C.red : i % 2 ? "#fff" : C.yellow}" ${ink(3)}/>`).join("")}
    <path d="M${x - 14} ${y0 + n * 22} L${x} ${y0 + n * 22 + 60} L${x + 14} ${y0 + n * 22} Z" fill="${C.red}" ${ink(4)}/>`;
  const fruit = (x, y, c, r = 22, spiky = false) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${ink(5)}/>${spiky ? `<circle cx="${x}" cy="${y}" r="${r + 6}" fill="none" stroke="${C.ink}" stroke-width="4" stroke-dasharray="3 7"/>` : ""}`;
  return `<rect width="1080" height="1920" fill="url(#thaiSky)"/>
  ${rays(940, 120, 16, 120, 1400, "#fff", 0.08, 0.3)}<circle cx="940" cy="120" r="170" fill="url(#sunGlow)"/>
  ${cloud(240, 300, 0.9)}${cloud(860, 560, 0.7, "#fff", 0.85)}${cloud(520, 180, 0.55, "#fff", 0.8)}
  <path d="M0 1120 Q270 1060 540 1110 T1080 1090 L1080 1300 L0 1300 Z" fill="#7fb8d8" opacity=".7"/>
  ${temple}${chedi}
  ${palm(560, 1300, 0.8, 40, "#3f8a4a")}${palm(1050, 1300, 1.1, -60, "#2f7a3e")}
  <rect y="1200" width="1080" height="100" fill="#bfe6f5" opacity=".35"/>
  ${P("t.strip", `<g transform="translate(600 460) rotate(-4)"><rect x="-322" y="-72" width="660" height="160" rx="20" fill="${C.ink}"/><rect x="-330" y="-80" width="660" height="160" rx="20" fill="#fff" ${ink(8)}/>
    ${T(-300, -42, "เลขบัญชี", { size: 26, weight: 700, fill: C.ink, anchor: "start", op: 0.6 })}${T(0, 50, "123-4-56789-0", { size: 60, weight: 800, fill: C.ink })}
    </g>`)}${P("t.strike", `<g transform="translate(600 460) rotate(-4)"><path d="M-310 -40 L310 46" stroke="${C.red}" stroke-width="20" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="0"/></g>`)}
  ${P("t.phone", `<circle cx="790" cy="840" r="380" fill="url(#limeGlow)" opacity=".6"/>${phone(790, 840, 600, scr, { rot: 6, body: C.navy })}`)}
  ${counter(1300, "#c9a46a", "#7a5232")}
  <rect y="1420" width="1080" height="500" fill="url(#tilesTH)" opacity=".18"/>
  <g transform="translate(0 -6)"><path d="M820 1290 Q900 1240 980 1290 Z" fill="#c9a46a" ${ink(6)}/>${fruit(860, 1262, "#ffc93a")}${fruit(900, 1254, "#ffd23f")}${fruit(940, 1264, "#ffb020")}
    <path d="M990 1290 Q1050 1244 1090 1290 Z" fill="#c9a46a" ${ink(6)}/>${fruit(1020, 1262, "#e0302b", 18, true)}${fruit(1056, 1258, "#e0302b", 18, true)}</g>
  ${awning(-20, 1100, 0, C.blue, "#fff", 8, 90)}
  <g id="tg1">${garland(150, 110, 9)}</g><g id="tg2">${garland(1000, 110, 7)}</g>
  ${vignette()}`;
}

// 3 · India: a domed skyline, bunting, a chai stall with a brick back wall, plus two towers comparing volume
export function india() {
  reseed(5);
  const cup = (x, y) => `<path d="M${x - 26} ${y - 60} L${x + 26} ${y - 60} L${x + 20} ${y} L${x - 20} ${y} Z" fill="#fff8e8" fill-opacity=".7" ${ink(5)}/><path d="M${x - 23} ${y - 40} L${x + 23} ${y - 40} L${x + 20} ${y} L${x - 20} ${y} Z" fill="#b8763a"/>`;
  const dome = (x, base, r, c) => `<rect x="${x - r}" y="${base - r * 0.4}" width="${r * 2}" height="${r * 0.4 + 400}" fill="${c}"/><path d="M${x - r} ${base - r * 0.4} Q${x - r} ${base - r * 1.9} ${x} ${base - r * 2.2} Q${x + r} ${base - r * 1.9} ${x + r} ${base - r * 0.4} Z" fill="${c}"/><path d="M${x} ${base - r * 2.2} V${base - r * 2.6}" stroke="${c}" stroke-width="8"/>`;
  const minaret = (x, base, h, c) => `<rect x="${x - 14}" y="${base - h}" width="28" height="${h + 400}" fill="${c}"/><path d="M${x - 22} ${base - h} Q${x} ${base - h - 50} ${x + 22} ${base - h} Z" fill="${c}"/>`;
  const jar = (x, y, c) => `<rect x="${x - 30}" y="${y - 80}" width="60" height="80" rx="12" fill="#e8fbff" fill-opacity=".55" ${ink(5)}/><rect x="${x - 26}" y="${y - 50}" width="52" height="46" rx="8" fill="${c}"/><rect x="${x - 34}" y="${y - 92}" width="68" height="18" rx="6" fill="#e0482b" ${ink(4)}/>`;
  let brick = "";
  for (let r = 0; r < 13; r++) for (let c = 0; c < 8; c++) brick += `<rect x="${186 + c * 62 + (r % 2) * 31 - 31}" y="${686 + r * 46}" width="58" height="40" rx="4" fill="${rnd() < 0.5 ? "#c4643a" : "#b85a32"}"/>`;
  return `<rect width="1080" height="1920" fill="url(#saffron)"/>
  ${rays(300, 320, 18, 160, 1400, "#fff", 0.1)}<circle cx="300" cy="320" r="240" fill="url(#sunGlow)"/><circle cx="300" cy="320" r="130" fill="${C.yellow}" opacity=".8"/>
  ${bird(560, 300, 1.2)}${bird(620, 340, 0.9)}${bird(700, 290, 1)}
  <g opacity=".55">${dome(520, 1000, 110, "#e7955a")}${minaret(360, 1000, 260, "#e7955a")}${minaret(680, 1000, 260, "#e7955a")}${dome(820, 1060, 70, "#e7955a")}${dome(240, 1060, 60, "#e7955a")}</g>
  <rect y="1000" width="1080" height="300" fill="#e8a868"/>
  ${bunting(-20, 60, 1100, 100, 40, ["#e0482b", C.yellow, C.green, "#ff9fb2", C.blue], 14)}
  ${bunting(-20, 470, 900, 500, 30, [C.yellow, "#e0482b", C.green], 10)}
  <g><rect x="180" y="680" width="480" height="600" fill="#a84a2a"/><g clip-path="url(#stallClip)">${brick}</g><rect x="180" y="680" width="480" height="600" fill="url(#dotsInk)" opacity=".1"/>
    <rect x="230" y="760" width="380" height="18" fill="${C.wood}" ${ink(5)}/>${jar(290, 758, "#e9c27a")}${jar(380, 758, "#c0392b")}${jar(470, 758, "#7a4a22")}${jar(560, 758, "#e9c27a")}</g>
  ${awning(140, 700, 560, "#e0482b", C.yellow, 5)}
  <rect x="170" y="670" width="16" height="600" fill="${C.ink}"/><rect x="654" y="670" width="16" height="600" fill="${C.ink}"/>
  <g><rect x="390" y="1110" width="190" height="150" rx="16" fill="#555" ${ink(7)}/><path d="M410 1110 Q400 1080 430 1070 L540 1070 Q570 1080 560 1110" fill="#888" ${ink(6)}/>
    <path d="M420 1050 Q404 980 450 960 L520 960 Q566 980 550 1050 Z" fill="#c9d2d8" ${ink(8)}/><path d="M550 1000 Q610 980 630 930" fill="none" stroke="${C.ink}" stroke-width="14" stroke-linecap="round"/><path d="M550 1000 Q610 980 630 930" fill="none" stroke="#c9d2d8" stroke-width="6" stroke-linecap="round"/>
    ${steam(480, 930, 160)}${steam(630, 910, 130, 0.45)}</g>
  ${counter(1290, C.wood, "#6b3a20")}
  <path d="M0 1500 Q540 1460 1080 1520" stroke="#4a2814" stroke-width="10" fill="none" opacity=".3"/><path d="M0 1620 Q540 1580 1080 1640" stroke="#4a2814" stroke-width="10" fill="none" opacity=".3"/>
  ${[[180, 1820], [260, 1880], [860, 1840], [960, 1800]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="#ff9f1c" ${ink(4)}/><circle cx="${x}" cy="${y}" r="7" fill="#e0482b"/>`).join("")}
  ${[230, 290, 350].map((x) => cup(x, 1276)).join("")}
  <g id="iqr">${qrStand(630, 1278, "UPI", { s: 0.55, sd: 7 })}</g>
  ${P("i.bars", `<rect x="770" y="1080" width="110" height="196" fill="${C.lime}" ${ink(8)}/><rect x="770" y="1080" width="30" height="196" fill="#fff" opacity=".3"/>${T(825, 1060, "ไทย", { size: 34, weight: 800, fill: C.ink })}
  <rect x="922" y="222" width="120" height="1066" fill="${C.ink}" opacity=".35"/>
  <rect x="910" y="210" width="120" height="1066" fill="#e0482b" ${ink(8)}/><rect x="910" y="210" width="120" height="1066" fill="url(#dotsInk)" opacity=".12"/><rect x="910" y="210" width="30" height="1066" fill="#fff" opacity=".25"/>
  ${T(970, 190, "อินเดีย", { size: 34, weight: 800, fill: C.ink })}`)}
  ${vignette()}`;
}

// 4 · China: a tiled eave, lattice windows, glowing lanterns, a blossom branch and two QR boards
export function china() {
  reseed(6);
  const lantern = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="190" fill="url(#warmGlow)"/><path d="M0 -140 V-90" stroke="${C.ink}" stroke-width="8"/><rect x="-30" y="-96" width="60" height="22" rx="6" fill="${C.yellow}" ${ink(5)}/>
    <ellipse cx="0" cy="0" rx="110" ry="84" fill="#e0302b" ${ink(8)}/><ellipse cx="-30" cy="-20" rx="40" ry="44" fill="#ff7a5a" opacity=".6"/><path d="M-50 -76 Q-70 0 -50 76 M50 -76 Q70 0 50 76 M0 -84 V84" stroke="${C.ink}" stroke-width="5" fill="none" opacity=".4"/>
    <rect x="-30" y="74" width="60" height="22" rx="6" fill="${C.yellow}" ${ink(5)}/><path d="M-14 96 V160 M0 96 V170 M14 96 V160" stroke="${C.yellow}" stroke-width="7"/></g>`;
  let tiles = "";
  for (let i = 0; i < 20; i++) tiles += `<path d="M${i * 60 - 20} 0 V120 Q${i * 60 + 10} 140 ${i * 60 + 40} 120 V0" fill="#3d5a52" ${ink(5)}/>`;
  const eave = `${tiles}<path d="M-40 110 Q540 170 1120 110 L1120 150 Q540 210 -40 150 Z" fill="#2d443e" ${ink(7)}/>
    <path d="M-40 130 q-20 -40 10 -70 M1120 130 q20 -40 -10 -70" stroke="${C.ink}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <rect x="-10" y="170" width="1100" height="44" fill="#8a1f1f" ${ink(6)}/>${[...Array(11)].map((_, i) => `<rect x="${30 + i * 100}" y="180" width="60" height="24" rx="4" fill="${C.yellow}" opacity=".85"/>`).join("")}`;
  const lattice = (x, y, w, h) => {
    let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#ffcf8a" opacity=".55"/>`;
    for (let i = 1; i < 6; i++) g += `<path d="M${x + (w * i) / 6} ${y} V${y + h}" stroke="#5a1a14" stroke-width="10"/>`;
    for (let j = 1; j < 8; j++) g += `<path d="M${x} ${y + (h * j) / 8} H${x + w}" stroke="#5a1a14" stroke-width="10"/>`;
    return g + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="#5a1a14" stroke-width="22"/><rect x="${x - 11}" y="${y - 11}" width="${w + 22}" height="${h + 22}" rx="16" fill="none" stroke="${C.ink}" stroke-width="5"/>`;
  };
  const blossom = `<g><path d="M1100 300 Q960 330 880 420 M960 340 Q940 280 900 260 M920 380 Q860 380 820 350" stroke="#4a2a1a" stroke-width="12" fill="none" stroke-linecap="round"/>
    ${[[880, 420], [900, 260], [820, 350], [960, 330], [1010, 310], [930, 390], [860, 300]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-12" rx="9" ry="14" transform="rotate(${a})" fill="#ffb3c6" ${ink(3)}/>`).join("")}<circle r="6" fill="${C.yellow}"/></g>`).join("")}</g>`;
  const bowl = (x, y) => `<path d="M${x - 60} ${y - 40} Q${x} ${y + 30} ${x + 60} ${y - 40} Z" fill="#f3ead8" ${ink(6)}/><path d="M${x - 50} ${y - 34} H${x + 50}" stroke="${C.blue}" stroke-width="6"/>
    <path d="M${x - 20} ${y - 46} L${x + 50} ${y - 120} M${x - 6} ${y - 44} L${x + 64} ${y - 116}" stroke="${C.wood}" stroke-width="7" stroke-linecap="round"/>${steam(x - 20, y - 50, 90, 0.5)}`;
  const steamer = (y) => `<rect x="300" y="${y}" width="300" height="80" rx="14" fill="#d9b87a" ${ink(7)}/><path d="M300 ${y + 26} h300 M300 ${y + 54} h300" stroke="#b08850" stroke-width="5"/>`;
  return `<rect width="1080" height="1920" fill="url(#redRoom)"/><rect width="1080" height="1300" fill="url(#dotsInk)" opacity=".09"/>
  ${lattice(170, 560, 250, 420)}${lattice(470, 540, 200, 300)}
  <rect y="1000" width="1080" height="300" fill="#7a1a1a" opacity=".5"/>
  <path d="M0 250 Q540 350 1080 250" stroke="${C.ink}" stroke-width="8" fill="none"/>
  <g id="cl1">${lantern(300, 400, 0.8)}</g><g id="cl2">${lantern(620, 440, 0.9)}</g><g id="cl3">${lantern(930, 390, 0.75)}</g>
  ${eave}
  ${blossom}
  ${steam(280, 1120, 190)}${steam(420, 1110, 170, 0.45)}${steam(560, 1120, 190)}
  ${counter(1290, "#6b3f25", "#40261a")}
  <rect y="1420" width="1080" height="500" fill="url(#stoneFloor)" opacity=".5"/>
  ${steamer(1206)}${steamer(1126)}<path d="M290 1126 Q450 1060 610 1126 Z" fill="#d9b87a" ${ink(7)}/>
  ${bowl(1000, 1290)}
  ${P("c.ali", `<g transform="translate(-70 -60) rotate(-4 770 1000)"><rect x="668" y="828" width="230" height="310" rx="20" fill="${C.ink}"/><rect x="660" y="820" width="230" height="310" rx="20" fill="${C.blue}" ${ink(8)}/>${qr(775, 950, 150, { sd: 8 })}${T(775, 1096, "Alipay", { size: 38, weight: 900, fill: "#fff" })}</g>`)}
  ${P("c.wec", `<g transform="rotate(5 930 1040)"><rect x="838" y="888" width="230" height="310" rx="20" fill="${C.ink}"/><rect x="830" y="880" width="230" height="310" rx="20" fill="${C.green}" ${ink(8)}/>${qr(945, 1010, 150, { sd: 9 })}${T(945, 1156, "WeChat Pay", { size: 32, weight: 900, fill: "#fff" })}</g>`)}
  ${vignette()}`;
}

// 5 · Kenya: layered savanna at sunset, acacias and giraffes, a corrugated-roof M-Pesa kiosk, a keypad phone
export function kenya() {
  reseed(8);
  const sms = `<rect x="-40" y="-40" width="80" height="80" fill="#b6d68a"/>${T(-36, -18, "M-PESA", { size: 13, weight: 900, fill: "#1e3a12", anchor: "start" })}
    ${T(-36, 2, "ได้รับเงิน", { size: 12, weight: 700, fill: "#1e3a12", anchor: "start" })}${T(-36, 24, "KSh 200", { size: 17, weight: 900, fill: "#1e3a12", anchor: "start" })}`;
  const acacia = (x, y, s, c = C.ink) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M-8 0 L-4 -200 Q-60 -240 -110 -250 M4 -200 Q50 -250 100 -260" stroke="${c}" stroke-width="16" fill="none"/><rect x="-11" y="-210" width="22" height="210"/>
    <path d="M-200 -250 Q-60 -360 120 -290 Q200 -270 210 -250 Q60 -230 -200 -250 Z"/><path d="M-130 -300 Q-20 -350 90 -320 Q0 -300 -130 -300 Z"/></g>`;
  const giraffe = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#5a2a1a"><path d="M-60 0 V-120 M-30 0 V-120 M40 0 V-120 M70 0 V-120" stroke="#5a2a1a" stroke-width="14"/><ellipse cx="5" cy="-140" rx="90" ry="44"/>
    <path d="M60 -160 L110 -330 L130 -330 L95 -150 Z"/><ellipse cx="130" cy="-340" rx="34" ry="18" transform="rotate(20 130 -340)"/><path d="M118 -360 v-24 M132 -358 v-24" stroke="#5a2a1a" stroke-width="6"/></g>`;
  const tuft = (x, y, c = "#7a5a1a") => `<path d="M${x - 20} ${y} L${x - 26} ${y - 34} M${x - 6} ${y} L${x - 4} ${y - 44} M${x + 8} ${y} L${x + 18} ${y - 36}" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
  let roof = "";
  for (let i = 0; i < 14; i++) roof += `<path d="M${540 + i * 37} 650 v80" stroke="${C.ink}" stroke-width="4" opacity=".35"/>`;
  return `<rect width="1080" height="1920" fill="url(#savanna)"/>
  ${rays(760, 600, 20, 210, 1300, "#fff3c0", 0.12)}<circle cx="760" cy="600" r="330" fill="url(#sunGlow)"/><circle cx="760" cy="600" r="190" fill="${C.yellow}" opacity=".95"/>
  ${bird(420, 380, 1.3)}${bird(480, 420, 1)}${bird(380, 450, 0.9)}${bird(980, 300, 1.1)}
  <path d="M0 900 Q180 820 380 880 Q600 800 820 870 Q960 830 1080 860 L1080 1300 L0 1300 Z" fill="#b8516a" opacity=".75"/>
  <path d="M0 980 Q260 900 520 960 Q800 1010 1080 930 L1080 1300 L0 1300 Z" fill="#c9783a"/>
  ${acacia(240, 990, 1)}${acacia(1010, 950, 0.5)}${acacia(470, 970, 0.4)}
  <g id="kgir">${giraffe(170, 980, 0.6)}${giraffe(410, 975, 0.35)}</g>
  <path d="M0 1060 Q300 1030 600 1070 T1080 1050 L1080 1300 L0 1300 Z" fill="#b8682a"/>
  ${[[60, 1180], [180, 1240], [500, 1150], [1040, 1210]].map(([x, y]) => tuft(x, y)).join("")}
  ${counter(1290, "#c9a46a", "#7a3e22")}
  <rect y="1440" width="1080" height="480" fill="url(#dotsInk)" opacity=".1"/>
  ${[[120, 1820], [300, 1880], [880, 1850], [1000, 1790]].map(([x, y]) => tuft(x, y, "#4a2a12")).join("")}
  <path d="M520 650 L1060 650 L1040 740 L540 740 Z" fill="#9aa4ad" ${ink(8)}/>${roof}
  <rect x="560" y="760" width="470" height="530" fill="#2f8a4a" ${ink(8)}/><rect x="560" y="760" width="470" height="530" fill="url(#dotsInk)" opacity=".1"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${560 + i * 80}" y="1180" width="40" height="110" fill="${C.yellow}" opacity=".85"/>`).join("")}<path d="M560 1180 H1030" stroke="${C.ink}" stroke-width="6"/>
  <g id="ksign"><rect x="540" y="700" width="510" height="110" rx="10" fill="#fff" ${ink(8)}/>${T(795, 778, "M-PESA", { size: 70, weight: 900, fill: "#2f8a4a" })}</g>
  <rect x="610" y="870" width="370" height="250" rx="10" fill="#1d4f2a" ${ink(7)}/>${[0, 1, 2].map((k) => `<rect x="640" y="${900 + k * 70}" width="310" height="44" rx="6" fill="${[C.yellow, C.orange, C.paper][k]}" ${ink(5)}/>`).join("")}
  ${P("k.phone", `<circle cx="860" cy="1060" r="260" fill="url(#limeGlow)" opacity=".7"/>${keypadPhone(860, 1060, 420, sms, 8)}`)}${(PARTS["k.sms"] = sms, "")}
  ${vignette()}`;
}

// 6 · Brazil: clouds, cable car to the twin peaks, a sailboat, palms, a coconut stand and wave-mosaic promenade
export function brazil() {
  reseed(10);
  const coco = (x, y) => `<circle cx="${x}" cy="${y}" r="46" fill="#5fae3c" ${ink(7)}/><ellipse cx="${x - 14}" cy="${y - 14}" rx="14" ry="10" fill="#9fdc6a"/><path d="M${x - 16} ${y - 40} L${x - 6} ${y - 100}" stroke="${C.ink}" stroke-width="12" stroke-linecap="round"/><path d="M${x - 16} ${y - 40} L${x - 6} ${y - 100}" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/>`;
  return `<rect width="1080" height="1920" fill="url(#beachSky)"/>
  ${rays(1000, 160, 16, 120, 1300, "#fff", 0.12)}<circle cx="1000" cy="160" r="220" fill="url(#sunGlow)"/><circle cx="1000" cy="160" r="90" fill="${C.yellow}" ${ink(6)}/>
  ${cloud(330, 210, 0.8)}${cloud(700, 380, 0.6, "#fff", 0.9)}${cloud(150, 470, 0.5, "#fff", 0.85)}
  ${bird(620, 560, 1.1)}${bird(680, 600, 0.8)}
  <path d="M0 900 L80 700 Q160 520 260 760 L330 900 Z" fill="#3f7a4a" ${ink(7)}/><path d="M220 900 Q330 380 470 560 Q540 680 560 900 Z" fill="#2f6a3e" ${ink(7)}/>
  <path d="M270 860 Q300 560 380 500" stroke="#fff" stroke-width="10" fill="none" opacity=".25" stroke-linecap="round"/>
  <path d="M160 600 L398 474" stroke="${C.ink}" stroke-width="4"/><g id="bgon"><g transform="translate(290 532) rotate(-28)"><path d="M0 -26 V-6" stroke="${C.ink}" stroke-width="4"/><rect x="-24" y="-6" width="48" height="34" rx="8" fill="${C.red}" ${ink(4)}/><rect x="-16" y="0" width="32" height="12" rx="3" fill="#bfe6f5"/></g></g>
  <path d="M0 900 L1080 900 L1080 1080 L0 1080 Z" fill="#2a9bc4"/><rect y="900" width="1080" height="40" fill="#5cc6e8" opacity=".6"/>
  ${[960, 1010, 1050].map((y, k) => `<path d="M0 ${y} Q60 ${y - 16} 120 ${y} T240 ${y} T360 ${y} T480 ${y} T600 ${y} T720 ${y} T840 ${y} T960 ${y} T1080 ${y}" stroke="#fff" stroke-width="${7 - k * 2}" fill="none" opacity=".55"/>`).join("")}
  <g id="bboat"><g transform="translate(700 960)"><path d="M-50 0 L50 0 L36 22 L-36 22 Z" fill="#fff" ${ink(5)}/><path d="M0 0 V-110 L46 -10 Z" fill="${C.paper}" ${ink(5)}/><path d="M-4 -96 L-44 -10 H-4 Z" fill="${C.red}" ${ink(5)}/></g></g>
  <path d="M0 1080 L1080 1080 L1080 1300 L0 1300 Z" fill="#f2d49a"/><path d="M0 1080 Q540 1110 1080 1080" stroke="#fff" stroke-width="12" fill="none" opacity=".7"/>
  ${particles(40, 0, 1080, 1100, 1280, "#c9a46a", 0.6, 3)}
  ${palm(-10, 1300, 1.05, 80)}${palm(470, 1290, 0.6, -50, "#3f8a4a")}
  <rect y="1290" width="1080" height="630" fill="url(#copaWaves)"/><rect y="1290" width="1080" height="630" fill="url(#dotsInk)" opacity=".06"/>
  <rect x="540" y="1190" width="520" height="160" rx="12" fill="#a86a3a" ${ink(8)}/><rect x="530" y="1176" width="540" height="36" rx="8" fill="#c9a46a" ${ink(7)}/>
  ${[0, 1, 2, 3].map((i) => `<path d="M${580 + i * 130} 1230 V1330" stroke="${C.ink}" stroke-width="5" opacity=".35"/>`).join("")}
  ${awning(560, 1050, 640, C.yellow, C.green, 5, 100)}<rect x="590" y="740" width="14" height="440" fill="${C.ink}"/><rect x="1006" y="740" width="14" height="440" fill="${C.ink}"/>
  ${coco(700, 1146)}${coco(800, 1150)}${coco(900, 1146)}
  ${P("b.pix", `<g transform="translate(830 930) rotate(4)"><rect x="-112" y="-142" width="240" height="250" rx="22" fill="${C.ink}"/><rect x="-120" y="-150" width="240" height="250" rx="22" fill="#fff" ${ink(8)}/>
    <rect x="-46" y="-120" width="92" height="92" rx="14" transform="rotate(45 0 -74)" fill="#32bcad" ${ink(7)}/><rect x="-18" y="-92" width="36" height="36" rx="6" transform="rotate(45 0 -74)" fill="#fff"/>
    ${T(0, 60, "Pix", { size: 64, weight: 900, fill: "#1f8a7d" })}</g>`)}
  ${vignette()}`;
}

// 7 · Europe: a night map — jigsaw pieces that don't join, broken links, rooftops and a cobbled street
export function europe() {
  reseed(14);
  const piece = (x, y, w, h, c, lab, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><g transform="translate(10 10)" opacity=".4"><path d="M${-w / 2} ${-h / 2} H${-w * 0.12} Q${-w * 0.14} ${-h / 2 - 40} 0 ${-h / 2 - 40} Q${w * 0.14} ${-h / 2 - 40} ${w * 0.12} ${-h / 2} H${w / 2} V${-h * 0.1} Q${w / 2 + 40} ${-h * 0.12} ${w / 2 + 40} 0 Q${w / 2 + 40} ${h * 0.12} ${w / 2} ${h * 0.1} V${h / 2} H${-w / 2} Z" fill="${C.ink}"/></g>
    <path d="M${-w / 2} ${-h / 2} H${-w * 0.12} Q${-w * 0.14} ${-h / 2 - 40} 0 ${-h / 2 - 40} Q${w * 0.14} ${-h / 2 - 40} ${w * 0.12} ${-h / 2} H${w / 2} V${-h * 0.1} Q${w / 2 + 40} ${-h * 0.12} ${w / 2 + 40} 0 Q${w / 2 + 40} ${h * 0.12} ${w / 2} ${h * 0.1} V${h / 2} H${-w / 2} Z" fill="${c}" ${ink(9)}/>
    <path d="M${-w / 2 + 16} ${-h / 2 + 18} H${-w * 0.16}" stroke="#fff" stroke-width="10" opacity=".45" stroke-linecap="round"/>
    ${T(0, 16, lab, { size: 44, weight: 900, fill: C.ink })}</g>`;
  const broken = (x1, y1, x2, y2) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${C.paper}" stroke-width="6" stroke-dasharray="14 12" opacity=".5"/>
      <g transform="translate(${mx} ${my})"><circle r="26" fill="${C.red}" ${ink(6)}/><path d="M-10 -10 L10 10 M10 -10 L-10 10" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`; };
  let grid = "";
  for (let i = 1; i < 9; i++) grid += `<path d="M${i * 130 - 40} 0 Q${i * 130 + 20} 650 ${i * 130 - 40} 1300" stroke="${C.paper}" stroke-width="3" fill="none" opacity=".09"/>`;
  for (let j = 1; j < 9; j++) grid += `<path d="M0 ${j * 150} Q540 ${j * 150 - 40} 1080 ${j * 150}" stroke="${C.paper}" stroke-width="3" fill="none" opacity=".09"/>`;
  const houses = [[0, 120, 180, "#c96a4a"], [120, 110, 150, "#e0b64a"], [230, 130, 200, "#6a8ab5"], [360, 100, 160, "#c96a4a"], [460, 140, 190, "#8a6ab5"], [600, 110, 150, "#e0b64a"], [710, 130, 210, "#4a8a7a"], [840, 110, 170, "#c96a4a"], [950, 140, 190, "#6a8ab5"]]
    .map(([x, w, h, c]) => `<rect x="${x}" y="${1310 - h}" width="${w}" height="${h}" fill="${c}" ${ink(6)}/><path d="M${x - 6} ${1310 - h} L${x + w / 2} ${1310 - h - 60} L${x + w + 6} ${1310 - h} Z" fill="#7a3a2a" ${ink(6)}/>
      ${[0, 1].map((r) => [0, 1].map((k) => `<rect x="${x + 18 + k * (w / 2 - 6)}" y="${1310 - h + 24 + r * 60}" width="${w / 2 - 36}" height="36" rx="4" fill="${rnd() < 0.6 ? C.yellow : "#2b416b"}" ${ink(3)}/>`).join("")).join("")}`).join("");
  const lamp = `<g><rect x="1000" y="1060" width="16" height="520" fill="${C.ink}"/><circle cx="1008" cy="1050" r="110" fill="url(#warmGlow)"/><path d="M982 1020 L1034 1020 L1026 1076 L990 1076 Z" fill="${C.yellow}" ${ink(5)}/><path d="M976 1020 L1008 994 L1040 1020 Z" fill="${C.ink}"/></g>`;
  return `<rect width="1080" height="1920" fill="url(#euSea)"/>${grid}<rect width="1080" height="1920" fill="url(#dotsPaper)" opacity=".05"/>
  ${particles(40, 0, 1080, 0, 1100, C.paper, 0.4, 3)}
  <circle cx="640" cy="330" r="260" fill="url(#limeGlow)" opacity=".35"/>
  <g id="estars">${[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2; return `<path d="M${f1(640 + Math.cos(a) * 380)} ${f1(330 + Math.sin(a) * 120)} l10 -22 l10 22 l-22 -14 h24 Z" fill="${C.yellow}"/>`; }).join("")}</g>
  ${P("e.x1", broken(560, 600, 650, 580))}${P("e.x2", broken(800, 690, 810, 780))}${P("e.x3", broken(560, 1000, 690, 960))}${P("e.x4", broken(430, 770, 400, 980))}
  ${P("e.p1", piece(760, 560, 260, 200, "#ffd23f", "Swish", -6))}
  ${P("e.p2", piece(420, 640, 240, 190, "#ff9fb2", "iDEAL", 7))}
  ${P("e.p3", piece(820, 900, 240, 190, "#9fe3d0", "BLIK", -4))}
  ${P("e.p4", piece(380, 1110, 260, 200, "#c7b3ff", "Bizum", -8))}
  ${houses}
  ${P("e.wero", `<g transform="translate(790 1170) rotate(6)"><circle r="230" fill="url(#limeGlow)" opacity=".6"/><rect x="-162" y="-82" width="340" height="180" rx="24" fill="${C.ink}"/><rect x="-170" y="-90" width="340" height="180" rx="24" fill="${C.navy}" ${ink(9)}/><rect x="-170" y="-90" width="340" height="180" rx="24" fill="url(#dotsPaper)" opacity=".08"/>
    ${T(0, 30, "Wero", { size: 86, weight: 900, fill: C.yellow })}</g>`)}
  <rect y="1310" width="1080" height="610" fill="#2a2f45"/><rect y="1310" width="1080" height="610" fill="url(#cobbles)"/>
  ${lamp}
  ${vignette()}`;
}

// 8 · USA: a layered skyline with water towers, a hot-dog cart, a card terminal, a taxi and a crosswalk
export function usa() {
  reseed(12);
  let far = "", sky = "";
  for (let x = -30; x < 1100; x += 80 + rnd() * 40) far += `<rect x="${f1(x)}" y="${f1(380 + rnd() * 300)}" width="${f1(70 + rnd() * 40)}" height="1000" fill="#c7d6e8"/>`;
  far += `<path d="M640 200 L660 140 L680 200 Z M630 200 H690 V1300 H630 Z" fill="#c7d6e8"/><path d="M660 140 V80" stroke="#c7d6e8" stroke-width="6"/>`;
  [[110, 540, 150], [270, 380, 120], [420, 600, 170], [600, 300, 110], [760, 500, 160], [940, 420, 170]].forEach(([x, top, w], k) => {
    const c = k % 2 ? "#8fa3bf" : "#9aaec8";
    sky += `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${1300 - top}" fill="${c}" ${ink(6)}/><rect x="${x - w / 2}" y="${top}" width="${w * 0.25}" height="${1300 - top}" fill="#fff" opacity=".15"/>`;
    for (let yy = top + 30; yy < 1240; yy += 60) sky += `<path d="M${x - w / 2 + 22} ${yy} H${x + w / 2 - 22}" stroke="#5f7393" stroke-width="12" stroke-dasharray="18 12"/>`;
    if (k === 1 || k === 4) sky += `<g transform="translate(${x} ${top})"><path d="M-30 0 L-24 -50 M30 0 L24 -50 M0 0 V-50" stroke="${C.ink}" stroke-width="5"/><rect x="-36" y="-110" width="72" height="64" rx="6" fill="#8a5632" ${ink(5)}/><path d="M-40 -110 L0 -150 L40 -110 Z" fill="#5a3420" ${ink(5)}/></g>`;
  });
  const card = (x, y, rot, c) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-112" y="-68" width="240" height="152" rx="16" fill="${C.ink}" opacity=".5"/><rect x="-120" y="-76" width="240" height="152" rx="16" fill="${c}" ${ink(7)}/><rect x="-90" y="-36" width="50" height="38" rx="6" fill="${C.yellow}" ${ink(4)}/><path d="M-90 40 H60" stroke="#fff" stroke-width="10" stroke-dasharray="26 10" opacity=".8"/><path d="M60 -50 a20 20 0 1 1 0.1 0 M80 -50 a20 20 0 1 1 0.1 0" fill="#fff" opacity=".5"/></g>`;
  const taxi = `<g transform="translate(900 1560)"><path d="M-240 0 V-70 Q-236 -96 -200 -100 L-150 -100 L-100 -170 L100 -170 L160 -100 L210 -96 Q244 -90 240 -60 V0 Z" fill="#ffc21a" ${ink(8)}/>
    <path d="M-86 -150 L-40 -150 L-40 -104 L-126 -104 Z M-20 -150 L84 -150 L130 -104 L-20 -104 Z" fill="#bfe3ff" ${ink(5)}/><rect x="-36" y="-196" width="72" height="26" rx="6" fill="#fff" ${ink(5)}/>${T(0, -176, "TAXI", { size: 20, weight: 900, fill: C.ink })}
    <path d="M-240 -50 H240" stroke="${C.ink}" stroke-width="5" stroke-dasharray="20 14"/><circle cx="-140" cy="0" r="46" fill="#333" ${ink(7)}/><circle cx="-140" cy="0" r="18" fill="#aaa"/><circle cx="140" cy="0" r="46" fill="#333" ${ink(7)}/><circle cx="140" cy="0" r="18" fill="#aaa"/></g>`;
  return `<rect width="1080" height="1920" fill="url(#usSky)"/>
  <circle cx="200" cy="180" r="260" fill="url(#sunGlow)"/>${cloud(820, 170, 0.7)}${cloud(380, 120, 0.5, "#fff", 0.85)}
  ${far}${sky}
  <rect y="1100" width="1080" height="200" fill="#f3ead8" opacity=".25"/>
  ${counter(1290, "#c9d2d8", "#4a525e")}
  <rect y="1340" width="1080" height="580" fill="#4a525e"/><rect y="1340" width="1080" height="580" fill="url(#dotsInk)" opacity=".15"/>
  <path d="M0 1640 H1080" stroke="${C.yellow}" stroke-width="10" stroke-dasharray="80 40" opacity=".7"/>
  ${[...Array(8)].map((_, i) => `<rect x="${60 + i * 130}" y="1780" width="80" height="140" fill="#fff" opacity=".8"/>`).join("")}
  <g id="utaxi">${taxi}</g>
  <ellipse cx="200" cy="1880" rx="70" ry="18" fill="#2a2f36" ${ink(4)}/>${steam(200, 1860, 160, 0.5)}
  ${awning(500, 1060, 700, C.blue, C.red, 5, 100)}<rect x="530" y="800" width="14" height="490" fill="${C.ink}"/><rect x="1016" y="800" width="14" height="490" fill="${C.ink}"/>
  <rect x="640" y="740" width="300" height="56" rx="10" fill="${C.paper}" ${ink(6)}/>${T(790, 782, "HOT DOGS", { size: 36, weight: 900, fill: C.red })}
  <path d="M640 1250 Q700 1190 900 1220 Q960 1236 940 1262 Q700 1290 640 1250 Z" fill="#e0b070" ${ink(6)}/><path d="M660 1236 Q790 1196 920 1236" stroke="#c0392b" stroke-width="22" stroke-linecap="round"/><path d="M670 1226 Q790 1200 910 1226" stroke="${C.yellow}" stroke-width="6" fill="none" stroke-dasharray="14 10"/>
  ${P("u.c1", card(240, 420, -14, C.blue))}${P("u.c2", card(300, 470, -4, "#7a4ee0"))}${P("u.c3", card(360, 520, 8, "#2f8a4a"))}
  ${P("u.term", `<g transform="translate(860 960) rotate(-8)"><rect x="-102" y="-172" width="220" height="360" rx="30" fill="${C.ink}" opacity=".5"/><rect x="-110" y="-180" width="220" height="360" rx="30" fill="#3c4652" ${ink(8)}/><rect x="-82" y="-150" width="164" height="110" rx="10" fill="#bfe3ff" ${ink(5)}/>
    ${T(0, -110, "INSERT", { size: 24, weight: 900, fill: C.ink })}${T(0, -76, "CARD", { size: 24, weight: 900, fill: C.ink })}
    ${[0, 1, 2].map((j) => [0, 1, 2].map((i) => `<rect x="${-72 + i * 52}" y="${-14 + j * 46}" width="40" height="32" rx="8" fill="#d9dde0" ${ink(3)}/>`).join("")).join("")}
    <rect x="-90" y="142" width="180" height="16" rx="8" fill="${C.ink}"/></g>`)}
  ${vignette()}`;
}

// 9 · back home: a night sea with abstract Southeast Asian land, Thailand in the middle, links to QR partners
export const LINKS = [["ญี่ปุ่น", 940, 400], ["ฮ่องกง", 860, 580], ["ลาว", 640, 450], ["เวียดนาม", 880, 790], ["กัมพูชา", 740, 900],
  ["มาเลเซีย", 600, 960], ["สิงคโปร์", 700, 1110], ["อินโดนีเซีย", 900, 1200]];
export const HOME = [560, 680];
export function home() {
  reseed(13);
  const [hx, hy] = HOME;
  const lines = LINKS.map(([, x, y]) => `<path d="M${hx} ${hy} Q${f1((hx + x) / 2)} ${f1((hy + y) / 2 - 80)} ${x} ${y}" stroke="${C.ink}" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M${hx} ${hy} Q${f1((hx + x) / 2)} ${f1((hy + y) / 2 - 80)} ${x} ${y}" stroke="${C.lime}" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="18 12"/>`);
  const nodes = LINKS.map(([lab, x, y]) => `<circle cx="${x}" cy="${y}" r="40" fill="url(#limeGlow)"/><circle cx="${x}" cy="${y}" r="20" fill="${C.lime}" ${ink(6)}/>${T(x, y - 34, lab, { size: 34, weight: 800, fill: C.paper, stroke: C.ink, sw: 9 })}`);
  const land = `<g fill="#2f7a6a" ${ink(7)}>
    <path d="M300 300 L520 330 L720 300 L900 340 L990 470 L900 520 L940 640 L880 700 L930 820 L840 940 L760 960 L690 900 L640 920 L650 990 L700 1060 L740 1140 L700 1170 L640 1110 L590 1020 L560 920 L520 820 L470 700 L380 620 L300 520 Z"/>
    <path d="M780 1180 Q860 1150 960 1190 Q1020 1210 1080 1180 L1080 1250 Q980 1260 880 1240 Q800 1230 780 1180 Z"/>
    <path d="M760 1260 Q820 1240 880 1270 L860 1290 Q800 1290 760 1260 Z"/>
    <path d="M980 300 Q1010 360 990 420 Q970 470 920 490 L900 470 Q950 430 960 380 Q960 330 980 300 Z"/>
    <path d="M1030 250 Q1060 270 1050 310 L1020 300 Z"/></g>
    <g fill="#3f8a7a" opacity=".6">${[...Array(18)].map(() => `<circle cx="${f1(420 + rnd() * 480)}" cy="${f1(380 + rnd() * 560)}" r="${f1(10 + rnd() * 22)}"/>`).join("")}</g>`;
  let waves = "";
  for (let j = 0; j < 10; j++) waves += `<path d="M${f1(rnd() * 900)} ${f1(300 + rnd() * 1000)} q20 -12 40 0 t40 0" stroke="${C.paper}" stroke-width="4" fill="none" opacity=".25"/>`;
  const plane = `<path d="M140 1260 Q300 1000 ${hx - 60} ${hy + 60}" stroke="${C.paper}" stroke-width="6" fill="none" stroke-dasharray="4 18" stroke-linecap="round" opacity=".7"/>
    <g transform="translate(250 1080) rotate(-50)"><path d="M-40 0 L40 0 Q56 0 56 8 Q56 16 40 16 L-40 16 Z" fill="#fff" ${ink(5)}/><path d="M-6 4 L-30 -40 L-14 -40 L20 4 Z M-6 12 L-30 56 L-14 56 L20 12 Z M-40 4 L-52 -16 L-42 -16 L-26 4 Z" fill="#fff" ${ink(5)}/></g>`;
  return `<rect width="1080" height="1920" fill="url(#homeSea)"/><rect width="1080" height="1920" fill="url(#dotsPaper)" opacity=".05"/>
  ${particles(50, 160, 1080, 40, 360, C.paper, 0.6, 3)}
  <circle cx="990" cy="120" r="110" fill="url(#moonGlow)"/><circle cx="990" cy="120" r="44" fill="${C.paper}" ${ink(6)}/>
  ${waves}${land}
  ${P("o.plane", plane)}
  ${lines.map((l, i) => P("o.line" + i, l)).join("")}${nodes.map((n, i) => P("o.node" + i, n)).join("")}
  ${P("o.qr", `<circle cx="${hx}" cy="${hy}" r="130" fill="url(#limeGlow)"/>
  <rect x="${hx - 66}" y="${hy - 66}" width="140" height="140" rx="14" fill="${C.ink}"/>
  ${qr(hx, hy, 110, { sd: 2 })}
  ${T(hx, hy + 110, "ไทย", { size: 46, weight: 900, fill: C.lime, stroke: C.ink, sw: 10 })}`)}
  <rect y="1330" width="1080" height="590" fill="#16304f"/><rect y="1330" width="1080" height="590" fill="url(#dotsInk)" opacity=".22"/>
  <path d="M0 1330 Q270 1310 540 1330 T1080 1330" stroke="${C.lime}" stroke-width="6" fill="none" opacity=".35"/>
  ${vignette()}`;
}

export const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1630"/><stop offset="1" stop-color="#3a2c5e"/></linearGradient>
  <linearGradient id="hazeNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6fa0" stop-opacity="0"/><stop offset="1" stop-color="#ff6fa0" stop-opacity=".25"/></linearGradient>
  <linearGradient id="thaiSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f97dc"/><stop offset=".7" stop-color="#9fd8f2"/><stop offset="1" stop-color="#e6f6fb"/></linearGradient>
  <linearGradient id="saffron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6a24a"/><stop offset="1" stop-color="#f8dea4"/></linearGradient>
  <linearGradient id="redRoom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a1414"/><stop offset="1" stop-color="#c8322b"/></linearGradient>
  <linearGradient id="savanna" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a2a4a"/><stop offset=".35" stop-color="#e0482b"/><stop offset=".7" stop-color="#f6a04a"/><stop offset="1" stop-color="#f6d27a"/></linearGradient>
  <linearGradient id="beachSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fb4e6"/><stop offset="1" stop-color="#e2f7f9"/></linearGradient>
  <linearGradient id="euSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14305a"/><stop offset="1" stop-color="#2f6fd0"/></linearGradient>
  <linearGradient id="usSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc4ea"/><stop offset="1" stop-color="#f3e0c8"/></linearGradient>
  <linearGradient id="homeSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2a4a"/><stop offset="1" stop-color="#1f6f8a"/></linearGradient>
  <radialGradient id="limeGlow"><stop offset="0" stop-color="#c8f04a" stop-opacity=".55"/><stop offset="1" stop-color="#c8f04a" stop-opacity="0"/></radialGradient>
  <radialGradient id="warmGlow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
  <radialGradient id="sunGlow"><stop offset="0" stop-color="#fff6c8" stop-opacity=".9"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient>
  <radialGradient id="moonGlow"><stop offset="0" stop-color="#f3ead8" stop-opacity=".45"/><stop offset="1" stop-color="#f3ead8" stop-opacity="0"/></radialGradient>
  <radialGradient id="vignette" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#12232e" stop-opacity="0"/><stop offset="1" stop-color="#12232e" stop-opacity=".45"/></radialGradient>
  <clipPath id="stallClip"><rect x="180" y="680" width="480" height="600"/></clipPath>
  <pattern id="dotsInk" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="3.2" fill="#12232e"/><circle cx="14" cy="14" r="3.2" fill="#12232e"/></pattern>
  <pattern id="dotsPaper" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3.5" fill="#f3ead8"/><circle cx="17" cy="17" r="3.5" fill="#f3ead8"/></pattern>
  <pattern id="tilesTH" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="none" stroke="#12232e" stroke-width="4"/><path d="M45 15 L75 45 L45 75 L15 45 Z" fill="#c9a46a"/></pattern>
  <pattern id="stoneFloor" width="160" height="80" patternUnits="userSpaceOnUse"><rect width="160" height="80" fill="none" stroke="#12232e" stroke-width="5"/><path d="M80 0 V40 M0 40 H160 M40 40 V80 M120 40 V80" stroke="#12232e" stroke-width="5"/></pattern>
  <pattern id="copaWaves" width="240" height="120" patternUnits="userSpaceOnUse"><rect width="240" height="120" fill="#e9dcc4"/>
    <path d="M0 30 Q60 -10 120 30 T240 30 V70 Q180 110 120 70 T0 70 Z" fill="#5a6a72"/></pattern>
  <pattern id="cobbles" width="80" height="50" patternUnits="userSpaceOnUse"><rect x="4" y="4" width="72" height="42" rx="16" fill="#4a5578" stroke="#12232e" stroke-width="4"/></pattern>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
</defs></svg>`;
