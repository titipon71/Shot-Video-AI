// shared/cast/woman.mjs — the woman. Same engine as the man (man.mjs): same poses, expressions, walking, sitting and commands.
// This file only holds what makes her look like herself: colours, proportions and the drawings of her head and torso.
// Character space is the same as the man's; she is drawn at full height and scaled down a little as a whole.

import { createPerson, MAN } from "./man.mjs";
import { lips, sideMouth, sideEye, sideBrow, sideIris, nodT, whorlT } from "./man-views.mjs";
import { LEGS } from "./man-legs.mjs";

const f = (n) => Math.round(n * 100) / 100;

export const WOMAN_COLORS = {
  skin: "#E8B892",
  hair: "#3D2621",
  shirt: "#A4525E", // open cardigan
  tee: "#F1E9DC",
  pants: "#46536B",
  shoes: "#E2D3C4",
};
const LIPS = "#B5494B";
const GOLD = "#D9A441";

// ---------------------------------------------------------------- face lines (same number count as the man's, so they morph)
function eye(s, e) {
  const [xi, xo, t, b] = [-22 * s, 23 * s, e.t * 1.08, e.b];
  const top = `C ${f(xi * 0.55)} ${f(-t * 1.3)} ${f(xo * 0.6)} ${f(-t * 1.34)} ${f(xo)} ${f(e.yo)}`;
  const bot = `C ${f(xo * 0.6)} ${f(b * 1.3)} ${f(xi * 0.55)} ${f(b * 1.3)} ${f(xi)} ${f(e.yi)}`;
  return {
    white: `M ${f(xi)} ${f(e.yi)} ${top} ${bot} Z`,
    lash: `M ${f(xi)} ${f(e.yi)} ${top} L ${f(xo + 6 * s)} ${f(e.yo - 5)}`, // a small wing at the outer corner
    low: `M ${f(xo)} ${f(e.yo)} ${bot}`,
  };
}
const brow = (s, b) => {
  const t = 0.62; // thinner than his
  return `M ${f(-23 * s)} ${f(b.yi + t)} C ${f(-20 * s)} ${f(b.yi - 7 * t)} ${f(6 * s)} ${f(b.ym - 7 * t - 1)} ${f(29 * s)} ${f(b.yo + 1)} C ${f(8 * s)} ${f(b.ym + 4 * t - 1)} ${f(-14 * s)} ${f(b.yi + 3 * t)} ${f(-21 * s)} ${f(b.yi + 6 * t)} C ${f(-23 * s)} ${f(b.yi + 7 * t)} ${f(-25 * s)} ${f(b.yi + 4 * t)} ${f(-23 * s)} ${f(b.yi + t)} Z`;
};
const herSideEye = (e) => {
  const p = sideEye({ ...e, t: e.t * 1.08 });
  return { ...p, lash: p.lash.replace("M -19", `M -25 ${f(e.yo - 5)} L -19`) };
};
/** softer profile: rounder forehead, smaller nose, finer chin. Lips stay where sideMouth expects them. */
function sideHead(m) {
  const { up, lo, jaw } = lips(m);
  const face = `M 58 -214 C 80 -200 89 -176 87 -156 C 86 -145 82 -138 83 -130 C 86 -119 95 -110 100 -102 C 104 -94 99 -83 90 -82 C 88 -76 95 ${f(up - 11)} 94 ${f(up - 4)} C 93 ${f(up)} 90 ${f(up)} 87 ${f(up)} C 86 ${f(up + (lo - up) * 0.3)} 84 ${f(up + (lo - up) * 0.7)} 84 ${f(lo)} C 89 ${f(lo)} 92 ${f(lo + 3)} 89 ${f(lo + 8)} C 86 ${f(lo + 12)} 83 ${f(lo + 14)} 82 ${f(-25 + jaw)} C 81 ${f(-8 + jaw)} 67 ${f(1 + jaw)} 51 ${f(1 + jaw)} C 28 ${f(1 + jaw * 0.5)} 6 -12 -12 -32`;
  return { fill: `${face} C -40 -44 -62 -62 -78 -92 C -108 -132 -104 -202 -58 -234 C -20 -252 28 -242 58 -214 Z`, line: `${face} C -18 -42 -20 -56 -18 -74` };
}

// ---------------------------------------------------------------- shared bits of drawing
const line = (d, col, w, op = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ""}/>`;
const eyeArt = ({ S, u, url, ex, look, irisT }, k, s, place) => {
  const p = eye(s, ex.eye);
  return `<g transform="${place}"><g opacity="${ex.bags ? 1 : 0}" id="${u(`bag${k}`)}">${line(`M ${-18 * s} 17 Q 0 28 ${19 * s} 15`, S.skinLine, 2.8, 0.55)}</g>
<g id="${u(`eye${k}`)}" transform="scale(1 1)"><clipPath id="${u(`cpEye${k}`)}"><path id="${u(`ec${k}`)}" d="${p.white}"/></clipPath><path id="${u(`ew${k}`)}" d="${p.white}" fill="#FCF8F2"/>
<g clip-path="${url(`cpEye${k}`)}"><g id="${u(`ir${k}`)}" transform="${irisT(look)}"><circle r="13.4" fill="#4A2C1D"/><circle r="7" fill="#150B0A"/><circle cx="4.4" cy="-5" r="4" fill="#fff"/><circle cx="-4.2" cy="4.8" r="2" fill="#fff" opacity=".6"/></g>
<path id="${u(`es${k}`)}" d="${p.lash}" fill="none" stroke="#5B3A36" stroke-width="13" opacity=".22"/></g>
<path id="${u(`eb${k}`)}" d="${p.low}" fill="none" stroke="${S.skinLine}" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>
<path id="${u(`el${k}`)}" d="${p.lash}" fill="none" stroke="#21171A" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
};
const browArt = ({ S, u, ex }, k, s, place) => `<g transform="${place}"><path id="${u(`br${k}`)}" d="${brow(s, k === "b" && ex.browB ? ex.browB : ex.brow)}" fill="${S.hairDk}"/></g>`;
const mouthArt = ({ u, url, ex, mouthPaths }, place) => {
  const m = mouthPaths(ex.mouth);
  return `<g transform="${place}"><clipPath id="${u("cpM")}"><path id="${u("mc")}" d="${m.shape}"/></clipPath><path id="${u("mf")}" d="${m.shape}" fill="#5A1C22"/>
<g clip-path="${url("cpM")}"><g id="${u("mg")}" transform="${m.tongue}"><ellipse rx="19" ry="12" fill="#C75B58"/></g><g id="${u("mt")}" transform="${m.teeth}"><rect x="-48" y="0" width="96" height="30" rx="4" fill="#FBF7F0"/></g></g>
<path id="${u("ml")}" d="${m.shape}" fill="none" stroke="${LIPS}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
<g id="${u("mp")}" transform="${m.lip}"><path d="M -14 -8 Q 0 2 14 -8" fill="none" stroke="${LIPS}" stroke-width="4" stroke-linecap="round" opacity=".45"/></g></g>`;
};
const tear = (place) => `<g transform="${place}"><path d="M 0 -104 C 6 -80 12 -58 8 -36 C 4 -28 -4 -34 -2 -46 C 1 -64 -4 -84 -8 -104 Z" fill="#BFE6F5" opacity=".88"/></g>`;
const DROP = `fill="#C6E9F6" stroke="#7FB4C9" stroke-width="1.5"`;
/** the same path mirrored left to right (absolute coordinates only) */
const flip = (d) => { let x = true; return d.replace(/-?\d+(\.\d+)?/g, (n) => { const v = x ? 800 - n : +n; x = !x; return f(v); }); };

// ---------------------------------------------------------------- front
const NECK = "M 367 256 L 433 256 L 433 334 C 440 348 454 354 468 358 L 400 412 L 332 358 C 346 354 360 348 367 334 Z";
const HEAD = "M 0 2 C 24 2 46 -12 65 -40 C 81 -66 91 -98 91 -138 C 91 -204 54 -236 0 -236 C -54 -236 -91 -204 -91 -138 C -91 -98 -81 -66 -65 -40 C -46 -12 -24 2 0 2 Z";
const HAIR = "M 24 -212 C -24 -208 -66 -180 -79 -128 C -86 -98 -86 -56 -83 -16.3 C -80 7.3 -84 25.9 -95 43.2 C -119 40.8 -134 17.2 -130 -20 C -126 -80 -131 -146 -115 -196 C -97 -250 -48 -286 8 -284 C 64 -286 99 -250 115 -196 C 131 -146 126 -80 130 -20 C 134 17.2 119 40.8 95 43.2 C 86 25.9 83 7.3 85 -16.3 C 88 -56 88 -96 82 -128 C 74 -176 54 -206 24 -212 Z";
const CARDIGAN = "M 352 338 C 332 352 308 360 294 374 C 280 388 284 440 290 480 C 298 530 304 556 303 590 C 300 640 292 690 291 730 Q 322 742 358 735 C 370 620 362 480 344 352 Z";
const EDGE = "M 360 328 C 349 340 342 350 345 364 C 362 480 370 620 357 734";

function frontArt(c) {
  const { S, u, url, ex, look, shiftT } = c;
  const torso = `<path d="${NECK}" fill="${S.skin}"/><g clip-path="${url("cpNeck")}"><ellipse cx="402" cy="290" rx="64" ry="42" fill="${S.skinDk}"/></g>
<path d="M 344 352 Q 400 428 456 352 L 486 374 L 478 560 L 488 718 L 312 718 L 322 560 L 314 374 Z" fill="${url("gTee")}"/>${line("M 350 357 Q 400 424 450 357", S.teeDk, 5)}
${line("M 366 352 Q 400 404 434 352", GOLD, 2.4)}<circle cx="400" cy="382" r="5.5" fill="${GOLD}"/>
${line("M 374 470 Q 384 500 380 540 M 428 480 Q 418 510 422 548 M 396 600 Q 392 650 398 690", S.teeDk, 3, 0.7)}
<path d="${CARDIGAN}" fill="${url("gShirtA")}"/><path d="${flip(CARDIGAN)}" fill="${url("gShirtB")}"/>
${[EDGE, flip(EDGE)].map((d) => line(d, S.shirtLine, 15) + line(d, S.shirtLt, 10)).join("")}
${[470, 540, 610, 680].map((y, i) => `<circle cx="${800 - [359, 364, 365, 362][i]}" cy="${y}" r="4" fill="${S.shirtLine}"/>`).join("")}
${line("M 304 566 Q 322 578 340 574 M 306 598 Q 320 606 334 604 M 496 566 Q 478 578 460 574", S.shirtLine, 3, 0.5)}
${line("M 293 712 Q 322 723 351 718 M 507 712 Q 478 723 449 718", S.shirtLine, 2.4, 0.6)}`;
  const hairBack = (tf) => `<g transform="translate(400 310)"><g id="${u("headb")}" transform="${tf}"><path d="M -112 -190 C -130 -110 -128 -13.8 -112 30.8 C -76 47 -40 38.3 0 42 C 40 38.3 76 47 112 30.8 C 128 -13.8 130 -110 112 -190 Z" fill="${S.hairDk}"/></g></g>`;
  const head = (tf) => `<g transform="translate(400 310)"><g id="${u("head")}" transform="${tf}"><g id="${u("ears")}"></g>
<path d="${HEAD}" fill="${url("gFace")}"/><g clip-path="${url("cpHead")}"><path d="M 96 -160 C 82 -92 66 -48 18 4 L 106 10 Z" fill="${S.skinDk}" opacity=".3"/></g>${line(HEAD, S.skinLine, 2.4, 0.7)}
<g id="${u("face")}" transform="${shiftT(look, 13, 7)}"><ellipse cx="-55" cy="-78" rx="25" ry="16" fill="${url("gBlush")}"/><ellipse cx="55" cy="-78" rx="25" ry="16" fill="${url("gBlush")}"/>
${eyeArt(c, "a", -1, "translate(-41 -120)")}${eyeArt(c, "b", 1, "translate(41 -120)")}${browArt(c, "a", -1, "translate(-43 -159)")}${browArt(c, "b", 1, "translate(43 -159)")}
<g id="${u("nose")}" transform="${shiftT(look, 5, 2)}">${line("M 6 -92 C 11 -86 10 -78 3 -76", S.skinLine, 3.2)}${line("M -9 -80 Q -12 -77 -9 -74", S.skinLine, 2.6, 0.7)}</g>
${mouthArt(c, "translate(0 -45) scale(.92 1)")}
<g id="${u("tears")}" opacity="${ex.tears || 0}">${tear("translate(-42 0)")}${tear("translate(42 0)")}</g></g>
<g id="${u("sweat")}" opacity="${ex.sweat || 0}"><path d="M 62 -186 C 70 -172 72 -164 65 -159 C 57 -156 52 -164 55 -172 Z M -70 -92 C -63 -80 -62 -73 -68 -69 C -75 -67 -78 -74 -76 -80 Z" ${DROP}/></g>
<g id="${u("shade")}" opacity="${ex.shade || 0}" clip-path="${url("cpHead")}"><rect x="-105" y="-215" width="210" height="122" fill="${url("gShade")}"/></g>
<g id="${u("hair")}" transform="${shiftT(look, 4, 3)}"><path d="${HAIR}" fill="${url("gHair")}"/>
${line("M 24 -212 C 24 -238 20 -262 10 -280", S.hairDk, 3, 0.8)}${line("M -8 -262 C -58 -246 -92 -204 -101 -150 C -108 -100 -104 -50 -106 -5.7 M -30 -228 C -66 -210 -88 -176 -93 -132 M 50 -262 C 84 -240 100 -196 104 -146 C 108 -96 104 -50 107 -3.5", S.hairLt, 4, 0.5)}</g></g></g>`;
  return { torso, head, hairBack };
}

// ---------------------------------------------------------------- three-quarter, facing the viewer's right
const Q_FACE = "M 80 -196 C 88 -182 88 -168 85 -152 C 83 -144 80 -138 81 -130 C 82 -122 88 -112 89 -100 C 90 -86 87 -70 80 -56 C 73 -36 65 -20 53 -8 C 47 -1 41 1 33 1 C 14 1 -6 -8 -22 -22 C -40 -36 -54 -54 -60 -78";
const Q_HEAD = `${Q_FACE} C -100 -100 -104 -160 -90 -200 C -72 -240 40 -250 80 -196 Z`;
const Q_HAIR = "M 48 -212 C 12 -208 -22 -188 -33 -144 C -41 -108 -42 -62 -40 -18.8 C -38 6 -42 25.9 -54 44.5 C -84 51.9 -114 40.8 -122 17.2 C -132 -13.8 -120 -66 -123 -124 C -126 -200 -92 -260 -36 -279 C 0 -289 32 -286 54 -276 C 90 -262 108 -232 109 -196 C 113 -150 105 -110 108 -70 C 110 -34 110 -6.4 100 12.2 C 90 -3.9 91 -30 91 -64 C 92 -90 90 -112 85 -138 C 79 -178 68 -206 48 -212 Z";
function view45Art(c) {
  const { S, u, url, ex, look, shiftT } = c;
  const neck = "M 350 240 L 438 260 L 438 326 C 442 344 454 352 468 358 L 422 408 L 326 360 C 340 352 351 338 351 316 Z";
  const near = "M 356 338 C 334 352 316 358 304 374 C 290 390 294 440 300 480 C 310 530 317 560 316 600 C 312 650 306 690 305 730 Q 350 743 396 735 C 408 620 402 470 374 354 Z";
  const far = "M 450 340 C 468 352 484 358 494 374 C 503 390 500 440 496 480 C 490 530 485 560 486 600 C 488 650 490 690 490 726 Q 474 738 456 734 C 466 620 470 470 458 354 Z";
  const [e1, e2] = ["M 358 328 C 358 344 367 356 375 370 C 402 470 408 620 395 734", "M 446 330 C 452 344 456 354 458 368 C 470 470 466 620 457 733"];
  const torso = `<path d="${neck}" fill="${S.skin}"/><clipPath id="${u("cpNeck")}"><path d="${neck}"/></clipPath><g clip-path="${url("cpNeck")}"><ellipse cx="418" cy="286" rx="68" ry="43" fill="${S.skinDk}"/></g>
<path d="M 364 352 Q 426 424 458 352 L 482 376 C 490 430 486 480 478 530 C 474 590 482 650 484 724 L 384 726 Z" fill="${url("gTee")}"/>${line("M 370 356 Q 426 420 455 356", S.teeDk, 5)}
${line("M 378 350 Q 424 404 446 350", GOLD, 2.4)}<circle cx="421" cy="378" r="5.5" fill="${GOLD}"/>
${line("M 420 470 Q 428 505 424 545 M 452 480 Q 444 512 447 548 M 434 600 Q 430 650 436 690", S.teeDk, 3, 0.7)}
<path d="${near}" fill="${url("gShirtQ")}"/><path d="${far}" fill="${url("gShirtQb")}"/>${[e1, e2].map((d) => line(d, S.shirtLine, 14) + line(d, S.shirtLt, 9)).join("")}
${[470, 540, 610, 680].map((y, i) => `<circle cx="${[464, 466, 465, 462][i]}" cy="${y}" r="3.6" fill="${S.shirtLine}"/>`).join("")}
${line("M 318 572 Q 338 586 358 582 M 320 604 Q 336 613 350 611", S.shirtLine, 3, 0.5)}${line("M 307 713 Q 350 726 389 719", S.shirtLine, 2.4, 0.6)}`;
  const hairBack = (tf) => `<g transform="translate(400 310)"><g id="${u("headb")}" transform="${tf}"><path d="M -112 -180 C -130 -80 -128 -1.4 -110 30.8 C -60 48.2 20 43.2 76 30.8 C 100 11 104 -30 100 -200 Z" fill="${S.hairDk}"/></g></g>`;
  const head = (tf) => `<g transform="translate(400 310)"><g id="${u("head")}" transform="${tf}"><clipPath id="${u("cpHead")}"><path d="${Q_HEAD}"/></clipPath><path d="${Q_HEAD}" fill="${url("gFace")}"/>
<g clip-path="${url("cpHead")}"><path d="M -60 -72 C -30 -28 10 -9 60 -14 L 60 20 L -70 20 Z" fill="${S.skinDk}" opacity=".28"/></g>${line(Q_FACE, S.skinLine, 2.4, 0.7)}
<g clip-path="${url("cpHead")}"><g id="${u("face")}" transform="${shiftT(look, 5, 6)}"><ellipse cx="-8" cy="-78" rx="24" ry="16" fill="${url("gBlush")}"/><ellipse cx="73" cy="-78" rx="15" ry="16" fill="${url("gBlush")}"/>
${eyeArt(c, "a", -1, "translate(1 -120) scale(.95 1)")}${eyeArt(c, "b", 1, "translate(61 -120) scale(.7 1)")}${browArt(c, "a", -1, "translate(-1 -159) scale(.94 1)")}${browArt(c, "b", 1, "translate(62 -159) scale(.7 1)")}
<g id="${u("nose")}" transform="${shiftT(look, 3, 2)}">${line("M 45 -96 C 53 -90 54 -78 43 -76", S.skinLine, 3.2)}${line("M 32 -80 Q 29 -77 32 -74", S.skinLine, 2.6, 0.7)}</g>
${mouthArt(c, "translate(41 -45) scale(.74 1)")}
<g id="${u("tears")}" opacity="${ex.tears || 0}">${tear("translate(0 0)")}${tear("translate(62 0) scale(.8 1)")}</g></g></g>
<g id="${u("sweat")}" opacity="${ex.sweat || 0}"><path d="M 70 -186 C 78 -172 80 -164 73 -159 C 65 -156 60 -164 63 -172 Z M -18 -92 C -11 -80 -10 -73 -16 -69 C -23 -67 -26 -74 -24 -80 Z" ${DROP}/></g>
<g id="${u("shade")}" opacity="${ex.shade || 0}" clip-path="${url("cpHead")}"><rect x="-60" y="-212" width="170" height="119" fill="${url("gShade")}"/></g>
<g id="${u("hair")}" transform="${shiftT(look, 0, 2)}"><path d="${Q_HAIR}" fill="${url("gHair")}"/>
${line("M 48 -212 C 50 -236 48 -256 40 -274", S.hairDk, 3, 0.8)}${line("M 18 -266 C -40 -256 -84 -212 -94 -152 C -100 -100 -92 -50 -96 -3.5 M 6 -232 C -34 -218 -62 -186 -69 -140 C -74 -100 -70 -50 -72 -9", S.hairLt, 4, 0.5)}</g></g></g>`;
  return { torso, head, hairBack };
}

// ---------------------------------------------------------------- side, facing the viewer's right
const SIDE_HAIR = "M 62 -198 C 80 -206 84 -230 68 -248 C 44 -280 -6 -291 -46 -278 C -100 -260 -126 -214 -123 -158 C -121 -100 -130 -44 -124 2.3 C -120 27.1 -104 44.5 -72 48.2 C -42 49.4 -18 39.5 -10 22.2 C -3 3.6 -10 -20 -7 -60 C -4 -98 6 -128 22 -156 C 34 -180 46 -194 62 -198 Z";
function sideArt(c) {
  const { S, u, url, ex, look } = c;
  const body = "M 350 336 C 330 350 316 378 313 420 C 311 480 325 540 325 590 C 324 650 314 700 312 730 Q 380 745 446 733 C 452 660 446 600 453 560 C 463 520 469 480 460 440 C 454 402 444 374 428 350 Z";
  const edge = "M 430 352 C 446 376 455 402 460 440 C 469 480 463 520 453 560 C 446 600 452 660 446 733";
  const torso = `<path d="M 376 236 C 356 240 348 252 348 268 C 350 300 350 326 338 350 L 452 376 C 438 346 431 322 433 296 L 434 256 Z" fill="${S.skin}"/><path d="M 434 284 L 434 314 C 414 326 390 318 372 294 Z" fill="${S.skinDk}" opacity=".9"/>
<path d="M 404 358 C 432 358 446 366 455 388 C 467 416 481 446 477 482 C 473 522 460 556 459 600 C 459 650 463 690 463 722 L 400 724 Z" fill="${url("gTee")}"/>${line("M 466 506 Q 456 540 454 590", S.teeDk, 3, 0.7)}
${line("M 420 344 Q 436 368 452 380", GOLD, 2.4)}
<path d="${body}" fill="${url("gShirtS")}"/>${line(edge, S.shirtLine, 13) + line(edge, S.shirtLt, 8.5)}
${line("M 328 566 Q 348 580 368 576 M 326 600 Q 342 610 358 608", S.shirtLine, 3, 0.5)}${line("M 314 713 Q 380 727 440 718", S.shirtLine, 2.4, 0.6)}
<path d="M 350 322 C 343 334 339 344 338 353 C 366 372 398 374 432 372 L 430 352 C 404 352 372 344 350 322 Z" fill="${S.shirtLt}" stroke="${S.shirtLine}" stroke-width="2.6" stroke-linejoin="round"/>`;
  const p = herSideEye(ex.eye);
  const m = sideMouth(ex.mouth);
  const hp = sideHead(ex.mouth);
  const head = (tf) => `<g transform="translate(400 310)"><g id="${u("head")}" transform="${tf}"><g id="${u("nod")}" transform="${nodT(look)}">
<clipPath id="${u("cpHead")}"><path id="${u("hc")}" d="${hp.fill}"/></clipPath><path id="${u("hf")}" d="${hp.fill}" fill="${url("gFaceS")}"/>
<g clip-path="${url("cpHead")}"><path d="M -50 -60 C -10 -30 40 -14 100 -8 L 100 40 L -60 40 Z" fill="${S.skinDk}" opacity=".28"/><ellipse cx="42" cy="-78" rx="24" ry="16" fill="${url("gBlush")}"/></g>
<path id="${u("ho")}" d="${hp.line}" fill="none" stroke="${S.skinLine}" stroke-width="2.4" stroke-linejoin="round" opacity=".7"/>${line("M 87 -88 Q 82 -92 85 -97", S.skinLine, 2.6, 0.7)}
<g transform="translate(56 -120)"><g id="${u("baga")}" opacity="${ex.bags ? 1 : 0}">${line("M -14 17 Q -2 26 12 18", S.skinLine, 2.8, 0.55)}</g>
<g id="${u("eyea")}" transform="scale(1 1)"><clipPath id="${u("cpEyea")}"><path id="${u("eca")}" d="${p.white}"/></clipPath><path id="${u("ewa")}" d="${p.white}" fill="#FCF8F2"/>
<g clip-path="${url("cpEyea")}"><g id="${u("ira")}" transform="${sideIris(look)}"><ellipse rx="8.4" ry="13.4" fill="#4A2C1D"/><ellipse cx="1.5" rx="4.7" ry="7" fill="#150B0A"/><circle cx="3" cy="-5" r="3.3" fill="#fff"/></g><path id="${u("esa")}" d="${p.lash}" fill="none" stroke="#5B3A36" stroke-width="13" opacity=".22"/></g>
<path id="${u("eba")}" d="${p.low}" fill="none" stroke="${S.skinLine}" stroke-width="2.2" stroke-linecap="round" opacity=".7"/><path id="${u("ela")}" d="${p.lash}" fill="none" stroke="#21171A" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/></g></g>
<g transform="translate(58 -159) scale(.8 1)"><path id="${u("bra")}" d="${brow(-1, sideBrow(ex.brow))}" fill="${S.hairDk}"/></g>
<clipPath id="${u("cpM")}"><path id="${u("mc")}" d="${m.shape}"/></clipPath><path id="${u("mf")}" d="${m.shape}" fill="#5A1C22"/>
<g clip-path="${url("cpM")}"><g id="${u("mg")}" transform="${m.tongue}"><ellipse cx="72" rx="17" ry="10" fill="#C75B58"/></g><g id="${u("mt")}" transform="${m.teeth}"><rect x="60" y="0" width="40" height="30" rx="4" fill="#FBF7F0"/></g></g>
<path id="${u("ml")}" d="${m.line}" fill="none" stroke="${LIPS}" stroke-width="5.4" stroke-linejoin="round" stroke-linecap="round"/>
<g id="${u("tears")}" opacity="${ex.tears || 0}"><path d="M 50 -106 C 55 -84 58 -62 53 -40 C 49 -32 41 -38 43 -50 C 46 -66 44 -86 40 -106 Z" fill="#BFE6F5" opacity=".88"/></g>
<g id="${u("sweat")}" opacity="${ex.sweat || 0}"><path d="M 44 -184 C 52 -170 54 -162 47 -157 C 39 -154 34 -162 37 -170 Z M 16 -78 C 23 -66 24 -59 18 -55 C 11 -53 8 -60 10 -66 Z" ${DROP}/></g>
<g id="${u("shade")}" opacity="${ex.shade || 0}" clip-path="${url("cpHead")}"><rect x="-10" y="-215" width="130" height="122" fill="${url("gShade")}"/></g>
<path d="${SIDE_HAIR}" fill="${url("gHair")}"/>
${line("M -52 -258 C -14 -272 30 -266 62 -240 M -98 -170 C -92 -214 -58 -242 -14 -242 C 14 -242 36 -234 50 -220 M -98 -120 C -98 -60 -106 -9 -98 17.4 M -66 -150 C -52 -186 -26 -204 6 -208 M -70 -110 C -66 -60 -72 -9 -66 24 M -38 -110 C -34 -60 -42 -14.5 -36 13", S.hairLt, 4, 0.5)}</g></g></g>`;
  return { torso, head };
}

// ---------------------------------------------------------------- back (man.mjs mirrors it so arm "a" stays the same arm)
const BACK_HAIR = "M 0 -284 C -54 -286 -98 -250 -115 -196 C -131 -146 -126 -80 -130 -20 C -134 17.2 -120 39.5 -96 45.7 C -70 51.3 -50 45.1 -30 48.2 C -10 51.3 10 51.3 30 48.2 C 50 45.1 70 51.3 96 45.7 C 120 39.5 134 17.2 130 -20 C 126 -80 131 -146 115 -196 C 98 -250 54 -286 0 -284 Z";
function backArt(c) {
  const { S, u, url, look } = c;
  const torso = `<path d="M 366 250 L 434 250 L 434 334 C 442 348 454 354 468 358 L 400 380 L 332 358 C 346 354 358 348 366 334 Z" fill="${S.skin}"/><path d="M 366 296 Q 400 326 434 296 L 434 340 L 366 340 Z" fill="${S.skinDk}" opacity=".7"/>
<path d="M 358 338 C 336 352 308 360 294 374 C 280 388 284 440 290 480 C 298 530 304 556 303 590 C 300 640 292 690 291 730 Q 400 749 509 730 C 508 690 500 640 497 590 C 496 556 502 530 510 480 C 516 440 520 388 506 374 C 492 360 464 352 442 338 Q 400 356 358 338 Z" fill="${url("gShirtK")}"/>
${line("M 400 470 C 402 550 398 640 400 716", S.shirtLine, 2.4, 0.45)}${line("M 306 570 Q 330 586 356 580 M 308 604 Q 326 614 342 611 M 494 570 Q 470 586 444 580 M 492 604 Q 474 614 458 611", S.shirtLine, 3, 0.5)}${line("M 293 713 Q 400 732 507 713", S.shirtLine, 2.4, 0.6)}
<path d="M 360 326 C 352 336 346 344 342 352 Q 400 380 458 352 C 454 344 448 336 440 326 Q 400 346 360 326 Z" fill="${S.shirtLt}" stroke="${S.shirtLine}" stroke-width="2.6" stroke-linejoin="round"/>`;
  const head = (tf) => `<g transform="translate(400 310)"><g id="${u("head")}" transform="${tf}"><path d="${BACK_HAIR}" fill="${url("gHairK")}"/>
<g id="${u("whorl")}" transform="${whorlT(look)}">${line("M -20 -280 C -16 -240 -22 -190 -16 -150 M -30 -262 C -76 -232 -98 -176 -98 -110 C -98 -60 -104 -14.5 -100 15.2 M -34 -214 C -62 -180 -70 -130 -68 -70 C -66 -20 -72 2 -66 25.1 M -24 -120 C -30 -60 -24 -9 -30 27.3 M 16 -250 C 66 -226 94 -172 96 -106 C 98 -50 102 -9 100 13 M 22 -206 C 52 -176 64 -120 64 -60 C 64 -14.5 70 7.5 64 26.2 M 16 -140 C 26 -80 20 -9 26 28.4", S.hairLt, 4, 0.5)}</g></g></g>`;
  return { torso, head };
}

// ---------------------------------------------------------------- proportions: narrower shoulders, slimmer arms and legs
const A = (e, w, h, s) => ({ e, w, h, s });
/** his poses with her own resting arms (and any pose that needs another reach) */
function poses(his, rest, own = {}) {
  const { a, b } = his.stand;
  const swap = (arm) => (arm === a ? rest.a : arm === b ? rest.b : arm);
  return Object.fromEntries(Object.entries(his).map(([n, p]) => [n, { ...p, a: swap(p.a), b: swap(p.b), ...own[n] }]));
}
const R = MAN.rigs;
const REST = A([288, 560], [294, 706], -2, "relaxed");
const HIP = A([196, 518], [306, 606], -58, "fist");
const FRONT = { shoulder: { a: [316, 398], b: [316, 398] }, poses: poses(R.front.poses, { a: REST, b: REST }, { hips: { a: HIP, b: HIP }, coverMouth: { a: A([256, 474], [352, 300], -118, "flat") } }) };
const slim = (rig, r, hip, ankle, off) => ({ ...LEGS[rig], r, hip: [hip, 710], ankle: [ankle, 1190], shoe: 0.88, ...(off && { off }) });
const LAP_FRONT = A([276, 544], [332, 668], -10, "relaxed");

export const WOMAN = {
  name: "woman", colors: WOMAN_COLORS, scale: 0.95, sleeve: 0.8, hand: 0.88, sit: [-185, 241], hairBack: ["front", "q"], neck: NECK, skull: HEAD,
  rigs: {
    front: { ...R.front, ...FRONT }, back: { ...R.back, ...FRONT },
    side: { ...R.side, poses: poses(R.side.poses, { a: A([374, 564], [394, 706], -4, "relaxed"), b: A([394, 562], [404, 696], -8, "relaxed") }, { coverMouth: { a: A([486, 472], [508, 318], 150, "flat") } }) },
    q: { ...R.q, shoulder: { a: [334, 400], b: [470, 402] }, poses: poses(R.q.poses, { a: A([314, 562], [324, 706], -3, "relaxed"), b: A([486, 560], [490, 696], -4, "relaxed") }, { hips: { a: A([228, 520], [330, 606], -60, "fist"), b: A([552, 516], [476, 602], 58, "fist") }, coverMouth: { a: A([300, 484], [394, 304], -122, "flat") } }) },
  },
  legs: { front: slim("front", [50, 41, 31], 351, 354), back: slim("back", [50, 41, 31], 351, 354), side: slim("side", [64, 47, 33], 388, 392, [8, -4]), q: slim("q", [57, 46, 32], 363, 364, [66, -7]) },
  lap: {
    front: { a: LAP_FRONT, b: LAP_FRONT }, back: { a: LAP_FRONT, b: LAP_FRONT },
    side: { a: A([364, 562], [482, 642], -83, "lap"), b: A([430, 562], [566, 650], -83, "lap") },
    q: { a: A([318, 554], [424, 654], -58, "relaxed"), b: A([498, 552], [540, 648], -34, "relaxed") },
  },
  art: { front: frontArt, q: view45Art, side: sideArt, back: backArt },
  face: { eye, brow, sideEye: herSideEye, sideMouth, sideHead },
  cuff: (S, L2) => `<rect x="-22" y="${L2 - 22}" width="44" height="23" rx="7" fill="${S.shirtLt}" stroke="${S.shirtLine}" stroke-width="2.8"/>`,
  crops: { bust: [190, 75, 420, 449] },
};

/** same options and commands as createMan */
export const createWoman = (o) => createPerson(WOMAN, o);
