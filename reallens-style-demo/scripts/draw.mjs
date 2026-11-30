// Real Lens style demo — drawing kit.
// Semi-flat vector look: soft gradients do the shading, no black outlines, people at real proportions (~6 heads).
// Every drawing is an SVG string. Rooms fill a 1080x1920 frame; people are drawn feet-at-origin, ~1000 units tall.
// The whole page shares one DOM, so gradient / clip ids carry a per-composition prefix: call setPrefix(id) first.

export const f1 = (n) => Math.round(n * 100) / 100;
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const C = {
  mint: "#68E8C8", hud: "rgba(23,23,35,.92)", pinkA: "#F2447A", pinkB: "#E9326C", yellow: "#F6CF45", red: "#E5484D",
  blue: "#88B8F8", paper: "#F3EFE8", print: "#10386A", ink: "#171723",
  skin: "#F1C7A3", skinDk: "#D9A07A", mouth: "#7A2E2A", hair: "#22252E", hood: "#E3A63C", hoodDk: "#B47B24", jeans: "#2E3A55",
  lamp: "#FFD27A",
};

let P = "x";
export const setPrefix = (p) => { P = p; };
export const G = (name) => `url(#${P}${name})`;
const gid = (name) => `${P}${name}`;

// ---------- defs (gradients, filters) ----------
const lin = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${gid(id)}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
const rad = (id, c, a = 0.6) => `<radialGradient id="${gid(id)}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
export function defs() {
  return `<defs>
  ${lin("skin", [[0, "#F7D5B5"], [0.6, "#EDC09B"], [1, "#DCA781"]], 1, 0)}
  ${lin("hair", [[0, "#3A3F4D"], [1, "#15171E"]])}
  ${lin("hairB", [[0, "#6B4A36"], [1, "#3B271C"]])}
  ${lin("hairG", [[0, "#A6A8B0"], [1, "#6D7079"]])}
  ${lin("hood", [[0, "#F0BA4C"], [0.55, "#E3A63C"], [1, "#BE8427"]], 1, 0)}
  ${lin("teal", [[0, "#3FA597"], [1, "#2A7A70"]], 1, 0)}
  ${lin("rose", [[0, "#E58A9C"], [1, "#BF6276"]], 1, 0)}
  ${lin("navyTop", [[0, "#4D5C86"], [1, "#333F63"]], 1, 0)}
  ${lin("momTop", [[0, "#7E9DD2"], [1, "#5674AE"]], 1, 0)}
  ${lin("apron", [[0, "#F6B4C1"], [1, "#E58FA2"]], 1, 0)}
  ${lin("jeans", [[0, "#3B4A6C"], [1, "#263050"]], 1, 0)}
  ${lin("shoe", [[0, "#FFFFFF"], [1, "#D9D4CB"]])}
  ${lin("wallNight", [[0, "#34416A"], [1, "#222B48"]])}
  ${lin("wallNight7", [[0, "#241F33"], [1, "#130F1C"]])}
  ${lin("wallDay", [[0, "#F1E7DA"], [1, "#DCCBB7"]])}
  ${lin("wallDay3", [[0, "#DAD9D3"], [1, "#BDBBB3"]])}
  ${lin("wallLib", [[0, "#D5DEE2"], [1, "#B5C2C9"]])}
  ${lin("wallHall", [[0, "#F4F1EA"], [1, "#DED8CC"]])}
  ${lin("wallHome", [[0, "#F0DCC6"], [1, "#D8BDA0"]])}
  ${lin("floorNight", [[0, "#2B2534"], [1, "#16121B"]])}
  ${lin("floorWood", [[0, "#B48D69"], [1, "#8B6646"]])}
  ${lin("floorHall", [[0, "#D6CEC1"], [1, "#BDB2A2"]])}
  ${lin("winNight", [[0, "#0F1B33"], [1, "#2C4A72"]])}
  ${lin("winDay", [[0, "#A9D3EE"], [1, "#E6F2F7"]])}
  ${lin("winMorning", [[0, "#FFD9A8"], [1, "#FBF1E2"]])}
  ${lin("winDusk", [[0, "#5B4C8C"], [0.6, "#E58A7A"], [1, "#F6C38B"]])}
  ${lin("deskTop", [[0, "#D2A57A"], [1, "#B58660"]])}
  ${lin("wood", [[0, "#A27552"], [1, "#7C563A"]])}
  ${lin("woodDk", [[0, "#7E583C"], [1, "#5B3D28"]])}
  ${lin("paper", [[0, "#FAF7F1"], [1, "#ECE6DB"]])}
  ${lin("blanket", [[0, "#4F6FB0"], [1, "#344C86"]])}
  ${lin("phone", [[0, "#2A2E39"], [1, "#14161D"]], 1, 0)}
  ${rad("lampGlow", "#FFD27A", 0.55)}
  ${rad("redGlow", "#FF3B4E", 0.55)}
  ${rad("screenGlow", "#A8DAFF", 0.5)}
  ${rad("sunGlow", "#FFE3B0", 0.55)}
  ${rad("mintGlow", "#68E8C8", 0.45)}
  <radialGradient id="${gid("vig")}" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
  <filter id="${gid("b4")}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="${gid("b10")}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="${gid("bAnim")}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur id="${gid("bAnimS")}" stdDeviation="0.01"/></filter>
  <filter id="${gid("soft")}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter>
  <pattern id="${gid("grid")}" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0 H0 V44" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="2"/></pattern>
</defs>`;
}

// ---------- primitives ----------
export const R = (x, y, w, h, fill, rx = 0, extra = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${fill}" ${extra}/>`;
export const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || "middle"}" font-family="Kanit, sans-serif" font-weight="${o.weight || 700}" font-size="${o.size || 40}" fill="${o.fill || "#fff"}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 10}" paint-order="stroke" stroke-linejoin="round"` : ""}${o.ls ? ` letter-spacing="${o.ls}"` : ""}${o.op != null ? ` opacity="${o.op}"` : ""}>${s}</text>`;
export const glow = (x, y, r, g, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${G(g)}" opacity="${op}"/>`;
export const star4 = (x, y, r, fill = "#fff") => `<path d="M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z" fill="${fill}"/>`;
// onomatopoeia / sticker text: heavy Kanit with a white rim
export const fxText = (x, y, s, fill, size = 120, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${T(0, 0, s, { size, weight: 900, fill, stroke: "#fff", sw: size * 0.16 })}</g>`;

// ---------- people ----------
// 2-bone arm IK: returns [shoulder angle, elbow angle] in SVG degrees, 0 = hanging straight down.
// elbow: "out" puts the elbow away from the body centre, "in" toward it.
const L1 = 160, L2 = 160;
export function ik(sx, sy, tx, ty, elbow = "out") {
  const dx = tx - sx, dy = ty - sy, d = Math.max(30, Math.min(Math.hypot(dx, dy), L1 + L2 - 0.5));
  const th = (Math.atan2(-dx, dy) * 180) / Math.PI;
  const al = (Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))) * 180) / Math.PI;
  const sol = [th + al, th - al].map((a1) => {
    const r = (a1 * Math.PI) / 180, ex = sx - Math.sin(r) * L1, ey = sy + Math.cos(r) * L1;
    return { a1, ex, a2: (Math.atan2(-(tx - ex), ty - ey) * 180) / Math.PI - a1 };
  });
  const outward = sx > 0 ? (a, b) => b.ex - a.ex : (a, b) => a.ex - b.ex;
  sol.sort(outward);
  const s = elbow === "out" ? sol[0] : sol[1];
  return [s.a1, s.a2];
}

const handSvg = (y, prop) => {
  let p = "";
  if (prop === "calc") p = `<g transform="translate(0 ${y - 10}) rotate(90)">${R(-60, -38, 120, 76, "#3B4150", 12)}${R(-50, -30, 44, 22, "#B8E0B0", 4)}${[...Array(6)].map((_, i) => R(4 + (i % 3) * 16, -28 + Math.floor(i / 3) * 20, 12, 14, "#E9E6DF", 3)).join("")}${[...Array(3)].map((_, i) => R(-50 + i * 16, 0, 12, 14, "#E9E6DF", 3)).join("")}</g>`;
  if (prop === "pencil") p = `<g transform="translate(6 ${y + 6}) rotate(-35)">${R(-5, -70, 10, 90, "#F2C14E", 2)}<path d="M-5 20 L5 20 L0 34Z" fill="#E9C9A1"/>${R(-5, -78, 10, 10, "#E58A9C", 2)}</g>`;
  return `<ellipse cx="0" cy="${y}" rx="21" ry="25" fill="${G("skin")}"/><ellipse cx="-14" cy="${y - 6}" rx="8" ry="13" fill="${C.skinDk}" opacity=".55"/>${p}`;
};
function armSvg(side, sx, sy, a1, a2, sleeve, cuff, prop) {
  return `<g class="arm${side}" transform="translate(${sx} ${sy}) rotate(${f1(a1)})">
    <rect x="-26" y="-18" width="52" height="${L1 + 36}" rx="26" fill="${sleeve}"/>
    <g transform="translate(0 ${L1}) rotate(${f1(a2)})">
      <rect x="-23" y="-12" width="46" height="${L2 - 18}" rx="23" fill="${sleeve}"/>
      <rect x="-22" y="${L2 - 46}" width="44" height="20" rx="9" fill="${cuff}"/>
      ${handSvg(L2 - 6, prop)}
    </g></g>`;
}

const EY = 4; // eye line in head coords
function eye(x, kind, gx, gy, idIris) {
  if (kind === "closed") return `<path d="M${x - 14} ${EY + 2} Q${x} ${EY + 11} ${x + 14} ${EY + 2}" stroke="#3B2A24" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (kind === "squeeze") { const s = x < 0 ? 1 : -1; return `<path d="M${x - 13 * s} ${EY - 8} L${x + 11 * s} ${EY + 2} L${x - 13 * s} ${EY + 12}" stroke="#3B2A24" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }
  if (kind === "happy") return `<path d="M${x - 14} ${EY + 8} Q${x} ${EY - 8} ${x + 14} ${EY + 8}" stroke="#3B2A24" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const wide = kind === "wide", rx = wide ? 16 : 14, ry = wide ? 19 : 16, ir = wide ? 6.5 : 9.5;
  let s = `<ellipse cx="${x}" cy="${EY}" rx="${rx}" ry="${ry}" fill="#fff"/>`;
  s += `<g class="${idIris}"><circle cx="${x + gx}" cy="${EY + gy}" r="${ir}" fill="#1B1D26"/><circle cx="${x + gx + 3}" cy="${EY + gy - 4}" r="${wide ? 2.4 : 3.3}" fill="#fff"/></g>`;
  if (kind === "half") s += `<path d="M${x - 15} ${EY + 1} Q${x} ${EY - 22} ${x + 15} ${EY + 1} Z" fill="${C.skinDk}"/><path d="M${x - 15} ${EY + 1} Q${x} ${EY - 4} ${x + 15} ${EY + 1}" stroke="#3B2A24" stroke-width="3.5" fill="none"/>`;
  return s;
}
function brows(kind, color) {
  const d = {
    normal: ["M-44 -24 Q-30 -32 -14 -26", "M14 -26 Q30 -32 44 -24"],
    worried: ["M-44 -24 Q-30 -26 -14 -36", "M14 -36 Q30 -26 44 -24"],
    angry: ["M-44 -34 Q-30 -30 -14 -22", "M14 -22 Q30 -30 44 -34"],
    raised: ["M-44 -34 Q-30 -46 -14 -38", "M14 -38 Q30 -46 44 -34"],
    flat: ["M-44 -28 L-14 -28", "M14 -28 L44 -28"],
  }[kind] || [];
  return d.map((p) => `<path d="${p}" stroke="${color}" stroke-width="6.5" fill="none" stroke-linecap="round"/>`).join("");
}
function mouthSvg(kind) {
  const st = (d, w = 5) => `<path d="${d}" stroke="#8A3B32" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  switch (kind) {
    case "grin": return `<path d="M-24 46 Q0 76 24 46 Z" fill="${C.mouth}"/><path d="M-20 48 Q0 55 20 48 L18 53 Q0 59 -18 53Z" fill="#fff"/>`;
    case "flat": return st("M-14 56 L14 56");
    case "wavy": return st("M-20 56 Q-13 49 -6 56 Q1 63 8 56 Q14 49 20 56", 4.5);
    case "o": return `<ellipse cx="0" cy="58" rx="11" ry="14" fill="${C.mouth}"/><ellipse cx="0" cy="66" rx="7" ry="4" fill="#E36F6F"/>`;
    case "frown": return st("M-18 60 Q0 48 18 60");
    case "open": return `<path d="M-22 46 Q0 42 22 46 Q20 84 0 86 Q-20 84 -22 46Z" fill="${C.mouth}"/><path d="M-13 74 Q0 67 13 74 Q8 84 0 85 Q-8 84 -13 74Z" fill="#E36F6F"/><path d="M-18 47 Q0 44 18 47 L17 52 Q0 50 -17 52Z" fill="#fff"/>`;
    case "smirk": return st("M-14 56 Q6 60 20 48");
    default: return st("M-18 50 Q0 64 18 50");
  }
}
// head drawn around (0,0); face is ~140 x 168
export function head(o = {}) {
  const k = o.kind || "hero", id = o.id || "p";
  const eyes = o.eyes || "open", gx = o.gaze?.[0] ?? 0, gy = o.gaze?.[1] ?? 0;
  const hairFill = { hero: G("hair"), mom: G("hairG"), long: G("hairB"), short: G("hairB"), girl2: G("hair") }[k];
  const browC = k === "mom" ? "#5D606A" : k === "long" ? "#4A3326" : "#1D1F27";
  let s = "";
  if (k === "long" || k === "girl2") s += `<path d="M-86 -10 Q-100 110 -74 176 L74 176 Q100 110 86 -10 Q82 -100 0 -102 Q-82 -100 -86 -10Z" fill="${hairFill}"/>`;
  if (k === "mom") s += `<circle cx="0" cy="-104" r="42" fill="${hairFill}"/><circle cx="-10" cy="-114" r="14" fill="#fff" opacity=".12"/>`;
  s += `<ellipse cx="-69" cy="8" rx="13" ry="20" fill="${C.skinDk}"/><ellipse cx="69" cy="8" rx="13" ry="20" fill="${C.skinDk}"/>`;
  s += `<ellipse cx="0" cy="0" rx="70" ry="84" fill="${G("skin")}"/><ellipse cx="6" cy="64" rx="46" ry="16" fill="${C.skinDk}" opacity=".22"/>`;
  if (k === "hero") s += `<path d="M-78 8 Q-90 -62 -50 -90 Q-10 -114 38 -102 Q88 -88 82 -20 Q83 6 76 20 Q72 -12 62 -30 Q48 -14 30 -40 Q14 -20 -6 -44 Q-22 -22 -42 -40 Q-56 -18 -70 -30 Q-74 -8 -78 8Z" fill="${hairFill}"/>
    <path d="M-34 -96 L-26 -124 L-8 -102Z M8 -106 L26 -128 L36 -100Z M44 -92 L66 -106 L62 -80Z" fill="${hairFill}"/><path d="M-44 -78 Q0 -100 42 -82" stroke="#fff" stroke-opacity=".13" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  if (k === "short") s += `<path d="M-76 2 Q-84 -82 0 -98 Q84 -82 76 2 Q70 -44 30 -50 Q-20 -64 -60 -40 Q-70 -22 -76 2Z" fill="${hairFill}"/>`;
  if (k === "long" || k === "girl2") s += `<path d="M-80 30 Q-88 -78 0 -98 Q88 -78 80 30 Q74 -30 54 -46 Q10 -40 -30 -62 Q-56 -36 -68 -10 Q-76 10 -80 30Z" fill="${hairFill}"/>`;
  if (k === "mom") s += `<path d="M-78 16 Q-88 -74 0 -94 Q88 -74 78 16 Q72 -36 44 -54 Q0 -42 -44 -54 Q-72 -36 -78 16Z" fill="${hairFill}"/><path d="M-50 -74 Q0 -92 50 -74" stroke="#fff" stroke-opacity=".18" stroke-width="7" fill="none"/>`;
  s += brows(o.brows || (eyes === "wide" ? "raised" : "normal"), browC);
  if (o.bags) s += `<ellipse cx="-28" cy="${EY + 20}" rx="16" ry="6.5" fill="#7E5C93" opacity="${o.bags}"/><ellipse cx="28" cy="${EY + 20}" rx="16" ry="6.5" fill="#7E5C93" opacity="${o.bags}"/>`;
  s += `<g class="${id}-eyes">${eye(-28, eyes, gx, gy, `${id}-iris`)}${eye(28, eyes, gx, gy, `${id}-iris`)}</g>`;
  if (o.glasses) s += `<g fill="#fff" fill-opacity=".07" stroke="#20242F" stroke-width="5"><circle cx="-29" cy="${EY}" r="25"/><circle cx="29" cy="${EY}" r="25"/></g><path d="M-5 ${EY - 2} Q0 ${EY - 7} 5 ${EY - 2} M-54 ${EY - 4} L-70 ${EY - 9} M54 ${EY - 4} L70 ${EY - 9}" stroke="#20242F" stroke-width="5" fill="none"/>`;
  s += `<path d="M3 20 Q-6 34 5 38" stroke="${C.skinDk}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  s += mouthSvg(o.mouth || "smile");
  if (o.blush) s += `<ellipse cx="-47" cy="32" rx="15" ry="8" fill="#FF8E8E" opacity=".5"/><ellipse cx="47" cy="32" rx="15" ry="8" fill="#FF8E8E" opacity=".5"/>`;
  if (o.pale) s += `<ellipse cx="0" cy="-34" rx="68" ry="46" fill="#6B5A9C" opacity=".22"/>`;
  if (o.sweat) s += `<g class="${id}-sweat"><path d="M72 -58 Q60 -36 64 -28 Q71 -19 78 -28 Q83 -36 72 -58Z" fill="#9AD8FF"/><ellipse cx="68" cy="-32" rx="3" ry="5" fill="#fff" opacity=".8"/></g>`;
  if (o.earring) s += `<circle cx="-70" cy="30" r="6" fill="${C.yellow}"/><circle cx="70" cy="30" r="6" fill="${C.yellow}"/>`;
  return `<g class="${id}-head">${s}</g>`;
}

// outfits: [sleeve/torso fill, darker trim, pants fill]
const OUTFIT = () => ({
  hero: [G("hood"), C.hoodDk, G("jeans")],
  mom: [G("momTop"), "#46619A", G("jeans")],
  teal: [G("teal"), "#22665D", G("jeans")],
  rose: [G("rose"), "#A2526A", "#3B3F4C"],
  navy: [G("navyTop"), "#2A3352", "#3E3A36"],
});
// full figure, front view. o.armR / o.armL = [targetX, targetY] in figure coords (shoulders at ±112, -778)
export function person(o = {}) {
  const id = o.id || "p", k = o.kind || "hero";
  const ok = o.outfit || (k === "mom" ? "mom" : "hero");
  const [top, trim, pants] = OUTFIT()[ok];
  const hood = ok === "hero";
  const tR = o.armR || [132, -452], tL = o.armL || [-132, -452];
  const [r1, r2] = ik(112, -778, tR[0], tR[1], o.elbowR || "out");
  const [l1, l2] = ik(-112, -778, tL[0], tL[1], o.elbowL || "out");
  const legs = `<path d="M-84 -480 L-6 -480 L-12 -36 L-76 -36Z" fill="${pants}"/><path d="M84 -480 L6 -480 L12 -36 L76 -36Z" fill="${pants}"/>
    <path d="M-6 -480 L6 -480 L4 -300 L-4 -300Z" fill="#000" opacity=".18"/>
    <path d="M-82 -40 Q-86 -4 -62 0 L-12 0 Q-4 -6 -10 -40Z" fill="${G("shoe")}"/><path d="M82 -40 Q86 -4 62 0 L12 0 Q4 -6 10 -40Z" fill="${G("shoe")}"/>
    <path d="M-86 -6 L-8 -6 M86 -6 L8 -6" stroke="#B9B2A6" stroke-width="6"/>`;
  const torso = `<path d="M-108 -792 Q-122 -786 -126 -758 L-116 -500 Q-114 -462 -82 -458 L82 -458 Q114 -462 116 -500 L126 -758 Q122 -786 108 -792 Q60 -810 0 -808 Q-60 -810 -108 -792Z" fill="${top}"/>
    <path d="M-116 -500 L116 -500 L114 -462 Q112 -455 102 -455 L-102 -455 Q-112 -455 -114 -462Z" fill="${trim}"/>
    ${hood ? `<path d="M-72 -620 L72 -620 L88 -514 L-88 -514Z" fill="${trim}" opacity=".5"/><path d="M-72 -620 L-88 -514 M72 -620 L88 -514" stroke="${trim}" stroke-width="6"/>` : ""}
    ${k === "mom" ? `<path d="M-74 -720 Q0 -700 74 -720 L80 -470 L-80 -470Z" fill="${G("apron")}"/><path d="M-74 -720 Q-90 -770 -60 -800 M74 -720 Q90 -770 60 -800" stroke="#E58FA2" stroke-width="10" fill="none"/>` : ""}
    <rect x="-24" y="-846" width="48" height="58" rx="10" fill="${C.skinDk}"/>
    ${hood ? `<path d="M-78 -800 Q-66 -846 0 -842 Q66 -846 78 -800 Q44 -782 0 -784 Q-44 -782 -78 -800Z" fill="${trim}"/>
      <path d="M-18 -788 L-24 -690 M18 -788 L24 -690" stroke="#F4EFE4" stroke-width="7" stroke-linecap="round"/><circle cx="-24" cy="-686" r="6" fill="#D8D1C4"/><circle cx="24" cy="-686" r="6" fill="#D8D1C4"/>`
      : `<path d="M-40 -800 L0 -760 L40 -800" stroke="${trim}" stroke-width="10" fill="none"/>`}
    ${o.backpack ? `<path d="M-92 -790 Q-100 -700 -90 -600 M92 -790 Q100 -700 90 -600" stroke="#2E3346" stroke-width="22" fill="none" stroke-linecap="round"/>` : ""}`;
  const armR = armSvg("R", 112, -778, r1, r2, top, trim, o.propR);
  const armL = armSvg("L", -112, -778, l1, l2, top, trim, o.propL);
  const hd = `<g transform="translate(0 -925)">${head({ ...o, kind: k, id })}</g>`;
  return `<g id="${id}">${o.noLegs ? "" : legs}${o.armsBehind ? armR + armL : ""}${torso}${hd}${o.armsBehind ? "" : armL + armR}</g>`;
}
// back view, for over-the-shoulder shots
export function personBack(o = {}) {
  const id = o.id || "pb";
  return `<g id="${id}">
    <g class="${id}-armL" transform="translate(-112 -778) rotate(${o.armL ?? -12})"><rect x="-27" y="-18" width="54" height="230" rx="27" fill="${G("hood")}"/></g>
    <g class="${id}-armR" transform="translate(112 -778) rotate(${o.armR ?? 12})"><rect x="-27" y="-18" width="54" height="230" rx="27" fill="${G("hood")}"/></g>
    <path d="M-110 -792 Q-124 -786 -128 -758 L-118 -470 L118 -470 L128 -758 Q124 -786 110 -792 Q60 -812 0 -810 Q-60 -812 -110 -792Z" fill="${G("hood")}"/>
    <path d="M-84 -806 Q-102 -700 -44 -652 Q0 -634 44 -652 Q102 -700 84 -806 Q40 -828 0 -826 Q-40 -828 -84 -806Z" fill="${C.hoodDk}"/>
    <path d="M-60 -790 Q-66 -712 -30 -682 Q0 -672 30 -682 Q66 -712 60 -790" fill="none" stroke="#9A6A1E" stroke-width="5" opacity=".6"/>
    <rect x="-26" y="-852" width="52" height="56" rx="10" fill="${C.skinDk}"/>
    <g class="${id}-head" transform="translate(0 -925) rotate(${o.tilt || 0})">
      <ellipse cx="-70" cy="10" rx="13" ry="20" fill="${C.skinDk}"/><ellipse cx="70" cy="10" rx="13" ry="20" fill="${C.skinDk}"/>
      <ellipse cx="0" cy="0" rx="72" ry="86" fill="${G("skin")}"/>
      <path d="M-78 30 Q-92 -70 -40 -98 Q0 -112 40 -98 Q92 -70 78 30 Q66 60 40 64 Q0 70 -40 64 Q-66 60 -78 30Z" fill="${G("hair")}"/>
      <path d="M-30 -96 L-22 -124 L-6 -100Z M10 -104 L28 -126 L36 -98Z" fill="${G("hair")}"/>
      <path d="M-50 -70 Q0 -96 48 -72" stroke="#fff" stroke-opacity=".12" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M-20 -70 L22 -78 M-16 -50 L20 -56" stroke="#fff" stroke-opacity=".07" stroke-width="5"/>
      <path d="M-56 -8 L-66 -6 M56 -8 L66 -6" stroke="#20242F" stroke-width="6"/>
    </g></g>`;
}

// ---------- room pieces ----------
function skyline(x, y, w, h, seed, mode) {
  const r = rng(seed);
  const base = { night: "#16233F", day: "#B7C8D6", morning: "#E8C9A6", dusk: "#4A3D6E" }[mode];
  const lit = mode === "night" ? "#FFD98A" : mode === "dusk" ? "#FFC98A" : "#fff";
  let s = "", cx = x - 10;
  while (cx < x + w) {
    const bw = 50 + r() * 80, bh = h * (0.3 + r() * 0.55), by = y + h - bh;
    s += R(cx, by, bw, bh, base);
    if (mode === "night" || mode === "dusk") for (let wy = by + 14; wy < y + h - 10; wy += 26) for (let wx = cx + 10; wx < cx + bw - 12; wx += 20) if (r() > 0.62) s += R(wx, wy, 9, 12, lit, 1, `opacity="${f1(0.55 + r() * 0.45)}"`);
    if (mode === "day") s += R(cx + 8, by + 12, bw - 16, 6, "#fff", 0, 'opacity=".4"');
    cx += bw + 6;
  }
  return s;
}
export function windowBox(x, y, w, h, mode, seed = 3) {
  const sky = { night: "winNight", day: "winDay", morning: "winMorning", dusk: "winDusk" }[mode];
  const frame = mode === "night" ? "#4A5880" : "#F7F4EE";
  const cid = gid(`win${seed}`);
  return `<clipPath id="${cid}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>
    ${R(x - 16, y - 16, w + 32, h + 32, frame, 6)}
    <g clip-path="url(#${cid})">${R(x, y, w, h, G(sky))}
      ${mode === "night" ? `<circle cx="${x + w * 0.78}" cy="${y + h * 0.2}" r="${w * 0.07}" fill="#F4F1DE"/>${glow(x + w * 0.78, y + h * 0.2, w * 0.2, "lampGlow", 0.35)}` : ""}
      ${mode === "morning" ? glow(x + w * 0.3, y + h * 0.35, w * 0.6, "sunGlow", 0.9) : ""}
      ${skyline(x, y + h * 0.35, w, h * 0.65, seed, mode)}</g>
    ${R(x + w / 2 - 7, y, 14, h, frame)}${R(x, y + h * 0.42, w, 12, frame)}
    ${R(x - 26, y + h + 10, w + 52, 22, frame, 4)}`;
}
export function clock(x, y, r, h, m, dark = false) {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  const hand = (a, l, w) => `<path d="M${x} ${y} L${f1(x + Math.sin((a * Math.PI) / 180) * l)} ${f1(y - Math.cos((a * Math.PI) / 180) * l)}" stroke="${dark ? "#E9E4DA" : "#2A2D36"}" stroke-width="${w}" stroke-linecap="round"/>`;
  return `<circle cx="${x}" cy="${y}" r="${r + 7}" fill="${dark ? "#5A6584" : "#3A3F4D"}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${dark ? "#3A4566" : "#F8F6F1"}"/>
    ${[...Array(12)].map((_, i) => { const a = (i * 30 * Math.PI) / 180; return `<circle cx="${f1(x + Math.sin(a) * r * 0.8)}" cy="${f1(y - Math.cos(a) * r * 0.8)}" r="${i % 3 ? 2 : 3.5}" fill="${dark ? "#AEB6CC" : "#8A8F9A"}"/>`; }).join("")}
    ${hand(ha, r * 0.5, 6)}${hand(ma, r * 0.72, 4)}<circle cx="${x}" cy="${y}" r="5" fill="${C.red}"/>`;
}
// wall calendar; xs = number of crossed-out days starting at day 4 of December
export function calendar(x, y, w, xs = 0, o = {}) {
  const cw = w / 7, hh = Math.max(46, cw * 0.42), h = hh + cw * 5.25;
  let s = `<g ${o.id ? `id="${o.id}"` : ""}>${R(x + 4, y + 8, w, h, "#000", 6, 'opacity=".18"')}${R(x, y, w, h, G("paper"), 6)}${R(x, y, w, hh, C.red, 6)}${R(x, y + hh - 16, w, 16, C.red)}
    ${T(x + w / 2, y + hh * 0.72, o.title || "ธ.ค. 2026", { size: Math.max(16, hh * 0.6), weight: 700 })}`;
  for (let d = 1; d <= 31; d++) {
    const i = d + 1, cx = x + (i % 7) * cw + cw / 2, cy = y + hh + cw * 0.72 + Math.floor(i / 7) * cw;
    const hi = o.hi === d;
    if (hi) s += `<circle cx="${cx}" cy="${cy - cw * 0.12}" r="${cw * 0.4}" fill="none" stroke="${C.red}" stroke-width="${Math.max(2, cw * 0.07)}"/>`;
    s += T(cx, cy, d, { size: cw * 0.36, weight: 600, fill: "#5A5F6B" });
    if (d >= 4 && d < 4 + xs) s += `<path d="M${cx - cw * 0.3} ${cy - cw * 0.42} L${cx + cw * 0.3} ${cy + cw * 0.18} M${cx + cw * 0.3} ${cy - cw * 0.42} L${cx - cw * 0.3} ${cy + cw * 0.18}" stroke="${C.red}" stroke-width="${Math.max(2.5, cw * 0.09)}" stroke-linecap="round"/>`;
  }
  return s + "</g>";
}
function books(x, y, n, seed, maxH = 120) {
  const r = rng(seed), cols = ["#E5484D", "#4F7CC4", "#F6CF45", "#3FA597", "#8B5BD6", "#E58A3C", "#2E3A55", "#C9C2B4"];
  let s = "", cx = x;
  for (let i = 0; i < n; i++) { const w = 18 + r() * 22, h = maxH * (0.65 + r() * 0.35); s += R(cx, y - h, w, h, cols[Math.floor(r() * cols.length)], 3) + R(cx + 4, y - h + 14, w - 8, 5, "#fff", 0, 'opacity=".35"'); cx += w + 3; }
  return s;
}
const bookStack = (x, y, n, seed) => { const r = rng(seed), cols = ["#E5484D", "#4F7CC4", "#3FA597", "#8B5BD6", "#F6CF45"]; let s = ""; for (let i = 0; i < n; i++) { const w = 190 - r() * 40, o = (r() - 0.5) * 20; s += R(x - w / 2 + o, y - (i + 1) * 30, w, 28, cols[i % cols.length], 4) + R(x - w / 2 + o + 6, y - (i + 1) * 30 + 4, w - 12, 6, "#fff", 2, 'opacity=".55"'); } return s; };
const lampDesk = (x, y, on = true, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="62" ry="14" fill="#2F3442"/><path d="M0 -6 L-40 -170 L50 -250" stroke="#3A4052" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M20 -290 L120 -230 L80 -170 L-10 -240Z" fill="#3E4A6B"/>${on ? `<path d="M80 -170 L-10 -240 L-40 -200 L60 -150Z" fill="#FFE7A8" opacity=".9"/>` : ""}</g>`;
const mug = (x, y, c = "#F4EFE4") => `<g>${R(x - 30, y - 70, 60, 70, c, 10)}<path d="M${x + 28} ${y - 56} Q${x + 56} ${y - 50} ${x + 28} ${y - 20}" stroke="${c}" stroke-width="10" fill="none"/>${R(x - 24, y - 66, 48, 8, "#7A4E33", 3)}</g>`;
export const padlock = (x, y, s = 1, id = "") => `<g ${id ? `id="${id}"` : ""} transform="translate(${x} ${y}) scale(${s})"><path d="M-22 -10 L-22 -34 Q-22 -60 0 -60 Q22 -60 22 -34 L22 -10" stroke="#B9BFCB" stroke-width="10" fill="none"/>${R(-34, -14, 68, 56, "#F0B83C", 10)}<circle cx="0" cy="8" r="8" fill="#7A5A14"/>${R(-3, 10, 6, 16, "#7A5A14", 2)}</g>`;
// a phone lying on a desk, screen up, seen at an angle
export const deskPhone = (x, y, id, lit = true) => `<g id="${id}" transform="translate(${x} ${y})"><path d="M-86 -10 L70 -10 L96 30 L-70 30Z" fill="#14161D"/><path d="M-78 -6 L64 -6 L86 26 L-64 26Z" fill="${lit ? "#7FC6F2" : "#1E222C"}"/>
  ${lit ? `<path d="M-60 0 L20 0 L26 8 L-54 8Z M-50 12 L40 12 L46 20 L-44 20Z" fill="#fff" opacity=".75"/>${glow(0, 0, 200, "screenGlow", 0.9)}` : ""}</g>`;
export const badge = (x, y, n, r = 34, id = "") => `<g ${id ? `id="${id}"` : ""} transform="translate(${x} ${y})"><circle r="${r}" fill="${C.red}"/><circle r="${r}" fill="none" stroke="#fff" stroke-width="${r * 0.14}"/>${T(0, r * 0.36, n, { size: r * (String(n).length > 2 ? 0.72 : 1.0), weight: 800 })}</g>`;

// desk seen from behind the hero (over-the-shoulder), window centred
export function deskView(mode, o = {}) {
  const n7 = mode === "night7";
  return `${R(0, 0, 1080, 1920, G(n7 ? "wallNight7" : "wallNight"))}
    ${windowBox(220, 420, 640, 560, "night", 11)}
    <path d="M150 380 Q170 700 140 1040 L210 1040 Q230 700 200 380Z" fill="#3B4975" opacity=".9"/><path d="M930 380 Q910 700 940 1040 L870 1040 Q850 700 880 380Z" fill="#3B4975" opacity=".9"/>
    ${R(120, 370, 840, 16, "#4F5C84", 8)}
    ${clock(880, 250, 52, o.clock?.[0] ?? 3, o.clock?.[1] ?? 0, true)}
    ${calendar(110, 190, 190, o.xs || 0)}
    <path d="M40 1200 L1040 1200 L1080 1290 L0 1290Z" fill="${G("deskTop")}"/>${R(0, 1290, 1080, 630, G("wood"))}${R(0, 1290, 1080, 14, "#000", 0, 'opacity=".18"')}
    ${R(700, 1360, 300, 150, G("woodDk"), 8)}${R(810, 1420, 80, 16, "#D9C9A8", 8)}${o.lock ? padlock(850, 1478, 0.9) : ""}
    ${bookStack(200, 1236, 4, 5)}
    <path d="M410 1232 L540 1214 L670 1232 L660 1262 L540 1248 L420 1262Z" fill="#FAF6EE"/><path d="M540 1214 L540 1248" stroke="#D5CBB9" stroke-width="3"/>
    ${lampDesk(930, 1222, true, 0.95)}${glow(820, 1060, 430, "lampGlow", n7 ? 0.45 : 0.85)}
    ${n7 ? `${glow(850, 1430, 320, "redGlow", 0.9)}<path d="M700 1360 L1000 1360 M700 1510 L1000 1510" stroke="#FF5A6A" stroke-width="5" opacity=".9"/>` : ""}`;
}

// hero at his desk facing the camera; the desk front hides his legs
export function studyRoom(mode, o = {}) {
  const wall = { night: "wallNight", day: "wallDay", day3: "wallDay3" }[mode];
  const dark = mode === "night";
  return `<g id="${o.bgId || ""}">${R(0, 0, 1080, 1920, G(wall))}
    ${windowBox(70, 360, 340, 470, dark ? "night" : "day", 21)}
    <path d="M440 330 Q455 600 430 880 L470 880 Q490 600 480 330Z" fill="${dark ? "#3B4975" : "#9BB7C9"}" opacity=".85"/>
    ${R(660, 520, 360, 16, dark ? "#4B5679" : "#B89474", 4)}${books(676, 520, 9, 7, 110)}
    <g transform="translate(965 520)"><path d="M-18 0 L18 0 L14 -40 L-14 -40Z" fill="#C98A5A"/><path d="M0 -40 Q-30 -80 -10 -100 Q0 -70 0 -40 Q10 -90 34 -96 Q20 -60 0 -40" fill="#4FA36A"/></g>
    ${R(700, 600, 250, 310, dark ? "#2A3352" : "#FFFFFF", 6, dark ? "" : 'opacity=".92"')}${R(724, 624, 202, 140, dark ? "#3E4A6B" : C.mint, 4)}
    ${T(825, 716, "FINAL", { size: 64, weight: 900, fill: dark ? "#9FB0D6" : "#10141C" })}${T(825, 820, "WEEK", { size: 44, weight: 800, fill: dark ? "#9FB0D6" : "#3A3F4D" })}${T(825, 876, "สู้ ๆ", { size: 34, weight: 700, fill: C.red })}
    ${calendar(480, 290, 168, o.xs || 0)}
    ${clock(890, 300, 46, o.clock?.[0] ?? 9, o.clock?.[1] ?? 0, dark)}
    ${dark ? glow(250, 1150, 520, "lampGlow", 0.7) : glow(240, 600, 700, "sunGlow", 0.35)}</g>
    ${o.hero || ""}
    <path d="M0 1268 L1080 1268 L1080 1330 L0 1330Z" fill="${G("deskTop")}"/>${R(0, 1330, 1080, 590, G("wood"))}${R(0, 1330, 1080, 14, "#000", 0, 'opacity=".18"')}
    ${R(640, 1410, 340, 170, G("woodDk"), 8)}${R(770, 1478, 80, 16, "#D9C9A8", 8)}${o.lock ? padlock(810, 1540, 0.95) : ""}
    ${lampDesk(150, 1292, dark || mode === "day3", 1.05)}
    ${bookStack(900, 1296, mode === "day3" ? 6 : 3, 9)}
    ${mug(330, 1300, mode === "day3" ? "#E9E3D6" : "#F4EFE4")}
    ${mode === "day3" ? `<circle cx="420" cy="1286" r="22" fill="#F7F3EA"/><circle cx="460" cy="1294" r="16" fill="#ECE6DA"/><circle cx="600" cy="1290" r="20" fill="#F2EDE2"/>${mug(250, 1302, "#C9D4E2")}` : ""}
    ${o.front || ""}`;
}
// an open book on the desk, in front of the hero
export const openBook = (x, y, w = 300) => `<path d="M${x - w / 2} ${y} L${x} ${y - 22} L${x + w / 2} ${y} L${x + w / 2 - 10} ${y + 40} L${x} ${y + 20} L${x - w / 2 + 10} ${y + 40}Z" fill="#FBF8F1"/><path d="M${x} ${y - 22} L${x} ${y + 20}" stroke="#D5CBB9" stroke-width="3"/>
  ${[0, 1, 2].map((i) => `<path d="M${x - w / 2 + 24} ${y - 2 + i * 12 - (i * 4)} L${x - 20} ${y - 18 + i * 12}" stroke="#C9D0DC" stroke-width="3"/><path d="M${x + 20} ${y - 18 + i * 12} L${x + w / 2 - 24} ${y - 2 + i * 12 - i * 4}" stroke="#C9D0DC" stroke-width="3"/>`).join("")}`;

export function bedroom(o = {}) {
  return `${R(0, 0, 1080, 1920, G("wallNight7"))}
    ${windowBox(640, 380, 340, 420, "night", 31)}
    ${clock(260, 330, 50, 3, 0, true)}
    ${R(40, 1000, 90, 520, G("woodDk"), 14)}
    ${R(60, 1300, 1020, 150, "#E8E3DA", 18)}${R(60, 1430, 1020, 120, G("woodDk"))}
    <path d="M120 1218 Q110 1300 150 1318 L390 1318 Q420 1290 400 1218 Q380 1196 260 1198 Q140 1196 120 1218Z" fill="#F4F0E8"/>
    ${o.hero || ""}
    <path d="M330 1252 Q560 1196 820 1222 Q1010 1236 1080 1250 L1080 1450 L300 1450 Q280 1330 330 1252Z" fill="${G("blanket")}"/>
    <path d="M420 1290 Q600 1262 760 1300 M520 1360 Q700 1330 900 1372" stroke="#2B3F70" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>
    ${R(0, 1550, 1080, 370, G("floorNight"))}`;
}

export function library(o = {}) {
  const r = rng(41);
  let shelves = "";
  for (const sx of [-20, 360, 740]) {
    shelves += R(sx, 160, 360, 1120, G("woodDk"), 6);
    for (let y = 300; y < 1260; y += 170) shelves += R(sx + 14, y - 136, 332, 136, "#3E2B1F") + books(sx + 20, y, 11 + Math.floor(r() * 3), 50 + y + sx, 124) + R(sx + 10, y, 340, 16, G("wood"), 3);
  }
  return `<g id="${o.bgId || ""}">${R(0, 0, 1080, 1920, G("wallLib"))}${shelves}
    <rect width="1080" height="1300" fill="#D5E2EA" opacity=".25"/>
    ${R(380, 92, 320, 70, "#2E3A55", 10)}${T(540, 140, "เงียบ · QUIET", { size: 34, weight: 700, fill: "#E8EEF2" })}
    ${o.extras || ""}</g>
    ${o.hero || ""}
    <path d="M0 1258 L1080 1258 L1080 1320 L0 1320Z" fill="${G("deskTop")}"/>${R(0, 1320, 1080, 600, G("wood"))}${R(0, 1320, 1080, 14, "#000", 0, 'opacity=".18"')}
    <g transform="translate(160 1290)"><ellipse rx="56" ry="12" fill="#B08A3A"/>${R(-6, -110, 12, 110, "#B08A3A")}<path d="M-90 -110 Q0 -170 90 -110Z" fill="#2E7D55"/>${glow(0, -60, 220, "lampGlow", 0.6)}</g>
    <g transform="translate(930 1290)"><ellipse rx="56" ry="12" fill="#B08A3A"/>${R(-6, -110, 12, 110, "#B08A3A")}<path d="M-90 -110 Q0 -170 90 -110Z" fill="#2E7D55"/>${glow(0, -60, 220, "lampGlow", 0.6)}</g>
    ${bookStack(760, 1296, 3, 14)}${o.front || ""}`;
}

// exam hall: whiteboard, rows of empty desks, door on the right
export function examHall(o = {}) {
  const desk = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${R(-70, -150, 140, 120, "#9AA3B5", 14)}${R(-64, -144, 128, 30, "#B6BECD", 10)}${R(-58, -30, 10, 110, "#6E7688")}${R(48, -30, 10, 110, "#6E7688")}
    <path d="M-120 -40 L120 -40 L104 0 L-104 0Z" fill="#D9B48A"/>${R(-104, 0, 208, 14, "#B48D63")}${R(-96, 14, 10, 120, "#6E7688")}${R(86, 14, 10, 120, "#6E7688")}</g>`;
  let rows = "";
  [[1620, 1.25], [1420, 1.0], [1260, 0.82], [1140, 0.68]].reverse().forEach(([y, s], ri) => {
    const n = 4, gap = 260 * s, x0 = 540 - ((n - 1) * gap) / 2 - 60 * (3 - ri) * 0;
    for (let i = 0; i < n; i++) rows += desk(x0 + i * gap, y, s);
  });
  return `${R(0, 0, 1080, 1920, G("wallHall"))}${R(0, 1060, 1080, 860, G("floorHall"))}${R(0, 1052, 1080, 14, "#B8AE9E")}
    ${windowBox(60, 380, 230, 520, "morning", 51)}
    <path d="M60 380 L290 380 L700 1920 L180 1920Z" fill="#FFF3D6" opacity=".22"/>
    ${R(330, 230, 560, 330, "#3B4A42", 10)}${R(344, 244, 532, 302, "#F4F6F2", 6)}
    ${T(610, 330, "สอบไฟนอล", { size: 62, weight: 800, fill: "#2A3A6E" })}${T(610, 400, "ENG MATH 2", { size: 40, weight: 700, fill: "#2A3A6E" })}
    ${T(610, 480, "พฤหัส 10 ธ.ค. · 09:00", { size: 38, weight: 700, fill: C.red })}<path d="M450 494 L770 494" stroke="${C.red}" stroke-width="4"/>
    ${clock(960, 300, 46, 8, 45)}
    ${rows}
    ${R(880, 640, 200, 430, "#7C563A", 6)}${R(896, 656, 184, 414, "#F7E9C8")}<path d="M896 656 L1000 690 L1000 1100 L896 1070Z" fill="${G("wood")}"/>
    ${o.hero || ""}`;
}

// a big hand holding a phone (insert shot); screen = svg drawn in the 444x924 screen box at (318, 398)
export function handPhone(screen, o = {}) {
  const cid = gid("scr");
  return `<g id="${o.id || ""}">
    <path d="M500 1920 L520 1250 Q540 760 700 720 L860 730 Q930 760 930 900 L920 1300 Q900 1500 880 1920Z" fill="${G("skin")}"/>
    ${R(300, 380, 480, 960, G("phone"), 60)}${R(312, 392, 456, 936, "#0B0C10", 52)}
    <clipPath id="${cid}"><rect x="318" y="398" width="444" height="924" rx="46"/></clipPath>
    <g clip-path="url(#${cid})">${R(318, 398, 444, 924, "#0B0C10")}${screen}</g>
    ${R(470, 410, 140, 30, "#000", 15)}
    ${[0, 1, 2, 3].map((i) => `<rect x="${740 + i * 6}" y="${760 + i * 120}" width="170" height="92" rx="46" fill="${G("skin")}"/><ellipse cx="${880 + i * 6}" cy="${806 + i * 120}" rx="22" ry="30" fill="#F9DEC7" opacity=".5"/>`).join("")}
    <path d="M300 1250 Q230 1180 250 1060 Q262 990 320 1000 Q350 1010 350 1080 L350 1280Z" fill="${G("skin")}"/><ellipse cx="300" cy="1050" rx="26" ry="36" fill="#F9DEC7" opacity=".45"/>
  </g>`;
}
