// arsenic-medicine — shared drawing helpers (storyboard now, video later). All output is SVG markup
// strings for a 1080x1920 panel. Same "Riso cross-section" style and mascot as arsenic-river (a series):
// thick ink outlines, a small fixed palette, halftone dots and paper grain. Mascot "อาร์ซ" (As, atom 33)
// changes outfit with each era (villain cape -> top hat -> lab goggles -> doctor's coat); a vertical
// stepper on the left is the history timeline.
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
  ink: "#12232e", paper: "#f3ead8", teal: "#1f8a8a", tealLt: "#5cc6b8", deep: "#0d3b4a", abyss: "#071f2a",
  rust: "#d9662b", rustLt: "#f29a52", mud: "#5a4030", mudDk: "#2e2119", lime: "#c8f04a", red: "#ff3d5a",
  purple: "#9b6bff", stone: "#8c8377", grass: "#7c9a46",
};

// ---------- text ----------
const THAI_MARKS = /[ัิ-ฺ็-๎]/g;
export const tw = (s, size) => String(s).replace(THAI_MARKS, "").length * size * 0.56;
export const T = (x, y, s, o = {}) => {
  const { size = 60, weight = 800, fill = "#fff", anchor = "middle", stroke = "", sw = 0, filter = "", op = 1 } = o;
  const st = stroke ? ` stroke="${stroke}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` : "";
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${FONT}" font-weight="${weight}" font-size="${size}" fill="${fill}" opacity="${op}"${st}${filter ? ` filter="url(#${filter})"` : ""}>${s}</text>`;
};

// big two-line title: first line paper, second line lime
export const title = (a, b, y = 210, size = 84) =>
  `${T(560, y, a, { size, weight: 900, fill: C.paper, stroke: C.ink, sw: 18 })}` +
  (b ? T(560, y + size * 1.15, b, { size: size * 1.12, weight: 900, fill: C.lime, stroke: C.ink, sw: 18 }) : "");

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

// ---------- stepper: a history timeline that fills downward ----------
export const STEPS = ["โบราณ", "ปี 1786", "ปี 1865", "ปี 1910", "ยุค 1970", "ปี 1996", "ปี 2000", "วันนี้"];
export const STEP_DY = +(1068 / (STEPS.length - 1)).toFixed(1);
export function stepper(active, { loop = false } = {}) {
  const x = 80, y0 = 430, dy = STEP_DY, y1 = y0 + dy * (STEPS.length - 1);
  let s = `<rect x="26" y="${y0 - 120}" width="108" height="${y1 - y0 + 210}" rx="54" fill="${C.ink}" opacity=".62"/>
    ${T(x, y0 - 62, "เวลา", { size: 30, weight: 800, fill: C.paper })}
    <rect x="${x - 18}" y="${y0}" width="36" height="${y1 - y0}" rx="18" fill="${C.paper}" opacity=".16"/>`;
  if (active > 0) s += `<rect x="${x - 18}" y="${y0}" width="36" height="${dy * active}" rx="18" fill="url(#coreBands)" stroke="${C.ink}" stroke-width="5"/>`;
  STEPS.forEach((lab, i) => {
    const y = y0 + i * dy, inf = lab === "∞";
    if (i < active) {
      s += `<circle cx="${x}" cy="${y}" r="20" fill="${C.lime}" stroke="${C.ink}" stroke-width="6"/>`;
      s += T(126, y + 10, lab, { size: inf ? 40 : 28, weight: 600, fill: C.paper, anchor: "start", op: 0.8, stroke: C.ink, sw: 7 });
    } else if (i === active) {
      const w = tw(lab, inf ? 60 : 38) + 40;
      s += `<circle cx="${x}" cy="${y}" r="62" fill="url(#limeGlow)"/>
        <circle cx="${x}" cy="${y}" r="44" fill="none" stroke="${C.lime}" stroke-width="5" opacity=".7"/>
        <circle cx="${x}" cy="${y}" r="30" fill="${C.lime}" stroke="${C.ink}" stroke-width="7"/>
        <rect x="124" y="${y - 36}" width="${f1(w)}" height="72" rx="36" fill="${C.lime}" stroke="${C.ink}" stroke-width="6"/>
        ${T(144, y + (inf ? 20 : 13), lab, { size: inf ? 60 : 38, weight: 800, fill: C.ink, anchor: "start" })}`;
    } else {
      s += `<circle cx="${x}" cy="${y}" r="15" fill="${C.ink}" stroke="${C.paper}" stroke-width="4" opacity=".7"/>`;
      s += T(126, y + 10, lab, { size: inf ? 40 : 28, weight: 600, fill: C.paper, anchor: "start", op: 0.45, stroke: C.ink, sw: 7 });
    }
  });
  if (loop) s += `<path d="M44 ${y1 + 10} C6 ${y1 - 220} 6 ${y0 + 220} 44 ${y0 + 4}" stroke="${C.lime}" stroke-width="9" fill="none" stroke-dasharray="18 12" stroke-linecap="round" marker-end="url(#arrowLime)"/>`;
  return s;
}

// ---------- mascot อาร์ซ ----------
// (x, y) = point between the feet; s = scale (s 1 ≈ 860 px tall)
const VAR = {
  silver: { body: "url(#bodySilver)", arm: "#a9bccd", glow: "url(#limeGlow)" },
  purple: { body: "url(#bodyPurple)", arm: "#a986ff", glow: "url(#purpleGlow)" },
  red: { body: "url(#bodyRed)", arm: "#ff6b7d", glow: "url(#redGlow)" },
  stone: { body: "url(#bodyStone)", arm: "#8c8377", glow: "" },
};
const ARMS = {
  down: [["M-240 -560 Q-345 -470 -330 -330", -330, -330], ["M240 -560 Q345 -470 330 -330", 330, -330]],
  up: [["M-240 -610 Q-340 -700 -330 -880", -330, -880], ["M240 -610 Q340 -700 330 -880", 330, -880]],
  hold: [["M-240 -540 Q-330 -380 -230 -190", -230, -190], ["M240 -540 Q330 -380 230 -190", 230, -190]],
  point: [["M-240 -560 Q-345 -470 -330 -330", -330, -330], ["M240 -600 Q360 -640 440 -740", 440, -740]],
  wave: [["M-240 -560 Q-345 -470 -330 -330", -330, -330], ["M240 -610 Q340 -700 330 -880", 330, -880]],
};

function face(mood, eid = "") {
  const E = (a) => `<g${eid ? ` id="${eid}"` : ""} transform="translate(0 -650) scale(1 1) translate(0 650)">${a}</g>`;
  const eye = (cx, dx = 0, dy = 0, r = 27) => `<ellipse cx="${cx}" cy="-650" rx="56" ry="66" fill="#fff" stroke="${C.ink}" stroke-width="9"/>
    <circle cx="${cx + dx}" cy="${-640 + dy}" r="${r}" fill="${C.ink}"/><circle cx="${cx + dx + 9}" cy="${-650 + dy}" r="${Math.max(5, r / 3)}" fill="#fff"/>`;
  const brow = (d, w = 15) => `<path d="${d}" stroke="${C.ink}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  switch (mood) {
    case "curious": return `${E(eye(-90, -12, -10) + eye(90, -12, -10))}${brow("M-145 -748 Q-92 -782 -38 -752")}${brow("M42 -738 L142 -734")}
      <path d="M-34 -532 Q0 -514 34 -532" stroke="${C.ink}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
    case "angry": return `${E(eye(-90, 6, 4, 20) + eye(90, -6, 4, 20))}${brow("M-152 -742 L-36 -706", 19)}${brow("M36 -706 L152 -742", 19)}
      <path d="M-74 -548 L74 -548 L62 -488 L-62 -488 Z" fill="${C.ink}"/>
      <path d="M-66 -546 L-48 -524 L-30 -546 L-12 -524 L6 -546 L24 -524 L42 -546 L60 -524 L66 -546 Z" fill="#fff"/>`;
    case "sleepy": return `${brow("M-142 -648 Q-90 -616 -38 -648", 12)}${brow("M38 -648 Q90 -616 142 -648", 12)}
      <ellipse cx="0" cy="-528" rx="20" ry="14" fill="${C.ink}"/>`;
    case "smirk": return `${E(eye(-90, 10, 8, 22) + eye(90, 10, 8, 22))}${brow("M-150 -724 L-36 -702", 17)}${brow("M36 -716 Q92 -778 150 -742", 15)}
      <path d="M-52 -530 Q16 -486 74 -548" stroke="${C.ink}" stroke-width="13" fill="none" stroke-linecap="round"/>`;
    case "shock": return `${E(eye(-90, 0, 0, 13) + eye(90, 0, 0, 13))}${brow("M-140 -756 Q-90 -786 -40 -760", 12)}${brow("M40 -760 Q90 -786 140 -756", 12)}
      <ellipse cx="0" cy="-516" rx="30" ry="40" fill="${C.ink}"/>`;
    default: return `${E(eye(-90) + eye(90))}
      <path d="M-62 -552 Q0 -462 62 -552 Z" fill="${C.ink}"/><path d="M-26 -516 Q0 -498 26 -516 Q0 -508 -26 -516 Z" fill="#ff8fa3"/>`;
  }
}

// outfit: any of "cape" (villain), "tophat", "goggles", "coat", "mirror" (doctor's head mirror)
const LIGHT = "#f7f7f2";
function wear(o) {
  const band = `<path d="M-246 -808 Q0 -838 246 -808" stroke="${C.ink}" stroke-width="30" fill="none"/><path d="M-246 -808 Q0 -838 246 -808" stroke="#5a4a3a" stroke-width="16" fill="none"/>`;
  return {
    back: o.has("cape") ? `<path d="M-200 -858 L-344 -996 L-312 -800 L-352 -104 Q0 -34 352 -104 L312 -800 L344 -996 L200 -858 Z" fill="#2a1840" stroke="${C.ink}" stroke-width="12" stroke-linejoin="round"/>
      <path d="M-206 -846 L-300 -944 L-282 -800 L-306 -176 L306 -176 L282 -800 L300 -944 L206 -846 Z" fill="#8a1f3a"/>` : "",
    front: o.has("coat") ? `<g stroke="${C.ink}" stroke-width="10" stroke-linejoin="round">
      <path d="M-252 -472 L-120 -472 L-104 -150 L-160 -140 L-252 -258 Z" fill="${LIGHT}"/><path d="M252 -472 L120 -472 L104 -150 L160 -140 L252 -258 Z" fill="${LIGHT}"/>
      <path d="M-120 -472 L-176 -404 L-128 -380" fill="none" stroke-width="7"/><path d="M120 -472 L176 -404 L128 -380" fill="none" stroke-width="7"/>
      <rect x="150" y="-370" width="64" height="56" rx="8" fill="${LIGHT}" stroke-width="7"/><rect x="164" y="-404" width="12" height="44" rx="5" fill="${C.lime}" stroke-width="5"/></g>` : "",
    top: (o.has("coat") ? `<path d="M-186 -472 C-206 -372 -176 -294 -132 -266" stroke="${C.ink}" stroke-width="18" fill="none" stroke-linecap="round"/>
      <path d="M-186 -472 C-206 -372 -176 -294 -132 -266" stroke="#4a5866" stroke-width="9" fill="none" stroke-linecap="round"/>
      <circle cx="-126" cy="-256" r="25" fill="#c9d2d8" stroke="${C.ink}" stroke-width="8"/>` : "") +
      (o.has("mirror") ? `${band}<circle cx="156" cy="-852" r="50" fill="#dfe8ef" stroke="${C.ink}" stroke-width="10"/><circle cx="156" cy="-852" r="15" fill="${C.ink}"/>
        <path d="M128 -880 Q140 -894 160 -892" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>` : "") +
      (o.has("glasses") ? `<g stroke="${C.ink}" stroke-width="11" fill="none"><circle cx="-90" cy="-650" r="80" fill="#dff3ff" fill-opacity=".22"/><circle cx="90" cy="-650" r="80" fill="#dff3ff" fill-opacity=".22"/>
        <path d="M-12 -664 Q0 -684 12 -664"/><path d="M-170 -662 L-236 -690 M170 -662 L236 -690" stroke-linecap="round"/></g>
        <path d="M-130 -700 Q-116 -716 -96 -716 M50 -700 Q64 -716 84 -716" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>` : "") +
      (o.has("goggles") ? `${band}${[-86, 86].map((gx) => `<circle cx="${gx}" cy="-830" r="40" fill="#9fe3d0" fill-opacity=".9" stroke="${C.ink}" stroke-width="10"/>
        <path d="M${gx - 20} -846 Q${gx - 8} -860 ${gx + 8} -858" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`).join("")}` : "") +
      (o.has("tophat") ? `<g stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"><rect x="-130" y="-1084" width="260" height="226" rx="14" fill="#1d1a22"/>
        <rect x="-130" y="-912" width="260" height="38" fill="#8a1f3a"/><ellipse cx="0" cy="-860" rx="210" ry="28" fill="#1d1a22"/></g>
        <path d="M-100 -1060 L-100 -940" stroke="#fff" stroke-width="10" opacity=".25" stroke-linecap="round"/>` : ""),
  };
}
export function arz(x, y, s = 1, { v = "silver", mood = "happy", pose = "down", rot = 0, between = "", tile = true, id = "", outfit = [] } = {}) {
  const W = wear(new Set([].concat(outfit)));
  const V = VAR[v];
  const [L, R] = ARMS[pose];
  const arm = ([d, hx, hy], side) => { const [, sx, sy] = d.match(/^M(-?\d+) (-?\d+)/);
    return `<g transform="translate(${sx} ${sy})"><g${id ? ` id="${id}-arm${side}"` : ""} transform="rotate(0)"><g transform="translate(${-sx} ${-sy})"><path d="${d}" stroke="${C.ink}" stroke-width="62" fill="none" stroke-linecap="round"/>
    <path d="${d}" stroke="${V.arm}" stroke-width="42" fill="none" stroke-linecap="round"/>
    <circle cx="${hx}" cy="${hy}" r="44" fill="${V.arm}" stroke="${C.ink}" stroke-width="10"/></g></g></g>`; };
  reseed(33);
  const stoneTex = v === "stone" ? `${[...Array(26)].map(() => `<circle cx="${f1(-220 + rnd() * 440)}" cy="${f1(-840 + rnd() * 680)}" r="${f1(4 + rnd() * 9)}" fill="${C.ink}" opacity=".22"/>`).join("")}
    <path d="M-250 -470 L-180 -430 L-200 -380 L-130 -350 M250 -700 L190 -660 L210 -610" stroke="${C.ink}" stroke-width="7" fill="none" stroke-linejoin="round"/>` : "";
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    ${V.glow ? `<circle cx="0" cy="-500" r="560" fill="${V.glow}"/>` : ""}
    <ellipse cx="0" cy="8" rx="250" ry="34" fill="${C.ink}" opacity=".3"/>
    ${W.back}
    ${[-90, 90].map((lx) => `<rect x="${lx - 36}" y="-170" width="72" height="150" rx="30" fill="${V.arm}" stroke="${C.ink}" stroke-width="10"/>
      <ellipse cx="${lx + (lx < 0 ? -18 : 18)}" cy="-14" rx="72" ry="34" fill="${V.arm}" stroke="${C.ink}" stroke-width="10"/>`).join("")}
    <path d="M-150 -860 L150 -860 L250 -740 L250 -260 L160 -140 L-160 -140 L-250 -260 L-250 -740 Z" fill="${V.body}" stroke="${C.ink}" stroke-width="13" stroke-linejoin="round"/>
    <path d="M-150 -860 L150 -860 L250 -740 L-250 -740 Z" fill="#fff" opacity=".3"/>
    <path d="M190 -740 L250 -740 L250 -260 L190 -260 Z" fill="${C.ink}" opacity=".12"/>
    <path d="M-250 -260 L250 -260 L160 -140 L-160 -140 Z" fill="url(#dotsInk)" opacity=".7"/>
    <path d="M-200 -720 L-200 -560" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity=".55"/>
    ${stoneTex}
    ${W.front}
    ${tile ? `<rect x="-112" y="-450" width="224" height="224" rx="20" fill="${C.paper}" stroke="${C.ink}" stroke-width="9"/>
    ${T(-92, -404, "33", { size: 38, weight: 700, fill: C.ink, anchor: "start" })}
    ${T(0, -300, "As", { size: 122, weight: 900, fill: C.ink })}
    ${T(0, -246, "Arsenic", { size: 30, weight: 600, fill: C.ink })}` : ""}
    ${v !== "stone" ? `<ellipse cx="-168" cy="-572" rx="32" ry="17" fill="#ff8fa3" opacity=".55"/><ellipse cx="168" cy="-572" rx="32" ry="17" fill="#ff8fa3" opacity=".55"/>` : ""}
    ${face(mood, id ? id + "-eyes" : "")}
    ${W.top}
    ${between}
    ${arm(L, "L")}${arm(R, "R")}
  </g>`;
}

// ---------- backgrounds ----------
function particles(n, y0, y1, fill, op = 0.5, rmax = 7) {
  return [...Array(n)].map(() => `<circle cx="${f1(rnd() * 1080)}" cy="${f1(y0 + rnd() * (y1 - y0))}" r="${f1(2 + rnd() * rmax)}" fill="${fill}" opacity="${f1(op * (0.4 + rnd() * 0.6))}"/>`).join("");
}
export function bubbles(list) {
  return list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-width="5" stroke-opacity=".7"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.22}" fill="#fff" opacity=".8"/>`).join("");
}

// small props
const ink = (w = 8) => `stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round"`;
function skull(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-56 44 L56 74 M-56 74 L56 44" stroke="${C.ink}" stroke-width="22" stroke-linecap="round"/>
    <path d="M-56 44 L56 74 M-56 74 L56 44" stroke="${C.paper}" stroke-width="12" stroke-linecap="round"/>
    <path d="M-40 12 C-50 -46 50 -46 40 12 L32 30 L-32 30 Z" fill="${C.paper}" ${ink(6)}/>
    <circle cx="-16" cy="-2" r="11" fill="${C.ink}"/><circle cx="16" cy="-2" r="11" fill="${C.ink}"/>
    <path d="M-12 30 v-10 M0 30 v-10 M12 30 v-10" stroke="${C.ink}" stroke-width="4"/></g>`;
}
export function poisonBottle(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-42 -170 L42 -170 L42 -96 C124 -64 146 18 136 72 C124 150 62 184 0 184 C-62 184 -124 150 -136 72 C-146 18 -124 -64 -42 -96 Z" fill="url(#bottleGlass)" ${ink(10)}/>
    <path d="M-132 44 C-124 140 -62 178 0 178 C62 178 124 140 132 44 Z" fill="${C.lime}" opacity=".75"/>
    <path d="M-90 -40 C-110 0 -112 40 -100 80" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" opacity=".45"/>
    <rect x="-48" y="-216" width="96" height="52" rx="10" fill="#b8834f" ${ink(8)}/>
    <rect x="-74" y="-14" width="148" height="118" rx="12" fill="${C.paper}" ${ink(7)}/>
    ${skull(0, 22, 0.78)}</g>`;
}
export function vial(x, y, label, { liquid = C.lime, s = 1 } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-52" y="-200" width="104" height="200" rx="18" fill="#e8fbff" fill-opacity=".85" ${ink(8)}/>
    <rect x="-46" y="-110" width="92" height="104" rx="14" fill="${liquid}" opacity=".85"/>
    <rect x="-60" y="-236" width="120" height="46" rx="10" fill="#c9d2d8" ${ink(8)}/>
    <rect x="-46" y="-178" width="92" height="56" rx="8" fill="${C.paper}" ${ink(5)}/>
    ${T(0, -138, label, { size: 26, weight: 800, fill: C.ink })}</g>`;
}
export const AS2O3 = `As<tspan font-size="70%" dy="8">2</tspan><tspan dy="-8">O</tspan><tspan font-size="70%" dy="8">3</tspan>`;

// 1 · hook: poison on the left, medicine on the right, split by a lime bolt
export function hook() {
  reseed(3);
  const fog = [...Array(9)].map(() => `<ellipse cx="${f1(rnd() * 560)}" cy="${f1(1350 + rnd() * 520)}" rx="${f1(140 + rnd() * 120)}" ry="${f1(50 + rnd() * 40)}" fill="${C.lime}" opacity=".12"/>`).join("");
  const split = "M640 0 L1080 0 L1080 1920 L400 1920 L560 1180 L470 1150 L640 560 L560 530 Z";
  const caps = [[860, 1180, 30], [960, 1290, -20], [800, 1330, 60]].map(([cx, cy, a]) =>
    `<g transform="translate(${cx} ${cy}) rotate(${a})"><rect x="-56" y="-24" width="112" height="48" rx="24" fill="${C.paper}" ${ink(6)}/><path d="M0 -24 L-32 -24 A24 24 0 0 0 -32 24 L0 24 Z" fill="${C.red}" ${ink(6)}/></g>`).join("");
  return `<rect width="1080" height="1920" fill="url(#violetRoom)"/>${fog}
  <rect width="1080" height="1920" fill="url(#dotsPaper)" opacity=".05"/>
  <path d="${split}" fill="url(#mintRoom)"/>
  <path d="${split}" fill="url(#dotsInk)" opacity=".06"/>
  <path d="M640 0 L560 530 L640 560 L470 1150 L560 1180 L400 1920" stroke="${C.ink}" stroke-width="30" fill="none" stroke-linejoin="round"/>
  <path d="M640 0 L560 530 L640 560 L470 1150 L560 1180 L400 1920" stroke="${C.lime}" stroke-width="14" fill="none" stroke-linejoin="round"/>
  ${poisonBottle(300, 560, 0.62)}
  <g ${ink(8)}>
    <path d="M920 380 L920 1500" stroke="${C.ink}" stroke-width="24"/><path d="M920 380 L920 1500" stroke="#c9d2d8" stroke-width="12"/>
    <path d="M840 1500 L1000 1500" stroke="${C.ink}" stroke-width="24" stroke-linecap="round"/>
    <path d="M920 400 L860 400" stroke="${C.ink}" stroke-width="14" stroke-linecap="round"/>
    <rect x="780" y="420" width="160" height="230" rx="34" fill="#f2fdff"/>
    <rect x="790" y="530" width="140" height="110" rx="26" fill="#9fe3d0" stroke="none"/>
    <path d="M860 470 v60 M830 500 h60" stroke="${C.red}" stroke-width="14" stroke-linecap="round"/>
    <path d="M860 650 C860 760 760 820 760 960" fill="none" stroke="${C.ink}" stroke-width="12"/></g>
  <path d="M860 650 C860 760 760 820 760 960" fill="none" stroke="#e8fbff" stroke-width="5"/>
  ${caps}`;
}

// 2 · ancient: a Chinese herbal pharmacy, drawers floor to ceiling, realgar crystals on the counter
export function apothecary() {
  let d = "";
  for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) {
    const x = 112 + c * 144, y = 250 + r * 140;
    d += `<rect x="${x}" y="${y}" width="130" height="124" rx="6" fill="#b8834f" ${ink(6)}/>
      <rect x="${x + 33}" y="${y + 16}" width="64" height="34" rx="4" fill="${C.paper}" ${ink(4)}/>
      <circle cx="${x + 65}" cy="${y + 90}" r="11" fill="#e0b64a" ${ink(4)}/>`;
  }
  const crystal = (cx, by, h, w, c) => `<path d="M${cx - w} ${by} L${cx - w * 0.6} ${by - h * 0.7} L${cx} ${by - h} L${cx + w * 0.6} ${by - h * 0.65} L${cx + w} ${by} Z" fill="${c}" ${ink(6)}/>
    <path d="M${cx} ${by - h} L${cx - w * 0.1} ${by}" stroke="#fff" stroke-width="5" opacity=".45"/>`;
  return `<rect width="1080" height="1920" fill="#9c3b2b"/><rect width="1080" height="1920" fill="url(#dotsInk)" opacity=".12"/>
  <rect x="92" y="230" width="896" height="1020" rx="10" fill="#6b3f25" ${ink(10)}/>${d}
  <rect y="1270" width="1080" height="650" fill="#5a3420"/><rect y="1270" width="1080" height="650" fill="url(#dotsInk)" opacity=".2"/>
  <rect x="-10" y="1256" width="1100" height="44" fill="#8a5632" ${ink(8)}/>
  <g transform="translate(-10 0)">
    <path d="M70 1170 L230 1170 L210 1256 L90 1256 Z" fill="#8f8a80" ${ink(8)}/>
    <path d="M190 1180 L270 1060" stroke="${C.ink}" stroke-width="34" stroke-linecap="round"/><path d="M190 1180 L270 1060" stroke="#b5ada0" stroke-width="20" stroke-linecap="round"/></g>
  <g>${crystal(900, 1240, 120, 46, "#e8552b")}${crystal(960, 1240, 80, 36, "#f29a52")}${crystal(850, 1240, 70, 32, "#f29a52")}${crystal(1010, 1240, 56, 26, "#e8552b")}</g>
  <path d="M790 1236 Q930 1300 1070 1236 L1060 1262 Q930 1320 800 1262 Z" fill="#e8e0d0" ${ink(7)}/>`;
}

// 3 · 1786: an English pharmacy, shelves of bottles, Fowler's solution on the counter
export function pharmacy() {
  reseed(9);
  const cols = ["#5b3a1e", "#2f5f8a", "#3f7a4a", "#7d3fc4", "#8a5632", "#2f5f8a"];
  let sh = "";
  [520, 820, 1120].forEach((y, k) => {
    sh += `<rect x="40" y="${y}" width="1000" height="28" fill="#7a5232" ${ink(7)}/>`;
    for (let i = 0; i < 8; i++) {
      const x = 90 + i * 122 + (k % 2) * 30, h = f1(110 + rnd() * 90), w = f1(56 + rnd() * 26), c = cols[(i + k * 2) % cols.length];
      if (x > 1010) continue;
      sh += `<rect x="${f1(x - w / 2)}" y="${f1(y - h)}" width="${w}" height="${h}" rx="14" fill="${c}" ${ink(6)}/>
        <rect x="${f1(x - 12)}" y="${f1(y - h - 26)}" width="24" height="30" rx="5" fill="#b8834f" ${ink(5)}/>
        <rect x="${f1(x - w / 2 + 8)}" y="${f1(y - h * 0.62)}" width="${f1(w - 16)}" height="${f1(h * 0.32)}" rx="4" fill="${C.paper}" opacity=".9"/>
        <path d="M${f1(x - w / 2 + 12)} ${f1(y - h + 14)} v${f1(h * 0.3)}" stroke="#fff" stroke-width="6" opacity=".35" stroke-linecap="round"/>`;
    }
  });
  return `<rect width="1080" height="1920" fill="#d9c9a3"/>
  <g stroke="#b9a57c" stroke-width="5" opacity=".7">${[...Array(14)].map((_, i) => `<path d="M${i * 90 - 400} 0 L${i * 90 + 300} 1300 M${i * 90 + 300} 0 L${i * 90 - 400} 1300"/>`).join("")}</g>
  <rect y="1300" width="1080" height="620" fill="#5e4a36"/><rect y="1300" width="1080" height="620" fill="url(#dotsInk)" opacity=".18"/>
  ${sh}
  <rect x="-10" y="1290" width="1100" height="40" fill="#7a5232" ${ink(8)}/>
  <g transform="translate(900 1290)">
    <rect x="-86" y="-300" width="172" height="300" rx="26" fill="#5b3a1e" ${ink(9)}/>
    <rect x="-30" y="-360" width="60" height="70" rx="8" fill="#5b3a1e" ${ink(8)}/><rect x="-38" y="-392" width="76" height="40" rx="8" fill="#b8834f" ${ink(7)}/>
    <rect x="-70" y="-230" width="140" height="130" rx="8" fill="${C.paper}" ${ink(6)}/>
    ${T(0, -180, "FOWLER'S", { size: 26, weight: 800, fill: C.ink })}${T(0, -146, "SOLUTION", { size: 24, weight: 700, fill: C.ink })}
    ${T(0, -114, "1786", { size: 22, weight: 600, fill: "#8a1f3a" })}
    <path d="M-60 -280 v120" stroke="#fff" stroke-width="10" opacity=".25" stroke-linecap="round"/></g>`;
}

// 3b · 1865: a hospital ward in Germany — the symptom chart is drawn separately (chart1865) so its line can draw on
export function ward() {
  const stripes = [...Array(12)].map((_, i) => `<rect x="${i * 96}" y="0" width="44" height="1000" fill="#bfc7a6"/>`).join("");
  const panels = [0, 1, 2, 3].map((i) => `<rect x="${40 + i * 262}" y="1030" width="220" height="220" rx="8" fill="#7d5840" ${ink(6)}/>`).join("");
  return `<rect width="1080" height="1920" fill="#d3d8bd"/>${stripes}<rect width="1080" height="1000" fill="url(#dotsInk)" opacity=".06"/>
  <rect y="1000" width="1080" height="300" fill="#5e412e"/>${panels}<rect x="-10" y="990" width="1100" height="22" fill="#8a5632" ${ink(6)}/>
  <g transform="translate(330 640)"><path d="M0 -40 V40 M-40 40 H40" stroke="${C.ink}" stroke-width="16" stroke-linecap="round"/><path d="M0 -40 V40 M-40 40 H40" stroke="#b8834f" stroke-width="7" stroke-linecap="round"/>
    <circle cx="0" cy="-90" r="120" fill="url(#limeGlow)" opacity=".7"/>
    <path d="M-34 -40 L-44 -130 Q0 -160 44 -130 L34 -40 Z" fill="#fff6d0" fill-opacity=".85" ${ink(7)}/><path d="M0 -60 Q-16 -86 0 -112 Q16 -86 0 -60 Z" fill="#ffb347"/></g>
  <rect y="1290" width="1080" height="630" fill="#4f3a2b"/><rect y="1290" width="1080" height="630" fill="url(#dotsInk)" opacity=".18"/>
  <rect x="-10" y="1276" width="1100" height="40" fill="#8a5632" ${ink(8)}/>
  <g transform="translate(910 1278)"><rect x="-56" y="-190" width="112" height="190" rx="18" fill="#5b3a1e" ${ink(8)}/>
    <rect x="-22" y="-232" width="44" height="50" rx="6" fill="#5b3a1e" ${ink(7)}/><rect x="-28" y="-256" width="56" height="30" rx="6" fill="#b8834f" ${ink(6)}/>
    <rect x="-44" y="-140" width="88" height="70" rx="6" fill="${C.paper}" ${ink(5)}/>${T(0, -112, "FOWLER", { size: 20, weight: 800, fill: C.ink })}${T(0, -86, "1865", { size: 18, weight: 700, fill: "#8a1f3a" })}</g>
  <path d="M760 1270 L850 1244" stroke="${C.ink}" stroke-width="16" stroke-linecap="round"/><path d="M760 1270 L850 1244" stroke="#c9d2d8" stroke-width="7" stroke-linecap="round"/><ellipse cx="748" cy="1272" rx="26" ry="14" fill="#c9d2d8" ${ink(6)}/>`;
}
// the doctor's symptom chart: abnormal cells drop (better) then level off above normal (not cured)
export function chart1865() {
  const line = (d) => `<path d="${d}" stroke="${C.ink}" stroke-width="18" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
    <path d="${d}" stroke="${C.red}" stroke-width="9" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`;
  return {
    board: `<g transform="rotate(-2 790 600)"><rect x="572" y="342" width="460" height="540" rx="10" fill="${C.ink}"/>
      <rect x="560" y="330" width="460" height="540" rx="10" fill="#fffdf3" ${ink(8)}/><circle cx="790" cy="352" r="12" fill="${C.red}" ${ink(4)}/>
      ${T(790, 410, "บันทึกอาการ", { size: 36, weight: 800, fill: C.ink })}
      ${T(622, 452, "เซลล์มะเร็ง", { size: 22, weight: 700, fill: C.ink, anchor: "start", op: 0.6 })}
      <path d="M610 440 V800 H990" stroke="${C.ink}" stroke-width="6" fill="none" stroke-linejoin="round"/>
      <path d="M610 740 H990" stroke="#3f9a6a" stroke-width="6" stroke-dasharray="14 10"/>${T(985, 778, "ระดับปกติ", { size: 22, weight: 700, fill: "#3f9a6a", anchor: "end" })}
      ${[680, 760, 840, 920].map((x) => `<path d="M${x} 800 v12" stroke="${C.ink}" stroke-width="5"/>`).join("")}</g>`,
    down: `<g transform="rotate(-2 790 600)">${line("M630 470 C690 478 730 560 800 610")}</g>`,
    flat: `<g transform="rotate(-2 790 600)">${line("M800 610 C850 628 910 598 980 616")}</g>`,
  };
}

// 4 · 1910: Ehrlich's lab, chalkboard "606", glassware and a test-tube rack
export function lab() {
  const tiles = [...Array(13)].map((_, i) => `<path d="M${i * 90} 0 V1300 M0 ${i * 100} H1080"/>`).join("");
  const flask = (x, by, c, s = 1) => `<g transform="translate(${x} ${by}) scale(${s})">
    <path d="M-30 -210 L30 -210 L30 -140 L96 -14 Q104 0 84 0 L-84 0 Q-104 0 -96 -14 L-30 -140 Z" fill="#e8fbff" fill-opacity=".8" ${ink(8)}/>
    <path d="M-70 -50 L70 -50 L92 -12 Q98 -3 84 -3 L-84 -3 Q-98 -3 -92 -12 Z" fill="${c}" opacity=".85"/>
    <rect x="-38" y="-228" width="76" height="24" rx="6" fill="#c9d2d8" ${ink(6)}/></g>`;
  const tubes = ["602", "603", "604", "605", "606"].map((n, i) => {
    const x = 790 + i * 56, hot = n === "606";
    return `<rect x="${x - 16}" y="1110" width="32" height="170" rx="16" fill="#e8fbff" ${ink(6)}/>
      <rect x="${x - 12}" y="${hot ? 1180 : 1210}" width="24" height="${hot ? 96 : 66}" rx="12" fill="${hot ? C.lime : "#d9a0ff"}"/>
      ${T(x, 1098, n, { size: 20, weight: 800, fill: hot ? "#3f7a1a" : C.ink })}`;
  }).join("");
  return `<rect width="1080" height="1920" fill="#d6e0dc"/><g stroke="#b4c4bf" stroke-width="3">${tiles}</g>
  <rect x="70" y="220" width="560" height="380" rx="10" fill="#24403a" stroke="#7a5232" stroke-width="16"/>
  ${T(270, 500, "606", { size: 170, weight: 900, fill: C.paper, op: 0.92 })}
  <path d="M120 300 h60 M120 330 h40 M120 360 h70 M440 300 l40 30 l-40 30 M500 300 h80 M500 360 h60" stroke="${C.paper}" stroke-width="6" opacity=".6" stroke-linecap="round"/>
  <path d="M440 500 L600 380" stroke="${C.lime}" stroke-width="8" stroke-linecap="round" opacity=".9"/><circle cx="604" cy="376" r="10" fill="${C.lime}"/>
  <rect x="730" y="220" width="290" height="460" rx="8" fill="#a8d8ea" stroke="#7a5232" stroke-width="16"/>
  <path d="M875 220 V680 M730 450 H1020" stroke="#7a5232" stroke-width="12"/>
  <rect y="1290" width="1080" height="630" fill="#5a4636"/><rect y="1290" width="1080" height="630" fill="url(#dotsInk)" opacity=".18"/>
  <rect x="-10" y="1276" width="1100" height="40" fill="#1f2a2e" ${ink(8)}/>
  ${flask(150, 1278, "#d9a0ff", 1)}
  <rect x="760" y="1250" width="290" height="30" rx="6" fill="#8a5632" ${ink(6)}/>${tubes}`;
}
export const flask606 = () => `<g transform="translate(0 -40) scale(1.25)">
  <path d="M-30 -210 L30 -210 L30 -140 L96 -14 Q104 0 84 0 L-84 0 Q-104 0 -96 -14 L-30 -140 Z" fill="#e8fbff" fill-opacity=".9" ${ink(8)}/>
  <path d="M-62 -66 L62 -66 L92 -12 Q98 -3 84 -3 L-84 -3 Q-98 -3 -92 -12 Z" fill="${C.lime}" opacity=".9"/>
  <rect x="-38" y="-228" width="76" height="24" rx="6" fill="#c9d2d8" ${ink(6)}/>
  <rect x="-40" y="-130" width="80" height="44" rx="6" fill="${C.paper}" ${ink(5)}/>${T(0, -98, "606", { size: 30, weight: 900, fill: C.ink })}</g>`;

// 5 · 1970s: a hospital office in Harbin on a snowy night, a jar of arsenic trioxide on the desk
export function harbin() {
  reseed(19);
  const snow = [...Array(40)].map(() => `<circle cx="${f1(620 + rnd() * 380)}" cy="${f1(250 + rnd() * 500)}" r="${f1(3 + rnd() * 6)}" fill="#fff" opacity="${f1(0.5 + rnd() * 0.5)}"/>`).join("");
  const atom = (x, y, r, c, t) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${ink(6)}/>${T(x, y + r * 0.35, t, { size: r, weight: 800, fill: C.ink })}`;
  return `<rect width="1080" height="1920" fill="#efe6cf"/>
  <rect y="1000" width="1080" height="920" fill="#8fc4ad"/><rect y="990" width="1080" height="20" fill="#5f8f7a" ${ink(5)}/>
  <rect x="600" y="230" width="420" height="540" rx="8" fill="url(#nightWin)" stroke="#6b4a35" stroke-width="18"/>${snow}
  <path d="M810 230 V770 M600 500 H1020" stroke="#6b4a35" stroke-width="12"/>
  <path d="M609 760 Q680 730 720 760 Z M1011 760 Q960 720 900 760 Z" fill="#fff" opacity=".85"/>
  <g transform="rotate(-3 290 440)"><rect x="110" y="250" width="360" height="380" rx="6" fill="${C.paper}" ${ink(7)}/>
    <path d="M170 420 L250 360 M290 360 L370 420 M250 360 L290 360" stroke="${C.ink}" stroke-width="8"/>
    ${atom(170, 430, 44, C.lime, "As")}${atom(370, 430, 44, C.lime, "As")}${atom(270, 340, 34, "#ff8a8a", "O")}${atom(170, 540, 34, "#ff8a8a", "O")}${atom(370, 540, 34, "#ff8a8a", "O")}
    <path d="M170 474 V506 M370 474 V506" stroke="${C.ink}" stroke-width="8"/><circle cx="440" cy="270" r="10" fill="${C.red}" ${ink(4)}/></g>
  <rect y="1290" width="1080" height="630" fill="#6b4a35"/><rect y="1290" width="1080" height="630" fill="url(#dotsInk)" opacity=".18"/>
  <rect x="-10" y="1276" width="1100" height="40" fill="#8a5632" ${ink(8)}/>
  <g transform="rotate(-6 180 1250)"><rect x="80" y="1220" width="210" height="60" rx="4" fill="#fff" ${ink(5)}/><path d="M100 1240 h150 M100 1258 h110" stroke="#9aa6ad" stroke-width="5"/></g>
  <g transform="translate(905 1278)">
    <rect x="-70" y="-190" width="140" height="190" rx="20" fill="#e8fbff" fill-opacity=".85" ${ink(8)}/>
    <rect x="-64" y="-90" width="128" height="84" rx="14" fill="#f3f3f3" opacity=".9"/>
    <rect x="-80" y="-226" width="160" height="44" rx="10" fill="#c94a3a" ${ink(8)}/>
    <rect x="-56" y="-160" width="112" height="52" rx="6" fill="${C.paper}" ${ink(5)}/>${T(0, -122, AS2O3, { size: 30, weight: 800, fill: C.ink })}</g>`;
}

// 6 · 1996: inside the blood — an APL cell stuck young, its maturation padlocked by a tangled protein
export function cellsParts() {
  reseed(23);
  const rbc = [...Array(14)].map(() => {
    const x = f1(rnd() * 1080), y = f1(rnd() * 1920), a = f1(rnd() * 180);
    return `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse rx="74" ry="48" fill="#e0485f" ${ink(6)}/><ellipse rx="36" ry="18" fill="#b82e45"/></g>`;
  }).join("");
  let knot = "M720 800";
  for (let i = 0; i < 9; i++) knot += ` C${f1(600 + rnd() * 280)} ${f1(660 + rnd() * 260)} ${f1(600 + rnd() * 280)} ${f1(660 + rnd() * 260)} ${f1(640 + rnd() * 200)} ${f1(700 + rnd() * 200)}`;
  const mature = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f0e6ff" ${ink(8)}/>
    ${[[-0.35, -0.1], [0, 0.18], [0.35, -0.1]].map(([dx, dy]) => `<circle cx="${f1(x + dx * r)}" cy="${f1(y + dy * r)}" r="${f1(r * 0.26)}" fill="#7a4ee0" ${ink(5)}/>`).join("")}`;
  return { mature, rbc, bg: `<rect width="1080" height="1920" fill="url(#plasma)"/>`, specks: particles(40, 0, 1920, "#ffd0d8", 0.4, 5),
  others: `${mature(960, 1320, 100)}${mature(250, 300, 86)}`, cell: `<circle cx="720" cy="740" r="270" fill="#d9c2f0" ${ink(11)}/><circle cx="720" cy="740" r="270" fill="url(#dotsInk)" opacity=".1"/>
  <ellipse cx="660" cy="660" rx="140" ry="108" fill="#7a4ee0" ${ink(8)}/>
  ${[...Array(18)].map(() => `<circle cx="${f1(560 + rnd() * 340)}" cy="${f1(560 + rnd() * 380)}" r="${f1(6 + rnd() * 6)}" fill="#5a2fb0" opacity=".7"/>`).join("")}`, knot: `<path d="${knot}" stroke="${C.ink}" stroke-width="20" fill="none" stroke-linecap="round"/>
  <path d="${knot}" stroke="${C.red}" stroke-width="9" fill="none" stroke-linecap="round"/>`, lock: `<g transform="translate(860 880)"><path d="M-30 -20 V-50 A30 30 0 0 1 30 -50 V-20" stroke="${C.ink}" stroke-width="22" fill="none"/>
    <path d="M-30 -20 V-50 A30 30 0 0 1 30 -50 V-20" stroke="#c9d2d8" stroke-width="10" fill="none"/>
    <rect x="-50" y="-24" width="100" height="80" rx="12" fill="#e0b64a" ${ink(8)}/><circle cx="0" cy="12" r="10" fill="${C.ink}"/></g>` };
}
export function cells() { const c = cellsParts(); return c.bg + c.rbc + c.specks + c.others + c.cell + c.knot + c.lock; }

// 7 · 2000: approval — a stamped document, the arsenic vial and the vitamin-A drug side by side
export function approvalParts() {
  return { bg: `<rect width="1080" height="1920" fill="url(#mintRoom)"/><rect width="1080" height="1920" fill="url(#dotsInk)" opacity=".05"/>
  <rect y="1300" width="1080" height="620" fill="#f5f9f7"/><rect x="-10" y="1286" width="1100" height="36" fill="#d8e6e0" ${ink(8)}/>`, doc: `<g transform="rotate(-4 560 560)">
    <rect x="270" y="330" width="600" height="460" rx="14" fill="${C.ink}" transform="translate(12 12)"/>
    <rect x="270" y="330" width="600" height="460" rx="14" fill="#fffdf6" ${ink(9)}/>
    ${T(330, 420, "FDA", { size: 64, weight: 900, fill: "#2f5f8a", anchor: "start" })}
    <path d="M330 470 h320 M330 510 h420 M330 550 h380 M330 590 h260 M330 630 h340" stroke="#c9d2d8" stroke-width="12" stroke-linecap="round"/></g>`, stamp: `<g transform="rotate(-4 560 560)"><g transform="translate(730 650) rotate(-14)" opacity=".92"><circle r="108" fill="none" stroke="${C.red}" stroke-width="12"/><circle r="88" fill="none" stroke="${C.red}" stroke-width="4"/>
      ${T(0, -14, "APPROVED", { size: 32, weight: 900, fill: C.red })}${T(0, 40, "2000", { size: 52, weight: 900, fill: C.red })}</g></g>`,
  as: vial(225, 1290, AS2O3, { s: 0.95 }),
  atra: `${vial(930, 1290, "ATRA", { liquid: "#ffb347", s: 1.05 })}${T(930, 1350, "อนุพันธ์วิตามินเอ", { size: 26, weight: 700, fill: C.ink, op: 0.8 })}` };
}
export function approval() { const a = approvalParts(); return a.bg + a.doc + a.stamp + a.as + a.atra; }

// 8 · today: half poison, half medicine; Arz's own shadow still wears the villain's cape
export function today() {
  const split = "M1080 0 L1080 1920 L0 1920 L0 1260 L540 1100 L470 1060 L1080 760 Z";
  return `<rect width="1080" height="1920" fill="url(#violetRoom)"/>
  <path d="${split}" fill="url(#mintRoom)"/>
  <path d="M0 1260 L540 1100 L470 1060 L1080 760" stroke="${C.ink}" stroke-width="30" fill="none" stroke-linejoin="round"/>
  <path d="M0 1260 L540 1100 L470 1060 L1080 760" stroke="${C.lime}" stroke-width="14" fill="none" stroke-linejoin="round"/>
  ${poisonBottle(900, 520, 0.7)}${vial(975, 1610, AS2O3, { s: 0.85 })}`;
}

// 9 · close: a calm hospital wall with a handrail and a red-cross sign
export function hospital() {
  return `<rect width="1080" height="1920" fill="url(#mintRoom)"/>
  <rect y="1040" width="1080" height="880" fill="#bfe3d6"/><rect y="1030" width="1080" height="26" fill="#8fc4ad" ${ink(6)}/>
  <rect x="-10" y="1180" width="1100" height="30" rx="15" fill="#c9d2d8" ${ink(7)}/>
  <rect y="1500" width="1080" height="420" fill="#9fc9b8"/>${[1560, 1660, 1790].map((y) => `<path d="M0 ${y} H1080" stroke="#8ab8a6" stroke-width="6"/>`).join("")}
  <g transform="translate(900 760)"><rect x="-90" y="-90" width="180" height="180" rx="26" fill="#fff" ${ink(9)}/>
    <path d="M0 -54 V54 M-54 0 H54" stroke="${C.red}" stroke-width="34" stroke-linecap="round"/></g>`;
}

// ---------- defs ----------
export const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="skyDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6f7a"/><stop offset=".45" stop-color="#f2b38a"/><stop offset="1" stop-color="#f3ead8"/></linearGradient>
  <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc8c0"/><stop offset="1" stop-color="#f3ead8"/></linearGradient>
  <linearGradient id="skyStorm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26383f"/><stop offset="1" stop-color="#6f8a88"/></linearGradient>
  <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cc6b8"/><stop offset=".45" stop-color="#1f8a8a"/><stop offset="1" stop-color="#0d3b4a"/></linearGradient>
  <linearGradient id="deepWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f6f78"/><stop offset="1" stop-color="#071f2a"/></linearGradient>
  <linearGradient id="riverTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cc6b8"/><stop offset="1" stop-color="#1f8a8a"/></linearGradient>
  <linearGradient id="mudGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4a35"/><stop offset="1" stop-color="#1e1510"/></linearGradient>
  <linearGradient id="bodySilver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dfe8ef"/><stop offset="1" stop-color="#7f93a8"/></linearGradient>
  <linearGradient id="bodyPurple" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d2bcff"/><stop offset="1" stop-color="#7a4ee0"/></linearGradient>
  <linearGradient id="bodyRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffa3ae"/><stop offset="1" stop-color="#d81f45"/></linearGradient>
  <linearGradient id="bodyStone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b3a999"/><stop offset="1" stop-color="#6f675d"/></linearGradient>
  <radialGradient id="limeGlow"><stop offset="0" stop-color="#c8f04a" stop-opacity=".55"/><stop offset="1" stop-color="#c8f04a" stop-opacity="0"/></radialGradient>
  <radialGradient id="purpleGlow"><stop offset="0" stop-color="#9b6bff" stop-opacity=".6"/><stop offset="1" stop-color="#9b6bff" stop-opacity="0"/></radialGradient>
  <radialGradient id="redGlow"><stop offset="0" stop-color="#ff3d5a" stop-opacity=".7"/><stop offset="1" stop-color="#ff3d5a" stop-opacity="0"/></radialGradient>
  <linearGradient id="plasma" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a0c20"/><stop offset="1" stop-color="#b8324d"/></linearGradient>
  <linearGradient id="mintRoom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4f6ef"/><stop offset="1" stop-color="#a6dcc9"/></linearGradient>
  <linearGradient id="violetRoom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#170d29"/><stop offset="1" stop-color="#3a2160"/></linearGradient>
  <linearGradient id="nightWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14263d"/><stop offset="1" stop-color="#2f5577"/></linearGradient>
  <linearGradient id="bottleGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9b6bff"/><stop offset="1" stop-color="#4b2a8a"/></linearGradient>
  <filter id="silhouette"><feColorMatrix type="matrix" values="0 0 0 0 0.61  0 0 0 0 0.42  0 0 0 0 1  0 0 0 1 0"/></filter>
  <pattern id="dotsInk" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="3.2" fill="#12232e"/><circle cx="14" cy="14" r="3.2" fill="#12232e"/></pattern>
  <pattern id="dotsPaper" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3.5" fill="#f3ead8"/><circle cx="17" cy="17" r="3.5" fill="#f3ead8"/></pattern>
  <pattern id="coreBands" width="36" height="96" patternUnits="userSpaceOnUse">
    <rect width="36" height="96" fill="#c8f04a"/><rect y="0" width="36" height="22" fill="#a7c93a"/><rect y="48" width="36" height="12" fill="#8faf2c"/><rect y="74" width="36" height="8" fill="#e2ff8a"/></pattern>
  <clipPath id="cliffClip"><path d="M520 520 L590 470 L650 500 L730 430 L820 470 L900 410 L990 450 L1080 420 L1080 1520 L560 1520 L620 1300 L540 1100 L600 900 L520 700 Z"/></clipPath>
  <marker id="arrowLime" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#c8f04a" stroke="#12232e" stroke-width="1"/></marker>
  <marker id="arrowInk" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#f3ead8" stroke="#12232e" stroke-width="1"/></marker>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
</defs></svg>`;
