// shared/cast/draw.mjs — parametric drawing for extra characters (people.mjs). The man and the woman stay as they are;
// this file bends their outlines (head warp, body warp) and swaps eyes, brows, nose, hair, age lines and clothes.
// Everything the engine animates keeps the same ids and number counts, so poses, expressions, talking and turning all work.
// Head space as in man.mjs: origin = base of the skull at (400, 310), chin y = 2, crown y = -238.

import { MAN } from "./man.mjs";
import { WOMAN } from "./woman.mjs";
import { sideMouth, sideEye, sideBrow, sideIris, nodT, whorlT } from "./man-views.mjs";

const f = (n) => Math.round(n * 100) / 100;
const clamp = (t) => Math.max(0, Math.min(1, t));
const sm = (a, b, t) => { t = clamp(t); return a + (b - a) * t * t * (3 - 2 * t); };
export const line = (d, col, w, op = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ""}/>`;
const shape = (d, fill, op = 1) => `<path d="${d}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
/** move every x y pair of a path (absolute M, C, L, Q only) */
export const mapPath = (d, fn) => d.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g, (_, x, y) => fn(+x, +y).map(f).join(" "));
/** a path and its mirror image around x = c */
const both = (d, c = 0) => `${d} ${mapPath(d, (x, y) => [2 * c - x, y])}`;

// ---------------------------------------------------------------- warps
/** head shape: width at the crown, the eyes, the jaw and the chin, and how much longer the lower face is */
function headWarp({ top = 1, mid = 1, jaw = 1, chin = 1, long = 0 } = {}) {
  const k = (y) => (y < -135 ? sm(top, mid, (y + 205) / 70) : y < -42 ? sm(mid, jaw, (y + 135) / 93) : sm(jaw, chin, (y + 42) / 40));
  const dy = (y) => long * clamp((y + 84) / 84);
  return { head: (x, y) => [x * k(y), y + dy(y)], hair: (x, y) => [x * sm(top, mid, (y + 205) / 70), y], y: (y) => y + dy(y), k };
}
/** body: shoulder, chest, belly and hem widths */
const bodyWarp = ({ sh = 1, chest = 1, belly = 1, hem = 1 } = {}, c = 400) => {
  const k = (y) => (y < 345 ? 1 : y < 395 ? sm(1, sh, (y - 345) / 50) : y < 480 ? sm(sh, chest, (y - 395) / 85) : y < 620 ? sm(chest, belly, (y - 480) / 140) : sm(belly, hem, (y - 620) / 110));
  return (x, y) => [c + (x - c) * k(y), y];
};

// ---------------------------------------------------------------- outlines borrowed from the two base characters
const FRONT_HEAD = { man: MAN.skull, woman: WOMAN.skull };
const Q_LINE = {
  man: "M 82 -196 C 90 -182 91 -168 88 -152 C 86 -144 83 -138 84 -130 C 85 -122 91 -112 93 -100 C 94 -88 91 -72 86 -58 C 80 -38 71 -20 58 -7 C 51 1 43 3 34 3 C 14 3 -6 -7 -22 -20 C -40 -34 -56 -52 -62 -76",
  woman: "M 80 -196 C 88 -182 88 -168 85 -152 C 83 -144 80 -138 81 -130 C 82 -122 88 -112 89 -100 C 90 -86 87 -70 80 -56 C 73 -36 65 -20 53 -8 C 47 -1 41 1 33 1 C 14 1 -6 -8 -22 -22 C -40 -36 -54 -54 -60 -78",
};
const Q_REST = { man: " C -60 -64 -60 -56 -61 -50 C -92 -84 -106 -150 -96 -196 C -80 -240 40 -252 82 -196", woman: " C -100 -100 -104 -160 -90 -200 C -72 -240 40 -250 80 -196" };
const NECKS = {
  man: { front: MAN.neck, q: "M 338 236 L 446 262 L 445 326 C 450 344 462 352 474 358 L 424 408 L 316 362 C 332 352 342 338 342 316 C 343 290 341 262 338 236 Z", side: "M 372 236 C 350 240 341 252 341 268 C 343 300 344 328 331 350 L 456 376 C 440 346 436 322 438 296 L 440 256 Z", sideShade: "M 440 286 L 440 318 C 420 330 392 322 372 296 Z", back: "M 358 250 L 442 250 L 442 334 C 450 348 462 354 474 358 L 400 380 L 326 358 C 338 354 350 348 358 334 Z" },
  woman: { front: WOMAN.neck, q: "M 350 240 L 438 260 L 438 326 C 442 344 454 352 468 358 L 422 408 L 326 360 C 340 352 351 338 351 316 Z", side: "M 376 236 C 356 240 348 252 348 268 C 350 300 350 326 338 350 L 452 376 C 438 346 431 322 433 296 L 434 256 Z", sideShade: "M 434 284 L 434 314 C 414 326 390 318 372 294 Z", back: "M 366 250 L 434 250 L 434 334 C 442 348 454 354 468 358 L 400 380 L 332 358 C 346 354 358 348 366 334 Z" },
};
const BODY = {
  man: {
    front: "M 352 338 C 330 352 296 358 276 372 C 260 384 262 440 270 480 C 280 560 284 640 282 728 Q 400 748 518 728 C 516 640 520 560 530 480 C 538 440 540 384 524 372 C 504 358 470 352 448 338 C 436 396 364 396 352 338 Z",
    q: "M 352 334 C 326 350 306 356 292 372 C 276 388 280 440 287 480 C 296 560 300 640 298 728 Q 400 748 502 725 C 501 640 504 560 509 480 C 514 440 517 388 506 372 C 494 356 476 350 455 336 C 452 392 392 398 352 334 Z",
    side: "M 344 336 C 322 352 306 380 302 420 C 296 480 306 560 312 620 C 314 660 312 700 310 728 Q 400 744 486 724 C 486 670 486 620 486 560 C 488 480 482 424 462 384 C 452 364 440 356 430 352 C 400 372 366 360 344 336 Z",
    back: "M 352 338 C 330 352 296 358 276 372 C 260 384 262 440 270 480 C 280 560 284 640 282 728 Q 400 748 518 728 C 516 640 520 560 530 480 C 538 440 540 384 524 372 C 504 358 470 352 448 338 Q 400 352 352 338 Z",
  },
  woman: {
    front: "M 358 338 C 336 352 308 360 294 374 C 280 388 284 440 290 480 C 298 530 304 556 303 590 C 300 640 292 690 291 730 Q 400 749 509 730 C 508 690 500 640 497 590 C 496 556 502 530 510 480 C 516 440 520 388 506 374 C 492 360 464 352 442 338 C 432 396 368 396 358 338 Z",
    q: "M 356 338 C 334 352 316 358 304 374 C 290 390 294 440 300 480 C 310 530 317 560 316 600 C 312 650 306 690 305 730 Q 398 746 490 726 C 490 690 488 650 486 600 C 485 560 490 530 496 480 C 500 440 503 390 494 374 C 484 358 468 352 450 340 C 446 392 394 398 356 338 Z",
    side: "M 350 336 C 330 350 316 378 313 420 C 311 480 325 540 325 590 C 324 650 314 700 312 730 Q 400 745 463 724 C 463 690 459 650 459 600 C 460 556 473 522 477 482 C 481 446 467 416 455 388 C 448 368 438 358 428 354 C 402 372 368 360 350 336 Z",
    back: "M 358 338 C 336 352 308 360 294 374 C 280 388 284 440 290 480 C 298 530 304 556 303 590 C 300 640 292 690 291 730 Q 400 749 509 730 C 508 690 500 640 497 590 C 496 556 502 530 510 480 C 516 440 520 388 506 374 C 492 360 464 352 442 338 Q 400 352 358 338 Z",
  },
};

// ---------------------------------------------------------------- noses: front, three-quarter, and how far the side profile sticks out
const NOSES = {
  small: { front: ["M 6 -92 C 11 -86 10 -78 3 -76", "M -9 -80 Q -12 -77 -9 -74"], q: ["M 45 -96 C 53 -90 54 -78 43 -76", "M 32 -80 Q 29 -77 32 -74"], side: 0 },
  straight: { front: ["M 5 -112 C 9 -100 15 -90 14 -82 C 13 -75 5 -73 -3 -75", "M -10 -79 Q -13 -76 -10 -73"], q: ["M 39 -109 C 45 -100 57 -92 57 -84 C 57 -76 48 -73 40 -75", "M 31 -80 Q 27 -76 31 -73"], side: 3 },
  long: { front: ["M 5 -118 C 4 -106 9 -96 9 -87 C 9 -80 3 -77 -3 -79", "M -8 -82 Q -11 -79 -8 -76"], q: ["M 40 -106 C 42 -99 54 -94 54 -86 C 54 -79 47 -77 41 -79", "M 32 -82 Q 29 -79 32 -76"], side: 4 },
  button: { front: ["M -12 -85 C -16 -74 -6 -70 0 -73 C 6 -70 16 -74 12 -85"], q: ["M 32 -84 C 27 -74 36 -70 41 -73 C 51 -69 59 -77 53 -88"], side: -3 },
  broad: { front: ["M -16 -84 C -21 -74 -14 -69 -8 -73 C -3 -68 3 -68 8 -73 C 14 -69 21 -74 16 -84"], q: ["M 27 -83 C 22 -73 29 -69 35 -73 C 40 -68 46 -68 50 -73 C 58 -70 62 -79 55 -88"], side: 0 },
};

/**
 * Build a character table for createPerson().
 * spec: { name, base: "man" | "woman", colors, scale, face: {top, mid, jaw, chin, long}, eye, brow, nose, mouth, ears, age, blush,
 *         glasses, hair(view, tools), beard(view, tools), body: {sh, chest, belly, hem}, wear(view, tools), rest, legs, sleeve, hand, cuff }
 */
export function design(spec) {
  const base = spec.base === "woman" ? WOMAN : MAN;
  const kind = spec.base;
  const W = headWarp(spec.face);
  const eyeS = { w: 1, t: 1, b: 1, out: 0, in: 0, wing: kind === "woman" ? 1 : 0, iris: 13, gap: 42, y: -121, color: "#3E2419", lash: 5.4, ...spec.eye };
  const browS = { th: 1, len: 1, arch: 1, in: 0, out: 0, y: -160, color: null, ...spec.brow };
  const mouthS = { sx: 1, dy: 0, color: kind === "woman" ? "#A9484B" : "#7A3329", w: kind === "woman" ? 5.6 : 4.4, ...spec.mouth };
  const earS = spec.ears && { k: 1, out: 0, stud: null, ...spec.ears };
  const nose = NOSES[spec.nose || "small"];
  const age = spec.age || 0;
  const blush = spec.blush ?? 1;
  const mouthY = W.y(-46) + mouthS.dy;

  // ---- eyes and brows: same number of values for every expression, so they morph
  const eye = (s, e) => {
    const [xi, xo, t, b, yi, yo] = [-22 * s * eyeS.w, 23 * s * eyeS.w, e.t * eyeS.t, e.b * eyeS.b, e.yi + eyeS.in, e.yo + eyeS.out];
    const top = `C ${f(xi * 0.55)} ${f(yi * 0.4 - t * 1.3)} ${f(xo * 0.6)} ${f(yo * 0.4 - t * 1.32)} ${f(xo)} ${f(yo)}`;
    const bot = `C ${f(xo * 0.6)} ${f(yo * 0.4 + b * 1.3)} ${f(xi * 0.55)} ${f(yi * 0.4 + b * 1.3)} ${f(xi)} ${f(yi)}`;
    return { white: `M ${f(xi)} ${f(yi)} ${top} ${bot} Z`, lash: `M ${f(xi)} ${f(yi)} ${top} L ${f(xo + 6 * s * eyeS.wing)} ${f(yo - 5 * eyeS.wing)}`, low: `M ${f(xo)} ${f(yo)} ${bot}` };
  };
  const brow = (s, b) => {
    const t = browS.th, L = browS.len * s, yi = b.yi + browS.in, yo = b.yo + browS.out, av = (yi + yo) / 2, ym = av + (b.ym - (b.yi + b.yo) / 2) * browS.arch;
    return `M ${f(-25 * L)} ${f(yi + t)} C ${f(-22 * L)} ${f(yi - 7 * t)} ${f(6 * L)} ${f(ym - 7 * t)} ${f(30 * L)} ${f(yo + 1)} C ${f(8 * L)} ${f(ym + 4 * t)} ${f(-14 * L)} ${f(yi + 3 * t)} ${f(-22 * L)} ${f(yi + 6 * t)} C ${f(-25 * L)} ${f(yi + 7 * t)} ${f(-27 * L)} ${f(yi + 4 * t)} ${f(-25 * L)} ${f(yi + t)} Z`;
  };
  const sEye = (e) => { const p = sideEye({ ...e, t: e.t * eyeS.t, b: e.b * eyeS.b, yo: e.yo + eyeS.out }); return eyeS.wing ? { ...p, lash: p.lash.replace("M -19", `M -25 ${f(e.yo + eyeS.out - 5)} L -19`) } : p; };
  // ---- side profile: bend outline and mouth with one function so the lips stay together
  const sk = (y) => 1 + (W.k(y) - 1) * 0.55;
  const noseX = nose.side + (spec.profile || 0);
  const sw = (x, y) => [x * sk(y) + (x > 80 ? noseX * Math.exp(-(((y + 92) / 15) ** 2)) : 0), W.y(y)];
  const sHead = (m) => { const p = base.face.sideHead(m); return { fill: mapPath(p.fill, sw), line: mapPath(p.line, sw) }; };
  const sMouth = (m) => { const p = sideMouth(m); return { ...p, shape: mapPath(p.shape, sw), line: mapPath(p.line, sw), teeth: p.teeth.replace(/0 (-?[\d.]+)/, (_, y) => `0 ${f(+y + W.y(-46) + 46)}`), tongue: p.tongue.replace(/0 (-?[\d.]+)/, (_, y) => `0 ${f(+y + W.y(-46) + 46)}`) }; };

  // ---- shared bits
  const hairPath = (d) => mapPath(d, W.hair);
  const eyeArt = ({ S, u, url, ex, look, irisT }, k, s, place) => {
    const p = eye(s, ex.eye), r = eyeS.iris;
    return `<g transform="${place}"><g opacity="${ex.bags ? 1 : 0}" id="${u(`bag${k}`)}">${line(`M ${-18 * s} 17 Q 0 28 ${19 * s} 15`, S.skinLine, 2.8, 0.55)}</g>
<g id="${u(`eye${k}`)}" transform="scale(1 1)"><clipPath id="${u(`cpEye${k}`)}"><path id="${u(`ec${k}`)}" d="${p.white}"/></clipPath><path id="${u(`ew${k}`)}" d="${p.white}" fill="#FBF7F0"/>
<g clip-path="${url(`cpEye${k}`)}"><g id="${u(`ir${k}`)}" transform="${irisT(look)}"><circle r="${r}" fill="${eyeS.color}"/><circle r="${f(r * 0.53)}" fill="#130A09"/><circle cx="4.2" cy="-4.8" r="${f(r * 0.29)}" fill="#fff"/><circle cx="-4.2" cy="4.6" r="1.8" fill="#fff" opacity=".6"/></g>
<path id="${u(`es${k}`)}" d="${p.lash}" fill="none" stroke="#5B3A36" stroke-width="13" opacity=".22"/></g>
<path id="${u(`eb${k}`)}" d="${p.low}" fill="none" stroke="${S.skinLine}" stroke-width="2.3" stroke-linecap="round" opacity=".7"/>
<path id="${u(`el${k}`)}" d="${p.lash}" fill="none" stroke="#21171A" stroke-width="${eyeS.lash}" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
  };
  const browCol = (S) => browS.color || (kind === "woman" ? S.hairDk : S.hair);
  const browArt = ({ S, u, ex }, k, s, place) => `<g transform="${place}"><path id="${u(`br${k}`)}" d="${brow(s, k === "b" && ex.browB ? ex.browB : ex.brow)}" fill="${browCol(S)}"/></g>`;
  const mouthArt = ({ u, url, ex, mouthPaths }, x, sx) => {
    const m = mouthPaths(ex.mouth);
    return `<g transform="translate(${x} ${f(mouthY)}) scale(${f(sx * mouthS.sx)} 1)"><clipPath id="${u("cpM")}"><path id="${u("mc")}" d="${m.shape}"/></clipPath><path id="${u("mf")}" d="${m.shape}" fill="#5A1C22"/>
<g clip-path="${url("cpM")}"><g id="${u("mg")}" transform="${m.tongue}"><ellipse rx="19" ry="12" fill="#C75B58"/></g><g id="${u("mt")}" transform="${m.teeth}"><rect x="-48" y="0" width="96" height="30" rx="4" fill="#FBF7F0"/></g></g>
<path id="${u("ml")}" d="${m.shape}" fill="none" stroke="${mouthS.color}" stroke-width="${mouthS.w}" stroke-linejoin="round" stroke-linecap="round"/>
<g id="${u("mp")}" transform="${m.lip}"><path d="M -11 -2 Q 0 4 11 -2" fill="none" stroke="${mouthS.color}" stroke-width="3" stroke-linecap="round" opacity=".45"/></g></g>`;
  };
  const tear = (place) => `<g transform="${place}"><path d="M 0 -104 C 6 -80 12 -58 8 -36 C 4 -28 -4 -34 -2 -46 C 1 -64 -4 -84 -8 -104 Z" fill="#BFE6F5" opacity=".88"/></g>`;
  const DROP = `fill="#C6E9F6" stroke="#7FB4C9" stroke-width="1.5"`;
  const earArt = (S, s, x, y) => `<g transform="translate(${f(x + s * earS.out)} ${y}) scale(${f(s * earS.k * (1 + earS.out / 40))} ${earS.k})"><path d="M -6 -25 C 10 -35 24 -22 20 -2 C 18 14 10 28 -4 26 Z" fill="${S.skin}" stroke="${S.skinLine}" stroke-width="2.6"/>${line("M 1 -15 C 12 -18 14 -6 8 2 C 5 7 6 11 1 14", S.skinLine, 2.6, 0.8)}${earS.stud ? `<circle cx="7" cy="23" r="4.5" fill="${earS.stud}"/>` : ""}</g>`;
  const earSide = (S, x, y, kx = 1) => `<g transform="translate(${x} ${y}) scale(${f(kx * earS.k)} ${earS.k})"><path d="M 14 -14 C 10 -34 -16 -36 -20 -14 C -24 6 -12 30 2 28 C 10 26 8 14 12 4 Z" fill="${S.skin}" stroke="${S.skinLine}" stroke-width="2.6"/>${line("M 5 -12 C 0 -22 -12 -18 -12 -6 C -11 0 -4 0 -4 8 C -4 13 -2 15 1 16", S.skinLine, 2.6, 0.8)}${earS.stud ? `<circle cx="-2" cy="27" r="4.5" fill="${earS.stud}"/>` : ""}</g>`;
  const tools = (c, extra = {}) => ({ ...c, line, shape, both, W, hp: hairPath, hd: (d) => mapPath(d, W.head), ...extra });
  const cheekX = f(56 * (1 + (W.k(-80) - 1) * 0.7));
  const G = spec.glasses;

  // ---------------------------------------------------------------- head, front
  function frontArt(c) {
    const { S, u, url, ex, look, shiftT } = c;
    const T = tools(c), H = spec.hair("front", T), B = spec.beard?.("front", T) || "";
    const HEAD = spec.outline || mapPath(FRONT_HEAD[kind], W.head), ex0 = (kind === "man" ? 97 : 90) * W.k(-125);
    const lines = !age ? "" : line(both("M 30 -72 C 42 -62 47 -50 44 -36"), S.skinLine, 2.8, 0.5 * age) + line(both(`M ${f(eyeS.gap + 27)} -127 L ${f(eyeS.gap + 38)} -133 M ${f(eyeS.gap + 28)} -119 L ${f(eyeS.gap + 40)} -118`), S.skinLine, 2.4, 0.55 * age)
      + line(both(`M ${eyeS.gap - 16} -98 Q ${eyeS.gap} -90 ${eyeS.gap + 17} -99`), S.skinLine, 2.4, 0.5 * age) + (spec.forehead === false ? "" : line("M -40 -190 Q 0 -199 40 -190 M -30 -179 Q 0 -187 30 -179", S.skinLine, 2.4, 0.4 * age));
    const gl = G ? `<g fill="${G.tint || "#fff"}" fill-opacity=".05" stroke="${G.color}" stroke-width="${G.w || 4.4}">${[-1, 1].map((s) => (G.round ? `<circle cx="${s * eyeS.gap}" cy="-119" r="${G.r || 31}"/>` : `<rect x="${f(s * eyeS.gap - 33)}" y="-143" width="66" height="48" rx="16"/>`)).join("")}</g>${line(`M ${-eyeS.gap + 31} -124 Q 0 -134 ${eyeS.gap - 31} -124`, G.color, G.w || 4.4)}${line(both(`M ${eyeS.gap + 32} -127 L ${f(ex0 + 2)} -130`), G.color, (G.w || 4.4) * 0.8)}` : "";
    const head = (tf) => `<g transform="translate(400 310)"><g id="${u("head")}" transform="${tf}">${H.under || ""}<g id="${u("ears")}" transform="${shiftT(look, -5, -2)}">${earS ? earArt(S, -1, -ex0, -116) + earArt(S, 1, ex0, -116) : ""}</g>
<path d="${HEAD}" fill="${url("gFace")}"/><g clip-path="${url("cpHead")}">${shape(mapPath("M 98 -160 C 84 -92 69 -48 19 4 L 130 20 L 130 -160 Z", W.head), S.skinDk, 0.3)}${spec.shade ? spec.shade("front", T) : ""}</g>${line(HEAD, S.skinLine, 2.5, 0.72)}${B}
<g id="${u("face")}" transform="${shiftT(look, 14, 7)}"><g opacity="${blush}"><ellipse cx="${-cheekX}" cy="-79" rx="25" ry="16" fill="${url("gBlush")}"/><ellipse cx="${cheekX}" cy="-79" rx="25" ry="16" fill="${url("gBlush")}"/></g>${lines}
${eyeArt(c, "a", -1, `translate(${-eyeS.gap} ${eyeS.y})`)}${eyeArt(c, "b", 1, `translate(${eyeS.gap} ${eyeS.y})`)}${browArt(c, "a", -1, `translate(${-eyeS.gap - 2} ${browS.y})`)}${browArt(c, "b", 1, `translate(${eyeS.gap + 2} ${browS.y})`)}
<g id="${u("nose")}" transform="${shiftT(look, 5, 2)}">${line(nose.front[0], S.skinLine, 3.4)}${nose.front[1] ? line(nose.front[1], S.skinLine, 2.7, 0.7) : ""}</g>
${mouthArt(c, 0, 0.95)}${spec.moustache ? spec.moustache("front", T) : ""}${gl}
<g id="${u("tears")}" opacity="${ex.tears || 0}">${tear(`translate(${-eyeS.gap} 0)`)}${tear(`translate(${eyeS.gap} 0)`)}</g></g>
<g id="${u("sweat")}" opacity="${ex.sweat || 0}"><path d="M 72 -184 C 80 -170 82 -162 75 -157 C 67 -154 62 -162 65 -170 Z M -74 -94 C -67 -82 -66 -75 -72 -71 C -79 -69 -82 -76 -80 -82 Z" ${DROP}/></g>
<g id="${u("shade")}" opacity="${ex.shade || 0}" clip-path="${url("cpHead")}"><rect x="-130" y="${spec.bald ? -250 : -210}" width="260" height="${spec.bald ? 158 : 118}" fill="${url("gShade")}"/></g>
<g id="${u("hair")}" transform="${shiftT(look, 4, 3)}">${H.over || ""}</g></g></g>`;
    const hairBack = H.back ? (tf) => `<g transform="translate(400 310)"><g id="${u("headb")}" transform="${tf}">${H.back}</g></g>` : (tf) => `<g id="${u("headb")}" transform="${tf}"></g>`;
    return { torso: torso("front", c), head, hairBack };
  }

  // ---------------------------------------------------------------- head, three-quarter (faces the viewer's right)
  function view45Art(c) {
    const { S, u, url, ex, look, shiftT } = c;
    const T = tools(c), H = spec.hair("q", T), B = spec.beard?.("q", T) || "";
    const contour = mapPath(Q_LINE[kind], W.head), HEAD = `${contour}${mapPath(spec.bald ? " C -60 -64 -60 -56 -61 -50 C -98 -84 -116 -140 -108 -186 C -98 -230 -52 -250 -8 -250 C 36 -250 68 -232 82 -196" : Q_REST[kind], W.head)} Z`, m = 1 + (W.k(-120) - 1) * 0.6;
    const [ea, eb] = [f((-2 + (eyeS.gap - 42) * -0.6) * m), f(61.5 * m)];
    const lines = !age ? "" : line("M 14 -72 C 8 -60 8 -48 14 -36 M 66 -70 C 72 -60 72 -48 68 -38", S.skinLine, 2.8, 0.5 * age) + line(`M ${ea - 28} -127 L ${ea - 39} -133 M ${ea - 29} -119 L ${ea - 41} -118 M ${ea - 16} -98 Q ${ea} -90 ${ea + 16} -99 M ${eb - 12} -98 Q ${eb} -92 ${eb + 11} -99`, S.skinLine, 2.4, 0.52 * age) + (spec.forehead === false ? "" : line("M -14 -190 Q 34 -199 70 -190 M -6 -179 Q 34 -187 66 -180", S.skinLine, 2.4, 0.4 * age));
    const gl = G ? `<g fill="${G.tint || "#fff"}" fill-opacity=".05" stroke="${G.color}" stroke-width="${G.w || 4.4}">${G.round ? `<ellipse cx="${ea}" cy="-119" rx="${(G.r || 31) * 0.95}" ry="${G.r || 31}"/><ellipse cx="${eb}" cy="-119" rx="${(G.r || 31) * 0.68}" ry="${G.r || 31}"/>` : `<rect x="${ea - 31}" y="-143" width="62" height="48" rx="15"/><rect x="${eb - 22}" y="-143" width="44" height="48" rx="13"/>`}</g>${line(`M ${ea + 30} -124 Q ${(ea + eb) / 2 + 4} -132 ${eb - 21} -124 M ${ea - 31} -127 L -64 -124`, G.color, G.w || 4.4)}` : "";
    const head = (tf) => `<g transform="translate(400 310)"><g id="${u("head")}" transform="${tf}">${H.under || ""}<clipPath id="${u("cpHead")}"><path d="${HEAD}"/></clipPath><path d="${HEAD}" fill="${url("gFace")}"/>
<g clip-path="${url("cpHead")}">${shape(mapPath("M -62 -68 C -32 -26 10 -8 60 -13 L 60 40 L -90 40 Z", W.head), S.skinDk, 0.29)}${spec.shade ? spec.shade("q", T) : ""}</g>${line(spec.bald ? HEAD : contour, S.skinLine, 2.5, 0.72)}${B}
<g clip-path="${url("cpHead")}"><g id="${u("face")}" transform="${shiftT(look, 5, 6)}"><g opacity="${blush}"><ellipse cx="${f(-14 * m)}" cy="-79" rx="25" ry="16" fill="${url("gBlush")}"/><ellipse cx="${f(75 * m)}" cy="-79" rx="16" ry="16" fill="${url("gBlush")}"/></g>${lines}
${eyeArt(c, "a", -1, `translate(${ea} ${eyeS.y}) scale(.96 1)`)}${eyeArt(c, "b", 1, `translate(${eb} ${eyeS.y}) scale(.71 1)`)}${browArt(c, "a", -1, `translate(${ea - 2} ${browS.y}) scale(.95 1)`)}${browArt(c, "b", 1, `translate(${eb + 1} ${browS.y}) scale(.7 1)`)}
<g id="${u("nose")}" transform="${shiftT(look, 3, 2)}">${line(nose.q[0], S.skinLine, 3.4)}${nose.q[1] ? line(nose.q[1], S.skinLine, 2.7, 0.7) : ""}</g>
${mouthArt(c, 41, 0.77)}${spec.moustache ? spec.moustache("q", T) : ""}
<g id="${u("tears")}" opacity="${ex.tears || 0}">${tear(`translate(${ea} 0)`)}${tear(`translate(${eb} 0) scale(.8 1)`)}</g></g></g>${gl ? `<g>${gl}</g>` : ""}
<g id="${u("sweat")}" opacity="${ex.sweat || 0}"><path d="M 71 -182 C 79 -168 81 -160 74 -155 C 66 -152 61 -160 64 -168 Z M -22 -94 C -15 -82 -14 -75 -20 -71 C -27 -69 -30 -76 -28 -82 Z" ${DROP}/></g>
<g id="${u("shade")}" opacity="${ex.shade || 0}" clip-path="${url("cpHead")}"><rect x="${spec.bald ? -130 : -80}" y="${spec.bald ? -262 : -212}" width="${spec.bald ? 260 : 200}" height="${spec.bald ? 170 : 119}" fill="${url("gShade")}"/></g>
<g id="${u("hair")}" transform="${shiftT(look, 0, 2)}">${H.over || ""}</g>${earS ? earSide(S, f(-63 * W.k(-112)), -112, 0.88) : ""}${H.top || ""}</g></g>`;
    const hairBack = H.back ? (tf) => `<g transform="translate(400 310)"><g id="${u("headb")}" transform="${tf}">${H.back}</g></g>` : (tf) => `<g id="${u("headb")}" transform="${tf}"></g>`;
    return { torso: torso("q", c), head, hairBack };
  }

  // ---------------------------------------------------------------- head, side (faces the viewer's right)
  function sideArt(c) {
    const { S, u, url, ex, look } = c;
    const T = tools(c, { hp: (d) => mapPath(d, (x, y) => [x * sk(y), y]), hd: (d) => mapPath(d, sw) }), H = spec.hair("side", T), B = spec.beard?.("side", T) || "";
    const p = sEye(ex.eye), m = sMouth(ex.mouth), hp = sHead(ex.mouth), ey = f(55 * sk(-120));
    const lines = !age ? "" : line(mapPath("M 70 -70 C 62 -62 60 -50 64 -38", sw), S.skinLine, 2.8, 0.5 * age) + line(`M ${ey - 28} -126 L ${ey - 40} -132 M ${ey - 29} -118 L ${ey - 41} -117 M ${ey - 14} -98 Q ${ey} -91 ${ey + 12} -98`, S.skinLine, 2.4, 0.52 * age) + (spec.forehead === false ? "" : line("M 34 -192 Q 58 -196 74 -188", S.skinLine, 2.4, 0.4 * age));
    const gl = G ? `<ellipse cx="${ey + 4}" cy="-119" rx="${G.round ? 21 : 23}" ry="${G.round ? G.r || 31 : 25}" fill="${G.tint || "#fff"}" fill-opacity=".05" stroke="${G.color}" stroke-width="${G.w || 4.4}"/>${line(`M ${ey - 18} -124 L -8 -120`, G.color, G.w || 4.4)}` : "";
    const head = (tf) => `<g transform="translate(400 310)"><g id="${u("head")}" transform="${tf}"><g id="${u("nod")}" transform="${nodT(look)}">${H.under || ""}
<clipPath id="${u("cpHead")}"><path id="${u("hc")}" d="${hp.fill}"/></clipPath><path id="${u("hf")}" d="${hp.fill}" fill="${url("gFaceS")}"/>
<g clip-path="${url("cpHead")}">${shape(mapPath("M -50 -60 C -10 -30 40 -14 100 -8 L 100 50 L -60 50 Z", sw), S.skinDk, 0.29)}<ellipse cx="41" cy="-79" rx="24" ry="16" fill="${url("gBlush")}" opacity="${blush}"/>${spec.shade ? spec.shade("side", T) : ""}${B}</g>
<path id="${u("ho")}" d="${hp.line}" fill="none" stroke="${S.skinLine}" stroke-width="2.5" stroke-linejoin="round" opacity=".72"/>${spec.bald ? line(mapPath("M 58 -214 C 28 -242 -20 -252 -60 -234 C -108 -202 -112 -132 -82 -92", sw), S.skinLine, 2.5, 0.72) : ""}${line(mapPath("M 87 -86 Q 82 -91 85 -97", sw), S.skinLine, 2.8, 0.75)}${lines}
<g transform="translate(${ey} ${eyeS.y})"><g id="${u("baga")}" opacity="${ex.bags ? 1 : 0}">${line("M -14 17 Q -2 26 12 18", S.skinLine, 2.8, 0.55)}</g>
<g id="${u("eyea")}" transform="scale(1 1)"><clipPath id="${u("cpEyea")}"><path id="${u("eca")}" d="${p.white}"/></clipPath><path id="${u("ewa")}" d="${p.white}" fill="#FBF7F0"/>
<g clip-path="${url("cpEyea")}"><g id="${u("ira")}" transform="${sideIris(look)}"><ellipse rx="${f(eyeS.iris * 0.64)}" ry="${eyeS.iris}" fill="${eyeS.color}"/><ellipse cx="1.5" rx="4.6" ry="6.9" fill="#130A09"/><circle cx="3" cy="-4.8" r="3.1" fill="#fff"/></g><path id="${u("esa")}" d="${p.lash}" fill="none" stroke="#5B3A36" stroke-width="13" opacity=".22"/></g>
<path id="${u("eba")}" d="${p.low}" fill="none" stroke="${S.skinLine}" stroke-width="2.3" stroke-linecap="round" opacity=".7"/><path id="${u("ela")}" d="${p.lash}" fill="none" stroke="#21171A" stroke-width="${eyeS.lash}" stroke-linecap="round" stroke-linejoin="round"/></g></g>
<g transform="translate(${ey + 2} ${browS.y}) scale(.81 1)"><path id="${u("bra")}" d="${brow(-1, sideBrow(ex.brow))}" fill="${browCol(S)}"/></g>
<clipPath id="${u("cpM")}"><path id="${u("mc")}" d="${m.shape}"/></clipPath><path id="${u("mf")}" d="${m.shape}" fill="#5A1C22"/>
<g clip-path="${url("cpM")}"><g id="${u("mg")}" transform="${m.tongue}"><ellipse cx="72" rx="17" ry="10" fill="#C75B58"/></g><g id="${u("mt")}" transform="${m.teeth}"><rect x="56" y="0" width="50" height="30" rx="4" fill="#FBF7F0"/></g></g>
<path id="${u("ml")}" d="${m.line}" fill="none" stroke="${mouthS.color}" stroke-width="${mouthS.w * 0.95}" stroke-linejoin="round" stroke-linecap="round"/>${spec.moustache ? spec.moustache("side", T) : ""}
<g id="${u("tears")}" opacity="${ex.tears || 0}"><path d="M 50 -106 C 55 -84 58 -62 53 -40 C 49 -32 41 -38 43 -50 C 46 -66 44 -86 40 -106 Z" fill="#BFE6F5" opacity=".88"/></g>
<g id="${u("sweat")}" opacity="${ex.sweat || 0}"><path d="M 36 -178 C 44 -164 46 -156 39 -151 C 31 -148 26 -156 29 -164 Z M 15 -78 C 22 -66 23 -59 17 -55 C 10 -53 7 -60 9 -66 Z" ${DROP}/></g>
<g id="${u("shade")}" opacity="${ex.shade || 0}" clip-path="${url("cpHead")}"><rect x="${spec.bald ? -130 : -10}" y="${spec.bald ? -250 : -215}" width="${spec.bald ? 260 : 140}" height="${spec.bald ? 157 : 122}" fill="${url("gShade")}"/></g>${gl}
${H.over || ""}${earS ? earSide(S, -18, -112) : ""}${H.top || ""}</g></g></g>`;
    return { torso: torso("side", c), head };
  }

  // ---------------------------------------------------------------- head, back
  function backArt(c) {
    const { S, u, look } = c;
    const T = tools(c), H = spec.hair("back", T), ex0 = (kind === "man" ? 97 : 90) * W.k(-125);
    const skull = mapPath("M -92 -120 C -88 -70 -66 -20 -40 -6 L 40 -6 C 66 -20 88 -70 92 -120 C 92 -196 54 -238 0 -238 C -54 -238 -92 -196 -92 -120 Z", W.hair);
    const head = (tf) => `<g transform="translate(400 310)"><g id="${u("head")}" transform="${tf}">${earS ? earArt(S, -1, -ex0, -116) + earArt(S, 1, ex0, -116) : ""}${shape(skull, S.skin)}${spec.bald ? line(skull, S.skinLine, 2.5, 0.6) : ""}${H.over || ""}<g id="${u("whorl")}" transform="${whorlT(look)}">${H.lines || ""}</g></g></g>`;
    return { torso: torso("back", c), head };
  }

  // ---------------------------------------------------------------- body and clothes
  function torso(view, c) {
    if (!spec.wear) return base.art[view](c).torso; // the base character's own clothes
    const { S, u, url } = c, N = NECKS[kind], bw = bodyWarp(spec.body, view === "side" ? 395 : 400), sil = mapPath(BODY[kind][view], bw);
    const neckK = spec.neck || 1, nk = (d) => mapPath(d, (x, y) => [400 + (x - 400) * (y < 345 ? neckK : 1), y]);
    const neck = view === "front" ? `<path d="${nk(N.front)}" fill="${S.skin}"/><g clip-path="${url("cpNeck")}"><ellipse cx="402" cy="${kind === "man" ? 292 : 290}" rx="${74 * neckK}" ry="43" fill="${S.skinDk}"/></g>`
      : view === "q" ? `<path d="${nk(N.q)}" fill="${S.skin}"/><clipPath id="${u("cpNeck")}"><path d="${nk(N.q)}"/></clipPath><g clip-path="${url("cpNeck")}"><ellipse cx="420" cy="287" rx="${72 * neckK}" ry="44" fill="${S.skinDk}"/></g>`
        : view === "side" ? `<path d="${nk(N.side)}" fill="${S.skin}"/><path d="${nk(N.sideShade)}" fill="${S.skinDk}" opacity=".9"/>` : `<path d="${nk(N.back)}" fill="${S.skin}"/>`;
    const fill = { front: url("gShirtA"), q: url("gShirtQ"), side: url("gShirtS"), back: url("gShirtK") }[view];
    const dark = view === "front" ? `<rect x="400" y="300" width="320" height="480" fill="${url("gShirtB")}"/>` : view === "q" ? `<rect x="446" y="300" width="260" height="480" fill="${url("gShirtQb")}"/>` : "";
    const t = tools(c, { b: (d) => mapPath(d, bw), bw });
    const w = spec.wear(view, t);
    return `${neck}${w.under || ""}<clipPath id="${u("cpT")}"><path d="${sil}"/></clipPath><path d="${sil}" fill="${fill}"/><g clip-path="${url("cpT")}">${dark}${w.inside || ""}</g>${w.over || ""}`;
  }

  // ---------------------------------------------------------------- proportions
  const R = base.rigs, A = (e, w, h, s) => ({ e, w, h, s }), rest = spec.rest || 0; // rest = how far the hanging arms move outward
  const spread = (rig, k, arm) => (rig === "front" || rig === "back" ? A([arm.e[0] - rest, arm.e[1]], [arm.w[0] - rest * 0.8, arm.w[1]], arm.h, arm.s) : A([arm.e[0] + (k === "a" ? -rest : rest) * (rig === "q" ? 0.8 : 0.3), arm.e[1]], [arm.w[0] + (k === "a" ? -rest : rest) * (rig === "q" ? 0.65 : 0.2), arm.w[1]], arm.h, arm.s));
  const rigs = Object.fromEntries(Object.entries(R).map(([rig, r]) => {
    if (!rest) return [rig, r];
    const st = r.poses.stand, ra = spread(rig, "a", st.a), rb = rig === "front" || rig === "back" ? ra : spread(rig, "b", st.b);
    const swap = (arm) => (arm === st.a ? ra : arm === st.b ? rb : arm);
    const sh = rig === "side" ? r.shoulder : { a: [r.shoulder.a[0] - rest * 0.35, r.shoulder.a[1]], b: [r.shoulder.b[0] + (rig === "q" ? 1 : -1) * rest * 0.35, r.shoulder.b[1]] };
    return [rig, { ...r, shoulder: sh, poses: Object.fromEntries(Object.entries(r.poses).map(([n, p]) => [n, { ...p, a: swap(p.a), b: swap(p.b) }])) }];
  }));
  const lk = spec.legs || 1;
  const legs = lk === 1 ? base.legs : Object.fromEntries(Object.entries(base.legs).map(([rig, l]) => [rig, { ...l, r: l.r.map((v, i) => f(v * (i === 0 ? lk : 1 + (lk - 1) * 0.7))), hip: rig === "side" ? l.hip : [f(l.hip[0] - 50 * (lk - 1) * 0.5), l.hip[1]] }]));
  return {
    ...base, name: spec.name, colors: { ...base.colors, ...spec.colors }, scale: spec.scale ?? base.scale, sleeve: spec.sleeve ?? base.sleeve, hand: spec.hand ?? base.hand,
    hairBack: ["front", "q"], skull: spec.outline || mapPath(FRONT_HEAD[kind], W.head), neck: spec.neck ? mapPath(base.neck, (x, y) => [400 + (x - 400) * (y < 345 ? spec.neck : 1), y]) : base.neck, rigs, legs,
    art: { front: frontArt, q: view45Art, side: sideArt, back: backArt },
    face: { eye, brow, sideEye: sEye, sideMouth: sMouth, sideHead: sHead }, cuff: spec.cuff || base.cuff,
  };
}

/** cuffs: the engine draws a long sleeve; this one covers the forearm with skin so the shirt ends at the elbow */
export const shortSleeve = (k = 1, hem = null) => (S, L2) => `<path d="M ${-31 * k} 10 C ${-31 * k} 60 ${-27 * k} 110 ${-22 * k} ${L2 + 2} L ${22 * k} ${L2 + 2} C ${27 * k} 110 ${31 * k} 60 ${31 * k} 10 Z" fill="${S.skin}" stroke="${S.skinLine}" stroke-width="2.8"/><path d="M ${10 * k} 12 C ${14 * k} 60 ${10 * k} 110 ${8 * k} ${L2} L ${22 * k} ${L2} C ${27 * k} 110 ${31 * k} 60 ${31 * k} 12 Z" fill="${S.skinDk}" opacity=".32"/><path d="M ${-37 * k} -6 C ${-20 * k} 4 ${20 * k} 4 ${37 * k} -6 L ${36 * k} 17 C ${18 * k} 27 ${-18 * k} 27 ${-36 * k} 17 Z" fill="${hem || S.shirt}" stroke="${S.shirtLine}" stroke-width="2.8" stroke-linejoin="round"/>`;
