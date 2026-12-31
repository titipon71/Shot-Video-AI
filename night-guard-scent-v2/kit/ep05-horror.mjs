// ชุดแสง หมอก 3 ชั้น กระเป๋าเป้ และมุมกล้องหลอนเฉพาะตอนที่ 5 (ไม่กระทบตอนที่ 1–4)
import * as S from "./sets.mjs";
import * as P from "./people.mjs";
import * as F from "./finale.mjs";
import * as X from "./extras.mjs";
import { plate } from "./plates.mjs";
import { f1, place, near } from "./shots.mjs";
import { POSES } from "../../shared/cast/man.mjs";

const FOG_DIR = "assets/fog";

/** Strip nightSky (moon & stars) from S.soiArt / S.gateOne so fog-choked overcast sky replaces it */
function stripNightSky(svg, marker) {
  const idx = svg.indexOf(marker);
  return idx >= 0 ? svg.slice(idx) : svg;
}

/** Shared SVG defs for ep05 horror blurs, vignettes, and one-sided rim light */
export function horrorDefs(p) {
  return `<defs>
    <filter id="${p}-b6" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="${p}-b14" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="${p}-b28" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="28"/></filter>
    <filter id="${p}-b48" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="48"/></filter>
    <radialGradient id="${p}-vig" cx="50%" cy="50%" r="70%">
      <stop offset="0" stop-color="#020306" stop-opacity="0"/>
      <stop offset=".58" stop-color="#020306" stop-opacity=".18"/>
      <stop offset=".86" stop-color="#020306" stop-opacity=".68"/>
      <stop offset="1" stop-color="#020306" stop-opacity=".94"/>
    </radialGradient>
    <radialGradient id="${p}-vig-heavy" cx="48%" cy="50%" r="64%">
      <stop offset="0" stop-color="#020306" stop-opacity="0"/>
      <stop offset=".50" stop-color="#020306" stop-opacity=".26"/>
      <stop offset=".82" stop-color="#020306" stop-opacity=".76"/>
      <stop offset="1" stop-color="#020306" stop-opacity=".96"/>
    </radialGradient>
    <radialGradient id="${p}-vig-mild" cx="50%" cy="50%" r="74%">
      <stop offset="0" stop-color="#020306" stop-opacity="0"/>
      <stop offset=".68" stop-color="#020306" stop-opacity=".10"/>
      <stop offset="1" stop-color="#020306" stop-opacity=".56"/>
    </radialGradient>
    <!-- Subtle ONE-SIDED left rim light (no uniform outline on right!) -->
    ${p === "s10" || p === "s11" ? `<filter id="${p}-rim-left" x="-12%" y="-8%" width="124%" height="116%">
      <feOffset in="SourceAlpha" dx="2.2" dy="0.5" result="shifted"/>
      <feComposite in="SourceAlpha" in2="shifted" operator="out" result="leftEdge"/>
      <feGaussianBlur in="leftEdge" stdDeviation="2.6" result="softEdge"/>
      <feFlood flood-color="#91A3B5" flood-opacity="0.24" result="rimCol"/>
      <feComposite in="rimCol" in2="softEdge" operator="in" result="rim"/>
      <feMerge>
        <feMergeNode in="SourceGraphic"/>
        <feMergeNode in="rim"/>
      </feMerge>
    </filter>` : `<filter id="${p}-rim-left" x="-12%" y="-8%" width="124%" height="116%">
      <feOffset in="SourceAlpha" dx="3.8" dy="0.8" result="shifted"/>
      <feComposite in="SourceAlpha" in2="shifted" operator="out" result="leftEdge"/>
      <feGaussianBlur in="leftEdge" stdDeviation="1.4" result="softEdge"/>
      <feFlood flood-color="#EAE0C6" flood-opacity="0.62" result="rimCol"/>
      <feComposite in="rimCol" in2="softEdge" operator="in" result="rim"/>
      <feMerge>
        <feMergeNode in="SourceGraphic"/>
        <feMergeNode in="rim"/>
      </feMerge>
    </filter>`}
  </defs>`;
}

/** 3-layer textured cloud fog helper using relative paths (works on Windows & Linux) */
export function fogLayer(p, which, { opacity = 0.8, y = 0, scaleY = 1, x = 0, idSuffix = "" } = {}) {
  const file = which === "back" ? "fog-back.png" : which === "mid" ? "fog-mid.png" : "fog-front.png";
  const href = `${FOG_DIR}/${file}`;
  return `<g id="${p}-fog-${which}${idSuffix}" opacity="${opacity}" transform="translate(${x} ${y}) scale(1 ${scaleY})">
    <image href="${href}" x="-1920" y="0" width="1920" height="1080" preserveAspectRatio="none"/>
    <image href="${href}" x="0" y="0" width="1920" height="1080" preserveAspectRatio="none"/>
    <image href="${href}" x="1920" y="0" width="1920" height="1080" preserveAspectRatio="none"/>
  </g>`;
}

export function fogLayerJs(p, dur, { back = -120, mid = 240, front = -420 } = {}) {
  const d = f1(dur);
  return [
    `tl.fromTo("#${p}-fog-back", { x: 0 }, { x: ${back}, duration: ${d}, ease: "none" }, 0);`,
    `tl.fromTo("#${p}-fog-mid", { x: 0 }, { x: ${mid}, duration: ${d}, ease: "none" }, 0);`,
    `tl.fromTo("#${p}-fog-front", { x: 0 }, { x: ${front}, duration: ${d}, ease: "none" }, 0);`,
  ].join("\n");
}

/** Restrained handheld running / breathing camera shake on an inner <g id="${p}-shk"> */
export function shakeJs(id, dur, { amp = 6, step = 0.11, start = 0 } = {}) {
  const n = Math.max(2, Math.floor((dur - start) / step));
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = f1(start + i * step);
    const s1 = Math.sin(i * 2.3 + 0.7), s2 = Math.cos(i * 3.1 + 0.4);
    const dx = f1(s1 * amp * 0.75), dy = f1(Math.abs(s2) * amp - amp * 0.45);
    out.push(`tl.to("#${id}", { x: ${dx}, y: ${dy}, duration: ${f1(step)}, ease: "sine.inOut" }, ${t});`);
  }
  return out.join("\n");
}

/** Restrained flashlight flicker on a target element */
export function flickerJs(sel, times = [0.65, 1.85], { min = 0.35, max = 1 } = {}) {
  return times.map((t) =>
    `tl.to("${sel}", { opacity: ${min}, duration: 0.06, ease: "steps(1)" }, ${f1(t)}); tl.to("${sel}", { opacity: ${max}, duration: 0.07, ease: "steps(1)" }, ${f1(t + 0.06)}); tl.to("${sel}", { opacity: ${f1(min + 0.18)}, duration: 0.05, ease: "steps(1)" }, ${f1(t + 0.13)}); tl.to("${sel}", { opacity: ${max}, duration: 0.08, ease: "steps(1)" }, ${f1(t + 0.18)});`
  ).join("\n");
}

/** CSS filter helper on HTML #p-cam (never drops SVG <image> plates in Chrome/Edge!) */
export function gradeCss(p, { brightness = 0.88, saturate = 0.78, contrast = 1.06 } = {}) {
  return `#${p}-cam { filter: brightness(${brightness}) saturate(${saturate}) contrast(${contrast}); }`;
}

/** Subtle vignette overlay for setup shots (pair with mildCss or gradeShot) */
export function mildGrade(p, innerSvg) {
  return `${horrorDefs(p)}${innerSvg}<rect x="-200" y="-200" width="2320" height="1480" fill="url(#${p}-vig-mild)" pointer-events="none"/>`;
}

/** Consistent dark vignette overlay for climax shots (pair with darkCss or gradeShot) */
export function darkGrade(p, innerSvg, { heavy = false } = {}) {
  return `${horrorDefs(p)}${innerSvg}<rect x="-200" y="-200" width="2320" height="1480" fill="url(#${p}-${heavy ? "vig-heavy" : "vig"})" pointer-events="none"/>`;
}

// ============================================================================
// ============================================================================
// BULKY CASH BACKPACK — dark olive canvas, tan trim and silver zippers
// ============================================================================

const DARK_PRAB = "brightness(.58) saturate(.46) contrast(1.16)";
const carryArm = { e: [241, 553], w: [209, 701], h: 8, s: "relaxed" };
POSES.ep05CarryPack = { a: carryArm, b: { ...carryArm } };

/** Back-view stuffed backpack, drawn over the arms; torso spans about x=263..537, y=338..743 */
function backpackBackArt(p) {
  const u = (n) => p + "-" + n;
  const q = (n) => "url(#" + u(n) + ")";
  return '<g id="' + u("bp-back") + '" style="filter:brightness(.78) saturate(.88) contrast(1.04)">' +
    '<defs>' +
      '<linearGradient id="' + u("bp-fill") + '" x1="0" y1="0" x2="1" y2=".35">' +
        '<stop offset="0" stop-color="#77764E"/><stop offset=".28" stop-color="#686846"/>' +
        '<stop offset=".68" stop-color="#56563A"/><stop offset="1" stop-color="#3D3D2B"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + u("bp-pocket") + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#777052"/><stop offset="1" stop-color="#484635"/>' +
      '</linearGradient>' +
    '</defs>' + [

    // Padded straps coming over both shoulders
    '<path d="M 328 397 C 312 366 300 350 286 365 C 266 386 259 424 260 468 L 286 474 C 282 428 287 393 299 382 C 307 384 312 399 316 420 Z" fill="#59513A" stroke="#171912" stroke-width="6" stroke-linejoin="round"/>',
    '<path d="M 472 397 C 488 366 500 350 514 365 C 534 386 541 424 540 468 L 514 474 C 518 428 513 393 501 382 C 493 384 488 399 484 420 Z" fill="#4B4533" stroke="#171912" stroke-width="6" stroke-linejoin="round"/>',
    '<path d="M 289 361 C 272 379 267 416 268 449 M 511 361 C 528 379 533 416 532 449" fill="none" stroke="#A69C70" stroke-width="5" stroke-linecap="round"/>',
    // Shadow cast on the uniform
    '<path d="M 284 416 C 292 375 340 363 400 363 C 466 363 510 377 518 416 C 548 474 560 590 550 693 C 545 742 494 755 400 755 C 306 755 255 742 250 693 C 240 590 252 474 284 416 Z" fill="#020306" opacity=".72" transform="translate(5 10)"/>',
    // Top grab handle
    '<path d="M 365 382 C 363 326 437 326 435 382" fill="none" stroke="#15170F" stroke-width="25" stroke-linecap="round"/>',
    '<path d="M 365 382 C 363 326 437 326 435 382" fill="none" stroke="#777052" stroke-width="13" stroke-linecap="round"/>',
    '<path d="M 372 354 C 382 337 419 337 429 354" fill="none" stroke="#B0A77E" stroke-width="3.5" stroke-linecap="round"/>',
    // Bulging side pockets
    '<path d="M 270 546 C 242 548 239 572 241 613 L 246 689 C 248 711 263 718 280 710 Z" fill="#484632" stroke="#15170F" stroke-width="6" stroke-linejoin="round"/>',
    '<path d="M 530 546 C 558 548 561 572 559 613 L 554 689 C 552 711 537 718 520 710 Z" fill="#3C3C2C" stroke="#15170F" stroke-width="6" stroke-linejoin="round"/>',
    // Main rounded, stuffed body
    '<path d="M 300 389 C 320 370 357 365 400 365 C 443 365 480 370 500 389 C 523 410 534 449 541 493 C 552 556 554 644 546 697 C 541 730 499 744 400 744 C 301 744 259 730 254 697 C 246 644 248 556 259 493 C 266 449 277 410 300 389 Z" fill="' + q("bp-fill") + '" stroke="#14160E" stroke-width="6" stroke-linejoin="round"/>',
    // Soft fabric edge catch
    '<path d="M 263 529 C 266 465 277 414 301 393 C 322 376 358 372 400 372 C 439 372 471 376 493 389" fill="none" stroke="#B0A77E" stroke-width="5" stroke-linecap="round" opacity=".85"/>',
    '<path d="M 260 552 C 255 608 256 660 261 694 C 265 719 294 731 331 734" fill="none" stroke="#96906A" stroke-width="4" stroke-linecap="round" opacity=".7"/>',
    '<path d="M 538 548 C 544 604 543 659 538 695 C 534 718 512 730 482 735 L 509 710 C 525 661 526 592 516 528 Z" fill="#2D2E22" opacity=".6"/>',
    // Arched main zipper
    '<path d="M 280 489 C 287 427 328 396 400 396 C 472 396 513 427 520 489" fill="none" stroke="#25271B" stroke-width="15" stroke-linecap="round"/>',
    '<path d="M 280 486 C 287 425 328 394 400 394 C 472 394 513 425 520 486" fill="none" stroke="#B8B7A0" stroke-width="4" stroke-dasharray="9 6" stroke-linecap="round"/>',
    '<path d="M 491 418 L 501 443" stroke="#C3BFA8" stroke-width="10" stroke-linecap="round"/>',
    // Side compression straps
    '<path d="M 250 580 L 296 574 L 297 596 L 250 603 Z M 550 580 L 504 574 L 503 596 L 550 603 Z" fill="#383528" stroke="#191A12" stroke-width="4" stroke-linejoin="round"/>',
    '<rect x="259" y="574" width="22" height="29" rx="4" fill="none" stroke="#AAA084" stroke-width="5"/>',
    '<rect x="519" y="574" width="22" height="29" rx="4" fill="none" stroke="#8D856C" stroke-width="5"/>',
    // Large front pocket
    '<path d="M 310 546 C 331 529 469 529 490 546 C 506 558 511 650 510 692 C 509 718 474 727 400 727 C 326 727 291 718 290 692 C 289 650 294 558 310 546 Z" fill="' + q("bp-pocket") + '" stroke="#202116" stroke-width="6" stroke-linejoin="round"/>',
    '<path d="M 304 574 C 337 555 463 555 496 574" fill="none" stroke="#25251A" stroke-width="12" stroke-linecap="round"/>',
    '<path d="M 306 571 C 339 553 461 553 494 571" fill="none" stroke="#B7B5A0" stroke-width="4" stroke-dasharray="9 6" stroke-linecap="round"/>',
    '<rect x="462" y="566" width="17" height="32" rx="5" fill="#BDBAA4" stroke="#25251A" stroke-width="4"/>',
    '<path d="M 301 687 C 305 707 340 715 400 715 C 460 715 495 707 499 687" fill="none" stroke="#9C9270" stroke-width="3.5" stroke-linecap="round" opacity=".75"/>',
    // Small canvas label
    '<rect x="375" y="466" width="50" height="29" rx="5" fill="#454330" stroke="#8E8663" stroke-width="3"/>',
    '<path d="M 385 480 H 415" stroke="#AAA07A" stroke-width="3" stroke-linecap="round"/>',
    '</g>'
  ].join("\n");
}

/** Front-view bulky backpack edges peeking behind Prab's shoulders */
function backpackFrontBehind(p) {
  return '<g id="' + p + '-bp-behind">' +
    '<path d="M 337 388 C 282 385 247 420 242 490 C 236 565 243 668 260 723 L 337 718 Z" fill="#56563B" stroke="#15170F" stroke-width="5.5" stroke-linejoin="round"/>' +
    '<path d="M 463 388 C 518 385 553 420 558 490 C 564 565 557 668 540 723 L 463 718 Z" fill="#434331" stroke="#15170F" stroke-width="5.5" stroke-linejoin="round"/>' +
    '<path d="M 326 394 C 278 395 252 429 248 492" fill="none" stroke="#A79E74" stroke-width="4.5" stroke-linecap="round" opacity=".8"/>' +
    '</g>';
}

/** Padded straps laid over the shoulders and down the chest */
function backpackFrontStraps(p) {
  const strap = [
    '<path d="M 315 350 C 329 344 343 339 351 337 C 354 359 350 386 346 414 C 339 475 339 548 343 610 L 347 683 L 313 691 C 305 632 301 566 302 502 C 303 444 310 390 315 350 Z" fill="#777454" stroke="#15170F" stroke-width="5" stroke-linejoin="round"/>',
    '<path d="M 320 355 C 314 398 309 451 309 505 C 308 565 313 626 320 680" fill="none" stroke="#B5AC84" stroke-width="4" stroke-linecap="round"/>',
    '<path d="M 343 352 C 342 380 338 406 334 435" fill="none" stroke="#504B35" stroke-width="8" stroke-linecap="round"/>',
    '<rect x="299" y="425" width="49" height="27" rx="5" fill="#B0AA8D" stroke="#15170F" stroke-width="4.5"/>',
    '<rect x="307" y="433" width="33" height="11" rx="2" fill="#454333"/>',
    '<path d="M 315 652 L 349 645 L 350 670 L 316 678 Z" fill="#494536" stroke="#15170F" stroke-width="4"/>'
  ].join("\n");
  return '<g id="' + p + '-bp-straps" style="filter:brightness(1.15)"><g>' + strap +
    '</g><g transform="translate(800 0) scale(-1 1)" opacity=".94">' + strap + '</g></g>';
}

function groupRange(svg, id) {
  const at = svg.indexOf('<g id="' + id + '"');
  if (at < 0) throw new Error("backpack: missing " + id);
  const open = svg.indexOf(">", at) + 1;
  const re = /<g[\s>]|<\/g>/g;
  re.lastIndex = at;
  let depth = 0, m;
  while ((m = re.exec(svg))) {
    depth += m[0] === "</g>" ? -1 : 1;
    if (!depth) return { at, open, close: m.index, end: m.index + 4 };
  }
  throw new Error("backpack: unclosed " + id);
}

function setGroupStyle(svg, id, style) {
  const r = groupRange(svg, id);
  return svg.slice(0, r.open - 1) + ' style="filter:' + style + '"' + svg.slice(r.open - 1);
}

/** Attach bulky backpack to a Prab character (supports view: "back" and "front") */
export function withBackpack(g, view = "back", p = g.id) {
  if (view === "back") {
    // Keep the body and arms dark while letting the olive pack retain its colour.
    for (const part of ["v-far-back", "v-legs-back", "v-torso-back", "hturn"]) {
      g.svg = setGroupStyle(g.svg, g.id + "-" + part, DARK_PRAB);
    }
    const arms = groupRange(g.svg, g.id + "-v-arms-back");
    const inner = g.svg.slice(arms.open, arms.close);
    const bMarker = '<g transform="translate(800 0) scale(-1 1)">';
    const bStart = inner.indexOf(bMarker);
    const aStart = inner.indexOf('<g id="' + g.id + '-k-upa"');
    if (bStart !== 0 || aStart < 0) throw new Error("backpack: unexpected back arm layout");
    const b = inner.slice(bStart, aStart);
    const bOpen = b.indexOf(">") + 1;
    const bClose = b.lastIndexOf("</g>");
    const dark = (art) => '<g style="filter:' + DARK_PRAB + '">' + art + '</g>';
    const wrapped =
      b.slice(0, bOpen) + '<g id="' + p + '-carry-b">' + dark(b.slice(bOpen, bClose)) + '</g>' + b.slice(bClose) +
      '<g id="' + p + '-carry-a">' + dark(inner.slice(aStart)) + '</g>';
    g.svg = g.svg.slice(0, arms.open) + wrapped + backpackBackArt(p) + g.svg.slice(arms.close);
  } else if (view === "front") {
    const marker = '<g id="' + g.id + '-v-torso-front"';
    const idx = g.svg.indexOf(marker);
    if (idx >= 0) {
      g.svg = g.svg.slice(0, idx) + backpackFrontBehind(p) + g.svg.slice(idx);
    }
    g.svg = P.inside(g.svg, g.id + "-v-torso-front", backpackFrontStraps(p));
  }
  return g;
}

/** Gentle running swing, only outward from the carrying pose so hands stay clear */
function carrySwingJs(p, dur) {
  const out = [];
  const n = Math.max(2, Math.round(dur / 0.36));
  const step = dur / n;
  for (const [side, phase] of [["a", 0], ["b", 1]]) {
    for (let i = 0; i < n; i++) {
      const angle = (i + phase) % 2 === 0 ? 3.2 : 0;
      out.push('tl.to("#' + p + '-carry-' + side + '", { rotation: ' + angle + ', svgOrigin: "300 396", duration: ' + f1(step) + ', ease: "sine.inOut" }, ' + f1(i * step) + ');');
    }
  }
  return out.join("\n");
}

/** Recolour only the standalone cash backpack props for ep05 continuity */
export function tintCashPack(p, svg, scattered = false) {
  const attrs = scattered ? 'x="40" y="540" width="460" height="380"' : 'x="260" y="40" width="720" height="960"';
  const re = new RegExp('<image href="[^"]+" ' + attrs + '[^>]*/>');
  if (!re.test(svg)) throw new Error("backpack: missing cash pack plate in " + p);
  const defs = '<defs><filter id="' + p + '-pack-tint" color-interpolation-filters="sRGB">' +
    '<feColorMatrix type="matrix" values=".30 1.00 .10 0 .045  .29 .97 .09 0 .044  .18 .62 .07 0 .025  0 0 0 1 0"/>' +
    '</filter></defs>';
  return defs + svg.replace(re, (m) => '<g filter="url(#' + p + '-pack-tint)">' + m + '</g>');
}

/** Small, faint wisps escaping from the corner of Prab's mouth */
function wispyBreath(p, s, x, y) {
  const mx = x + 20 * s;
  const my = y + (310 - 40) * s;
  return '<defs><filter id="' + p + '-wisp-blur" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="3.6"/></filter></defs>' +
    '<g transform="translate(' + f1(mx) + ' ' + f1(my) + ') scale(' + (s * .82) + ')">' +
      '<g id="' + p + '-wisp" opacity="0" fill="none" stroke="#B7C5CE" stroke-linecap="round" filter="url(#' + p + '-wisp-blur)">' +
        '<path d="M 0 0 C 18 -5 26 7 43 0 C 60 -7 65 -23 85 -19 C 100 -16 105 -28 119 -30" stroke-width="8" opacity=".72"/>' +
        '<path d="M 8 7 C 29 12 43 17 59 9 C 73 2 83 4 96 -4" stroke-width="5" opacity=".52"/>' +
        '<path d="M 28 -8 C 40 -17 44 -30 58 -32" stroke-width="4" opacity=".4"/>' +
      '</g></g>';
}

function wispyBreathJs(p, t, dur) {
  const sel = 'tl.fromTo("#' + p + '-wisp", ';
  return sel + '{ x: 0, y: 0, scale: .65, svgOrigin: "0 0", opacity: 0 }, { x: 8, y: -3, scale: 1, svgOrigin: "0 0", opacity: .38, duration: ' + f1(dur * .35) + ', ease: "sine.out", immediateRender: false }, ' + f1(t) + ');\n' +
    'tl.to("#' + p + '-wisp", { x: 27, y: -12, scale: 1.18, svgOrigin: "0 0", opacity: 0, duration: ' + f1(dur * .65) + ', ease: "sine.in" }, ' + f1(t + dur * .35) + ');';
}

// ============================================================================
// BAKED STATIC HORROR PLATES (cached once per build via kit/plates.mjs!)
// ============================================================================

/** Detailed S.soiArt with moon/stars stripped & replaced by dark overcast fog sky */
export function soiHorrorPlate({ lamps = true, mirror = false } = {}) {
  const rawSoi = S.soiArt({ lit: [], lamps });
  const soiNoSky = stripNightSky(rawSoi, '<g opacity=".9">');
  const inner = mirror ? `<g transform="translate(1920 0) scale(-1 1)">${soiNoSky}</g>` : soiNoSky;
  return plate(`<defs>
    <linearGradient id="ep5-soi-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#03050A"/>
      <stop offset=".48" stop-color="#0A101A"/>
      <stop offset=".85" stop-color="#162030"/>
      <stop offset="1" stop-color="#222E40"/>
    </linearGradient>
  </defs>
  <rect x="-40" y="-40" width="2000" height="580" fill="url(#ep5-soi-sky)"/>
  <g style="filter:brightness(.46) saturate(.30) contrast(1.18)">${inner}</g>
  <rect x="-40" y="-40" width="2000" height="1160" fill="#070C16" opacity=".32"/>`);
}

/** Detailed S.gateOne({ open: true }) with moon/stars stripped & graded cold/dark */
export function gateHorrorPlate() {
  const rawGate = S.gateOne("ep5gt", { open: true });
  const gateNoSky = stripNightSky(rawGate, '<g opacity=".8">');
  return plate(`<defs>
    <linearGradient id="ep5-gt-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#030509"/>
      <stop offset=".55" stop-color="#0B111C"/>
      <stop offset="1" stop-color="#1A2434"/>
    </linearGradient>
  </defs>
  <rect x="-40" y="-40" width="2000" height="720" fill="url(#ep5-gt-sky)"/>
  <g style="filter:brightness(.50) saturate(.30) contrast(1.18)">${gateNoSky}</g>`);
}

/** Foreground detailed S.kaewTree baked with alpha for s13 POV */
export function fgKaewTreePlate() {
  return plate(`<g style="filter:brightness(.50) saturate(.34) contrast(1.10)" opacity=".94">${S.kaewTree(335, 1020, 1.48, 29)}</g>`, { alpha: true, box: [0, 120, 820, 960] });
}

// ============================================================================
// SHOT 10 (s10): Fleeing out behind booth into foggy soi (unmirrored angle)
// Bulky cash backpack on Prab, sweeping volumetric beams, 3-layer fog, run shake
// ============================================================================
/** Prab recedes into darkness: s10 begins the fade and s11 carries it to a fog-covered silhouette */
function deepFogArt(p) {
  const wide = p === "s11";
  const cx = wide ? 935 : 950;
  return `<defs>
    <radialGradient id="${p}-deep-haze" gradientUnits="userSpaceOnUse" cx="${cx}" cy="690" r="620">
      <stop offset="0" stop-color="#293442" stop-opacity=".50"/>
      <stop offset=".45" stop-color="#26313E" stop-opacity=".36"/>
      <stop offset="1" stop-color="#222C38" stop-opacity="0"/>
    </radialGradient>
    <filter id="${p}-deep" x="-12%" y="-8%" width="124%" height="116%" color-interpolation-filters="sRGB">
      <feOffset in="SourceAlpha" dx="2.2" dy="0.5" result="shifted"/>
      <feComposite in="SourceAlpha" in2="shifted" operator="out" result="leftEdge"/>
      <feGaussianBlur in="leftEdge" stdDeviation="2.6" result="softEdge"/>
      <feFlood id="${p}-deep-rim" flood-color="#91A3B5" flood-opacity="0.24" result="rimCol"/>
      <feComposite in="rimCol" in2="softEdge" operator="in" result="rim"/>
      <feMerge result="lit"><feMergeNode in="SourceGraphic"/><feMergeNode in="rim"/></feMerge>
      <feColorMatrix id="${p}-deep-dark" in="lit" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0"/>
    </filter>
  </defs>`;
}

function deepFogOverlay(p) {
  return `<g id="${p}-deep-fog" opacity="0">
    <ellipse cx="${p === "s11" ? 935 : 950}" cy="700" rx="680" ry="510" fill="url(#${p}-deep-haze)"/>
    <g id="${p}-deep-drift">
      ${fogLayer(p, "back", { opacity: .78, y: 60, scaleY: 1.05, x: -100, idSuffix: "-deep-a" })}
      ${fogLayer(p, "back", { opacity: .35, y: 220, scaleY: .95, x: 180, idSuffix: "-deep-b" })}
      ${fogLayer(p, "front", { opacity: 1, y: -80, scaleY: 1.1, idSuffix: "-deep-c" })}
    </g>
  </g>`;
}

function deepFogJs(p, dur) {
  const wide = p === "s11";
  const v = wide
    ? { b: [.74, .10], rim: [.65, 0], beam: [.78, .10], fog: [.10, .88] }
    : { b: [1, .74], rim: [1, .65], beam: [1, .78], fog: [0, .18] };
  const d = f1(dur);
  const matrix = (b) => {
    // Mix toward a dark blue-grey silhouette while preserving the character's alpha.
    const k = 1 - b;
    return [0, 1, 2].map((c) => {
      const row = [.0, .0, .0, 0, [ .018, .024, .033 ][c] * k];
      row[c] = b;
      return row.map((n) => +n.toFixed(4)).join(" ");
    }).concat(["0 0 0 1 0"]).join(" ");
  };
  return [
    `tl.fromTo("#${p}-deep-dark", { attr: { values: "${matrix(v.b[0])}" } }, { attr: { values: "${matrix(v.b[1])}" }, duration: ${d}, ease: "sine.inOut" }, 0);`,
    `tl.fromTo("#${p}-deep-rim", { attr: { "flood-opacity": ${+(.24 * v.rim[0]).toFixed(3)} } }, { attr: { "flood-opacity": ${+(.24 * v.rim[1]).toFixed(3)} }, duration: ${d}, ease: "sine.inOut" }, 0);`,
    ...[0, 1, 2, 3].slice(0, wide ? 4 : 3).map((i) => {
      const base = (wide ? [.95, .82, .80, 1] : [.92, .70, .78])[i];
      return `tl.fromTo("#${p}-beam-${i}", { opacity: ${+(base*v.beam[0]).toFixed(3)} }, { opacity: ${+(base*v.beam[1]).toFixed(3)}, duration: ${d}, ease: "sine.inOut" }, 0);`;
    }),
    `tl.fromTo("#${p}-deep-fog", { opacity: ${v.fog[0]} }, { opacity: ${v.fog[1]}, duration: ${d}, ease: "sine.inOut" }, 0);`,
    `tl.fromTo("#${p}-deep-drift", { x: 70, y: 35 }, { x: -70, y: -15, duration: ${d}, ease: "none" }, 0);`,
  ].join("\n");
}

export function shotS10(p, dur, tired) {
  const g = withBackpack(tired({ id: `${p}g`, view: "back", pose: "ep05CarryPack", expression: "scared", shadow: false }), "back", p);
  const defs = `<defs>
    <radialGradient id="${p}-vp" cx="50%" cy="54%" r="54%">
      <stop offset="0" stop-color="#5E7086" stop-opacity=".86"/>
      <stop offset=".35" stop-color="#3C4D62" stop-opacity=".68"/>
      <stop offset=".70" stop-color="#182230" stop-opacity=".32"/>
      <stop offset="1" stop-color="#080D16" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${p}-bmL" x1="12%" y1="100%" x2="66%" y2="26%">
      <stop offset="0" stop-color="#FFF5D8" stop-opacity=".72"/>
      <stop offset=".32" stop-color="#E6DFC8" stop-opacity=".40"/>
      <stop offset=".70" stop-color="#9EB0C4" stop-opacity=".14"/>
      <stop offset="1" stop-color="#708498" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${p}-bmR" x1="90%" y1="100%" x2="40%" y2="30%">
      <stop offset="0" stop-color="#F6EBD0" stop-opacity=".54"/>
      <stop offset=".35" stop-color="#C8CFD4" stop-opacity=".26"/>
      <stop offset=".72" stop-color="#8A9CB0" stop-opacity=".08"/>
      <stop offset="1" stop-color="#6A7C90" stop-opacity="0"/>
    </linearGradient>
  </defs>`;

  const beams = `<g id="${p}-ch" style="mix-blend-mode:screen">
    <g id="${p}-beam-0" filter="url(#${p}-b48)" opacity=".92"><polygon points="60,1140 500,1140 1240,470 720,450" fill="url(#${p}-bmL)"/></g>
    <g id="${p}-beam-1" filter="url(#${p}-b28)" opacity=".70"><polygon points="150,1140 370,1140 1040,540 810,525" fill="url(#${p}-bmL)"/></g>
    <g id="${p}-beam-2" filter="url(#${p}-b48)" opacity=".78"><polygon points="1460,1140 1880,1140 1260,480 860,500" fill="url(#${p}-bmR)"/></g>
  </g>`;

  const svg = [
    horrorDefs(p),
    deepFogArt(p),
    defs,
    `<g id="${p}-shk">`,
    `<g transform="translate(-510 -145) scale(1.29)">`,
    soiHorrorPlate({ lamps: true, mirror: false }),
    `<ellipse cx="960" cy="520" rx="640" ry="290" fill="url(#${p}-vp)" filter="url(#${p}-b28)"/>`,
    fogLayer(p, "back", { opacity: 0.78, y: -30, scaleY: 1.04 }),
    fogLayer(p, "mid", { opacity: 0.56, y: 30, x: -120 }),
    `<g id="${p}-w" filter="url(#${p}-deep)">${place(800, 440, 0.44, g.svg)}</g>`,
    beams,
    deepFogOverlay(p),
    fogLayer(p, "front", { opacity: 0.52, y: 170, x: 80 }),
    `</g>`,
    `</g>`,
    `<rect x="0" y="0" width="1920" height="1080" fill="url(#${p}-vig)"/>`,
  ].join("");

  const js = [
    g.act().idle(0, dur).walk(0, dur, { steps: 6 }).js(),
    carrySwingJs(p, dur),
    deepFogJs(p, dur),
    fogLayerJs(p, dur),
    shakeJs(`${p}-shk`, dur, { amp: 5.5, step: 0.12 }),
    `tl.fromTo("#${p}-w", { scale: 1.18, svgOrigin: "960 640" }, { scale: 0.85, duration: ${f1(dur)}, ease: "power1.in" }, 0);`,
    `tl.fromTo("#${p}-ch", { rotation: -7, svgOrigin: "960 1080" }, { rotation: 7, duration: 0.85, yoyo: true, repeat: 4, ease: "sine.inOut" }, 0);`,
  ].join("\n");

  return { svg, vb: "240 180 1440 810", js };
}

// ============================================================================
// SHOT 11 (s11): Approved v2 — mirrored tighter alley, heavy 3-layer fog
// swallowing distant houses, bulky backpack on Prab, one-sided rim, feet shadow
// ============================================================================
export function shotS11(p, dur, tired) {
  const g = withBackpack(tired({ id: `${p}g`, view: "back", pose: "ep05CarryPack", shadow: false }), "back", p);

  const defs = `<defs>
    <radialGradient id="${p}-vp-fog" cx="50%" cy="54%" r="54%">
      <stop offset="0" stop-color="#6B7E94" stop-opacity=".92"/>
      <stop offset=".28" stop-color="#4B5D72" stop-opacity=".78"/>
      <stop offset=".58" stop-color="#263344" stop-opacity=".46"/>
      <stop offset=".82" stop-color="#101824" stop-opacity=".18"/>
      <stop offset="1" stop-color="#080D16" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${p}-lamp-veil" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#E8D2A4" stop-opacity=".36"/>
      <stop offset=".40" stop-color="#9A8E74" stop-opacity=".14"/>
      <stop offset="1" stop-color="#384452" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${p}-bmL" x1="12%" y1="100%" x2="66%" y2="28%">
      <stop offset="0" stop-color="#FFF5D8" stop-opacity=".68"/>
      <stop offset=".28" stop-color="#E6DFC8" stop-opacity=".38"/>
      <stop offset=".66" stop-color="#9EB0C4" stop-opacity=".13"/>
      <stop offset="1" stop-color="#708498" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${p}-bmR" x1="90%" y1="100%" x2="40%" y2="34%">
      <stop offset="0" stop-color="#F6EBD0" stop-opacity=".46"/>
      <stop offset=".34" stop-color="#C8CFD4" stop-opacity=".22"/>
      <stop offset=".72" stop-color="#8A9CB0" stop-opacity=".07"/>
      <stop offset="1" stop-color="#6A7C90" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="${p}-bloom" cx="46%" cy="62%" r="50%">
      <stop offset="0" stop-color="#DDE6EE" stop-opacity=".34"/>
      <stop offset=".50" stop-color="#9BAEC0" stop-opacity=".15"/>
      <stop offset="1" stop-color="#607284" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${p}-shd" x1="25%" y1="100%" x2="75%" y2="0%">
      <stop offset="0" stop-color="#020306" stop-opacity=".92"/>
      <stop offset=".45" stop-color="#030509" stop-opacity=".68"/>
      <stop offset=".80" stop-color="#080D14" stop-opacity=".28"/>
      <stop offset="1" stop-color="#101822" stop-opacity="0"/>
    </linearGradient>
  </defs>`;

  const px = 960, py = 520, ps = 0.30, footY = 889;

  const longShadow = `<g id="${p}-shd-g"><g transform="translate(${px} ${footY}) scale(.73) translate(-935 -972)">
    <g filter="url(#${p}-b6)">
      <path d="M 904 972 L 966 972 L 1068 830 L 1126 765 C 1154 736 1178 708 1196 686 C 1206 673 1194 662 1174 666 C 1150 672 1126 694 1098 726 L 1018 796 Z" fill="url(#${p}-shd)"/>
      <path d="M 906 972 L 952 972 L 856 845 L 818 790 C 802 768 786 752 778 742 C 773 734 782 728 794 732 C 810 738 824 758 844 786 L 888 842 Z" fill="url(#${p}-shd)" opacity=".38"/>
    </g>
    <ellipse cx="919" cy="974" rx="20" ry="6" fill="#020306" opacity=".95" filter="url(#${p}-b6)"/>
    <ellipse cx="950" cy="974" rx="20" ry="6" fill="#020306" opacity=".95" filter="url(#${p}-b6)"/>
  </g></g>`;

  const prab = `<g id="${p}-w" filter="url(#${p}-deep)">
      ${place(px - 400 * ps, py, ps, g.svg)}
  </g>`;

  const beams = `<g id="${p}-ch" style="mix-blend-mode:screen">
    <g id="${p}-beam-0" filter="url(#${p}-b48)" opacity=".95"><polygon points="80,1140 520,1140 1320,490 730,470" fill="url(#${p}-bmL)"/></g>
    <g id="${p}-beam-1" filter="url(#${p}-b28)" opacity=".82"><polygon points="160,1140 390,1140 1090,565 815,550" fill="url(#${p}-bmL)"/></g>
    <g id="${p}-beam-2" filter="url(#${p}-b48)" opacity=".80"><polygon points="1460,1140 1880,1140 1260,515 860,530" fill="url(#${p}-bmR)"/></g>
    <ellipse id="${p}-beam-3" cx="955" cy="690" rx="480" ry="185" fill="url(#${p}-bloom)" filter="url(#${p}-b48)"/>
  </g>`;

  const fgSilhouette = `<g opacity=".82" filter="url(#${p}-b6)">
    <path d="M 150 1090 L 150 760 L 210 740 L 235 1090 Z" fill="#030509"/>
    <path d="M 1770 1090 L 1770 790 L 1715 772 L 1690 1090 Z" fill="#030509"/>
  </g>`;

  const svg = [
    horrorDefs(p),
    deepFogArt(p),
    defs,
    `<g id="${p}-shk">`,
    soiHorrorPlate({ lamps: true, mirror: true }),
    `<g style="mix-blend-mode:screen" opacity=".75"><circle cx="1308" cy="402" r="135" fill="url(#${p}-lamp-veil)"/><circle cx="628" cy="442" r="105" fill="url(#${p}-lamp-veil)" opacity=".65"/></g>`,
    `<ellipse cx="960" cy="525" rx="680" ry="320" fill="url(#${p}-vp-fog)" filter="url(#${p}-b28)"/><rect x="0" y="340" width="1920" height="360" fill="#3B495C" opacity=".26" filter="url(#${p}-b48)"/>`,
    fogLayer(p, "back", { opacity: 0.94, y: -45, scaleY: 1.08 }),
    longShadow,
    fogLayer(p, "mid", { opacity: 0.72, y: 20, x: -180 }),
    beams,
    prab,
    deepFogOverlay(p),
    fogLayer(p, "front", { opacity: 0.66, y: 150, x: 90 }),
    fgSilhouette,
    `</g>`,
    `<rect x="0" y="0" width="1920" height="1080" fill="url(#${p}-vig)"/>`,
  ].join("");

  const js = [
    g.act().idle(0, dur).walk(0, dur, { steps: 6 }).js(),
    carrySwingJs(p, dur),
    deepFogJs(p, dur),
    `tl.fromTo("#${p}-shd-g", { opacity: .8 }, { opacity: .08, duration: ${f1(dur)}, ease: "sine.inOut" }, 0);`,
    fogLayerJs(p, dur),
    shakeJs(`${p}-shk`, dur, { amp: 5, step: 0.13 }),
    `tl.fromTo(["#${p}-w", "#${p}-shd-g"], { scale: 1.04, svgOrigin: "${px} ${footY}" }, { scale: 0.80, duration: ${f1(dur)}, ease: "none" }, 0);`,
    `tl.fromTo("#${p}-ch", { x: -55 }, { x: 55, duration: 1.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);`,
  ].join("\n");

  return { svg, vb: "0 0 1920 1080", js };
}

// ============================================================================
// SHOT 12 (s12): Prab covering mouth in heavy fog + front-view backpack straps!
// ============================================================================
export function shotS12(p, dur, tired) {
  const m = withBackpack(tired({ id: `${p}g`, view: "front", pose: "coverMouth", expression: "scared", look: [-0.8, 0], shadow: false }), "front", p);
  const defs = `<defs>
    <linearGradient id="${p}-half" gradientUnits="userSpaceOnUse" x1="760" y1="450" x2="1120" y2="430">
      <stop offset="0" stop-color="#020306" stop-opacity="0"/>
      <stop offset=".35" stop-color="#020306" stop-opacity=".10"/>
      <stop offset=".68" stop-color="#020306" stop-opacity=".56"/>
      <stop offset="1" stop-color="#020306" stop-opacity=".80"/>
    </linearGradient>
    <mask id="${p}-preg"><rect x="0" y="0" width="1920" height="1080" fill="#000"/><g filter="url(#${p}-b28)"><ellipse cx="960" cy="540" rx="340" ry="480" fill="#FFF"/></g></mask>
  </defs>`;

  const svg = [
    horrorDefs(p),
    defs,
    `<g id="${p}-shk">`,
    soiHorrorPlate({ lamps: true, mirror: false }),
    fogLayer(p, "back", { opacity: 0.88, y: -30, scaleY: 1.06 }),
    fogLayer(p, "mid", { opacity: 0.72, y: 20, x: -160 }),
    `<g style="filter:brightness(.76) saturate(.48) contrast(1.14)">${near(m, "", 1.46, 960, 108)}</g>`,
    `<rect x="0" y="0" width="1920" height="1080" fill="url(#${p}-half)" mask="url(#${p}-preg)"/>`,
    wispyBreath(p, 1.46, 960, 108),
    fogLayer(p, "front", { opacity: 0.56, y: 185, x: 90 }),
    `</g>`,
    `<rect x="0" y="0" width="1920" height="1080" fill="url(#${p}-vig-heavy)"/>`,
  ].join("");

  const js = [
    m.act().idle(0, dur).look(0.9, -0.05, 0.65, 0.16).look(-0.9, 0.1, 1.55, 0.16).look(0.6, 0.15, 2.55, 0.18).express("shocked", 1.6).js(),
    wispyBreathJs(p, 0.3, 1.9),
    fogLayerJs(p, dur),
    shakeJs(`${p}-shk`, dur, { amp: 3.2, step: 0.18 }),
  ].join("\n");

  return { svg, vb: "270 95 1380 776.25", js };
}

// ============================================================================
// SHOT 13 (s13): Approved v2 POV — ajar gate, detailed jasmine tree foreground,
// house number hidden by fog, distant pursuer beam sweeping diagonally
// ============================================================================
export function shotS13(p, dur) {
  const leaves = F.gateLeaves(p);
  const defs = `<defs>
    <linearGradient id="${p}-pursuer-beam" x1="0%" y1="18%" x2="100%" y2="74%">
      <stop offset="0" stop-color="#FFF5D8" stop-opacity=".56"/>
      <stop offset=".38" stop-color="#DCE4EC" stop-opacity=".32"/>
      <stop offset=".74" stop-color="#8FA2B8" stop-opacity=".12"/>
      <stop offset="1" stop-color="#506276" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="${p}-gap-mist" cx="50%" cy="54%" r="50%">
      <stop offset="0" stop-color="#B0C2D6" stop-opacity=".30"/>
      <stop offset=".55" stop-color="#5B6E84" stop-opacity=".14"/>
      <stop offset="1" stop-color="#16202E" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${p}-hide-num" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#6B7C90" stop-opacity=".97"/>
      <stop offset=".48" stop-color="#4A5A6E" stop-opacity=".92"/>
      <stop offset=".78" stop-color="#222E3E" stop-opacity=".55"/>
      <stop offset="1" stop-color="#0E1520" stop-opacity="0"/>
    </radialGradient>
  </defs>`;

  const svg = [
    horrorDefs(p),
    defs,
    `<g id="${p}-shk">`,
    gateHorrorPlate(),
    `<ellipse cx="1175" cy="740" rx="280" ry="200" fill="url(#${p}-gap-mist)" filter="url(#${p}-b28)" style="mix-blend-mode:screen"/>`,
    `<g opacity=".82">${leaves}</g>`,
    `<rect x="-40" y="-40" width="2000" height="1160" fill="#060B14" opacity=".26"/>`,
    fogLayer(p, "back", { opacity: 0.78, y: -20, scaleY: 1.04 }),
    `<ellipse cx="1605" cy="765" rx="260" ry="215" fill="url(#${p}-hide-num)" filter="url(#${p}-b28)"/><ellipse cx="1520" cy="835" rx="220" ry="160" fill="url(#${p}-hide-num)" opacity=".82" filter="url(#${p}-b28)"/>`,
    fogLayer(p, "mid", { opacity: 0.68, y: 65, x: -120 }),
    `<g id="${p}-sweep" style="mix-blend-mode:screen"><g filter="url(#${p}-b48)" opacity=".92"><polygon points="240,260 600,260 1580,835 920,965" fill="url(#${p}-pursuer-beam)"/></g><g filter="url(#${p}-b28)" opacity=".56"><polygon points="310,330 490,330 1360,820 1050,895" fill="url(#${p}-pursuer-beam)"/></g></g>`,
    fgKaewTreePlate(),
    fogLayer(p, "front", { opacity: 0.64, y: 215, x: 140 }),
    `</g>`,
    `<rect x="0" y="0" width="1920" height="1080" fill="url(#${p}-vig-heavy)"/>`,
  ].join("");

  const js = [
    `tl.set("#${p}-gl0", { svgOrigin: "722 860", scaleX: 1, skewY: 0 }, 0);`,
    `tl.set("#${p}-gl1", { svgOrigin: "1418 860", scaleX: 0.44, skewY: 11 }, 0);`,
    `tl.to("#${p}-gl1", { scaleX: 0.96, skewY: 0, duration: 0.55, ease: "power2.inOut" }, ${f1(Math.max(1.2, dur - 1.15))});`,
    fogLayerJs(p, dur),
    shakeJs(`${p}-shk`, dur, { amp: 3.5, step: 0.18 }),
    `tl.fromTo("#${p}-sweep", { rotation: -7, svgOrigin: "340 310", opacity: 0.68 }, { rotation: 6, opacity: 0.96, duration: 2.0, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);`,
  ].join("\n");

  return { svg, vb: "340 330 1320 742.5", js };
}

// ============================================================================
// SHOT 17 (s17): Approved v2 low-angle sandal + stairs rising into darkness
// ============================================================================
function s17RoomPlate() {
  return plate(`<defs>
    <linearGradient id="ep5-s17-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A0E16"/><stop offset="1" stop-color="#171D28"/></linearGradient>
    <linearGradient id="ep5-s17-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#221B16"/><stop offset=".5" stop-color="#30261F"/><stop offset="1" stop-color="#14100D"/></linearGradient>
    <linearGradient id="ep5-s17-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4B392B"/><stop offset=".5" stop-color="#614937"/><stop offset="1" stop-color="#281E16"/></linearGradient>
    <linearGradient id="ep5-s17-tread" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6A503C"/><stop offset="1" stop-color="#2E221A"/></linearGradient>
  </defs>
  <rect x="-40" y="-40" width="2000" height="800" fill="url(#ep5-s17-wall)"/>
  <g opacity=".09" stroke="#5A6678" stroke-width="4">${[260, 440, 620, 800, 980].map((x) => [260, 440, 620].map((y) => `<path d="M ${x - 14} ${y} H ${x + 14} M ${x} ${y - 14} V ${y + 14}"/>`).join("")).join("")}</g>
  <rect x="-40" y="705" width="2000" height="40" fill="#211914" stroke="#0C0907" stroke-width="3"/>
  <rect x="-40" y="742" width="2000" height="360" fill="url(#ep5-s17-floor)"/>
  ${[-1400, -980, -620, -300, -20, 240, 500, 760, 1040, 1340, 1680, 2060, 2500].map((xBot) => `<line x1="${f1(960 + (xBot - 960) * 0.34)}" y1="742" x2="${xBot}" y2="1080" stroke="#0B0806" stroke-width="3.5" opacity=".82"/>`).join("")}
  <line x1="-40" y1="790" x2="1960" y2="790" stroke="#0B0806" stroke-width="2" opacity=".45"/>
  <line x1="-40" y1="868" x2="1960" y2="868" stroke="#0B0806" stroke-width="2.5" opacity=".52"/>
  <line x1="-40" y1="968" x2="1960" y2="968" stroke="#0B0806" stroke-width="3" opacity=".62"/>
  <g transform="translate(80 420)" opacity=".74"><rect x="0" y="0" width="290" height="340" rx="4" fill="#32261C" stroke="#16100B" stroke-width="4"/><rect x="115" y="0" width="58" height="340" fill="#463626" opacity=".5"/></g>
  <g transform="translate(260 540)"><polygon points="0,245 360,245 450,275 40,275" fill="#050404" opacity=".76"/><rect x="0" y="0" width="365" height="248" rx="4" fill="#5A4532" stroke="#1E1610" stroke-width="4"/><rect x="0" y="0" width="365" height="26" fill="#6E563F"/><rect x="150" y="0" width="56" height="248" fill="#7D6348" opacity=".42"/><text x="108" y="168" font-family="Kanit" font-weight="700" font-size="50" fill="#1C150F" text-anchor="middle" opacity=".82">เสื้อผ้า</text><path d="M 308 188 V 144 M 294 158 L 308 144 L 322 158" fill="none" stroke="#1C150F" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".58"/></g>
  <g>
    <polygon points="1075,785 1130,785 1390,855 1295,855" fill="#050404" opacity=".82"/>
    <polygon points="1075,760 1920,160 1920,760" fill="#0E0B09"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => { const sx = 1090 + i * 114, sy = 716 - i * 86; return `<rect x="${sx}" y="${sy}" width="128" height="20" rx="2" fill="url(#ep5-s17-tread)" stroke="#140F0B" stroke-width="2.5"/><line x1="${sx + 2}" y1="${sy + 2}" x2="${sx + 124}" y2="${sy + 2}" stroke="#8B6B50" stroke-width="1.8" opacity=".45"/><rect x="${sx + 10}" y="${sy + 20}" width="114" height="68" fill="#201812" stroke="#100C09" stroke-width="2"/>`; }).join("")}
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${1152 + i * 114}" y="${372 - i * 86}" width="16" height="350" fill="url(#ep5-s17-wood)" stroke="#120E0B" stroke-width="2"/>`).join("")}
    <path d="M 1070 430 L 1850 -158 L 1882 -128 L 1098 462 Z" fill="url(#ep5-s17-wood)" stroke="#120E0B" stroke-width="3"/>
    <rect x="1032" y="395" width="66" height="388" rx="4" fill="url(#ep5-s17-wood)" stroke="#120E0B" stroke-width="3.5"/>
    <rect x="1018" y="758" width="94" height="28" rx="3" fill="#2E2219" stroke="#100C09" stroke-width="3"/>
    <circle cx="1065" cy="368" r="46" fill="url(#ep5-s17-wood)" stroke="#120E0B" stroke-width="3.5"/>
    <ellipse cx="1050" cy="354" rx="14" ry="20" fill="#7C6049" opacity=".32"/>
  </g>`);
}

export function shotS17(p, dur, tBeat = 0.9) {
  const defs = `<defs>
    <linearGradient id="${p}-rake" x1="0%" y1="70%" x2="96%" y2="46%">
      <stop offset="0" stop-color="#FFF6DE" stop-opacity=".54"/>
      <stop offset=".38" stop-color="#F0E6D0" stop-opacity=".30"/>
      <stop offset=".75" stop-color="#BAC2CA" stop-opacity=".10"/>
      <stop offset="1" stop-color="#708090" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="${p}-spot-core" cx="44%" cy="80%" r="36%">
      <stop offset="0" stop-color="#FFF9E8" stop-opacity=".36"/>
      <stop offset=".52" stop-color="#EAE2D0" stop-opacity=".13"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <mask id="${p}-dark-mask">
      <rect x="-40" y="-40" width="2000" height="1160" fill="#FFFFFF"/>
      <g filter="url(#${p}-b48)">
        <ellipse cx="760" cy="835" rx="560" ry="225" fill="#000000"/>
        <ellipse cx="320" cy="850" rx="420" ry="210" fill="#181818"/>
        <ellipse cx="1165" cy="640" rx="310" ry="285" fill="#2A2A2A"/>
        <ellipse cx="1410" cy="435" rx="260" ry="255" fill="#727272"/>
        <ellipse cx="1580" cy="275" rx="180" ry="180" fill="#B8B8B8"/>
      </g>
    </mask>
  </defs>`;

  const lowAngleSandal = `<g transform="translate(765 882)">
    <ellipse cx="145" cy="14" rx="220" ry="24" fill="#040303" opacity=".82" filter="url(#${p}-b6)"/>
    <ellipse cx="6" cy="22" rx="144" ry="15" fill="#020202" opacity=".95"/>
    <g transform="rotate(-2.5)">
      <path d="M -134 10 C -144 -6 -112 -22 -22 -22 C 62 -22 134 -15 138 2 V 14 C 138 26 84 30 0 30 C -76 30 -124 24 -134 10 Z" fill="#4E3F4C" stroke="#1B151B" stroke-width="3"/>
      <path d="M -132 10 C -92 22 -36 24 12 24 C 74 24 124 18 136 8" fill="none" stroke="#2D232C" stroke-width="3" opacity=".7"/>
      <path d="M -134 2 C -142 -14 -108 -28 -22 -28 C 60 -28 132 -20 138 -5 C 142 9 82 17 0 17 C -76 17 -124 12 -134 2 Z" fill="#B7A3B0" stroke="#3A2E38" stroke-width="2.5"/>
      <path d="M -112 0 C -118 -11 -84 -21 -18 -21 C 50 -21 112 -15 118 -4 C 120 6 70 11 0 11 C -62 11 -102 8 -112 0 Z" fill="#D6C5D0"/>
      <path d="M -68 -6 C -26 -14 14 -15 52 -12 M -68 -4 C -24 2 22 6 58 9" fill="none" stroke="#6E5A68" stroke-width="11" stroke-linecap="round" opacity=".55"/>
      <path d="M -68 -10 C -36 -38 12 -44 58 -16" fill="none" stroke="#6E5A68" stroke-width="15" stroke-linecap="round"/>
      <path d="M -68 -10 C -36 -38 12 -44 58 -16" fill="none" stroke="#FBF4F8" stroke-width="10.5" stroke-linecap="round"/>
      <path d="M -68 -10 C -28 -20 22 -10 66 8" fill="none" stroke="#6E5A68" stroke-width="15" stroke-linecap="round"/>
      <path d="M -68 -10 C -28 -20 22 -10 66 8" fill="none" stroke="#EFE6EC" stroke-width="10.5" stroke-linecap="round"/>
      <ellipse cx="-68" cy="-10" rx="8" ry="6" fill="#FFFFFF" stroke="#8A7684" stroke-width="2"/>
    </g>
    <ellipse cx="-185" cy="34" rx="16" ry="5.5" transform="rotate(-12 -185 34)" fill="#DCE2D6" opacity=".82"/>
    <ellipse cx="192" cy="-10" rx="13" ry="4.5" transform="rotate(18 192 -10)" fill="#CCD2C8" opacity=".66"/>
  </g>`;

  const beamOverlay = `<g id="${p}-beam" style="mix-blend-mode:screen">
    <ellipse cx="760" cy="845" rx="640" ry="245" fill="url(#${p}-rake)" filter="url(#${p}-b28)"/>
    <ellipse cx="775" cy="850" rx="520" ry="210" fill="url(#${p}-spot-core)" filter="url(#${p}-b14)"/>
    ${[[380, 790, 2.6], [490, 740, 2.0], [560, 825, 2.2], [640, 710, 1.8], [710, 775, 2.5], [860, 720, 2.0], [940, 680, 1.8], [1015, 745, 2.3], [610, 870, 1.9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF6DE" opacity=".52"/>`).join("")}
  </g>`;

  const svg = [
    horrorDefs(p),
    defs,
    s17RoomPlate(),
    lowAngleSandal,
    `<rect x="-40" y="-40" width="2000" height="1160" fill="#020306" opacity=".94" mask="url(#${p}-dark-mask)"/>`,
    beamOverlay,
    `<rect x="-40" y="-40" width="2000" height="1160" fill="url(#${p}-vig-heavy)"/>`,
  ].join("");

  const js = [
    `tl.fromTo("#${p}-beam", { x: 180, y: -120, opacity: 0.72 }, { x: 0, y: 0, opacity: 0.96, duration: ${f1(Math.max(0.5, tBeat))}, ease: "power3.out" }, 0.05);`,
    flickerJs(`#${p}-beam`, [f1(Math.max(0.8, tBeat + 0.35))], { min: 0.62, max: 1 }),
  ].join("\n");

  return { svg, vb: "0 0 1920 1080", js };
}

// ============================================================================
// DARK HALL HELPER (pitch-dark interior for s18–s23b)
// ============================================================================
function darkHallBg(p) {
  return `<g>
    <rect x="0" y="0" width="1920" height="1080" fill="#030508"/>
    <g opacity=".06">
      <path d="M 1100 560 L 1650 180 L 1675 210 L 1120 595 Z" fill="#1A202C"/>
      <rect x="1155" y="535" width="14" height="320" fill="#1A202C"/>
      <rect x="1285" y="445" width="14" height="350" fill="#1A202C"/>
      <rect x="1415" y="355" width="14" height="380" fill="#1A202C"/>
    </g>
  </g>`;
}

function prabHalfLit(p, g, { s = 1.66, x = 740, y = 175 } = {}) {
  const defs = `<defs>
    <linearGradient id="${p}-phalf" gradientUnits="userSpaceOnUse" x1="${x - 140}" y1="480" x2="${x + 145}" y2="450">
      <stop offset="0" stop-color="#020306" stop-opacity="0"/>
      <stop offset=".28" stop-color="#020306" stop-opacity=".08"/>
      <stop offset=".56" stop-color="#020306" stop-opacity=".68"/>
      <stop offset=".85" stop-color="#020306" stop-opacity=".90"/>
      <stop offset="1" stop-color="#020306" stop-opacity=".95"/>
    </linearGradient>
    <radialGradient id="${p}-pkey" gradientUnits="userSpaceOnUse" cx="${x - 75}" cy="515" r="210">
      <stop offset="0" stop-color="#F6F0DC" stop-opacity=".34"/>
      <stop offset=".48" stop-color="#B8C4D0" stop-opacity=".10"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <mask id="${p}-preg"><rect x="0" y="0" width="1920" height="1080" fill="#000"/><g filter="url(#${p}-b28)"><ellipse cx="${x + 5}" cy="540" rx="285" ry="460" fill="#FFF"/></g></mask>
  </defs>`;
  const art = `<g id="${p}-prab">
    <g style="filter:brightness(.82) saturate(.44) contrast(1.12)">${near(g, "", s, x, y)}</g>
    <rect x="0" y="0" width="1920" height="1080" fill="url(#${p}-phalf)" mask="url(#${p}-preg)"/>
    <ellipse id="${p}-key" cx="${x - 75}" cy="515" rx="195" ry="240" fill="url(#${p}-pkey)" style="mix-blend-mode:screen"/>
  </g>`;
  return { defs, art };
}

function addColdSweat(g) {
  const sweat = `<g opacity=".82">
    <path d="M -78 -36 C -84 -20 -84 -10 -78 -8 C -72 -10 -72 -20 -78 -36 Z" fill="#C8DCE8"/>
    <path d="M -62 32 C -66 44 -66 52 -62 54 C -58 52 -58 44 -62 32 Z" fill="#BCD2E0" opacity=".72"/>
  </g>`;
  g.svg = P.inside(g.svg, `${g.id}-eye`, sweat);
  return g;
}

// ============================================================================
// SHOT 18 (s18): Wide isolated shot in dark hall — half-lit Prab + backpack + fog
// ============================================================================
export function shotS18(p, dur, tired) {
  const m = addColdSweat(withBackpack(tired({ id: `${p}g`, view: "front", expression: "shocked", look: [0, 0.2], shadow: false }), "front", p));
  const ph = prabHalfLit(p, m, { s: 1.04, x: 960, y: 175 });
  const svg = [
    horrorDefs(p),
    ph.defs,
    darkHallBg(p),
    ph.art,
    wispyBreath(p, 1.04, 960, 175),
    fogLayer(p, "front", { opacity: 0.42, y: 220, x: -60 }),
    `<rect x="0" y="0" width="1920" height="1080" fill="url(#${p}-vig-heavy)"/>`,
  ].join("");
  const js = [
    m.act().idle(0, dur).look(-0.5, 0.2, 0.9).look(0.5, 0.2, 1.8).express("scared", 1.9).js(),
    wispyBreathJs(p, 0.25, 2.0),
    `tl.fromTo("#${p}-fog-front", { x: -60 }, { x: -240, duration: ${f1(dur)}, ease: "none" }, 0);`,
    flickerJs(`#${p}-key`, [0.8]),
  ].join("\n");
  return { svg, vb: "0 0 1920 1080", js };
}

// ============================================================================
// SHOT 19 (s19+s20 merged): Unbroken horror reveal — Kaew's broken-neck shadow
// creeps behind Prab, then dissolves into Kaew right behind his shoulder!
// ============================================================================
export function shotS19(p, dur, tired, tReveal = null) {
  const g = addColdSweat(withBackpack(tired({ id: `${p}g`, view: "front", expression: "shocked", look: [0, 0], shadow: false }), "front", p));
  const k = P.kaew({ id: `${p}k`, view: "front", pose: "tilt3", pale: true, expression: "neutral", dread: 5 });
  const ph = prabHalfLit(p, g, { s: 1.66, x: 740, y: 175 });
  const wallLight = `<defs><radialGradient id="${p}-wl" cx="62%" cy="46%" r="36%"><stop offset="0" stop-color="#324158" stop-opacity=".82"/><stop offset=".6" stop-color="#0E131C" stop-opacity=".30"/><stop offset="1" stop-color="#030508" stop-opacity="0"/></radialGradient></defs>
    <rect id="${p}-wlr" x="0" y="0" width="1920" height="1080" fill="url(#${p}-wl)"/>`;
  const brokenNeckShadow = `<g id="${p}-lm" filter="url(#${p}-b14)" opacity=".92">
    <path d="M 960 1120 C 965 820 1005 640 1088 555 C 1020 490 960 445 965 365 C 972 265 1070 218 1175 245 C 1278 272 1326 365 1295 452 C 1278 500 1245 526 1218 548 C 1340 620 1395 820 1410 1120 Z" fill="#010204"/>
    <path d="M 1005 425 C 978 525 964 620 960 720 M 1040 448 C 1018 545 1006 635 1004 735" stroke="#010204" stroke-width="26" stroke-linecap="round" fill="none"/>
  </g>`;
  const kMask = `<defs>
    <mask id="${p}-kaew-mask">
      <rect x="0" y="0" width="1920" height="1080" fill="#000000"/>
      <g filter="url(#${p}-b28)">
        <ellipse cx="1215" cy="530" rx="195" ry="175" fill="#FFFFFF"/>
        <ellipse cx="1060" cy="590" rx="125" ry="110" fill="#D8D8D8"/>
        <ellipse cx="1010" cy="750" rx="115" ry="125" fill="#1E1E1E"/>
      </g>
    </mask>
  </defs>`;
  const kaewLayer = `<g id="${p}-kw" mask="url(#${p}-kaew-mask)" opacity="0">
    <g style="filter:brightness(.74) saturate(.40) contrast(1.24)">${near(k, "", 1.48, 1040, 44)}</g>
  </g>`;
  const wetHairOverShoulder = `<g id="${p}-hair" opacity="0">
    <path d="M 962 590 C 926 664 904 736 894 835" fill="none" stroke="#06080E" stroke-width="14" stroke-linecap="round"/>
    <path d="M 944 622 C 908 692 882 758 866 842" fill="none" stroke="#070A10" stroke-width="9" stroke-linecap="round"/>
    <path d="M 930 652 C 896 714 870 770 852 836" fill="none" stroke="#090C13" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M 954 606 C 920 672 900 732 888 806" fill="none" stroke="#4D5D70" stroke-width="2" stroke-linecap="round" opacity=".32"/>
  </g>`;
  const coldBreath = `<g id="${p}-cb" filter="url(#${p}-b14)" opacity="0"><ellipse cx="700" cy="640" rx="68" ry="28" fill="#B8CADA"/></g>`;

  const svg = [
    horrorDefs(p),
    ph.defs,
    kMask,
    darkHallBg(p),
    wallLight,
    brokenNeckShadow,
    kaewLayer,
    ph.art,
    wetHairOverShoulder,
    coldBreath,
    `<rect x="0" y="0" width="1920" height="1080" fill="url(#${p}-vig-heavy)"/>`,
  ].join("");

  const tr = tReveal ?? f1(dur * 0.6);
  const js = [
    g.act().idle(0, dur).look(0.9, 0, 1.35, 0.16).js(),
    `tl.fromTo("#${p}-lm", { x: 260, scale: .86, opacity: 0.15, svgOrigin: "1180 760" }, { x: -95, scale: 1.06, opacity: 0.96, duration: 1.5, ease: "power2.out" }, 0.08);`,
    flickerJs(`#${p}-key`, [1.1]),
    `tl.to(["#${p}-lm", "#${p}-wlr"], { opacity: 0, duration: 0.35, ease: "power1.in" }, ${tr});`,
    `tl.fromTo("#${p}-kw", { x: 26, y: 10, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.45, ease: "power2.out", immediateRender: false }, ${tr});`,
    `tl.to("#${p}-kw", { x: -8, y: -3, duration: ${f1(Math.max(0.5, dur - tr - 0.45))}, ease: "sine.out" }, ${f1(tr + 0.45)});`,
    `tl.to("#${p}-hair", { opacity: 0.96, duration: 0.42, ease: "power2.out" }, ${tr});`,
    `tl.to("#${p}-cb", { opacity: 0.20, duration: 0.45, ease: "sine.out" }, ${f1(tr + 0.2)});`,
  ].join("\n");

  return { svg, vb: "220 165 1500 843.75", js };
}

// ============================================================================
// SHOT 20 (s20): Approved v2 — Kaew right behind Prab's shoulder + backpack!
// ============================================================================
export function shotS20(p, dur, tired) {
  const g = addColdSweat(withBackpack(tired({ id: `${p}g`, view: "front", expression: "shocked", look: [0.9, 0], shadow: false }), "front", p));
  const k = P.kaew({ id: `${p}k`, view: "front", pose: "tilt3", pale: true, expression: "neutral", dread: 5 });
  const ph = prabHalfLit(p, g, { s: 1.66, x: 740, y: 175 });

  const kMask = `<defs>
    <mask id="${p}-kaew-mask">
      <rect x="0" y="0" width="1920" height="1080" fill="#000000"/>
      <g filter="url(#${p}-b28)">
        <ellipse cx="1215" cy="530" rx="195" ry="175" fill="#FFFFFF"/>
        <ellipse cx="1060" cy="590" rx="125" ry="110" fill="#D8D8D8"/>
        <ellipse cx="1010" cy="750" rx="115" ry="125" fill="#1E1E1E"/>
      </g>
    </mask>
  </defs>`;

  const kaewLayer = `<g id="${p}-kw" mask="url(#${p}-kaew-mask)">
    <g style="filter:brightness(.74) saturate(.40) contrast(1.24)">${near(k, "", 1.48, 1040, 44)}</g>
  </g>`;

  const wetHairOverShoulder = `<g opacity=".96">
    <path d="M 962 590 C 926 664 904 736 894 835" fill="none" stroke="#06080E" stroke-width="14" stroke-linecap="round"/>
    <path d="M 944 622 C 908 692 882 758 866 842" fill="none" stroke="#070A10" stroke-width="9" stroke-linecap="round"/>
    <path d="M 930 652 C 896 714 870 770 852 836" fill="none" stroke="#090C13" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M 954 606 C 920 672 900 732 888 806" fill="none" stroke="#4D5D70" stroke-width="2" stroke-linecap="round" opacity=".32"/>
  </g>`;

  const coldBreath = `<g filter="url(#${p}-b14)" opacity=".20"><ellipse cx="700" cy="640" rx="68" ry="28" fill="#B8CADA"/></g>`;

  const svg = [
    horrorDefs(p),
    ph.defs,
    kMask,
    darkHallBg(p),
    kaewLayer,
    ph.art,
    wetHairOverShoulder,
    coldBreath,
    `<rect x="0" y="0" width="1920" height="1080" fill="url(#${p}-vig-heavy)"/>`,
  ].join("");

  const js = [
    g.act().idle(0, dur).js(),
    `tl.fromTo("#${p}-kw", { x: 24, y: 10 }, { x: 0, y: 0, duration: ${f1(dur)}, ease: "sine.out" }, 0);`,
  ].join("\n");

  return { svg, vb: "220 165 1500 843.75", js };
}

// ============================================================================
// SHOT 21 (s21): Tight close-up of Prab clenching teeth + backpack straps
// ============================================================================
export function shotS21(p, dur, tired) {
  const m = addColdSweat(withBackpack(tired({ id: `${p}g`, view: "front", expression: "worried", look: [0, 0.2], shadow: false }), "front", p));
  const ph = prabHalfLit(p, m, { s: 1.85, x: 960, y: 110 });
  const svg = [
    horrorDefs(p),
    ph.defs,
    darkHallBg(p),
    ph.art,
    `<rect x="0" y="0" width="1920" height="1080" fill="url(#${p}-vig-heavy)"/>`,
  ].join("");
  const js = [
    m.act().idle(0, dur).express("scared", 0.7).look(0.6, 0.1, 1.4).look(0, 0.2, 2.2).js(),
    flickerJs(`#${p}-key`, [0.6, 1.9]),
  ].join("\n");
  return { svg, vb: "560 220 800 450", js };
}

// ============================================================================
// SHOTS 22 & 23 (s22, s23): Pitch-dark half-lit Kaew close-ups (NO halo!)
// ============================================================================
export function shotKaewClose(p, dur, { scale = 1.62, x = 800, y = -110, vb = "480 130 960 540", grinReveal = null, tornGrin = false } = {}) {
  const k = P.kaew({ id: `${p}k`, view: "front", pose: "tilt3", pale: true, expression: grinReveal || tornGrin ? "tornGrin" : "neutral", dread: 5, ...(grinReveal ? { grinReveal } : {}) });
  const defs = `<defs>
    <mask id="${p}-km">
      <rect x="0" y="0" width="1920" height="1080" fill="#000"/>
      <g filter="url(#${p}-b28)">
        <ellipse cx="970" cy="400" rx="260" ry="220" fill="#FFF"/>
        <ellipse cx="830" cy="480" rx="140" ry="120" fill="#C8C8C8"/>
      </g>
    </mask>
  </defs>`;
  const svg = [
    horrorDefs(p),
    defs,
    darkHallBg(p),
    `<g id="${p}-kw" mask="url(#${p}-km)"><g style="filter:brightness(.76) saturate(.40) contrast(1.26)">${near(k, "", scale, x, y)}</g></g>`,
    `<rect x="0" y="0" width="1920" height="1080" fill="url(#${p}-vig-heavy)"/>`,
  ].join("");
  const js = `tl.fromTo("#${p}-kw", { x: 14, y: 6 }, { x: 0, y: 0, duration: ${f1(dur)}, ease: "sine.out" }, 0);`;
  const grin = grinReveal ? "\n" + k.grinJs() : "";
  return { svg, vb, js: js + grin };
}

// ============================================================================
// SHOT 23b (s23b): Blackout — Prab + backpack + flicker + brief hold before snap!
// ============================================================================
export function shotS23b(p, dur, tired, tOut) {
  const m = addColdSweat(withBackpack(tired({ id: `${p}g`, view: "front", expression: "shocked", look: [0, 0], shadow: false }), "front", p));
  const ph = prabHalfLit(p, m, { s: 1.54, x: 960, y: 98 });
  const svg = [
    horrorDefs(p),
    ph.defs,
    darkHallBg(p),
    ph.art,
    fogLayer(p, "front", { opacity: 0.42, y: 180, x: -40 }),
    F.cover(`${p}-bk`, "#000"),
    `<rect x="0" y="0" width="1920" height="1080" fill="url(#${p}-vig-heavy)"/>`,
  ].join("");
  const tHold = f1(Math.max(0.2, tOut - 0.35));
  const js = [
    m.act().idle(0, tOut).js(),
    `tl.fromTo("#${p}-fog-front", { x: -40, opacity: 0.35 }, { x: -260, opacity: 0.65, duration: ${f1(tOut)}, ease: "power1.in" }, 0);`,
    // Rapid nervous flicker right before brief eerie hold, then snap to pitch black
    flickerJs(`#${p}-key`, [f1(Math.max(0.15, tHold - 0.25))], { min: 0.25, max: 1 }),
    `tl.to("#${p}-bk", { opacity: 1, duration: 0.16, ease: "power3.in" }, ${f1(tOut)});`,
  ].join("\n");
  return { svg, vb: "270 110 1380 776.25", js };
}
