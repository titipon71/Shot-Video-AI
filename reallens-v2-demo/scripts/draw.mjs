// อย่าถามว่าซักอะไร — drawing kit (Real Lens v2 look: 2D semi-flat vector, soft gradients, coloured rim light,
// glow and haze, night palette of indigo / plum / wine with lantern red and amber, heavy vignette).
// Everything is an SVG string. Worlds (sets) are drawn in 1920×1080 frame units with 5 % overscan on every side
// (the 2112×1188 set master of §15.2), and a shot frames them with a 16:9 viewBox crop.
// The whole film shares one DOM, so every id carries the shot prefix: call setPrefix(shotId) first.
import { f1, rng } from "../../shared/serial-kit/util.mjs";
export { f1, rng };

export const PAL = {
  indigo: "#27274F", plum: "#170717", wine: "#401921", mauve: "#55363E", rose: "#805851", slate: "#56627C",
  red: "#AE3120", red2: "#AF5341", amber: "#CB8128", amber2: "#DFB06D", violet: "#7E55AE",
  paper: "#E8D7CE", paperHi: "#F1E2DA", ink: "#2B2125", stamp: "#A04F43",
};
export const WORLD = { x: -96, y: -54, w: 2112, h: 1188 };

let P = "x";
export const setPrefix = (p) => { P = p; };
export const gid = (n) => `${P}-${n}`;
export const G = (n) => `url(#${P}-${n})`;

// ---------- defs ----------
const stops = (s) => s.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("");
const lin = (id, s, x2 = 0, y2 = 1, x1 = 0, y1 = 0) => `<linearGradient id="${gid(id)}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`;
const rad = (id, s, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${gid(id)}" cx="${cx}" cy="${cy}" r="${r}">${stops(s)}</radialGradient>`;
const glowG = (id, c, a = 0.6) => rad(id, [[0, c, a], [0.45, c, a * 0.35], [1, c, 0]]);
const blur = (id, d) => `<filter id="${gid(id)}" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="${d}"/></filter>`;

export function defs() {
  return `<defs>
  ${lin("skin", [[0, "#E9B793"], [0.55, "#DCA37F"], [1, "#C38463"]], 1, 0)}
  ${lin("hair", [[0, "#3A3348"], [0.5, "#1F1A28"], [1, "#120E18"]])}
  ${lin("shirt", [[0, "#7480A2"], [1, "#4F5876"]], 1, 0)}
  ${lin("apron", [[0, "#353A78"], [1, "#23264F"]], 1, 0)}
  ${lin("pants", [[0, "#2D2F44"], [1, "#1C1D2C"]])}
  ${lin("wallShop", [[0, "#1A1432"], [0.55, "#2A1F44"], [1, "#3A2644"]])}
  ${lin("floorShop", [[0, "#2C1F36"], [1, "#140D1A"]])}
  ${lin("washer", [[0, "#6A7192"], [1, "#454B67"]], 1, 0)}
  ${lin("washerTop", [[0, "#7C83A2"], [1, "#5A6080"]])}
  ${lin("chrome", [[0, "#E2E4EE"], [0.5, "#8E93AA"], [1, "#C9CCD8"]], 1, 1)}
  ${rad("glass", [[0, "#3B3658"], [0.7, "#1C1830"], [1, "#0F0C1C"]], 0.42, 0.38, 0.7)}
  ${lin("counterTop", [[0, "#6A3036"], [1, "#4A1E25"]])}
  ${lin("counterFront", [[0, "#3E1820"], [1, "#1E0A10"]])}
  ${lin("board", [[0, "#5A1B22"], [1, "#2E0C12"]])}
  ${glowG("redGlow", "#FF3B26", 0.62)}
  ${glowG("redSoft", "#E8402C", 0.32)}
  ${glowG("amberGlow", "#FFA040", 0.55)}
  ${glowG("warmGlow", "#FFD08A", 0.5)}
  ${glowG("coolGlow", "#8FB2FF", 0.28)}
  ${glowG("greenGlow", "#4BFF8A", 0.7)}
  ${rad("bulbRed", [[0, "#FFF0E0"], [0.35, "#FF8A60"], [0.8, "#E0341E"], [1, "#9C2414"]], 0.42, 0.4, 0.6)}
  ${rad("bulbWarm", [[0, "#FFFBEA"], [0.4, "#FFE0A0"], [1, "#E8A050"]], 0.45, 0.4, 0.6)}
  ${lin("sky", [[0, "#140E2A"], [0.6, "#2E2356"], [1, "#4A3462"]])}
  ${lin("ground", [[0, "#261C3C"], [1, "#100B18"]])}
  ${lin("shopGlow", [[0, "#D8E8FF"], [1, "#7E96C8"]])}
  ${lin("wallLair", [[0, "#2E0C22"], [0.6, "#220818"], [1, "#160410"]])}
  ${lin("metalDark", [[0, "#3C3040"], [1, "#1E1622"]], 1, 0)}
  ${lin("chromeDark", [[0, "#B9AFB8"], [0.5, "#5E5260"], [1, "#9D919C"]], 1, 1)}
  ${rad("amberWindow", [[0, "#FFD27A"], [0.45, "#F59A3A"], [0.85, "#A9471A"], [1, "#5A1E0E"]], 0.45, 0.42, 0.62)}
  ${lin("copper", [[0, "#E0A060"], [0.5, "#8A4A26"], [1, "#B86E3C"]])}
  ${lin("bag", [[0, "#6A5244"], [1, "#2E211C"]], 1, 0)}
  ${lin("bench", [[0, "#4E2A20"], [1, "#2C140F"]])}
  ${lin("benchFront", [[0, "#2E1712"], [1, "#12070A"]])}
  ${lin("tag", [[0, "#C23A26"], [1, "#8E2416"]])}
  ${lin("paper", [[0, "#F1E2DA"], [1, "#DCC7BC"]])}
  ${lin("printer", [[0, "#2C2733"], [1, "#121016"]])}
  ${blur("b2", 2)}${blur("b4", 4)}${blur("b7", 7)}${blur("b12", 12)}${blur("b24", 24)}${blur("b40", 40)}
</defs>`;
}

// ---------- primitives ----------
export const R = (x, y, w, h, fill, rx = 0, extra = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${fill}" ${extra}/>`;
export const C = (x, y, r, fill, extra = "") => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}" ${extra}/>`;
export const E = (x, y, rx, ry, fill, extra = "") => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${fill}" ${extra}/>`;
// o.tex marks small in-world print as texture for the layout checker (data-layout-ignore)
export const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}"${o.tex ? " data-layout-ignore" : ""} text-anchor="${o.anchor || "middle"}" style="font: ${o.weight || 700} ${o.size || 40}px ${o.font || "Kanit"}${o.ls ? `; letter-spacing: ${o.ls}px` : ""}" fill="${o.fill || "#fff"}"${o.op != null ? ` opacity="${o.op}"` : ""}${o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : ""}>${s}</text>`;
export const glow = (x, y, r, g, op = 1) => C(x, y, r, G(g), `opacity="${op}"`);

// soft out-of-focus lights
export function bokeh(seed, n, box, cols, rr = [20, 70], op = [0.12, 0.35]) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => C(box[0] + r() * box[2], box[1] + r() * box[3], rr[0] + r() * (rr[1] - rr[0]), cols[i % cols.length], `opacity="${f1(op[0] + r() * (op[1] - op[0]))}"`)).join("");
}

// ---------- narrator: คราม (big-head rig, §15.2) ----------
// Origin at the base of the neck; head ≈ 30 % of standing height (≈1030 units, head top at −350).
// Parts: back hair, ears, face, front hair · eyes open/half/closed · brows normal/angry/sad/raised · single-line nose ·
// 6 mouth visemes (X closed, A อา, I อี, O โอ, U อู, S smile) · shirt + indigo apron with a red laundry tag ·
// upper/lower arms with 4 hands (open, fist, point, hold) · legs · coloured rim light as an overlay.
// Mouth and eyes are <use> elements whose href the timeline switches (one tl.set per change).
const FACE = "M-116 -205 C-121 -282 -70 -326 0 -326 C70 -326 121 -282 116 -205 L111 -128 C104 -72 58 -34 0 -32 C-58 -34 -104 -72 -111 -128 Z";
const HAIR_BACK = "M-131 -178 C-143 -302 -80 -352 0 -352 C80 -352 143 -302 131 -178 L119 -184 C117 -236 -117 -236 -119 -184 Z";
const HAIR_FRONT = "M-125 -212 C-134 -296 -72 -350 6 -348 C86 -346 136 -294 125 -210 C117 -236 104 -252 86 -262 C78 -238 50 -230 26 -238 C38 -256 34 -270 28 -278 C10 -250 -32 -236 -66 -246 C-82 -248 -98 -240 -108 -228 C-114 -224 -120 -219 -125 -212 Z";
const TORSO = "M-56 -6 C-118 -2 -158 18 -170 62 L-160 392 L160 392 L170 62 C158 18 118 -2 56 -6 Z";
const VIS = ["X", "A", "I", "O", "U", "S"];
const INK = "#2B2125", LIP = "#6E2A2A", MOUTH_IN = "#4E1A1F", TONGUE = "#C85A5E";

function mouthShape(v) {
  switch (v) {
    case "A": return `<path d="M-24 -88 Q0 -92 24 -88 Q21 -53 0 -50 Q-21 -53 -24 -88 Z" fill="${MOUTH_IN}"/><path d="M-19 -86.5 Q0 -89.5 19 -86.5 L18 -79 Q0 -81 -18 -79 Z" fill="#F4EDE8"/>${E(0, -58, 12, 6, TONGUE)}`;
    case "I": return `<path d="M-30 -86 Q0 -90 30 -86 Q25 -66 0 -63 Q-25 -66 -30 -86 Z" fill="${MOUTH_IN}"/><path d="M-26 -85 Q0 -88 26 -85 L24 -76 Q0 -78 -24 -76 Z" fill="#F4EDE8"/>`;
    case "O": return `${E(0, -74, 15, 19, MOUTH_IN)}${E(0, -63, 9, 5, TONGUE)}`;
    case "U": return E(0, -77, 9, 11, MOUTH_IN, `stroke="#B4615C" stroke-width="3"`);
    case "S": return `<path d="M-28 -87 Q0 -62 28 -87" stroke="${LIP}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
    default: return `<path d="M-20 -80 Q0 -75 20 -80" stroke="${LIP}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
  }
}
function eyesShape(kind, gx, gy) {
  return [-50, 50].map((x0) => {
    const x = x0 + gx, y = gy;
    if (kind === "closed") return `<path d="M${x - 17} ${-164 + y} Q${x} ${-155 + y} ${x + 17} ${-164 + y}" stroke="${INK}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
    if (kind === "half") return `<path d="M${x - 16} ${-167 + y} Q${x} ${-171 + y} ${x + 16} ${-167 + y} Q${x + 15} ${-150 + y} ${x} ${-147 + y} Q${x - 15} ${-150 + y} ${x - 16} ${-167 + y} Z" fill="${INK}"/><path d="M${x - 19} ${-170 + y} Q${x} ${-179 + y} ${x + 19} ${-170 + y}" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>${C(x + 5, -160 + y, 3.5, "#fff", 'opacity=".85"')}`;
    return `${E(x, -166 + y, 15, 21, INK)}${C(x + 5, -174 + y, 4.6, "#fff", 'opacity=".92"')}${C(x - 4, -158 + y, 2, "#fff", 'opacity=".5"')}`;
  }).join("");
}
function brows(kind) {
  const one = (s) => {
    const x = 50 * s; // s = -1 left brow, +1 right brow (inner end toward 0)
    if (kind === "angry") return `M${x + 26 * s} -214 L${x - 22 * s} -199`;
    if (kind === "sad") return `M${x + 26 * s} -200 L${x - 22 * s} -215`;
    if (kind === "raised") return `M${x + 25 * s} -217 Q${x} -232 ${x - 24 * s} -221`;
    return `M${x + 25 * s} -204 Q${x} -215 ${x - 24 * s} -207`;
  };
  return `<path d="${one(-1)} ${one(1)}" stroke="#231A20" stroke-width="9" fill="none" stroke-linecap="round"/>`;
}
function prop(kind) {
  if (kind === "tally") return `<g transform="translate(0 30)">${C(0, 0, 38, G("chrome"))}${C(0, 0, 30, "#5E6274")}${R(-22, -10, 44, 20, "#0E0C12", 3)}${T(0, 7, "0284", { size: 15, font: "Kanit", weight: 600, fill: "#EDE8E4" })}${R(-8, -54, 16, 18, G("chrome"), 4)}</g>`;
  if (kind === "tags") return `<g transform="translate(4 -6) scale(1.5)">${[4, 3, 2, 1, 0].map((k) => `<g transform="translate(${k * 3 - 6} ${-k * 4}) rotate(${(k - 2) * 3})">${R(-26, -88, 52, 80, G("tag"), 6)}${C(0, -76, 4.5, "#2B1A1A")}${R(-19, -60, 38, 26, "#F1E2DA", 3, 'opacity=".88"')}</g>`).join("")}${R(-30, -40, 60, 9, "#3A2A22", 3)}</g>`;
  if (kind === "ticket") return `<g transform="translate(0 8) rotate(-6)">${R(-34, -110, 68, 112, G("paper"), 3)}${R(-24, -96, 48, 5, INK, 1, 'opacity=".55"')}${R(-24, -84, 36, 4, INK, 1, 'opacity=".4"')}${R(-24, -74, 42, 4, INK, 1, 'opacity=".4"')}</g>`;
  return "";
}
function hand(side, kind = "open", pr = "") {
  const sk = G("skin"), sh = "#B97A5C", tx = -side * 21;
  const fist = `${R(-27, -4, 54, 52, sk, 23)}<path d="M-14 10 v28 M0 8 v32 M14 10 v28" stroke="${sh}" stroke-width="3" opacity=".45"/>${E(tx, 16, 11, 20, sk)}`;
  if (kind === "fist") return fist;
  if (kind === "point") return `${fist}${R(-8, 34, 16, 62, sk, 8)}`;
  if (kind === "hold") return `${prop(pr)}${fist}`;
  const fingers = [-18, -6, 6, 18].map((x, i) => R(x - 6, 48, 12, 34 + (i === 1 || i === 2 ? 6 : 0), sk, 6)).join("");
  return `<path d="M-26 -2 Q-30 36 -21 60 L21 60 Q30 36 26 -2 Z" fill="${sk}"/>${fingers}<g transform="translate(${tx} 18) rotate(${side * 24})">${R(-7, 0, 14, 44, sk, 7)}</g>`;
}
function arm(nid, side, a) {
  const r1 = -side * (a.a1 ?? 8), r2 = side * (a.a2 ?? 12);
  return `<g id="${nid}-arm${side < 0 ? "L" : "R"}" transform="translate(${side * 146} 52) rotate(${f1(r1)})">
    ${R(-33, -28, 66, 202, G("shirt"), 31)}
    <g transform="translate(0 168) rotate(${f1(r2)})">
      ${R(-25, -14, 50, 162, G("skin"), 25)}${R(-35, -32, 70, 36, "#8C96B6", 15)}
      <g transform="translate(0 148)">${hand(side, a.hand, a.prop)}</g>
    </g></g>`;
}
function rimLight(nid, key, d, color, side, op, w = 11, dy = 0.3) {
  return `<mask id="${nid}-rm${key}"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${f1(-side * w)} ${f1(w * dy)})"/></mask><path d="${d}" fill="${color}" opacity="${op}" mask="url(#${nid}-rm${key})"/>`;
}

/**
 * narrator(o) → SVG group, feet ≈ y 720, neck base at 0. o: id, eyes, brows, mouth, gaze [dx,dy], tilt,
 * armL/armR { a1 (outward°), a2 (elbow°), hand, prop }, rim (colour or null), rimSide (-1 light from screen-left), legs
 * Timeline handles: #<nid>-mouth (href → #<nid>-m{X,A,I,O,U,S}), #<nid>-eyes (href → #<nid>-e{open,half,closed}),
 * #<nid>-breath (scale), #<nid>-head (rotation), #<nid>-armL / -armR (rotation).
 */
export function narrator(o = {}) {
  const c = { id: "nar", eyes: "open", brows: "normal", mouth: "X", gaze: [0, 0], tilt: 0, rim: "#FF5038", rimSide: -1, rimOp: 0.8, shade: 0.32, legs: false, ...o };
  const nid = gid(c.id);
  const [gx, gy] = c.gaze;
  const sideA = c.rimSide < 0 ? [0, 1] : [1, 0];
  const shadeGrad = `<linearGradient id="${nid}-shade" x1="${sideA[0]}" y1="0" x2="${sideA[1]}" y2="0"><stop offset=".35" stop-color="#3A1028" stop-opacity="0"/><stop offset="1" stop-color="#3A1028" stop-opacity="${c.shade}"/></linearGradient>`;
  const library = `<defs>${shadeGrad}
    ${VIS.map((v) => `<g id="${nid}-m${v}">${mouthShape(v)}</g>`).join("")}
    ${["open", "half", "closed"].map((k) => `<g id="${nid}-e${k}">${eyesShape(k, gx, gy)}</g>`).join("")}
  </defs>`;
  const legs = c.legs ? `<path d="M-112 380 L-106 702 L-22 702 L-8 430 L8 430 L22 702 L106 702 L112 380 Z" fill="${G("pants")}"/>${E(-64, 712, 54, 17, "#15121A")}${E(64, 712, 54, 17, "#15121A")}` : "";
  const apronBottom = c.legs ? 560 : 392;
  const torso = `<path d="${TORSO}" fill="${G("shirt")}"/>
    <path d="M-30 -8 L0 42 L30 -8 Z" fill="${G("skin")}"/>
    <path d="M-46 -9 L-4 46 L-38 60 L-64 8 Z" fill="#8892B4"/><path d="M46 -9 L4 46 L38 60 L64 8 Z" fill="#8892B4"/>
    <path d="M-86 96 L-50 -6" stroke="${G("apron")}" stroke-width="21" stroke-linecap="round"/><path d="M86 96 L50 -6" stroke="${G("apron")}" stroke-width="21" stroke-linecap="round"/>
    <path d="M-92 94 Q0 86 92 94 L${c.legs ? 128 : 116} ${apronBottom} L${c.legs ? -128 : -116} ${apronBottom} Z" fill="${G("apron")}"/>
    <path d="M-90 100 Q0 92 90 100" stroke="#4B51A0" stroke-width="3" fill="none" opacity=".7"/>
    ${R(-62, 232, 124, 70, "#2A2D5E", 8)}<rect x="-56" y="238" width="112" height="58" rx="6" fill="none" stroke="#6168B2" stroke-width="2" stroke-dasharray="6 5" opacity=".7"/>
    <path d="M44 238 L60 276" stroke="#D8C9B5" stroke-width="2.5"/>
    <g transform="translate(60 276) rotate(-12)">${R(-14, 0, 28, 40, G("tag"), 4)}${C(0, 7, 3.6, "#2A2D5E")}${R(-9, 16, 18, 3, "#F1E2DA", 1, 'opacity=".7"')}${R(-9, 23, 13, 3, "#F1E2DA", 1, 'opacity=".7"')}</g>
    <g transform="translate(-69 40) rotate(28)">${R(-7, -27, 14, 54, "#C99A5B", 4)}${R(-7, -4, 14, 7, "#8E6A3A")}</g>`;
  const rim = c.rim ? `${rimLight(nid, "t", TORSO, c.rim, c.rimSide, c.rimOp * 0.8, 13, -0.6)}` : "";
  const head = `<g id="${nid}-head" transform="rotate(${c.tilt} 0 -40)">
    <path d="${HAIR_BACK}" fill="${G("hair")}"/>
    ${E(-117, -168, 17, 29, G("skin"))}${E(117, -168, 17, 29, G("skin"))}${E(-117, -166, 8, 16, "#C07F60", 'opacity=".5"')}${E(117, -166, 8, 16, "#C07F60", 'opacity=".5"')}
    <path d="${FACE}" fill="${G("skin")}"/><path d="${FACE}" fill="url(#${nid}-shade)"/>
    ${c.rim ? rimLight(nid, "f", FACE, c.rim, c.rimSide, c.rimOp, 10) : ""}
    ${E(-72, -110, 20, 11, "#E07A6E", 'opacity=".2"')}${E(72, -110, 20, 11, "#E07A6E", 'opacity=".2"')}
    <path d="M6 -142 Q14 -116 1 -106" stroke="#B4755A" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <use id="${nid}-eyes" href="#${nid}-e${c.eyes}"/>
    ${brows(c.brows)}
    <use id="${nid}-mouth" href="#${nid}-m${c.mouth}"/>
    <path d="${HAIR_FRONT}" fill="${G("hair")}"/>
    <path d="M-62 -318 C-22 -336 28 -336 70 -318" stroke="#6A6088" stroke-width="7" fill="none" stroke-linecap="round" opacity=".35"/>
    ${c.rim ? rimLight(nid, "h", HAIR_FRONT, c.rim, c.rimSide, c.rimOp * 0.7, 9) : ""}
  </g>`;
  const neck = `<path d="M-38 -74 L38 -74 L42 12 Q0 30 -42 12 Z" fill="${G("skin")}"/>${E(0, -42, 58, 16, "#A8664E", 'opacity=".35"')}`;
  // a gesture is a pose swap: the alternate arm sits hidden and the timeline cross-fades the two (2–3 frames)
  const arms = `<g id="${nid}-armLw">${arm(nid, -1, c.armL || {})}</g><g id="${nid}-armRw">${arm(nid, 1, c.armR || {})}</g>
    ${c.altArmL ? `<g id="${nid}-armL2w" opacity="0">${arm(`${nid}x`, -1, c.altArmL)}</g>` : ""}${c.altArmR ? `<g id="${nid}-armR2w" opacity="0">${arm(`${nid}x`, 1, c.altArmR)}</g>` : ""}`;
  return `<g id="${nid}">${library}${legs}<g id="${nid}-breath">${neck}${torso}${rim}${arms}${head}</g></g>`;
}

// mouth shapes from Thai text (stand-in for word timestamps): ~5.2 syllables/s, vowel → viseme, labials close
const V_A = /[าะัำฤ]/, V_I = /[ิีึืเแ]/, V_O = /[โอ็]/, V_U = /[ุู]/, LAB = /[มบปพผฟภว]/;
export function visemeKeys(text, start, dur, { end = "X", rate = 5.2 } = {}) {
  const chars = Array.from(text.replace(/\s+/g, ""));
  const n = Math.max(1, Math.round(dur * rate)), sd = dur / n, keys = [];
  for (let i = 0; i < n; i++) {
    const sl = chars.slice(Math.floor((i * chars.length) / n), Math.floor(((i + 1) * chars.length) / n)).join("");
    const v = V_U.test(sl) ? "U" : V_I.test(sl) ? "I" : V_A.test(sl) ? "A" : V_O.test(sl) ? "O" : i % 2 ? "O" : "A";
    keys.push([start + i * sd, v]);
    if (LAB.test(sl.slice(-1)) || i % 3 === 2) keys.push([start + i * sd + sd * 0.68, "X"]);
  }
  keys.push([start + dur, end]);
  return keys;
}

// ---------- props shared by the sets ----------
function washer(x, y, k, spinId) {
  const cx = x + 107, cy = y + 200;
  const clothes = [["#B8434A", -20, -18, 30, 20], ["#E8E2DA", 18, 10, 34, 18], ["#5D78B8", -8, 26, 28, 16], ["#D8B060", 26, -26, 18, 14]]
    .map(([c, dx, dy, rx, ry]) => E(dx, dy, rx, ry, c, 'opacity=".55"')).join("");
  return `<g>${R(x, y, 214, 330, G("washer"), 14)}${R(x, y, 214, 62, G("washerTop"), 14)}${R(x, y + 48, 214, 14, G("washer"))}
    ${R(x + 16, y + 18, 66, 24, "#151827", 5)}${R(x + 24, y + 26, 10, 8, "#5BE08A", 1, 'opacity=".8"')}${R(x + 38, y + 26, 10, 8, "#5BE08A", 1, 'opacity=".8"')}${R(x + 52, y + 26, 10, 8, "#5BE08A", 1, 'opacity=".5"')}
    ${C(x + 150, y + 30, 12, "#2A2F45", 'stroke="#8D94B0" stroke-width="3"')}${C(x + 186, y + 30, 5, k % 2 ? "#FFB347" : "#5BE08A")}${C(x + 186, y + 30, 14, G(k % 2 ? "amberGlow" : "greenGlow"), 'opacity=".55"')}
    ${C(cx, cy, 84, "#262A3E")}${C(cx, cy, 74, "none", `stroke="${G("chrome")}" stroke-width="13"`)}${C(cx, cy, 63, G("glass"))}
    <clipPath id="${gid(`wc${k}`)}"><circle cx="${cx}" cy="${cy}" r="62"/></clipPath>
    <g clip-path="url(#${gid(`wc${k}`)})"><g transform="translate(${cx} ${cy})"><g id="${spinId}"><circle r="62" fill="none"/>${clothes}</g></g>${R(cx - 64, cy + 14, 128, 60, "#7FA2D8", 0, 'opacity=".16"')}</g>
    <path d="M${cx - 44} ${cy - 30} A54 54 0 0 1 ${cx + 22} ${cy - 50}" stroke="#fff" stroke-width="8" opacity=".2" fill="none" stroke-linecap="round"/>
    ${R(x + 8, y + 318, 198, 12, "#000", 4, 'opacity=".3"')}</g>`;
}
export function cagedBulb(x, y, { cordTop = -60, color = "red", lit = 1 } = {}) {
  const fill = color === "red" ? G("bulbRed") : G("bulbWarm");
  return `<g><path d="M${x} ${cordTop} L${x} ${y - 46}" stroke="#0A0710" stroke-width="5"/>${R(x - 14, y - 50, 28, 26, "#1A1418", 4)}
    <g opacity="${lit}">${C(x, y, 30, fill)}</g>
    <path d="M${x - 30} ${y - 26} Q${x - 46} ${y + 8} ${x} ${y + 40} Q${x + 46} ${y + 8} ${x + 30} ${y - 26} M${x} ${y - 26} L${x} ${y + 40} M${x - 40} ${y + 4} Q${x} ${y + 16} ${x + 40} ${y + 4}" stroke="#1C1216" stroke-width="3.5" fill="none"/></g>`;
}
export function redTag(x, y, rot = 0, s = 1, label = "") {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${R(-22, 0, 44, 64, G("tag"), 6)}${C(0, 11, 5, "#1A0D10")}${R(-15, 26, 30, 4, "#F1E2DA", 2, 'opacity=".7"')}${R(-15, 36, 22, 4, "#F1E2DA", 2, 'opacity=".7"')}${label}</g>`;
}
function steam(seed, n, box, op = [0.04, 0.08], fill = "#E9E0F2") {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => E(box[0] + r() * box[2], box[1] + r() * box[3], 180 + r() * 260, 50 + r() * 90, fill, `opacity="${f1(op[0] + r() * (op[1] - op[0]))}" id="${gid(`st${i}`)}"`)).join("");
}
function dust(seed, n, box, fill = "#FFB7A0") {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => C(box[0] + r() * box[2], box[1] + r() * box[3], 1.4 + r() * 2.6, fill, `opacity="${f1(0.2 + r() * 0.45)}" id="${gid(`du${i}`)}"`)).join("");
}
// timeline code that drifts the haze and dust of a world (seeded, so every render matches)
export function atmosJs(dur, seed = 3, nSteam = 6, nDust = 22) {
  const r = rng(seed + 100), out = [];
  for (let i = 0; i < nSteam; i++) out.push(`tl.to("#${gid(`st${i}`)}", { x: ${f1(40 + r() * 70)}, y: ${f1(-10 - r() * 20)}, duration: ${f1(dur)}, ease: "none" }, 0);`);
  for (let i = 0; i < nDust; i++) out.push(`tl.to("#${gid(`du${i}`)}", { x: ${f1((r() - 0.5) * 50)}, y: ${f1(-30 - r() * 60)}, duration: ${f1(dur)}, ease: "none" }, 0);`);
  return out.join("\n");
}

// ---------- SET 1 · the shop at night (main set) ----------
// Laundromat in the lane behind the fresh market: tiled night wall, four front-loaders, one red caged bulb over the
// counter (the signature light), the price board, a wine-coloured counter with the ticket printer in front.
export const SHOP = { bulb: [905, 170], narrator: [1190, 474], counterY: 768, printer: [690, 700] };
export function shopWorld(o = {}) {
  const c = { nar: "", blurBg: 0, spin: true, ...o };
  const r = rng(21);
  const tiles = [];
  for (let x = -96; x < 2016; x += 64) tiles.push(`M${x} 20 V760`);
  for (let y = 20; y < 760; y += 64) tiles.push(`M-96 ${y} H2016`);
  const bottles = [[150, "#5B8C8A", 60, 76], [230, "#E6E0D6", 54, 64], [300, "#C98A3A", 44, 58], [380, "#7E55AE", 50, 70], [470, "#E6E0D6", 60, 80], [560, "#B8434A", 42, 52], [640, "#5B8C8A", 54, 68], [740, "#E6E0D6", 48, 60], [830, "#C98A3A", 58, 74], [930, "#6F7FB0", 46, 56]]
    .map(([x, col, w, h]) => R(x, 318 - h, w, h, col, 8, 'opacity=".55"') + R(x + w * 0.3, 318 - h - 12, w * 0.4, 14, "#2A2232", 3, 'opacity=".7"')).join("");
  const outside = bokeh(31, 14, [-96, 120, 200, 600], ["#FFB060", "#FF5A40", "#7FB0FF"], [10, 30], [0.25, 0.6]);
  const bg = `${R(-96, -54, 2112, 860, G("wallShop"))}<path d="${tiles.join(" ")}" stroke="#fff" stroke-opacity=".035" stroke-width="2"/>
    ${R(-96, -54, 2112, 72, "#0C0811")}${R(-96, 16, 2112, 8, "#2A1E36")}
    ${R(250, 34, 460, 16, "#B8C8EC", 8, 'opacity=".6"')}${E(480, 80, 380, 90, G("coolGlow"))}${R(1300, 34, 420, 16, "#B8C8EC", 8, 'opacity=".35"')}
    ${R(-96, 104, 206, 690, "#140E1E")}${R(-80, 120, 172, 650, "#0C1228")}<g filter="${G("b7")}">${outside}</g>${R(-80, 120, 172, 650, "#9FB6E8", 0, 'opacity=".06"')}${R(86, 104, 24, 690, "#241A2E")}
    ${R(110, 318, 1000, 14, "#2E1C26")}${R(110, 330, 1000, 6, "#000", 0, 'opacity=".3"')}${bottles}
    ${[0, 1, 2, 3].map((k) => washer(140 + k * 238, 428, k, gid(`spin${k}`))).join("")}
    ${R(1424, 104, 470, 548, "#2B1316", 8)}${R(1440, 120, 438, 516, G("board"), 4)}
    ${R(1520, 150, 280, 26, "#EDE5E0", 6, 'opacity=".55"')}${[0, 1, 2, 3, 4].map((i) => R(1480, 214 + i * 40, 230 + r() * 60, 12, "#EDE5E0", 6, 'opacity=".32"') + R(1792, 214 + i * 40, 50, 12, "#EDE5E0", 6, 'opacity=".32"')).join("")}
    ${[0, 1, 2].map((i) => R(1470, 448 + i * 52, 300 + r() * 60, 15, "#EA3B34", 6, 'opacity=".7"')).join("")}
    ${glow(SHOP.bulb[0], SHOP.bulb[1], 760, "redGlow", 0.78)}`;
  const counter = `${R(560, 762, 1460, 44, G("counterTop"))}${R(560, 762, 1460, 5, "#C9706A", 0, 'opacity=".5"')}${R(560, 804, 1460, 340, G("counterFront"))}
    ${[700, 980, 1260, 1540, 1820].map((x) => R(x, 830, 6, 300, "#000", 0, 'opacity=".22"')).join("")}
    ${R(-96, 760, 656, 380, G("floorShop"))}${R(150, 840, 300, 150, "#2F4F86", 14, 'opacity=".75"')}${E(300, 842, 150, 26, "#E8E2DA", 'opacity=".45"')}
    <g transform="translate(${SHOP.printer[0]} ${SHOP.printer[1]})">${R(0, 0, 180, 72, G("printer"), 12)}${R(26, -4, 128, 12, "#0A090C", 5)}${R(54, -60, 72, 58, G("paper"), 2)}${R(62, -48, 48, 4, PAL.ink, 1, 'opacity=".5"')}${R(62, -38, 36, 4, PAL.ink, 1, 'opacity=".4"')}${C(152, 52, 6, "#3BE37A")}${C(152, 52, 18, G("greenGlow"), 'opacity=".6"')}</g>
    <g transform="translate(1700 744)"><path d="M-34 18 Q-34 -22 0 -24 Q34 -22 34 18 Z" fill="#C9A45A"/>${R(-44, 16, 88, 8, "#8A6A34", 3)}${C(0, -28, 6, "#E8C878")}</g>
    ${R(1770, 676, 190, 26, "#5B8C8A", 6)}${R(1760, 702, 200, 30, "#E6E0D6", 6)}${R(1776, 732, 180, 32, "#A65A66", 6)}
    <path d="M1590 690 L1590 764" stroke="#9A9AA8" stroke-width="5"/>${redTag(1590, 712, -8, 0.8)}${redTag(1596, 728, 10, 0.8)}
    ${[1080, 1230, 1380].map((x, i) => `<path d="M${x} 800 L${x + 4} 830" stroke="#D8C9B5" stroke-width="2"/>` + redTag(x + 4, 830, i % 2 ? 7 : -6, 0.7)).join("")}`;
  const atm = `<g filter="${G("b24")}">${steam(11, 6, [100, 120, 1700, 600])}</g>${dust(12, 22, [600, 60, 800, 700])}`;
  const bgWrap = c.blurBg ? `<g filter="${G(c.blurBg >= 10 ? "b12" : c.blurBg >= 6 ? "b7" : "b4")}">${bg}</g>` : bg;
  return `${bgWrap}${cagedBulb(SHOP.bulb[0], SHOP.bulb[1], { cordTop: -60 })}${glow(SHOP.bulb[0], SHOP.bulb[1], 150, "redGlow", 0.9)}${c.nar}${counter}${atm}
    ${glow(SHOP.bulb[0], SHOP.bulb[1], 1150, "redSoft", 0.34)}`;
}
export function spinJs(dur, n = 4, turns = 0.55) {
  return Array.from({ length: n }, (_, k) => `tl.to("#${gid(`spin${k}`)}", { rotation: ${f1(360 * turns * dur * (k % 2 ? -1 : 1))}, transformOrigin: "50% 50%", duration: ${f1(dur)}, ease: "none" }, 0);`).join("\n");
}

// ---------- exterior · the lane behind the market (part of the main set) ----------
export const ALLEY = { bulb: [1302, 432], window: [1004, 470, 236, 252], door: [1252, 470, 104, 252] };
export function alleyWorld() {
  const r = rng(41);
  const far = Array.from({ length: 9 }, (_, i) => {
    const x = -96 + i * 250 + r() * 60, w = 170 + r() * 90, h = 120 + r() * 200;
    const wins = Array.from({ length: 6 }, () => R(x + 14 + r() * (w - 34), 600 - h + 20 + r() * (h - 50), 12, 16, "#F0B060", 2, `opacity="${f1(0.15 + r() * 0.45)}"`)).join("");
    return R(x, 600 - h, w, h + 20, "#241C44") + wins;
  }).join("");
  const stall = (x, y, w, flip) => `${R(x, y + 60, w, 330, "#2C2446")}${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => R(x + 10, y + 90 + i * 36, w - 20, 4, "#40385E")).join("")}
    <path d="M${x - 30} ${y + 70} L${x + w + 30} ${y + 70} L${x + w + (flip ? 50 : 10)} ${y} L${x - (flip ? 10 : 50)} ${y} Z" fill="#3C3860"/><path d="M${x - 30} ${y + 70} L${x + w + 30} ${y + 70}" stroke="#4E4B72" stroke-width="5"/>`;
  const [wx, wy, ww, wh] = ALLEY.window, [dx, dy, dw, dh] = ALLEY.door;
  const shop = `${R(950, 380, 450, 400, "#251E35")}${R(950, 380, 450, 40, "#2E2440")}
    ${R(wx, wy, ww, wh, G("shopGlow"))}${[0, 1, 2].map((i) => C(wx + 42 + i * 76, wy + 150, 30, "#2A3350", 'opacity=".8"') + C(wx + 42 + i * 76, wy + 150, 22, "#465680", 'opacity=".8"') + R(wx + 6 + i * 76, wy + 104, 72, 100, "#2A3350", 6, 'opacity=".25"')).join("")}
    ${R(wx, wy, ww, 26, "#2A1E36", 0, 'opacity=".55"')}${T(wx + ww / 2, wy + 64, "ซักรีด", { size: 38, weight: 800, fill: "#2B2742", op: 0.85 })}
    ${R(dx, dy, dw, dh, "#8FA8D8", 0, 'opacity=".55"')}${R(dx + 6, dy + 6, dw - 12, dh - 12, "#1C2440", 0, 'opacity=".45"')}${T(dx + dw / 2, dy + 120, "02:00–04:00", { size: 15, weight: 600, fill: "#EDE5E0", op: 0.8, tex: 1 })}
    ${R(1368, 598, 26, 46, "#4A4458", 3)}${R(1372, 606, 18, 6, "#15111C", 2)}${T(1381, 664, "ช่องรับผ้า", { size: 10, weight: 600, fill: "#C9C0D0", op: 0.8, tex: 1 })}
    ${R(990, 452, 380, 14, "#3A2030")}`;
  return `${R(-96, -54, 2112, 700, G("sky"))}${E(960, 610, 1400, 220, "#6A4A7A", `opacity=".5" filter="${G("b40")}"`)}${far}
    <path d="M-96 140 Q600 230 2016 120 M-96 200 Q900 300 2016 220 M-96 90 Q1100 180 2016 60" stroke="#07050C" stroke-width="3" fill="none"/>
    ${stall(-60, 330, 420, false)}${stall(380, 360, 380, false)}${stall(1500, 330, 520, true)}
    ${shop}${glow(ALLEY.bulb[0], ALLEY.bulb[1], 520, "redGlow", 0.95)}${glow(1120, 600, 700, "coolGlow", 0.7)}${cagedBulb(ALLEY.bulb[0], ALLEY.bulb[1], { cordTop: 380 })}
    ${R(-96, 760, 2112, 380, G("ground"))}
    <g filter="${G("b12")}">${E(ALLEY.bulb[0], 900, 46, 190, "#C8301E", 'opacity=".4"')}${E(wx + ww / 2, 880, 120, 150, "#9FB8E8", 'opacity=".16"')}</g>
    ${E(700, 930, 520, 26, "#2A2240", 'opacity=".5"')}
    <path d="M-96 1134 L-96 760 L180 700 L240 1134 Z" fill="#0A0710"/>${R(1760, 700, 300, 440, "#0A0710")}
    <g filter="${G("b24")}">${steam(44, 5, [-96, 680, 2112, 200], [0.05, 0.1], "#8A7AA8")}</g>${dust(45, 16, [600, 300, 1000, 500], "#FFC8B0")}`;
}

// ---------- SET 2 · the lair: the drying room under the shop ----------
// Darkest and most saturated grade (§7.5): wine walls, violet shadow, copper pipes, dryer No. 13 with an amber
// window, a rail of laundry sacks with red tags, a workbench under one bare bulb.
export const LAIR = { dryer: [570, 575], bulb: [1500, 262], narrator: [1500, 500], tally: [1360, 742] };
export function lairWorld(o = {}) {
  const c = { nar: "", blurBg: 0, dryerOn: 1, ...o };
  const r = rng(61);
  const [dx, dy] = LAIR.dryer;
  const blotch = Array.from({ length: 16 }, () => E(-96 + r() * 2112, -54 + r() * 900, 60 + r() * 160, 30 + r() * 80, r() > 0.5 ? "#3A1424" : "#12040B", `opacity="${f1(0.25 + r() * 0.35)}"`)).join("");
  const bags = Array.from({ length: 7 }, (_, i) => {
    const x = 1090 + i * 132, y = 214, h = 250 + r() * 60, w = 112 + r() * 26;
    return `<path d="M${x} ${y} L${x} ${y + 34}" stroke="#9A96A6" stroke-width="5"/><path d="M${x - w * 0.22} ${y + 34} Q${x - w * 0.6} ${y + h * 0.5} ${x - w * 0.5} ${y + h} Q${x} ${y + h + 18} ${x + w * 0.5} ${y + h} Q${x + w * 0.6} ${y + h * 0.5} ${x + w * 0.22} ${y + 34} Z" fill="${G("bag")}"/>
      <path d="M${x - w * 0.22} ${y + 44} Q${x} ${y + 56} ${x + w * 0.22} ${y + 44}" stroke="#2E221E" stroke-width="5" fill="none"/>
      <path d="M${x + 12} ${y + 50} L${x + 20} ${y + 92}" stroke="#D8C9B5" stroke-width="2"/>${redTag(x + 20, y + 92, i % 2 ? 9 : -7, 0.9)}`;
  }).join("");
  const bg = `${R(-96, -54, 2112, 1000, G("wallLair"))}${blotch}${E(1500, 140, 760, 300, "#5A2486", `opacity=".42" filter="${G("b40")}"`)}${E(300, 900, 700, 260, "#4A1A6A", `opacity=".3" filter="${G("b40")}"`)}
    ${R(-96, 52, 2112, 22, G("copper"))}${R(-96, 96, 2112, 16, G("copper"), 0, 'opacity=".7"')}${[200, 640, 1080, 1520, 1960].map((x) => R(x, 46, 30, 34, "#5A2E18", 4)).join("")}
    ${R(1000, 74, 22, 880, G("copper"), 0, 'opacity=".6"')}
    <path d="M-96 180 L120 180 L120 250 L220 250 L220 320 L320 320 L320 390 L420 390 L420 460 L-96 460 Z" fill="#170610"/><path d="M-96 180 L120 180 M120 250 L220 250 M220 320 L320 320 M320 390 L420 390" stroke="#5A3040" stroke-width="5"/>
    <path d="M-60 -54 L260 -54 L420 470 L40 470 Z" fill="#F2D9B0" opacity=".05" filter="${G("b24")}"/>
    ${R(1040, 205, 980, 10, "#8A8A96", 4)}${bags}
    ${R(290, 250, 560, 690, G("metalDark"), 18)}${R(290, 250, 560, 60, "#47384C", 18)}${[0, 1, 2, 3, 4, 5].map((i) => C(310 + i * 104, 280, 5, "#6E6070")).join("")}
    ${T(dx, 350, "13", { size: 112, weight: 900, fill: "#E9C9A0", op: 0.5 })}
    ${R(760, 420, 70, 170, "#2A2030", 8)}${C(795, 460, 18, "#7A2418")}${C(795, 520, 12, "#E0A040", `opacity="${0.4 + 0.5 * c.dryerOn}"`)}
    <g id="${gid("dglow")}" opacity="${0.15 + 0.85 * c.dryerOn}">${glow(dx, dy, 820, "amberGlow", 0.85)}</g>
    ${C(dx, dy, 214, "#1E1520")}${C(dx, dy, 196, "none", `stroke="${G("chromeDark")}" stroke-width="26"`)}${C(dx, dy, 170, "#2A0E08")}<g id="${gid("dwin")}" opacity="${0.3 + 0.7 * c.dryerOn}">${C(dx, dy, 170, G("amberWindow"))}</g>
    <clipPath id="${gid("dwc")}"><circle cx="${dx}" cy="${dy}" r="168"/></clipPath>
    <g clip-path="url(#${gid("dwc")})"><g transform="translate(${dx} ${dy})"><g id="${gid("drum")}"><circle r="168" fill="none"/>${[[-60, -40, 70, 40], [50, 30, 80, 36], [-20, 80, 60, 30], [70, -70, 40, 30], [-90, 50, 40, 30]].map(([x, y, rx, ry]) => E(x, y, rx, ry, "#3A1408", 'opacity=".5"')).join("")}</g></g></g>
    <path d="M${dx - 120} ${dy - 70} A140 140 0 0 1 ${dx + 30} ${dy - 138}" stroke="#FFF2D8" stroke-width="12" opacity=".22" fill="none" stroke-linecap="round"/>
    ${R(-96, 930, 1200, 260, "#0E0509")}
    ${glow(LAIR.bulb[0], LAIR.bulb[1] + 120, 520, "warmGlow", 0.75)}`;
  const bench = `${R(1080, 760, 940, 40, G("bench"))}${R(1080, 760, 940, 4, "#E0A070", 0, 'opacity=".45"')}${R(1080, 798, 940, 340, G("benchFront"))}
    <g transform="translate(${LAIR.tally[0]} ${LAIR.tally[1]})">${C(0, 0, 30, G("chrome"))}${C(0, 0, 23, "#4A4E5E")}${R(-17, -8, 34, 16, "#0E0C12", 3)}${R(-6, -42, 12, 14, G("chrome"), 3)}</g>
    <path d="M1690 690 L1690 762" stroke="#9A9AA8" stroke-width="5"/>${redTag(1690, 706, -10, 0.75)}${redTag(1694, 720, 6, 0.75)}${redTag(1688, 734, -3, 0.75)}
    ${R(1800, 726, 170, 36, "#3A2A44", 4)}${R(1806, 720, 160, 10, "#E8D7CE", 2, 'opacity=".7"')}`;
  const atm = `<g filter="${G("b24")}">${steam(63, 6, [200, 200, 1700, 700], [0.04, 0.09], "#F0D8C8")}</g>${dust(64, 20, [1100, 180, 800, 600], "#FFD8A0")}`;
  const bgWrap = c.blurBg ? `<g filter="${G(c.blurBg >= 10 ? "b12" : c.blurBg >= 6 ? "b7" : "b4")}">${bg}</g>` : bg;
  return `${bgWrap}${cagedBulb(LAIR.bulb[0], LAIR.bulb[1], { cordTop: 60, color: "warm" })}${glow(LAIR.bulb[0], LAIR.bulb[1], 120, "warmGlow", 0.9)}${c.nar}${bench}${atm}
    ${R(-96, -54, 2112, 1188, "#4A0A3A", 0, 'opacity=".16"')}`;
}
export const drumJs = (dur, turns = 0.7, at = 0) => `tl.to("#${gid("drum")}", { rotation: ${f1(360 * turns * dur)}, transformOrigin: "50% 50%", duration: ${f1(dur)}, ease: "none" }, ${f1(at)});`;

// ---------- inserts (close-ups drawn straight in frame units, 1920×1080 + overscan) ----------
const HAND_FONT = `'Hand TH', 'Looped TH', sans-serif`; // single quotes: these land inside style="…" attributes

// the thermal ticket printer on the counter, red bokeh behind; the ticket prints upward out of the slot
export const PRINTER = { slotY: 588, tkX: 770, tkW: 380, tkH: 520 };
export function printerInsert({ written = false } = {}) {
  const { slotY, tkX, tkW, tkH } = PRINTER;
  const bg = `${R(-96, -54, 2112, 1188, "#3A1226")}${glow(960, 420, 820, "redSoft", 0.8)}<g filter="${G("b24")}">${bokeh(71, 18, [-96, -54, 2112, 860], ["#E8402C", "#FF7A4A", "#B0242A", "#FFB060", "#7E55AE"], [70, 180], [0.28, 0.62])}</g>`;
  const counter = `${R(-96, 800, 2112, 400, G("counterTop"))}${R(-96, 800, 2112, 6, "#D07A70", 0, 'opacity=".45"')}${E(960, 905, 560, 34, "#000", 'opacity=".45"')}`;
  const printer = `${R(560, 560, 800, 350, G("printer"), 44)}${R(560, 560, 800, 70, "#3A3442", 44)}${R(560, 600, 800, 30, "#2A2532")}${R(640, slotY - 10, 640, 22, "#07060A", 10)}
    ${R(600, 700, 720, 3, "#fff", 0, 'opacity=".05"')}${R(600, 760, 720, 3, "#fff", 0, 'opacity=".04"')}
    ${C(1256, 846, 10, "#3BE37A")}${C(1256, 846, 46, G("greenGlow"), 'opacity=".8"')}${R(610, 830, 120, 34, "#1A161E", 8)}`;
  const hw = written ? `<text x="${tkX + 40}" y="${tkH - 96}" style="font: 400 50px ${HAND_FONT}" fill="#1E2A6A" transform="rotate(-3 ${tkX + 40} ${tkH - 96})">เสี่ยวิทย์ ตึกแดง</text>` : "";
  const ticket = `<g id="${gid("tk")}">${R(tkX, 0, tkW, tkH, G("paper"))}
    ${T(tkX + tkW / 2, 92, "ซักรีด", { size: 66, weight: 800, fill: PAL.ink })}${T(tkX + tkW / 2, 124, "NO STAINS LEFT", { size: 13, weight: 600, fill: PAL.ink, ls: 6, font: "'IBM Plex Mono', monospace", tex: 1 })}
    <path d="M${tkX + 24} 150 H${tkX + tkW - 24}" stroke="${PAL.ink}" stroke-width="2" stroke-dasharray="8 6" opacity=".5"/>
    ${T(tkX + 26, 190, "ใบที่ 0207", { size: 20, weight: 500, fill: PAL.ink, anchor: "start", font: "'Looped TH'" })}${T(tkX + tkW - 26, 190, "02:41", { size: 20, weight: 500, fill: PAL.ink, anchor: "end", font: "'Looped TH'" })}
    ${T(tkX + 26, 226, "1 × ซักอบ", { size: 20, weight: 500, fill: PAL.ink, anchor: "start", font: "'Looped TH'" })}${T(tkX + tkW - 26, 226, "60", { size: 20, weight: 500, fill: PAL.ink, anchor: "end", font: "'Looped TH'" })}
    ${T(tkX + 26, tkH - 150, "รอยที่อยากให้หาย (ไม่บังคับ)", { size: 19, weight: 500, fill: PAL.ink, anchor: "start", font: "'Looped TH'" })}
    <path d="M${tkX + 26} ${tkH - 82} H${tkX + tkW - 26}" stroke="${PAL.ink}" stroke-width="2" stroke-dasharray="3 6" opacity=".55"/>${hw}</g>`;
  return `${bg}${counter}<clipPath id="${gid("slot")}"><rect x="-96" y="-54" width="2112" height="${slotY + 54}"/></clipPath>
    <g clip-path="url(#${gid("slot")})"><g transform="translate(0 ${slotY - tkH})">${ticket}</g></g>${printer}
    ${glow(960, 300, 900, "redSoft", 0.5)}`;
}
// print `px` of paper upward over `d` seconds (uniform), starting with `from` px already out
export const printJs = (t, d, from, to) => `tl.fromTo("#${gid("tk")}", { y: ${PRINTER.tkH - from} }, { y: ${PRINTER.tkH - to}, duration: ${f1(d)}, ease: "none" }, ${f1(t)});`;

// washer door close-up: the water runs red, then clear ("ซักจนไม่เหลือรอย")
export function drumInsert() {
  const cx = 960, cy = 560;
  const clothes = [["#C9484E", -150, -90, 150, 80], ["#ECE6DE", 120, 60, 170, 76], ["#5D78B8", -60, 150, 140, 64], ["#E0B870", 170, -150, 90, 60], ["#ECE6DE", -200, 90, 90, 56]]
    .map(([c, x, y, rx, ry]) => E(x, y, rx, ry, c, 'opacity=".62"')).join("");
  const bubbles = bokeh(81, 26, [cx - 380, cy - 380, 760, 760], ["#FFFFFF"], [6, 22], [0.12, 0.35]);
  return `${R(-96, -54, 2112, 1188, G("washer"))}${R(-96, -54, 2112, 1188, "#120A1C", 0, 'opacity=".45"')}
    ${C(cx, cy, 520, "#262A3E")}${C(cx, cy, 470, "none", `stroke="${G("chrome")}" stroke-width="66"`)}${C(cx, cy, 430, G("glass"))}
    <clipPath id="${gid("dc")}"><circle cx="${cx}" cy="${cy}" r="428"/></clipPath>
    <g clip-path="url(#${gid("dc")})">
      <g transform="translate(${cx} ${cy})"><g id="${gid("tumble")}"><circle r="430" fill="none"/>${clothes}</g></g>
      ${R(cx - 440, cy + 40, 880, 420, "#8FB0E0", 0, 'opacity=".22"')}
      <g id="${gid("redwater")}">${R(cx - 440, cy - 440, 880, 880, "#B0261A", 0, 'opacity=".5"')}${R(cx - 440, cy + 40, 880, 420, "#7A1410", 0, 'opacity=".45"')}</g>
      <g id="${gid("bub")}">${bubbles}</g>
    </g>
    <path d="M${cx - 300} ${cy - 190} A360 360 0 0 1 ${cx + 120} ${cy - 350}" stroke="#fff" stroke-width="30" opacity=".16" fill="none" stroke-linecap="round"/>
    ${glow(420, 160, 700, "redSoft", 0.55)}`;
}

// a fresh ticket on the counter, top-down; a hand writes on the "(ไม่บังคับ)" line
export function ticketWriteInsert() {
  const x = 560, y = 170, w = 760, h = 760;
  const r = rng(91);
  let d = `M${x + 70} ${y + 560}`;
  for (let i = 0; i < 18; i++) { const px = x + 70 + i * 30; d += ` Q${f1(px + 8)} ${f1(y + 520 - r() * 40)} ${f1(px + 15)} ${f1(y + 556 + r() * 10)} T${f1(px + 30)} ${f1(y + 552 - r() * 12)}`; }
  const handPen = `<g id="${gid("pen")}"><g id="${gid("penbob")}"><g transform="translate(${x + 70} ${y + 556})">
    <path d="M0 0 L-14 -30 L210 -300 L236 -276 Z" fill="#1E2A6A"/><path d="M0 0 L-14 -30 L-4 -24 Z" fill="#C9A45A"/>
    <path d="M70 -60 Q150 -40 230 -110 Q300 -170 340 -120 Q380 -60 300 20 Q210 110 100 60 Q40 30 70 -60 Z" fill="${G("skin")}"/>
    ${E(150, -70, 46, 24, "#D89A78", 'opacity=".5"')}</g></g></g>`;
  return `${R(-96, -54, 2112, 1188, G("counterTop"))}${bokeh(92, 10, [-96, -54, 2112, 1188], ["#FF6A50", "#FFB070"], [80, 160], [0.05, 0.12])}
    <g transform="rotate(-4 960 540)">${E(x + w / 2 + 24, y + h + 20, w * 0.5, 30, "#000", `opacity=".35" filter="${G("b12")}"`)}${R(x, y, w, h, G("paper"), 4)}
      ${T(x + w / 2, y + 110, "ซักรีด", { size: 96, weight: 800, fill: PAL.ink })}${T(x + w / 2, y + 152, "NO STAINS LEFT", { size: 18, weight: 600, fill: PAL.ink, ls: 9, font: "'IBM Plex Mono', monospace", tex: 1 })}
      <path d="M${x + 40} ${y + 190} H${x + w - 40}" stroke="${PAL.ink}" stroke-width="3" stroke-dasharray="12 8" opacity=".5"/>
      ${T(x + 44, y + 250, "ใบที่ 0208", { size: 32, weight: 500, fill: PAL.ink, anchor: "start", font: "'Looped TH'" })}${T(x + w - 44, y + 250, "คืนวันอังคาร 02:13", { size: 32, weight: 500, fill: PAL.ink, anchor: "end", font: "'Looped TH'" })}
      ${T(x + 44, y + 306, "1 × ซักอบ", { size: 32, weight: 500, fill: PAL.ink, anchor: "start", font: "'Looped TH'" })}${T(x + w - 44, y + 306, "60", { size: 32, weight: 500, fill: PAL.ink, anchor: "end", font: "'Looped TH'" })}
      <path d="M${x + 40} ${y + 350} H${x + w - 40}" stroke="${PAL.ink}" stroke-width="3" stroke-dasharray="12 8" opacity=".5"/>
      ${T(x + 44, y + 440, "รอยที่อยากให้หาย", { size: 40, weight: 700, fill: PAL.ink, anchor: "start", font: "'Looped TH'" })}${T(x + 380, y + 440, "(ไม่บังคับ)", { size: 34, weight: 500, fill: "#8A2A22", anchor: "start", font: "'Looped TH'" })}
      <path d="M${x + 44} ${y + 590} H${x + w - 44}" stroke="${PAL.ink}" stroke-width="3" stroke-dasharray="4 9" opacity=".6"/>
      <path id="${gid("ink")}" d="${d}" stroke="#1E2A6A" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2400" stroke-dashoffset="2400"/>
      ${handPen}</g>
    ${glow(300, 100, 900, "redSoft", 0.5)}`;
}
export const writeJs = (t, d) => `tl.to("#${gid("ink")}", { attr: { "stroke-dashoffset": 1300 }, duration: ${f1(d)}, ease: "none" }, ${f1(t)});
tl.fromTo("#${gid("pen")}", { x: 0, y: 0 }, { x: 540, y: -8, duration: ${f1(d)}, ease: "none" }, ${f1(t)});
tl.fromTo("#${gid("penbob")}", { y: 0 }, { y: -14, duration: 0.09, yoyo: true, repeat: ${Math.max(1, Math.floor(d / 0.09)) | 1}, ease: "sine.inOut" }, ${f1(t)});`;

// dryer No. 13, close: stencil, rivets, the amber window turning
export function dryerInsert() {
  const cx = 1010, cy = 600;
  const rivets = [...Array(9)].map((_, i) => C(200 + i * 200, 90, 9, "#6E6070") + C(200 + i * 200, 1010, 9, "#6E6070")).join("");
  return `${R(-96, -54, 2112, 1188, G("metalDark"))}${R(-96, -54, 2112, 210, "#47384C")}${rivets}
    ${T(cx, 250, "13", { size: 230, weight: 900, fill: "#E9C9A0", op: 0.55 })}${R(cx - 210, 270, 420, 10, "#E9C9A0", 3, 'opacity=".3"')}
    ${glow(cx, cy, 900, "amberGlow", 0.7)}
    ${C(cx, cy, 470, "#1E1520")}${C(cx, cy, 430, "none", `stroke="${G("chromeDark")}" stroke-width="60"`)}${C(cx, cy, 380, G("amberWindow"))}
    <clipPath id="${gid("dwc")}"><circle cx="${cx}" cy="${cy}" r="378"/></clipPath>
    <g clip-path="url(#${gid("dwc")})"><g transform="translate(${cx} ${cy})"><g id="${gid("drum")}"><circle r="380" fill="none"/>${[[-130, -90, 160, 90], [110, 70, 180, 80], [-40, 180, 130, 70], [160, -160, 90, 70], [-200, 110, 90, 64]].map(([x, y, rx, ry]) => E(x, y, rx, ry, "#3A1408", 'opacity=".5"')).join("")}</g></g></g>
    <path d="M${cx - 270} ${cy - 160} A320 320 0 0 1 ${cx + 70} ${cy - 310}" stroke="#FFF2D8" stroke-width="26" opacity=".2" fill="none" stroke-linecap="round"/>
    ${R(1640, 420, 180, 420, "#2A2030", 14)}${C(1730, 520, 50, "#7A2418")}${C(1730, 700, 34, "#E0A040", 'opacity=".85"')}${C(1730, 700, 90, G("amberGlow"), 'opacity=".6"')}
    <g filter="${G("b24")}">${steam(101, 4, [-96, 0, 2112, 500], [0.06, 0.12], "#F0D8C8")}</g>`;
}

// red tags, close: the receipt chorus (each tag is a customer's line, read in the narrator's voice)
export function tagCard(x, y, rot, lines, { id = "", s = 1 } = {}) {
  const text = lines.map((l, i) => `<text x="40" y="${232 + i * 70}" style="font: 400 60px ${HAND_FONT}" fill="#1E2A5A">${l}</text>`).join("");
  return `<g ${id ? `id="${id}"` : ""}><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${R(16, 22, 560, 400, "#000", 26, `opacity=".4" filter="${G("b12")}"`)}
    ${R(0, 0, 560, 400, G("tag"), 26)}${C(70, 70, 24, "#1A0D10")}${C(70, 70, 34, "none", 'stroke="#E8B0A0" stroke-width="5" opacity=".5"')}
    ${R(22, 150, 516, lines.length * 70 + 44, "#F1E2DA", 12, 'opacity=".92"')}${text}
    <path d="M70 46 Q20 -60 -60 -120" stroke="#D8C9B5" stroke-width="5" fill="none"/></g></g>`;
}
export function chorusInsert(a, b) {
  return `${R(-96, -54, 2112, 1188, G("bench"))}<g filter="${G("b24")}">${bokeh(111, 12, [-96, -54, 2112, 600], ["#FFB060", "#FFD8A0", "#E8402C"], [60, 150], [0.12, 0.3])}</g>
    ${R(-96, 760, 2112, 400, "#1E0C08", 0, 'opacity=".5"')}
    ${tagCard(170, 280, -7, a, { id: gid("tagA") })}${tagCard(1080, 330, 5, b, { id: gid("tagB") })}
    ${glow(1500, 0, 900, "warmGlow", 0.5)}`;
}

// the hand tally counter, close; digits are <text> nodes the timeline rewrites
export function tallyInsert(start = "0271") {
  const cx = 960, cy = 560;
  const digits = [...start].map((d, i) => `${R(cx - 236 + i * 120, cy - 86, 112, 172, "#0E0C12", 10)}<text id="${gid(`dg${i}`)}" x="${cx - 180 + i * 120}" y="${cy + 52}" text-anchor="middle" style="font: 700 140px Kanit" fill="#EDE8E4">${d}</text>`).join("");
  return `${R(-96, -54, 2112, 1188, "#36141E")}${glow(960, 540, 900, "amberGlow", 0.45)}<g filter="${G("b24")}">${bokeh(121, 16, [-96, -54, 2112, 1188], ["#FFB060", "#FFD8A0", "#E8402C"], [70, 170], [0.18, 0.42])}</g>
    ${E(cx + 30, cy + 470, 460, 50, "#000", `opacity=".5" filter="${G("b12")}"`)}
    <g id="${gid("btn")}">${R(cx - 50, cy - 450, 100, 120, G("chrome"), 18)}${R(cx - 70, cy - 352, 140, 40, "#6E7184", 10)}</g>
    ${C(cx, cy, 400, G("chrome"))}${C(cx, cy, 368, "#4A4E5E")}${C(cx, cy, 368, "none", 'stroke="#2A2C36" stroke-width="6"')}
    ${R(cx - 262, cy - 108, 524, 216, "#22242E", 16)}${digits}${R(cx - 262, cy - 108, 524, 60, "#fff", 16, 'opacity=".06"')}
    <path d="M${cx - 250} ${cy - 300} A400 400 0 0 1 ${cx + 150} ${cy - 360}" stroke="#fff" stroke-width="24" opacity=".25" fill="none" stroke-linecap="round"/>
    ${C(cx, cy + 300, 60, "none", `stroke="${G("chrome")}" stroke-width="22"`)}${glow(cx - 300, cy - 300, 700, "warmGlow", 0.45)}`;
}
export const tallyJs = (t, d, from, to) => `{ const o = { v: ${from} }; const els = [0, 1, 2, 3].map((i) => document.getElementById("${gid("dg")}" + i));
  tl.to(o, { v: ${to}, duration: ${f1(d)}, ease: "power2.out", onUpdate: () => { const s = String(Math.round(o.v)).padStart(4, "0"); els.forEach((el, i) => { el.textContent = s[i]; }); } }, ${f1(t)}); }`;

// a heap of red tags, all with the same name
export function tagPileInsert(name) {
  const r = rng(131);
  const tags = Array.from({ length: 34 }, () => {
    const x = -60 + r() * 1980, y = -20 + r() * 1080, rot = -40 + r() * 80;
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(.5)">${R(0, 0, 560, 400, G("tag"), 26)}${C(70, 70, 24, "#1A0D10")}${R(22, 150, 516, 120, "#F1E2DA", 12, 'opacity=".9"')}<text x="60" y="236" style="font: 400 64px ${HAND_FONT}" fill="#1E2A5A">${name}</text></g>`;
  }).join("");
  return `${R(-96, -54, 2112, 1188, G("bench"))}${tags}${R(-96, -54, 2112, 1188, "#2A0A10", 0, 'opacity=".25"')}${glow(1300, 100, 1000, "warmGlow", 0.45)}`;
}

// one tag, close: the name in handwriting
export function nameTagInsert(name) {
  return `${R(-96, -54, 2112, 1188, "#220A14")}<g filter="${G("b24")}">${bokeh(141, 10, [-96, -54, 2112, 1188], ["#FFB060", "#E8402C"], [80, 170], [0.08, 0.22])}</g>
    <g transform="translate(980 560) rotate(-4)">${R(-560, -330, 1120, 700, "#000", 40, `opacity=".45" filter="${G("b24")}" transform="translate(30 40)"`)}
      ${R(-560, -330, 1120, 700, G("tag"), 40)}${C(-430, -200, 44, "#1A0D10")}${C(-430, -200, 62, "none", 'stroke="#E8B0A0" stroke-width="8" opacity=".5"')}
      ${R(-500, -40, 1000, 300, "#F1E2DA", 22, 'opacity=".94"')}
      <text x="-380" y="170" style="font: 400 220px ${HAND_FONT}" fill="#1E2A5A" transform="rotate(-3 -380 170)">${name}</text></g>
    <g id="${gid("dark")}" opacity="0">${R(-96, -54, 2112, 1188, "#000", 0, 'opacity=".82"')}</g>
    ${glow(1500, 60, 900, "warmGlow", 0.45)}`;
}

// a market vendor's apron on the counter, a fish-sauce stain being scrubbed (the warm joke)
export function apronInsert() {
  const stain = `${E(980, 600, 190, 120, "#7A5426", 'opacity=".55"')}${E(1080, 660, 120, 80, "#5A3A16", 'opacity=".5"')}${E(900, 680, 90, 60, "#6A4A1E", 'opacity=".45"')}<ellipse cx="980" cy="610" rx="200" ry="130" fill="none" stroke="#4A2E10" stroke-width="6" opacity=".35"/>`;
  const foam = bokeh(151, 22, [760, 470, 480, 300], ["#FFFFFF"], [6, 20], [0.35, 0.7]);
  const brush = `<g id="${gid("brush")}"><g transform="translate(1180 520) rotate(-24)">${R(-150, -34, 300, 68, "#B8864A", 18)}${R(-160, 30, 320, 40, "#E8D8B0", 8)}${[...Array(14)].map((_, i) => R(-150 + i * 22, 66, 8, 22, "#D8C8A0", 3)).join("")}
    <path d="M60 -40 Q150 -120 290 -90 Q360 -60 330 20 Q300 80 180 60 Q90 50 60 -40 Z" fill="${G("skin")}"/>${E(200, -30, 60, 26, "#C98A68", 'opacity=".45"')}</g></g>`;
  return `${R(-96, -54, 2112, 1188, G("counterTop"))}${bokeh(152, 8, [-96, -54, 2112, 1188], ["#FF6A50", "#FFB070"], [90, 170], [0.05, 0.12])}
    <g transform="rotate(8 960 540)"><path d="M620 170 L1300 170 L1360 300 L1420 980 L500 980 L560 300 Z" fill="#3E6E78"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${560 + i * 110} 300 L${540 + i * 116} 980" stroke="#5E8E98" stroke-width="6" opacity=".35"/>`).join("")}
      ${R(760, 760, 400, 150, "#33606A", 14)}<rect x="770" y="770" width="380" height="130" rx="10" fill="none" stroke="#8AB8C0" stroke-width="3" stroke-dasharray="10 8" opacity=".5"/>
      <path d="M620 170 Q560 40 470 -60 M1300 170 Q1360 40 1450 -60" stroke="#3E6E78" stroke-width="30" fill="none"/>${stain}${foam}</g>
    ${brush}${glow(380, 60, 900, "redSoft", 0.55)}${R(-96, -54, 2112, 1188, "#14061A", 0, 'opacity=".22"')}`;
}
