// ถ้าประเทศไทยใช้ไฟฟ้าแบบไร้สาย — shared SVG drawing (storyboard + video).
// Builds on the บางดูไบ scene kit (Asok street, vehicles, flat-cartoon people) so the series looks the same.
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
export { placeChar, txt, asokBg, vehicle, stall, timeBadge, esc } from "../../bang-dubai/compositions/components/kit.mjs";
export { presets } from "../../shared/flat-people/index.mjs";
import { txt } from "../../bang-dubai/compositions/components/kit.mjs";

export const proj = join(dirname(fileURLToPath(import.meta.url)), "..");
export const repo = join(proj, "..");
export const f1 = (n) => +n.toFixed(1);

// Chapter badge matching บางดูไบ / ทิปแบบอเมริกา style, with signal bars or alert icon.
export function signalBadge(bars, title, sub = "", { x = 540, y = 205, alert = false, fup = false } = {}) {
  const stroke = alert ? "#e63946" : fup ? "#ff9f1c" : "#d8a64a";
  const titleFill = alert ? "#ff6b6b" : fup ? "#ffbe55" : "#ffd166";
  const barCols = [0, 1, 2, 3].map((i) => {
    const h = 18 + i * 13;
    const on = i < bars;
    const col = on ? (bars <= 1 ? "#ff6b6b" : "#5ad0ff") : "#4a3a28";
    return `<rect x="${-262 + i * 20}" y="${18 - h}" width="13" height="${h}" rx="3" fill="${col}"/>`;
  }).join("");
  const icon = alert
    ? `<g transform="translate(-232 -12)"><polygon points="0,-32 30,22 -30,22" fill="#e63946" stroke="#fff" stroke-width="3"/><text x="0" y="14" text-anchor="middle" font-family="Kanit, sans-serif" font-weight="900" font-size="30" fill="#fff">!</text></g>`
    : barCols;

  const titleSize = [...String(title)].length > 16 ? 40 : 50;
  return `<g class="signal-badge" transform="translate(${x} ${y})" filter="url(#tbShadow)">
    <rect x="-340" y="-92" width="680" height="184" rx="34" fill="#1a1208" stroke="${stroke}" stroke-width="6"/>
    <rect x="-326" y="-80" width="652" height="10" rx="4" fill="${stroke}" opacity=".4"/>
    ${icon}
    ${txt(44, -6, title, { size: titleSize, weight: 900, fill: titleFill })}
    ${sub ? txt(44, 52, sub, { size: 34, weight: 700, fill: "#f7efe2" }) : ""}
  </g>`;
}

// Top-right status pill (like tipCounter).
export function powerPill(label, value, { x = 880, y = 410, color = "#5ad0ff" } = {}) {
  return `<g class="power-pill" transform="translate(${x} ${y})" filter="url(#tbShadow)">
    <rect x="-165" y="-48" width="330" height="96" rx="22" fill="#121824" stroke="${color}" stroke-width="4"/>
    ${txt(0, -10, label, { size: 24, weight: 700, fill: "#b8cce0" })}
    ${txt(0, 32, value, { size: 38, weight: 900, fill: color })}
  </g>`;
}

export function bubble(x, y, text, { w = 440, size = 34, tail = "left", fill = "#fffaf2" } = {}) {
  const h = size * 2.3;
  const t = tail === "left" ? `M${-w / 2 + 50} ${h / 2 - 4} L${-w / 2 + 20} ${h / 2 + 46} L${-w / 2 + 100} ${h / 2 - 4} Z`
    : tail === "right" ? `M${w / 2 - 50} ${h / 2 - 4} L${w / 2 - 20} ${h / 2 + 46} L${w / 2 - 100} ${h / 2 - 4} Z`
    : `M-30 ${h / 2 - 4} L0 ${h / 2 + 46} L30 ${h / 2 - 4} Z`;
  return `<g transform="translate(${x} ${y})" filter="url(#tbShadow)">
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="#1a1208" stroke-width="5"/>
    <path d="${t}" fill="${fill}" stroke="#1a1208" stroke-width="5" stroke-linejoin="round"/>
    <rect x="${-w / 2 + 40}" y="${h / 2 - 12}" width="${w - 80}" height="10" fill="${fill}"/>
    ${txt(0, size * 0.36, text, { size, weight: 800, fill: "#1a1208" })}
  </g>`;
}

export const comic = (x, y, s, size = 86, fill = "#ffd166", rot = -6) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">${txt(0, 0, s, { size, weight: 900, fill, stroke: "#1a1208", sw: size / 6.5 })}</g>`;

export const heading = (lines, { y = 210, size = 84, fill = "#ffffff" } = {}) =>
  lines.map((l, i) => txt(540, y + i * size * 1.15, l, { size, weight: 900, fill, stroke: "#1a1208", sw: size / 6 })).join("");

export const bolt = (x, y, s = 1, fill = "#ffd166", rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <polygon points="10,-52 -26,4 2,4 -12,52 28,-6 -2,-6" fill="${fill}"/>
  </g>`;

export function staticHair(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <!-- back spiky static-hair silhouette -->
    <path d="M-54 34 L-86 14 L-58 4 L-92 -28 L-48 -24 L-72 -68 L-30 -44 L-36 -94 L-6 -54 L8 -102 L22 -54 L52 -90 L42 -42 L82 -62 L54 -22 L94 -22 L58 6 L84 22 L48 34 Q0 8 -54 34 Z" fill="#1b1410"/>
    <!-- inner warm highlight tufts -->
    <path d="M-40 20 L-62 -10 L-34 -10 L-44 -48 L-16 -28 L-12 -68 L4 -32 L26 -62 L24 -26 L56 -38 L36 -6 L62 6 L34 20 Q0 4 -40 20 Z" fill="#352820" opacity=".85"/>
    <!-- tiny electric sparks at tips -->
    <polygon points="-76,-38 -86,-22 -76,-22 -82,-8 -68,-26 -78,-26" fill="#ffd166"/>
    <polygon points="74,-44 64,-28 74,-28 68,-14 82,-32 72,-32" fill="#ffd166"/>
    <circle cx="8" cy="-108" r="4.5" fill="#ffd166"/>
    <circle cx="-40" cy="-98" r="3.5" fill="#5ad0ff"/>
    <circle cx="56" cy="-94" r="3.5" fill="#5ad0ff"/>
  </g>`;
}

export function energyWaves(x, y, r = 180, color = "#5ad0ff", count = 3) {
  return [...Array(count)].map((_, i) => {
    const rr = r * ((i + 1) / count);
    const op = (0.55 - i * 0.14).toFixed(2);
    return `<circle cx="${x}" cy="${y}" r="${rr}" fill="none" stroke="${color}" stroke-width="5" stroke-dasharray="18 14" opacity="${op}"/>`;
  }).join("");
}

export function wirelessTower(x, y, s = 1, color = "#5ad0ff", { h = 240 } = {}) {
  const bw = +(45 * (h / 240)).toFixed(1);
  const bars = [0.2, 0.44, 0.71, 0.88].filter((f) => f * h < h - 14).map((f) => {
    const yy = +(f * h).toFixed(1), hw = +(14 + (bw - 14) * f).toFixed(1);
    return `M${-hw} ${yy} L${hw} ${yy}`;
  }).join(" ");
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M${-bw} ${h} L-14 0 L14 0 L${bw} ${h} Z" fill="#2c3545"/>
    <path d="${bars}" stroke="#5a6a80" stroke-width="6"/>
    <rect x="-24" y="-14" width="48" height="22" rx="6" fill="#4a5a70"/>
    ${energyWaves(0, -42, 160, color, 3)}
    <circle cx="0" cy="-42" r="26" fill="${color}" stroke="#ffffff" stroke-width="5"/>
    <circle cx="0" cy="-42" r="12" fill="#ffffff"/>
  </g>`;
}

// Props & appliances ------------------------------------------------------------------
export function riceCooker(x, y, s = 1, { steaming = true } = {}) {
  const statusColor = steaming ? "#4ea868" : "#c47a5a";
  const subLight = steaming ? "#f0a854" : "#6e6259";
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <!-- soft ground shadow & rubber feet -->
    <ellipse cx="0" cy="52" rx="66" ry="13" fill="#1a1208" opacity=".2"/>
    <rect x="-44" y="38" width="20" height="12" rx="5" fill="#4a3b32"/>
    <rect x="24" y="38" width="20" height="12" rx="5" fill="#4a3b32"/>
    <!-- side ear handles -->
    <path d="M-56 -6 L-72 -6 Q-78 -6 -78 2 L-78 8 Q-78 16 -70 16 L-54 16 Z" fill="#5c493d"/>
    <path d="M56 -6 L72 -6 Q78 -6 78 2 L78 8 Q78 16 70 16 L54 16 Z" fill="#4a3a30"/>
    <!-- lower base collar -->
    <path d="M-53 28 L53 28 L48 44 Q0 49 -48 44 Z" fill="#c9beb0"/>
    <!-- main ceramic-cream body with 3D shading & highlight -->
    <rect x="-58" y="-24" width="116" height="58" rx="16" fill="#f5eee2"/>
    <path d="M22 -22 L42 -22 Q56 -22 56 -8 L56 18 Q56 32 42 32 L22 32 Z" fill="#e2d6c3"/>
    <rect x="-46" y="-16" width="10" height="40" rx="5" fill="#ffffff" opacity=".6"/>
    <!-- subtle natural warm accent band -->
    <path d="M-56 -4 L56 -4" stroke="#d8cbb8" stroke-width="3"/>
    <!-- metallic rim ring -->
    <rect x="-61" y="-27" width="122" height="9" rx="4.5" fill="#b8aea0"/>
    <line x1="-48" y1="-23" x2="12" y2="-23" stroke="#ece6dc" stroke-width="2" stroke-linecap="round"/>
    <!-- domed lid with shading & steam vent -->
    <path d="M-57 -26 Q0 -58 57 -26 Z" fill="#dfd7cb"/>
    <path d="M10 -41 Q40 -37 55 -26 L16 -26 Z" fill="#c8bfb2"/>
    <path d="M-42 -29 Q-22 -44 0 -45" fill="none" stroke="#f7f3ec" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>
    <!-- steam vent module & top bridge handle -->
    <ellipse cx="22" cy="-38" rx="11" ry="4.5" fill="#a89e90"/>
    <circle cx="20" cy="-38" r="1.8" fill="#5c493d"/><circle cx="25" cy="-38" r="1.8" fill="#5c493d"/>
    <path d="M-24 -39 Q-24 -52 -12 -52 L12 -52 Q24 -52 24 -39" fill="none" stroke="#7a5c48" stroke-width="5.5" stroke-linecap="round"/>
    <!-- lid release button -->
    <rect x="-11" y="-31" width="22" height="9" rx="4.5" fill="#c87a55"/>
    <!-- front control panel -->
    <rect x="-27" y="-12" width="54" height="38" rx="9" fill="#e5dac8"/>
    <rect x="-22" y="-7" width="44" height="17" rx="5" fill="#3b3028"/>
    <circle cx="-10" cy="1.5" r="4.5" fill="${statusColor}"/>
    <circle cx="10" cy="1.5" r="4.5" fill="${subLight}"/>
    <!-- cook switch lever -->
    <rect x="-13" y="14" width="26" height="8" rx="4" fill="#c86d4c"/>
    ${steaming ? `<g fill="none" stroke="#ffffff" stroke-linecap="round">
      <path d="M18 -52 Q8 -76 22 -96 Q32 -110 20 -124" stroke-width="6" opacity=".82"/>
      <path d="M-6 -56 Q-20 -80 -6 -100" stroke-width="5" opacity=".68"/>
      <path d="M36 -48 Q48 -70 36 -90" stroke-width="4.5" opacity=".58"/>
    </g>` : ""}
  </g>`;
}

export function fan(x, y, s = 1, { slow = false } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="140" rx="54" ry="14" fill="#2a3a4a"/>
    <rect x="-10" y="20" width="20" height="120" fill="#c9d3da"/>
    <circle cx="0" cy="0" r="68" fill="#e9f4f8" opacity=".45" stroke="#5a6a7a" stroke-width="6"/>
    <g fill="${slow ? "#9aa4aa" : "#5ad0ff"}">
      <ellipse cx="0" cy="-28" rx="14" ry="26"/>
      <ellipse cx="24" cy="16" rx="24" ry="14" transform="rotate(28 24 16)"/>
      <ellipse cx="-24" cy="16" rx="24" ry="14" transform="rotate(-28 -24 16)"/>
    </g>
    <circle cx="0" cy="0" r="14" fill="#2a3a4a"/>
  </g>`;
}

export function phone(x, y, s = 1, rot = 0, inner = "") {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <rect x="-110" y="-200" width="220" height="400" rx="34" fill="#1c1c22"/>
    <rect x="-96" y="-180" width="192" height="360" rx="22" fill="#fbf8f2"/>${inner}
  </g>`;
}

export function dishAntenna(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <!-- mounting base plate & bolts -->
    <ellipse cx="0" cy="138" rx="36" ry="9" fill="#1a1208" opacity=".2"/>
    <rect x="-28" y="122" width="56" height="16" rx="6" fill="#46525e"/>
    <circle cx="-16" cy="130" r="3" fill="#aeb8c2"/><circle cx="16" cy="130" r="3" fill="#aeb8c2"/>
    <!-- heavy-duty mast pole with cylindrical shading -->
    <rect x="-13" y="16" width="26" height="108" rx="4" fill="#6d7b88"/>
    <rect x="2" y="18" width="9" height="104" fill="#515e6b"/>
    <rect x="-9" y="18" width="5" height="104" fill="#8fa0af" opacity=".7"/>
    <!-- power cable coiling down the mast -->
    <path d="M-10 -2 Q-28 28 -13 54 Q4 80 -13 108" fill="none" stroke="#363d47" stroke-width="4.5" stroke-linecap="round"/>
    <!-- rear elevation bracket & pivot joint -->
    <path d="M-4 22 L34 -12 L42 12 L8 32 Z" fill="#46525e"/>
    <circle cx="0" cy="20" r="15" fill="#515e6b"/>
    <circle cx="0" cy="20" r="6" fill="#aeb8c2"/>
    <!-- rear convex shell of parabolic dish (tilted toward left house) -->
    <g transform="translate(-8 -22) rotate(-24)">
      <path d="M0 -82 C 62 -82, 78 82, 0 82 Z" fill="#9aa6b2"/>
      <path d="M12 -64 C 54 -52, 54 52, 12 64" fill="none" stroke="#7c8894" stroke-width="4"/>
      <line x1="18" y1="-34" x2="48" y2="-22" stroke="#7c8894" stroke-width="4" stroke-linecap="round"/>
      <line x1="18" y1="34" x2="48" y2="22" stroke="#7c8894" stroke-width="4" stroke-linecap="round"/>
      <!-- outer rim & concave reflector face -->
      <ellipse cx="-4" cy="0" rx="46" ry="82" fill="#e6ecf0"/>
      <ellipse cx="-6" cy="0" rx="39" ry="73" fill="#cfd8e0" stroke="#9aa6b2" stroke-width="2.5"/>
      <!-- inner concave shading & specular highlight -->
      <path d="M-6 -71 C 28 -71, 36 71, -6 71 C 14 50, 16 -50, -6 -71 Z" fill="#b4c0ca" opacity=".75"/>
      <path d="M-18 -64 C -38 -42, -40 18, -24 52" fill="none" stroke="#f7fafc" stroke-width="6" stroke-linecap="round" opacity=".8"/>
      <!-- parabolic contour rings & crosshairs -->
      <ellipse cx="-8" cy="0" rx="22" ry="42" fill="none" stroke="#9aa6b2" stroke-width="2" stroke-dasharray="10 6"/>
      <line x1="-8" y1="-72" x2="-8" y2="72" stroke="#9aa6b2" stroke-width="2" opacity=".6"/>
      <line x1="-44" y1="0" x2="31" y2="0" stroke="#9aa6b2" stroke-width="2" opacity=".6"/>
      <!-- central hub -->
      <ellipse cx="-6" cy="0" rx="10" ry="16" fill="#515e6b"/>
      <ellipse cx="-8" cy="0" rx="4" ry="7" fill="#aeb8c2"/>
    </g>
    <!-- tripod feed-horn support struts converging to focal point (-52, -44) -->
    <line x1="-36" y1="-88" x2="-52" y2="-44" stroke="#46525e" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="14" y1="38" x2="-52" y2="-44" stroke="#46525e" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="-6" y1="-22" x2="-52" y2="-44" stroke="#5a6775" stroke-width="5.5" stroke-linecap="round"/>
    <!-- LNB receiver head & glowing power-collector ring -->
    <circle cx="-54" cy="-45" r="22" fill="none" stroke="#ff6b6b" stroke-width="3" stroke-dasharray="7 5" opacity=".85"/>
    <g transform="translate(-52 -44) rotate(-24)">
      <rect x="-14" y="-11" width="24" height="22" rx="6" fill="#38424d"/>
      <ellipse cx="-14" cy="0" rx="6" ry="11" fill="#e63946"/>
      <circle cx="-15" cy="0" r="4" fill="#ffd166"/>
    </g>
  </g>`;
}

export function microwave(x, y, s = 1, timer = "30:00") {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-160" y="-95" width="320" height="190" rx="18" fill="#dfe4e8"/>
    <rect x="-140" y="-72" width="190" height="144" rx="10" fill="#232830"/>
    <rect x="-100" y="10" width="110" height="28" rx="6" fill="#fff8ec"/>
    <rect x="-80" y="-8" width="70" height="22" rx="10" fill="#f6a623"/>
    <rect x="64" y="-72" width="78" height="44" rx="8" fill="#121824"/>
    ${txt(103, -41, timer, { size: 24, weight: 900, fill: "#ffbe55" })}
    ${[0, 1, 2].map((i) => `<circle cx="${82 + i * 21}" cy="10" r="7" fill="#5a6a7a"/>`).join("")}
  </g>`;
}

export function evCar(x, y, { color = "#5ad0ff", scale = 1 } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <!-- ground shadow -->
    <ellipse cx="0" cy="48" rx="145" ry="18" fill="#1a1208" opacity=".28"/>
    <!-- cabin & panoramic tinted glass -->
    <path d="M-76 -6 Q-56 -56 -8 -58 L46 -58 Q88 -54 110 -6 Z" fill="${color}"/>
    <path d="M-62 -8 Q-44 -48 -6 -49 L42 -49 Q78 -46 96 -8 Z" fill="#1d2b3a"/>
    <path d="M-40 -46 L-12 -46 L-28 -10 L-56 -10 Z" fill="#7ec8e8" opacity=".45"/>
    <path d="M6 -46 L38 -46 L22 -10 L-8 -10 Z" fill="#7ec8e8" opacity=".3"/>
    <!-- window pillar & side mirror -->
    <rect x="0" y="-49" width="7" height="41" fill="#18222e"/>
    <rect x="66" y="-14" width="16" height="10" rx="4" fill="#2a3544"/>
    <!-- main aerodynamic body -->
    <path d="M-136 14 Q-138 -8 -114 -12 L112 -8 Q142 -4 146 18 L142 36 L-134 36 Z" fill="${color}"/>
    <!-- lower body shading & dark rocker skirt -->
    <path d="M-134 18 L144 18 L140 36 L-132 36 Z" fill="#283444" opacity=".32"/>
    <rect x="-126" y="28" width="256" height="10" rx="5" fill="#1f2733"/>
    <!-- glowing EV side accent & charging bolt -->
    <path d="M-64 16 L76 16" stroke="#c8f4ff" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>
    <polygon points="10,-4 0,8 7,8 3,20 14,6 7,6" fill="#ffd166"/>
    <!-- LED headlight & taillight -->
    <path d="M126 -2 L144 2 L142 12 L122 10 Z" fill="#fff7cc"/>
    <rect x="-136" y="-2" width="16" height="11" rx="4" fill="#ff4d5a"/>
    <!-- front & rear alloy wheels -->
    ${[-82, 86].map((wx) => `<g transform="translate(${wx} 34)">
      <circle cx="0" cy="0" r="24" fill="#1c222b"/>
      <circle cx="0" cy="0" r="14" fill="#cfd8e0"/>
      <circle cx="0" cy="0" r="6" fill="#46525e"/>
      <line x1="-10" y1="0" x2="10" y2="0" stroke="#7a8896" stroke-width="2.5"/>
      <line x1="0" y1="-10" x2="0" y2="10" stroke="#7a8896" stroke-width="2.5"/>
    </g>`).join("")}
  </g>`;
}

export function evMoto(x, y, { color = "#f26a1b", scale = 1 } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <!-- ground shadow -->
    <ellipse cx="0" cy="48" rx="92" ry="13" fill="#1a1208" opacity=".28"/>
    <!-- rear & front wheels with alloy rims -->
    ${[-52, 54].map((wx) => `<g transform="translate(${wx} 26)">
      <circle cx="0" cy="0" r="22" fill="#1c222b"/>
      <circle cx="0" cy="0" r="12" fill="#b8c4ce"/>
      <circle cx="0" cy="0" r="5" fill="#3b4552"/>
    </g>`).join("")}
    <!-- rear swingarm & battery pack under floorboard -->
    <rect x="-48" y="16" width="54" height="10" rx="5" fill="#3a4554"/>
    <rect x="-16" y="4" width="44" height="22" rx="6" fill="#26303d"/>
    <polygon points="8,7 1,15 6,15 3,23 11,13 6,13" fill="#5ad0ff"/>
    <!-- rear body fairing & fender -->
    <path d="M-76 6 Q-64 -20 -18 -18 L-6 8 L-68 14 Z" fill="${color}"/>
    <path d="M-74 10 Q-52 -4 -26 12" fill="none" stroke="#26303d" stroke-width="5" stroke-linecap="round"/>
    <!-- contoured seat -->
    <path d="M-64 -18 Q-36 -28 -8 -18 L-14 -8 L-60 -8 Z" fill="#2a221d"/>
    <!-- front fork, fender & leg shield -->
    <line x1="34" y1="-44" x2="54" y2="26" stroke="#5a6775" stroke-width="7" stroke-linecap="round"/>
    <path d="M32 6 Q54 -8 74 10" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round"/>
    <path d="M18 -34 L42 -34 L50 12 L24 14 Z" fill="${color}"/>
    <!-- handlebars, mirror & LED headlight -->
    <path d="M24 -46 L42 -46 L48 -54" fill="none" stroke="#2a323d" stroke-width="6" stroke-linecap="round"/>
    <circle cx="48" cy="-56" r="5" fill="#7a8896"/>
    <ellipse cx="48" cy="-26" rx="8" ry="10" fill="#fff7cc"/>
    <!-- taillight -->
    <rect x="-76" y="-8" width="9" height="11" rx="3" fill="#ff4d5a"/>
  </g>`;
}

// Scene backgrounds (pure layered SVG, matching asokBg depth & lighting) ----------
export function gardenHomeBg() {
  const clouds = `<g fill="#ffffff" opacity=".82">
    <ellipse cx="210" cy="270" rx="120" ry="36"/><ellipse cx="155" cy="260" rx="68" ry="32"/><ellipse cx="270" cy="266" rx="62" ry="28"/>
    <ellipse cx="670" cy="330" rx="96" ry="30"/><ellipse cx="625" cy="322" rx="54" ry="24"/><ellipse cx="720" cy="326" rx="50" ry="22"/>
  </g>`;
  const win = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#5a9ab8"/>
    <rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="4" fill="#88cce0"/>
    <path d="M${x + 14} ${y + 18} L${x + 48} ${y + 52} M${x + 16} ${y + 42} L${x + 38} ${y + 64}" stroke="#ffffff" stroke-width="5" opacity=".55" stroke-linecap="round"/>
    <path d="M${x + w / 2} ${y} L${x + w / 2} ${y + h} M${x} ${y + h / 2} L${x + w} ${y + h / 2}" stroke="#f7efe2" stroke-width="5"/>`;
  const fence = [...Array(12)].map((_, i) => `<rect x="${492 + i * 50}" y="1020" width="34" height="125" rx="5" fill="#efe4d2"/><rect x="${520 + i * 50}" y="1020" width="6" height="125" fill="#cbbaa2"/>`).join("");
  const stones = [0, 1, 2].map((i) => `<ellipse cx="${380 + i * 115}" cy="${1285 + i * 78}" rx="58" ry="19" fill="#d8cfc0"/><ellipse cx="${380 + i * 115}" cy="${1281 + i * 78}" rx="54" ry="15" fill="#e8e0d2"/>`).join("");
  return `<defs>
      <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5db8e6"/><stop offset=".6" stop-color="#b4e4f8"/><stop offset="1" stop-color="#eef9ff"/></linearGradient>
      <linearGradient id="gLawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#58b058"/><stop offset="1" stop-color="#3f8f44"/></linearGradient>
      <radialGradient id="porchGlow"><stop offset="0" stop-color="#ffe69a" stop-opacity=".55"/><stop offset="1" stop-color="#ffe69a" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#gSky)"/>
    <circle cx="910" cy="245" r="120" fill="#ffe9a0" opacity=".42"/><circle cx="910" cy="245" r="66" fill="#ffe08a"/>
    ${clouds}
    <!-- distant neighborhood silhouette -->
    <path d="M0 1050 L120 960 L240 1020 L380 950 L540 1010 L700 940 L860 990 L1080 950 L1080 1160 L0 1160 Z" fill="#9bc4d8" opacity=".45"/>
    <!-- trees & layered foliage behind fence -->
    <g fill="#3a7d44"><circle cx="750" cy="960" r="135"/><circle cx="930" cy="910" r="165"/><circle cx="1050" cy="1000" r="120"/><circle cx="600" cy="1020" r="95"/></g>
    <g fill="#56a85c"><circle cx="770" cy="935" r="95"/><circle cx="945" cy="885" r="118"/><circle cx="620" cy="1000" r="65"/></g>
    <rect x="490" y="1052" width="590" height="16" fill="#cbbaa2"/>${fence}
    <!-- 2-story modern Thai house with 3D side shading -->
    <rect x="480" y="575" width="44" height="575" fill="#d4c4ae"/>
    <rect x="38" y="575" width="442" height="575" rx="6" fill="#f9f2e6"/>
    <rect x="38" y="965" width="442" height="185" fill="#e5d7c3"/>
    <polygon points="8,585 262,400 528,585" fill="#b84a32"/>
    <polygon points="32,585 262,422 496,585" fill="#d96248"/>
    <rect x="38" y="585" width="442" height="12" fill="#000" opacity=".12"/>
    ${win(86, 645, 134, 148)}${win(298, 645, 134, 148)}
    <!-- porch awning & warm sconce -->
    <rect x="88" y="885" width="126" height="265" rx="6" fill="#7a4c32"/>
    <rect x="102" y="902" width="98" height="105" rx="4" fill="#945f40"/>
    <circle cx="194" cy="1025" r="8" fill="#ffd166"/>
    <circle cx="242" cy="940" r="70" fill="url(#porchGlow)"/>
    <circle cx="242" cy="930" r="10" fill="#ffe89c"/>
    <path d="M262 885 L466 885 L488 945 L242 945 Z" fill="#2fa36b"/>
    <path d="M242 945 L488 945 L488 955 L242 955 Z" fill="#1e754b"/>
    <!-- lawn & garden foreground -->
    <rect x="0" y="1145" width="1080" height="775" fill="url(#gLawn)"/>
    <rect x="0" y="1138" width="1080" height="18" fill="#3a803e"/>
    <ellipse cx="760" cy="1445" rx="280" ry="90" fill="#6ec46e" opacity=".75"/>
    <ellipse cx="210" cy="1590" rx="240" ry="74" fill="#64ba64" opacity=".6"/>
    ${stones}
    <g fill="#2e6f34"><circle cx="52" cy="1156" r="52"/><circle cx="122" cy="1166" r="42"/><circle cx="515" cy="1156" r="44"/><circle cx="1015" cy="1166" r="64"/></g>
    <g fill="#44964a"><circle cx="58" cy="1144" r="34"/><circle cx="1008" cy="1150" r="44"/></g>`;
}

export function alleyBg() {
  const winR = [0, 1].map((i) => `<rect x="876" y="${530 + i * 285}" width="154" height="186" rx="6" fill="#20242e"/>
    <rect x="890" y="${544 + i * 285}" width="126" height="158" fill="${i === 0 ? "#3f495e" : "#f4c272"}" opacity="${i === 0 ? "1" : ".42"}"/>
    <path d="M953 ${544 + i * 285} L953 ${702 + i * 285} M890 ${623 + i * 285} L1016 ${623 + i * 285}" stroke="#20242e" stroke-width="5"/>`).join("");
  const drain = [0, 1, 2, 3, 4].map((i) => `<rect x="${470 + i * 32}" y="1560" width="16" height="44" rx="3" fill="#14161c"/>`).join("");
  return `<defs>
      <linearGradient id="alSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a354d"/><stop offset="1" stop-color="#5b6f8c"/></linearGradient>
      <radialGradient id="soiLamp"><stop offset="0" stop-color="#ffe08a" stop-opacity=".55"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1080" height="1920" fill="#22252e"/>
    <rect x="220" y="0" width="640" height="1380" fill="url(#alSky)"/>
    <!-- distant Bangkok towers peeking at end of soi -->
    <rect x="285" y="470" width="140" height="910" fill="#2a3142"/><rect x="445" y="560" width="170" height="820" fill="#232938"/><rect x="635" y="510" width="160" height="870" fill="#2c3446"/>
    <g fill="#ffd166" opacity=".35"><rect x="315" y="530" width="22" height="30"/><rect x="365" y="590" width="22" height="30"/><rect x="485" y="640" width="24" height="32"/><rect x="675" y="580" width="24" height="32"/></g>
    <!-- perspective side shophouse walls -->
    <polygon points="0,0 245,380 245,1380 0,1620" fill="#464b59"/>
    <polygon points="1080,0 835,380 835,1380 1080,1620" fill="#373c4a"/>
    <polygon points="0,840 245,910 245,960 0,900" fill="#2a5a4a"/>
    <rect x="46" y="675" width="132" height="162" rx="6" fill="#20242e"/><rect x="58" y="687" width="108" height="138" fill="#3a4458"/>
    <path d="M112 687 L112 825 M58 756 L166 756" stroke="#20242e" stroke-width="5"/>
    ${winR}
    <!-- glowing soi lamp -->
    <path d="M840 940 L785 940 L785 968" stroke="#181a20" stroke-width="8" fill="none"/>
    <circle cx="785" cy="1000" r="130" fill="url(#soiLamp)"/><circle cx="785" cy="975" r="11" fill="#ffe89c"/>
    <!-- damp alley concrete with puddle reflection -->
    <polygon points="245,1380 835,1380 1080,1920 0,1920" fill="#2b2e38"/>
    <ellipse cx="640" cy="1680" rx="160" ry="34" fill="#4d5d7a" opacity=".45"/>
    <line x1="540" y1="1380" x2="540" y2="1920" stroke="#3c404c" stroke-width="4" stroke-dasharray="28 24"/>
    <rect x="454" y="1550" width="172" height="64" rx="8" fill="#242730"/>${drain}`;
}

export function neighborBg() {
  const win = (x, y, w, h, cur) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#6ab0c9"/>
    <rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="4" fill="#8cd0e6"/>
    <path d="M${x + 6} ${y + 6} Q${x + w * 0.28} ${y + h * 0.5} ${x + 10} ${y + h - 6} L${x + 6} ${y + h - 6} Z" fill="${cur}" opacity=".9"/>
    <path d="M${x + w - 6} ${y + 6} Q${x + w * 0.72} ${y + h * 0.5} ${x + w - 10} ${y + h - 6} L${x + w - 6} ${y + h - 6} Z" fill="${cur}" opacity=".9"/>
    <path d="M${x + w / 2} ${y} L${x + w / 2} ${y + h} M${x} ${y + h / 2} L${x + w} ${y + h / 2}" stroke="#5a3a28" stroke-width="5"/>`;
  const fenceBars = [...Array(7)].map((_, i) => `<rect x="${475 + i * 22}" y="1140" width="12" height="220" rx="4" fill="#a88a68"/>`).join("");
  return `<defs><linearGradient id="nbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc0e8"/><stop offset="1" stop-color="#e8f6ff"/></linearGradient></defs>
    <rect width="1080" height="1920" fill="url(#nbSky)"/>
    <g fill="#ffffff" opacity=".82"><ellipse cx="540" cy="290" rx="145" ry="40"/><ellipse cx="475" cy="282" rx="74" ry="34"/><ellipse cx="605" cy="285" rx="68" ry="30"/></g>
    <path d="M0 1120 L1080 1120 L1080 960 L820 900 L540 970 L260 910 L0 980 Z" fill="#9bc4d8" opacity=".45"/>
    <!-- left townhouse (yours, 2 stories ending at yard y=1360) -->
    <polygon points="-20,560 225,400 492,560" fill="#2c5680"/>
    <polygon points="0,560 225,418 470,560" fill="#3a6a9a"/>
    <rect x="0" y="560" width="470" height="800" fill="#f7ead6"/>
    <rect x="454" y="560" width="16" height="800" fill="#e0ceb4"/>
    <rect x="0" y="560" width="470" height="12" fill="#000" opacity=".1"/>
    ${win(86, 625, 140, 150, "#f0c14a")}${win(274, 625, 140, 150, "#f0c14a")}
    <rect x="0" y="885" width="470" height="20" fill="#d8c0a0"/>
    ${win(74, 980, 145, 165, "#5bb3c9")}
    <!-- front door (left house) -->
    <rect x="266" y="1095" width="122" height="265" rx="6" fill="#7a4c32"/>
    <rect x="280" y="1112" width="94" height="105" rx="4" fill="#945f40"/>
    <circle cx="370" cy="1232" r="7" fill="#ffd166"/>
    <!-- right townhouse (neighbor, 2 stories + 2nd floor balcony at y=880) -->
    <polygon points="588,520 850,360 1100,520" fill="#a8422c"/>
    <polygon points="610,520 850,378 1080,520" fill="#c8553d"/>
    <rect x="610" y="520" width="470" height="840" fill="#ead2bc"/>
    <rect x="610" y="520" width="16" height="840" fill="#d4b89e"/>
    <rect x="610" y="520" width="470" height="12" fill="#000" opacity=".1"/>
    ${win(665, 600, 140, 150, "#e07a9a")}${win(855, 600, 140, 150, "#e07a9a")}
    <!-- 2nd floor balcony platform (railing rendered over dishAntenna via neighborBalconyRail) -->
    <rect x="610" y="880" width="470" height="22" fill="#c8a888"/>
    <rect x="596" y="876" width="262" height="24" rx="5" fill="#9aa6b2"/>
    <!-- front door & window (right house) -->
    <rect x="676" y="1095" width="122" height="265" rx="6" fill="#63402a"/>
    <rect x="690" y="1112" width="94" height="105" rx="4" fill="#7a5138"/>
    <circle cx="780" cy="1232" r="7" fill="#ffd166"/>
    ${win(855, 980, 145, 165, "#e07a9a")}
    <!-- dividing fence & bushes (grounded at y=1360) -->
    <rect x="466" y="1120" width="148" height="240" fill="#8a7a6a"/>${fenceBars}
    <g fill="#3e8446"><circle cx="480" cy="1346" r="42"/><circle cx="600" cy="1346" r="42"/></g>
    <g fill="#58a85e"><circle cx="475" cy="1334" r="28"/><circle cx="605" cy="1334" r="28"/></g>
    <!-- paved front yard (y=1360..1920 so characters stand solidly on the ground) -->
    <rect x="0" y="1360" width="1080" height="560" fill="#6b7280"/>
    <rect x="0" y="1352" width="1080" height="16" fill="#4b5563"/>
    <path d="M540 1368 L540 1920 M0 1540 L1080 1540 M0 1740 L1080 1740" stroke="#5b6270" stroke-width="4" opacity=".45"/>`;
}

export function neighborBalconyRail() {
  const railBars = [...Array(7)].map((_, i) => `<rect x="${628 + i * 32}" y="828" width="8" height="52" rx="3" fill="#46525e"/>`).join("");
  return `<g class="balcony-rail">
    ${railBars}
    <rect x="596" y="822" width="262" height="9" rx="4" fill="#5a6775"/>
    <rect x="596" y="876" width="262" height="14" rx="4" fill="#9aa6b2"/>
  </g>`;
}

export function kitchenFupBg() {
  const tiles = [];
  for (let y = 320; y < 1410; y += 68) tiles.push(`M0 ${y} L1080 ${y}`);
  for (let x = 0; x <= 1080; x += 68) tiles.push(`M${x} 320 L${x} 1410`);
  const floorLines = [-320, -80, 160, 420, 700, 1000, 1320].map((fx) => {
    const tx = 540 + (fx - 540) * 0.62;
    return `M${tx.toFixed(0)} 1410 L${fx} 1920`;
  }).join(" ");
  return `<defs>
      <linearGradient id="cabGlow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe89c" stop-opacity=".28"/><stop offset="1" stop-color="#ffe89c" stop-opacity="0"/></linearGradient>
      <linearGradient id="kFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8ccb8"/><stop offset="1" stop-color="#b8aa94"/></linearGradient>
    </defs>
    <!-- kitchen wall & subtle backsplash tiles -->
    <rect width="1080" height="1410" fill="#f7f2e8"/>
    <path d="${tiles.join(" ")}" stroke="#e6dfd2" stroke-width="3"/>
    <rect x="0" y="340" width="1080" height="140" fill="url(#cabGlow)"/>
    <!-- upper wall trim -->
    <rect x="0" y="0" width="1080" height="295" fill="#3e5062"/>
    <rect x="0" y="285" width="1080" height="12" fill="#2c3a48"/>
    <!-- kitchen floor with perspective lines & baseboard -->
    <rect x="0" y="1410" width="1080" height="510" fill="url(#kFloor)"/>
    <path d="${floorLines} M0 1530 L1080 1530 M0 1690 L1080 1690" stroke="#a69780" stroke-width="3" opacity=".55"/>
    <rect x="0" y="1394" width="1080" height="18" fill="#c7b8a1"/>
    <!-- twilight kitchen window on left wall (above hero's head) -->
    <rect x="74" y="540" width="260" height="300" rx="12" fill="#1e2742" stroke="#8a5a38" stroke-width="12"/>
    <rect x="98" y="715" width="46" height="115" fill="#2b3658"/><rect x="154" y="675" width="54" height="155" fill="#252f4d"/><rect x="220" y="730" width="46" height="100" fill="#2b3658"/>
    <circle cx="272" cy="605" r="26" fill="#ffe9a0" opacity=".9"/>
    <path d="M204 540 L204 840 M74 690 L334 690" stroke="#8a5a38" stroke-width="8"/>
    <!-- floating shelf on right wall with jars -->
    <rect x="440" y="660" width="560" height="18" rx="6" fill="#7a4e30"/>
    <rect x="480" y="596" width="40" height="64" rx="7" fill="#d96b43"/><rect x="486" y="584" width="28" height="14" rx="4" fill="#f7efe2"/>
    <rect x="536" y="610" width="36" height="50" rx="7" fill="#2fa36b"/><rect x="541" y="598" width="26" height="13" rx="4" fill="#f7efe2"/>
    <rect x="588" y="588" width="42" height="72" rx="7" fill="#f0c14a"/><rect x="594" y="576" width="30" height="13" rx="4" fill="#f7efe2"/>
    <rect x="830" y="608" width="110" height="52" rx="9" fill="#c8282f"/>
    <!-- right-side waist-high counter (top y=1130, resting on floor y=1430) -->
    <rect x="390" y="1418" width="690" height="14" fill="#5a3820" opacity=".25"/>
    <rect x="405" y="1158" width="675" height="272" fill="#b8895a"/>
    <rect x="390" y="1130" width="690" height="32" rx="6" fill="#6e472b"/>
    <rect x="390" y="1130" width="690" height="10" rx="4" fill="#8a5a38"/>
    ${[430, 755].map((cx) => `<rect x="${cx}" y="1180" width="295" height="232" rx="8" fill="#a07448"/><rect x="${cx + 14}" y="1194" width="267" height="204" rx="5" fill="#ab7e50"/><rect x="${cx + 120}" y="1216" width="54" height="9" rx="4.5" fill="#5a3820"/>`).join("")}`;
}

export function stormBg() {
  const skyBldgs = [[20, 740, 140, 580], [170, 610, 165, 710], [355, 770, 135, 550], [510, 670, 155, 650], [700, 590, 165, 730], [885, 710, 175, 610]]
    .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#141b2d"/><rect x="${x + w - 12}" y="${y}" width="12" height="${h}" fill="#0c101c"/>`).join("");
  const winFlicker = [[56, 800, "#ffd166"], [105, 860, "#5ad0ff"], [210, 690, "#ff3b8d"], [270, 770, "#ffd166"], [550, 750, "#5ad0ff"], [740, 670, "#ffd166"], [920, 780, "#5ad0ff"]]
    .map(([x, y, c]) => `<rect x="${x}" y="${y}" width="24" height="32" rx="3" fill="${c}" opacity=".75"/>`).join("");
  const lamp = (x) => {
    const side = x < 540 ? "L" : "R";
    const lx = x + (x < 540 ? 80 : -80);
    return `<g><rect x="${x - 7}" y="580" width="14" height="740" fill="#2b3346"/>
    <path d="M${x} 590 Q${x + (x < 540 ? 45 : -45)} 560 ${lx} 595" stroke="#2b3346" stroke-width="10" fill="none"/>
    <circle id="s6-glow-${side}" cx="${lx}" cy="606" r="64" fill="#5ad0ff" opacity=".32"/>
    <circle id="s6-bulb-${side}" cx="${lx}" cy="604" r="14" fill="#d8f6ff"/></g>`;
  };
  return `<defs>
      <linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#080c18"/><stop offset=".6" stop-color="#19233d"/><stop offset="1" stop-color="#2c3758"/></linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#stSky)"/>
    <g fill="#101626" opacity=".92">
      <circle cx="140" cy="240" r="165"/><circle cx="380" cy="205" r="185"/><circle cx="660" cy="230" r="175"/><circle cx="940" cy="220" r="185"/>
    </g>
    ${skyBldgs}${winFlicker}
    <!-- BTS viaduct silhouette -->
    <rect x="0" y="980" width="1080" height="38" fill="#1b2236"/>
    <rect x="140" y="1018" width="24" height="302" fill="#181f32"/><rect x="528" y="1018" width="24" height="302" fill="#181f32"/><rect x="916" y="1018" width="24" height="302" fill="#181f32"/>
    ${lamp(90)}${lamp(990)}
    <!-- wet road with neon puddle reflections -->
    <rect x="0" y="1320" width="1080" height="600" fill="#171b26"/>
    <rect x="0" y="1320" width="1080" height="14" fill="#5b6a88"/>
    <ellipse cx="810" cy="1440" rx="185" ry="28" fill="#ff3b8d" opacity=".3"/>
    <ellipse cx="260" cy="1500" rx="155" ry="22" fill="#5ad0ff" opacity=".25"/>
    <ellipse cx="520" cy="1580" rx="195" ry="24" fill="#ffd166" opacity=".2"/>`;
}

export function gulfBg() {
  const waves = [
    [140, 1085, 110], [790, 1075, 120], [340, 1155, 140], [720, 1190, 130], [180, 1265, 160], [840, 1280, 145],
  ].map(([x, y, w]) => `<path d="M${x} ${y} Q${x + w * 0.5} ${y - 10} ${x + w} ${y}" fill="none" stroke="#9be2f5" stroke-width="4" stroke-linecap="round" opacity=".45"/>`).join("");
  const shimmer = [0, 1, 2, 3, 4, 5].map((i) => {
    const yy = 1045 + i * 44, ww = 90 + i * 32;
    return `<rect x="${540 - ww / 2}" y="${yy}" width="${ww}" height="9" rx="4.5" fill="#ffe89c" opacity="${(0.55 - i * 0.07).toFixed(2)}"/>`;
  }).join("");
  return `<defs>
      <linearGradient id="gfSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e87a48"/><stop offset=".45" stop-color="#f6b25e"/><stop offset="1" stop-color="#ffe7a3"/>
      </linearGradient>
      <radialGradient id="gfSun"><stop offset="0" stop-color="#fff7cc" stop-opacity=".95"/><stop offset=".5" stop-color="#ffd166" stop-opacity=".45"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient>
      <linearGradient id="gfSea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#227194"/><stop offset=".55" stop-color="#2e8ead"/><stop offset="1" stop-color="#48b3c4"/>
      </linearGradient>
      <linearGradient id="gfSand" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f0d396"/><stop offset="1" stop-color="#cfa968"/>
      </linearGradient>
    </defs>
    <!-- golden sunset sky -->
    <rect width="1080" height="1025" fill="url(#gfSky)"/>
    <circle cx="540" cy="830" r="340" fill="url(#gfSun)"/>
    <circle cx="540" cy="870" r="105" fill="#fff2b2" opacity=".9"/>
    <g fill="#fff2d6" opacity=".45">
      <ellipse cx="210" cy="360" rx="135" ry="34"/><ellipse cx="150" cy="352" rx="72" ry="26"/>
      <ellipse cx="860" cy="420" rx="125" ry="32"/><ellipse cx="920" cy="412" rx="68" ry="24"/>
    </g>
    <!-- distant islands & ASEAN horizon -->
    <path d="M-10 1025 L-10 955 Q110 915 240 970 Q340 1005 420 1025 Z" fill="#b87654" opacity=".65"/>
    <path d="M680 1025 Q790 950 920 935 Q1020 925 1090 975 L1090 1025 Z" fill="#a8684a" opacity=".65"/>
    <!-- Gulf of Thailand sea -->
    <rect x="0" y="1020" width="1080" height="370" fill="url(#gfSea)"/>
    ${shimmer}${waves}
    <!-- distant boat silhouette -->
    <g transform="translate(830 1110)">
      <path d="M-46 0 L46 0 L34 16 L-36 16 Z" fill="#2c3545"/>
      <rect x="-18" y="-16" width="28" height="16" rx="3" fill="#f7efe2"/>
      <rect x="-6" y="-26" width="8" height="10" fill="#e63946"/>
    </g>
    <!-- offshore concrete & steel platform for the giant tower -->
    <rect x="430" y="1008" width="220" height="22" rx="6" fill="#4a5868"/>
    <rect x="455" y="1030" width="22" height="32" fill="#2c3545"/><rect x="603" y="1030" width="22" height="32" fill="#2c3545"/>
    <rect x="529" y="1030" width="22" height="32" fill="#2c3545"/>
    <ellipse cx="540" cy="1062" rx="135" ry="12" fill="#9be2f5" opacity=".45"/>
    <!-- shoreline foam & sandy beach foreground -->
    <path d="M0 1355 Q270 1330 540 1358 T1080 1348 L1080 1405 L0 1405 Z" fill="#e6f9ff" opacity=".82"/>
    <path d="M0 1372 Q270 1348 540 1376 T1080 1366 L1080 1920 L0 1920 Z" fill="url(#gfSand)"/>
    <!-- coconut palm silhouettes framing the beach -->
    <g fill="#6b4a2e"><path d="M40 1410 Q68 1240 108 1115 L124 1120 Q88 1245 66 1410 Z"/></g>
    <g fill="#2e6f40">
      <path d="M114 1120 Q35 1075 -10 1125 Q45 1110 114 1120 Z"/>
      <path d="M114 1120 Q185 1065 235 1115 Q175 1105 114 1120 Z"/>
      <path d="M114 1120 Q105 1035 160 1020 Q132 1065 114 1120 Z"/>
      <path d="M114 1120 Q45 1125 18 1175 Q68 1145 114 1120 Z"/>
    </g>`;
}

export const SHEET_DEFS = `<svg width="0" height="0" style="position:absolute"><defs>
  <filter id="tbShadow" x="-20%" y="-30%" width="140%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#000" flood-opacity=".35"/></filter>
  <radialGradient id="spot"><stop offset="0" stop-color="#5ad0ff" stop-opacity=".45"/><stop offset="1" stop-color="#5ad0ff" stop-opacity="0"/></radialGradient>
  <linearGradient id="dim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".5" stop-color="#000" stop-opacity="0"/></linearGradient>
</defs></svg>`;
