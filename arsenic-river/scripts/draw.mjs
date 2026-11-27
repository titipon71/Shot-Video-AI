// arsenic-river — shared drawing helpers (storyboard now, video later). All output is SVG markup
// strings for a 1080x1920 panel. Style: "Riso cross-section" — thick ink outlines, a small fixed
// palette, halftone dots for shading and a paper-grain overlay. Mascot "อาร์ซ" (As, atom 33) stands
// nearly full height; a vertical core-sample stepper on the left shows elapsed time.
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

// ---------- stepper: a sediment core where time runs downward like depth ----------
export const STEPS = ["วันแรก", "สัปดาห์ที่ 1", "เดือนที่ 6", "ปีที่ 10", "ปีที่ 50", "ล้านปี", "∞"];
export function stepper(active, { loop = false } = {}) {
  const x = 80, y0 = 430, dy = 178, y1 = y0 + dy * (STEPS.length - 1);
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
    case "shock": return `${E(eye(-90, 0, 0, 13) + eye(90, 0, 0, 13))}${brow("M-140 -756 Q-90 -786 -40 -760", 12)}${brow("M40 -760 Q90 -786 140 -756", 12)}
      <ellipse cx="0" cy="-516" rx="30" ry="40" fill="${C.ink}"/>`;
    default: return `${E(eye(-90) + eye(90))}
      <path d="M-62 -552 Q0 -462 62 -552 Z" fill="${C.ink}"/><path d="M-26 -516 Q0 -498 26 -516 Q0 -508 -26 -516 Z" fill="#ff8fa3"/>`;
  }
}

export function arz(x, y, s = 1, { v = "silver", mood = "happy", pose = "down", rot = 0, between = "", tile = true, id = "" } = {}) {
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
    ${[-90, 90].map((lx) => `<rect x="${lx - 36}" y="-170" width="72" height="150" rx="30" fill="${V.arm}" stroke="${C.ink}" stroke-width="10"/>
      <ellipse cx="${lx + (lx < 0 ? -18 : 18)}" cy="-14" rx="72" ry="34" fill="${V.arm}" stroke="${C.ink}" stroke-width="10"/>`).join("")}
    <path d="M-150 -860 L150 -860 L250 -740 L250 -260 L160 -140 L-160 -140 L-250 -260 L-250 -740 Z" fill="${V.body}" stroke="${C.ink}" stroke-width="13" stroke-linejoin="round"/>
    <path d="M-150 -860 L150 -860 L250 -740 L-250 -740 Z" fill="#fff" opacity=".3"/>
    <path d="M190 -740 L250 -740 L250 -260 L190 -260 Z" fill="${C.ink}" opacity=".12"/>
    <path d="M-250 -260 L250 -260 L160 -140 L-160 -140 Z" fill="url(#dotsInk)" opacity=".7"/>
    <path d="M-200 -720 L-200 -560" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity=".55"/>
    ${stoneTex}
    ${tile ? `<rect x="-112" y="-450" width="224" height="224" rx="20" fill="${C.paper}" stroke="${C.ink}" stroke-width="9"/>
    ${T(-92, -404, "33", { size: 38, weight: 700, fill: C.ink, anchor: "start" })}
    ${T(0, -300, "As", { size: 122, weight: 900, fill: C.ink })}
    ${T(0, -246, "Arsenic", { size: 30, weight: 600, fill: C.ink })}` : ""}
    ${v !== "stone" ? `<ellipse cx="-168" cy="-572" rx="32" ry="17" fill="#ff8fa3" opacity=".55"/><ellipse cx="168" cy="-572" rx="32" ry="17" fill="#ff8fa3" opacity=".55"/>` : ""}
    ${face(mood, id ? id + "-eyes" : "")}
    ${between}
    ${arm(L, "L")}${arm(R, "R")}
  </g>`;
}

// ---------- backgrounds ----------
function rays(op = 0.1) {
  return `<g fill="#fff" opacity="${op}">${[[300, 120], [560, 90], [820, 140]].map(([x, w]) =>
    `<path d="M${x - w} 0 L${x + w} 0 L${x + w * 2.6} 1920 L${x - w * 0.4} 1920 Z"/>`).join("")}</g>`;
}
function particles(n, y0, y1, fill, op = 0.5, rmax = 7) {
  return [...Array(n)].map(() => `<circle cx="${f1(rnd() * 1080)}" cy="${f1(y0 + rnd() * (y1 - y0))}" r="${f1(2 + rnd() * rmax)}" fill="${fill}" opacity="${f1(op * (0.4 + rnd() * 0.6))}"/>`).join("");
}
export function bubbles(list) {
  return list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-width="5" stroke-opacity=".7"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.22}" fill="#fff" opacity=".8"/>`).join("");
}
function waves(y, fill, amp = 18, step = 120, op = 1) {
  let d = `M0 ${y}`;
  for (let x = 0; x < 1080; x += step) d += ` Q${x + step / 4} ${y - amp} ${x + step / 2} ${y} T${x + step} ${y}`;
  return `<path d="${d} L1080 1920 L0 1920 Z" fill="${fill}" opacity="${op}"/>`;
}

export function bank({ factory = true, calm = false } = {}) {
  reseed(5);
  const tufts = [...Array(18)].map(() => { const x = f1(rnd() * 1080), y = f1(1560 + rnd() * 340); return `<path d="M${x - 16} ${y} L${x - 6} ${y - 34} L${x} ${y} L${x + 8} ${y - 42} L${x + 16} ${y}" fill="#5f7d33" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>`; }).join("");
  return `<rect width="1080" height="1920" fill="url(#${calm ? "skyDay" : "skyDusk"})"/>
  <circle cx="${calm ? 820 : 300}" cy="${calm ? 520 : 820}" r="${calm ? 90 : 120}" fill="${calm ? "#fff6d8" : "#ffd9a8"}" opacity=".95"/>
  <path d="M0 1000 C160 900 300 960 430 900 C560 840 700 930 860 880 C960 850 1030 880 1080 870 L1080 1220 L0 1220 Z" fill="#7fae9e"/>
  <path d="M0 1080 C200 1030 360 1090 540 1040 C720 990 900 1060 1080 1020 L1080 1240 L0 1240 Z" fill="#4f8a7c"/>
  <path d="M0 1080 C200 1030 360 1090 540 1040 C720 990 900 1060 1080 1020 L1080 1240 L0 1240 Z" fill="url(#dotsInk)" opacity=".35"/>
  ${factory ? `<g stroke="${C.ink}" stroke-width="6" stroke-linejoin="round">
    <rect x="850" y="930" width="190" height="170" fill="#3f5a5a"/><path d="M850 930 L900 890 L950 930 L1000 890 L1040 930" fill="#3f5a5a"/>
    <rect x="975" y="790" width="40" height="140" fill="#3f5a5a"/>
    <rect x="870" y="1000" width="34" height="34" fill="${C.lime}" opacity=".8"/><rect x="925" y="1000" width="34" height="34" fill="${C.lime}" opacity=".8"/></g>
    <path d="M1000 770 C960 700 1040 660 990 590 C960 540 1010 500 990 450" stroke="#8f8f8f" stroke-width="30" fill="none" stroke-linecap="round" opacity=".45"/>
    <path d="M900 1090 L900 1150 L820 1150" stroke="${C.ink}" stroke-width="34" fill="none"/><path d="M900 1090 L900 1150 L820 1150" stroke="${C.rust}" stroke-width="20" fill="none"/>
    <path d="M820 1140 C800 1170 790 1200 800 1230 L840 1230 C830 1200 830 1170 822 1158 Z" fill="#9a6a3c" opacity=".9"/>` : ""}
  <rect y="1200" width="1080" height="320" fill="url(#riverTop)"/>
  ${[1250, 1310, 1390, 1460].map((y, i) => `<path d="M${80 + i * 140} ${y} h${160 - i * 10} M${560 + i * 70} ${y + 24} h${120 + i * 10}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>`).join("")}
  ${calm ? "" : `<path d="M800 1230 C700 1280 620 1300 520 1380 C460 1430 380 1460 300 1500 L300 1520 L1080 1520 L1080 1240 Z" fill="#8a6a3c" opacity=".38"/>`}
  <path d="M0 1500 C180 1470 360 1520 540 1490 C720 1460 900 1510 1080 1480 L1080 1920 L0 1920 Z" fill="${C.grass}" stroke="${C.ink}" stroke-width="8"/>
  <path d="M0 1500 C180 1470 360 1520 540 1490 C720 1460 900 1510 1080 1480 L1080 1560 C900 1590 720 1540 540 1570 C360 1600 180 1550 0 1580 Z" fill="#8c6b48"/>
  ${tufts}`;
}

export function underwater({ surface = 0, bed = 0, murk = 0, seedN = 9 } = {}) {
  reseed(seedN);
  return `<rect width="1080" height="1920" fill="url(#water)"/>
  ${surface ? `<rect width="1080" height="${surface}" fill="url(#skyDusk)"/>${waves(surface, "url(#water)", 20)}
    <path d="M0 ${surface + 6} Q30 ${surface - 12} 60 ${surface + 6} ${[...Array(9)].map((_, i) => `T${120 + i * 120} ${surface + 6}`).join(" ")}" stroke="#fff" stroke-width="8" fill="none" opacity=".7"/>` : ""}
  ${rays(0.08)}
  ${murk ? `<rect width="1080" height="1920" fill="#6b5a3a" opacity="${murk}"/>` : ""}
  ${particles(60, surface, 1920, "#e9f7ee", 0.45, 5)}
  ${bed ? `<path d="M0 ${bed} C200 ${bed - 30} 420 ${bed + 30} 640 ${bed - 10} C820 ${bed - 40} 960 ${bed + 20} 1080 ${bed - 10} L1080 1920 L0 1920 Z" fill="url(#mudGrad)" stroke="${C.ink}" stroke-width="8"/>
    <path d="M0 ${bed} C200 ${bed - 30} 420 ${bed + 30} 640 ${bed - 10} C820 ${bed - 40} 960 ${bed + 20} 1080 ${bed - 10} L1080 1920 L0 1920 Z" fill="url(#dotsInk)" opacity=".4"/>
    ${[...Array(14)].map(() => { const x = f1(rnd() * 1080), y = f1(bed + 40 + rnd() * 300), r = f1(10 + rnd() * 22); return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 0.6)}" fill="#7a5a40" stroke="${C.ink}" stroke-width="4"/>`; }).join("")}` : ""}`;
}

export function rustFlake(x, y, s = 1, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M-60 -30 L-20 -52 L30 -40 L62 -8 L48 34 L6 50 L-40 40 L-66 8 Z" fill="${C.rust}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M-60 -30 L-20 -52 L30 -40 L62 -8 L48 34 L6 50 L-40 40 L-66 8 Z" fill="url(#dotsInk)" opacity=".45"/>
    <circle cx="-14" cy="-12" r="9" fill="${C.rustLt}"/><circle cx="22" cy="12" r="6" fill="${C.rustLt}"/></g>`;
}

// x-ray of a big fish facing right; the mascot stands inside its belly
export function fishXray() {
  const L = C.lime;
  const ribs = [380, 470, 560, 650, 740].map((x) => `<path d="M${x} 1060 C${x + 20} 900 ${x + 40} 760 ${x + 30} 640" /><path d="M${x} 1060 C${x + 20} 1220 ${x + 40} 1380 ${x + 30} 1500"/>`).join("");
  return `<g>
    <path d="M1070 1040 C1060 760 860 560 560 580 C380 590 280 700 200 820 L-40 660 L-40 1440 L200 1280 C280 1420 380 1520 560 1530 C860 1540 1060 1320 1070 1040 Z"
      fill="${C.abyss}" fill-opacity=".38" stroke="${L}" stroke-width="12" stroke-linejoin="round"/>
    <g stroke="${L}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75">${ribs}<path d="M200 1060 L860 1060"/></g>
    <path d="M520 585 L600 430 L760 600" fill="${C.abyss}" fill-opacity=".38" stroke="${L}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M860 760 C910 880 910 1200 860 1320" stroke="${L}" stroke-width="10" fill="none"/>
    <circle cx="950" cy="880" r="48" fill="${C.paper}" stroke="${L}" stroke-width="10"/><circle cx="962" cy="884" r="20" fill="${C.ink}"/>
    <path d="M1066 1040 L1000 1060" stroke="${L}" stroke-width="10" stroke-linecap="round"/>
    ${T(1050, 1620, "X-RAY", { size: 34, weight: 800, fill: L, anchor: "end", op: 0.9 })}</g>`;
}

export function algae(n = 9) {
  reseed(21);
  return [...Array(n)].map(() => {
    const x = f1(rnd() * 1080), h = f1(260 + rnd() * 380), w = f1(30 + rnd() * 30);
    return `<path d="M${x} 1920 C${x - w} ${1920 - h * 0.3} ${x + w} ${1920 - h * 0.6} ${x} ${1920 - h}" stroke="${C.ink}" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="M${x} 1920 C${x - w} ${1920 - h * 0.3} ${x + w} ${1920 - h * 0.6} ${x} ${1920 - h}" stroke="#3f9a5a" stroke-width="18" fill="none" stroke-linecap="round"/>`;
  }).join("");
}

export function smallFish(x, y, s = 1, flip = false, fill = C.rustLt) {
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M-60 0 C-40 -36 30 -36 50 0 C30 36 -40 36 -60 0 Z M50 0 L86 -26 L86 26 Z" fill="${fill}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="-30" cy="-6" r="7" fill="${C.ink}"/><circle cx="6" cy="2" r="9" fill="${C.purple}" stroke="${C.ink}" stroke-width="3"/></g>`;
}

export function sediment() {
  reseed(13);
  return `<rect width="1080" height="1920" fill="url(#deepWater)"/>
  ${particles(40, 0, 560, "#bfe9df", 0.35, 4)}
  <path d="M0 560 C220 530 420 590 640 550 C820 520 960 570 1080 545 L1080 1920 L0 1920 Z" fill="url(#mudGrad)" stroke="${C.ink}" stroke-width="9"/>
  ${[760, 960, 1180, 1420, 1660].map((y, i) => `<path d="M0 ${y} C260 ${y - 30} 520 ${y + 30} 780 ${y - 10} C900 ${y - 26} 1000 ${y} 1080 ${y - 14}" stroke="${C.ink}" stroke-width="6" fill="none" opacity="${0.35 + i * 0.08}"/>`).join("")}
  <path d="M0 560 C220 530 420 590 640 550 C820 520 960 570 1080 545 L1080 1920 L0 1920 Z" fill="url(#dotsInk)" opacity=".45"/>
  ${[[860, 820, 1, 20], [960, 1240, 0.9, -30], [300, 1700, 0.8, 50]].map(([x, y, s, r]) => `<g opacity=".55">${rustFlake(x, y, s, r)}</g>`).join("")}
  ${[[860, 820], [960, 1240]].map(([x, y]) => `<g fill="none" stroke="${C.rustLt}" stroke-width="5" stroke-dasharray="8 8" opacity=".9"><circle cx="${x}" cy="${y}" r="90"/></g>`).join("")}`;
}

export function groundwater() {
  reseed(17);
  return `<rect width="1080" height="470" fill="url(#skyDay)"/>
  <g stroke="${C.ink}" stroke-width="7" stroke-linejoin="round">
    <path d="M840 470 L840 330 L1040 330 L1040 470 Z" fill="#e8c9a0"/><path d="M810 340 L940 230 L1070 340 Z" fill="${C.rust}"/>
    <rect x="890" y="380" width="54" height="90" fill="${C.ink}"/>
    <path d="M240 470 L240 360 C240 300 330 300 330 360 L330 470" fill="#6b8a7a"/></g>
  <rect y="470" width="1080" height="1450" fill="#7a5a40"/>
  <rect y="470" width="1080" height="40" fill="${C.grass}" stroke="${C.ink}" stroke-width="8"/>
  <path d="M0 880 C260 850 540 910 800 870 C920 850 1000 880 1080 865 L1080 1180 L0 1180 Z" fill="#9b7a56"/>
  <path d="M0 1180 C260 1150 540 1210 800 1170 C920 1150 1000 1180 1080 1165 L1080 1640 L0 1640 Z" fill="#2f8f96"/>
  <path d="M0 1180 C260 1150 540 1210 800 1170 C920 1150 1000 1180 1080 1165 L1080 1640 L0 1640 Z" fill="url(#dotsPaper)" opacity=".5"/>
  <path d="M0 1640 C260 1610 540 1670 800 1630 C920 1610 1000 1640 1080 1625 L1080 1920 L0 1920 Z" fill="#5d5550"/>
  ${[880, 1180, 1640].map((y) => `<path d="M0 ${y} C260 ${y - 30} 540 ${y + 30} 800 ${y - 10} C920 ${y - 30} 1000 ${y} 1080 ${y - 15}" stroke="${C.ink}" stroke-width="7" fill="none"/>`).join("")}
  ${T(1050, 1600, "น้ำบาดาล", { size: 34, weight: 700, fill: C.paper, anchor: "end", op: 0.85 })}
  <rect x="612" y="380" width="56" height="1260" fill="#9aa6ad" stroke="${C.ink}" stroke-width="8"/>
  <rect x="612" y="380" width="18" height="1260" fill="#fff" opacity=".35"/>
  <g stroke="${C.ink}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">
    <rect x="590" y="300" width="100" height="90" rx="12" fill="#3f6f8a"/><path d="M690 320 L780 270" stroke="#3f6f8a" stroke-width="22"/><path d="M590 340 L540 340 L540 380" fill="none"/></g>
  <path d="M540 392 Q536 410 540 420 Q546 410 540 392 Z" fill="#6fd6ff" stroke="${C.ink}" stroke-width="4"/>`;
}

export function strata() {
  reseed(29);
  const cols = ["#b9a58a", "#8f7c66", "#a39a8c", "#6f6459", "#c2ad8e", "#7d7268", "#9c8a74", "#5f564e"];
  let s = `<rect width="1080" height="1920" fill="#4a4038"/>
  <rect width="1080" height="380" fill="url(#deepWater)"/>${particles(30, 0, 380, "#bfe9df", 0.35, 4)}`;
  cols.forEach((c, i) => {
    const y = 380 + i * 195;
    s += `<path d="M0 ${y} C240 ${y - 24 + (i % 2) * 40} 520 ${y + 26} 780 ${y - 8} C920 ${y - 26} 1000 ${y + 4} 1080 ${y - 12} L1080 1920 L0 1920 Z" fill="${c}" stroke="${C.ink}" stroke-width="7"/>`;
  });
  s += `<rect y="380" width="1080" height="1540" fill="url(#dotsInk)" opacity=".28"/>`;
  const ammonite = (x, y, r) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#d8c8a8" stroke="${C.ink}" stroke-width="6"/>
    <path d="M0 0 m${r * 0.15} 0 a${r * 0.15} ${r * 0.15} 0 1 1 ${-r * 0.3} 0 a${r * 0.35} ${r * 0.35} 0 1 1 ${r * 0.7} 0 a${r * 0.6} ${r * 0.6} 0 1 1 ${-r * 1.2} 0 a${r * 0.82} ${r * 0.82} 0 1 1 ${r * 1.64} 0" stroke="${C.ink}" stroke-width="5" fill="none"/></g>`;
  const shell = (x, y, r, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 ${r * 0.6} L${-r} ${-r * 0.3} Q0 ${-r * 1.2} ${r} ${-r * 0.3} Z" fill="#e2d3b4" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>
    ${[-0.5, 0, 0.5].map((k) => `<path d="M0 ${r * 0.6} L${r * k * 1.4} ${-r * 0.7}" stroke="${C.ink}" stroke-width="4"/>`).join("")}</g>`;
  s += ammonite(960, 760, 60) + ammonite(300, 1820, 48) + shell(930, 1500, 44, 20) + shell(360, 520, 36, -15) + shell(1000, 1820, 34, 40);
  return s;
}

export function cliff() {
  reseed(41);
  const rain = [...Array(70)].map(() => { const x = f1(rnd() * 1180), y = f1(rnd() * 1500); return `<path d="M${x} ${y} l-26 70" stroke="#d8f0ff" stroke-width="5" stroke-linecap="round" opacity=".55"/>`; }).join("");
  const cols = ["#b9a58a", "#8f7c66", "#a39a8c", "#6f6459", "#c2ad8e", "#7d7268"];
  let rock = "";
  [...cols, "#b9a58a"].forEach((c, i) => { rock += `<path d="M400 ${470 + i * 180} L1080 ${430 + i * 180} L1080 ${610 + i * 180} L400 ${660 + i * 180} Z" fill="${c}" stroke="${C.ink}" stroke-width="6"/>`; });
  return `<rect width="1080" height="1920" fill="url(#skyStorm)"/>
  <path d="M0 900 C180 840 340 880 480 830 L480 1520 L0 1520 Z" fill="#5f7a78"/>
  <path d="M520 520 L590 470 L650 500 L730 430 L820 470 L900 410 L990 450 L1080 420 L1080 1520 L560 1520 L620 1300 L540 1100 L600 900 L520 700 Z" fill="#6f6459" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>
  <g clip-path="url(#cliffClip)">${rock}</g>
  <path d="M720 600 L760 720 L720 800 L790 930 M900 1000 L860 1120 L930 1220" stroke="${C.ink}" stroke-width="8" fill="none" stroke-linejoin="round"/>
  ${[[600, 1180, 26, 20], [560, 1300, 18, -30], [640, 1400, 22, 45], [500, 1250, 14, 10]].map(([x, y, r, a]) => `<rect x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 1.6}" rx="6" fill="#8f7c66" stroke="${C.ink}" stroke-width="5" transform="rotate(${a} ${x} ${y})"/>`).join("")}
  ${rain}
  <rect y="1480" width="1080" height="440" fill="url(#riverTop)"/>
  ${waves(1500, "url(#riverTop)", 22)}
  <path d="M0 1500 Q30 1478 60 1500 ${[...Array(9)].map((_, i) => `T${120 + i * 120} 1500`).join(" ")}" stroke="#fff" stroke-width="8" fill="none" opacity=".7"/>`;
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
  <pattern id="dotsInk" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="3.2" fill="#12232e"/><circle cx="14" cy="14" r="3.2" fill="#12232e"/></pattern>
  <pattern id="dotsPaper" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3.5" fill="#f3ead8"/><circle cx="17" cy="17" r="3.5" fill="#f3ead8"/></pattern>
  <pattern id="coreBands" width="36" height="96" patternUnits="userSpaceOnUse">
    <rect width="36" height="96" fill="#c8f04a"/><rect y="0" width="36" height="22" fill="#a7c93a"/><rect y="48" width="36" height="12" fill="#8faf2c"/><rect y="74" width="36" height="8" fill="#e2ff8a"/></pattern>
  <clipPath id="cliffClip"><path d="M520 520 L590 470 L650 500 L730 430 L820 470 L900 410 L990 450 L1080 420 L1080 1520 L560 1520 L620 1300 L540 1100 L600 900 L520 700 Z"/></clipPath>
  <marker id="arrowLime" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#c8f04a" stroke="#12232e" stroke-width="1"/></marker>
  <marker id="arrowInk" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#f3ead8" stroke="#12232e" stroke-width="1"/></marker>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
</defs></svg>`;
