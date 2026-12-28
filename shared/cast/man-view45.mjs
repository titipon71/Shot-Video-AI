// shared/cast/man-view45.mjs — three-quarter (45°) drawing of the man. Used by man.mjs; not meant to be imported directly.
// Faces the viewer's right ("left45" is the same art mirrored). Same space as the other views:
// 800 x 1300, centre x = 400, soles y = 1250, head origin (400, 310).
// The face reuses the front view's eye, brow and mouth paths, narrowed on the far side.

// ---------------------------------------------------------------- poses
// a = near arm (his right), b = far arm (behind the body). Hand angle: 0 = fingers down, -90 = to the right, 180 = up.
// Same hand rule as the side view: plain shape = back of the hand on a, palm on b; "Palm" at the end turns it over.
const A = (e, w, h, s) => ({ e, w, h, s });
export const Q_SHOULDER = { a: [324, 398], b: [480, 400] };
const NEAR = A([302, 562], [314, 712], -3, "relaxed");
const FAR = A([500, 560], [504, 700], -4, "relaxed");
export const Q_POSES = {
  stand: { a: NEAR, b: FAR },
  hips: { a: A([214, 520], [322, 622], -60, "fist"), b: A([566, 516], [484, 618], 58, "fist") },
  explain: { a: A([346, 564], [486, 498], -112, "open"), b: FAR },
  shrug: { a: A([248, 540], [146, 470], 114, "openPalm"), b: A([558, 538], [660, 468], -114, "open"), head: -4 },
  point: { a: NEAR, b: A([600, 444], [736, 420], -95, "point") },
  pointUp: { a: A([246, 526], [240, 374], 178, "pointPalm"), b: FAR },
  stop: { a: A([360, 548], [520, 440], -178, "openPalm"), b: FAR },
  fists: { a: A([334, 566], [452, 470], -146, "fist"), b: A([532, 556], [606, 448], -160, "fist") },
  phone: { a: A([338, 562], [456, 492], -152, "phone"), b: FAR, head: 6, tip: 4 },
  call: { a: A([270, 474], [350, 328], 171, "call"), b: FAR, head: -2 },
  coverMouth: { a: A([300, 492], [388, 318], -127, "flat"), b: FAR, head: 3 },
  holdHead: { a: A([214, 374], [286, 244], -150, "grip"), b: A([566, 374], [506, 244], 150, "grip"), head: 3, tip: 7 },
};

const SKULL = "M 82 -196 C 90 -182 91 -168 88 -152 C 86 -144 83 -138 84 -130 C 85 -122 91 -112 93 -100 C 94 -88 91 -72 86 -58 C 80 -38 71 -20 58 -7 C 51 1 43 3 34 3 C 14 3 -6 -7 -22 -20 C -40 -34 -56 -52 -62 -76";
const HEAD = `${SKULL} C -60 -64 -60 -56 -61 -50 C -92 -84 -106 -150 -96 -196 C -80 -240 40 -252 82 -196 Z`;
const HAIR = "M 88 -140 C 97 -158 106 -196 99 -224 C 88 -258 54 -280 18 -278 C -4 -288 -50 -284 -78 -266 C -110 -244 -122 -204 -118 -164 C -115 -128 -102 -98 -86 -74 C -79 -63 -73 -52 -67 -42 C -62 -48 -60 -56 -61 -66 C -72 -88 -73 -100 -72 -112 C -76 -132 -66 -146 -56 -142 C -50 -140 -48 -134 -47 -126 L -44 -104 C -37 -109 -34 -118 -34 -130 C -35 -146 -34 -160 -28 -172 C -18 -182 -4 -190 10 -202 C 8 -195 4 -190 -2 -186 C 20 -182 40 -190 54 -208 C 53 -202 50 -198 45 -194 C 56 -190 66 -192 74 -199 C 82 -195 86 -186 87 -176 C 89 -164 89 -152 88 -140 Z";

export function view45Art(c) {
  const { S, u, url, ex, look, browPath, eyePaths, mouthPaths, irisT, shiftT } = c;

  // ----- torso
  const neck = "M 338 236 L 446 262 L 445 326 C 450 344 462 352 474 358 L 424 408 L 316 362 C 332 352 342 338 342 316 C 343 290 341 262 338 236 Z";
  const torso = `<path d="${neck}" fill="${S.skin}"/><clipPath id="${u("cpNeck")}"><path d="${neck}"/></clipPath>
<g clip-path="${url("cpNeck")}"><ellipse cx="420" cy="288" rx="72" ry="45" fill="${S.skinDk}"/></g>
<path d="M 358 350 Q 424 410 464 350 L 494 372 L 488 724 L 376 726 Z" fill="${url("gTee")}"/>
<path d="M 366 352 Q 426 402 463 350" fill="none" stroke="${S.teeDk}" stroke-width="7"/>
<path d="M 432 470 Q 426 560 436 640 M 454 520 Q 460 590 452 676" fill="none" stroke="${S.teeDk}" stroke-width="3" stroke-linecap="round" opacity=".7"/>
<path d="M 352 334 C 326 350 306 356 292 372 C 276 388 280 440 287 480 C 296 560 300 640 298 728 Q 344 742 396 733 C 408 620 402 470 372 352 Z" fill="${url("gShirtQ")}"/>
<path d="M 455 336 C 476 350 494 356 506 372 C 517 388 514 440 509 480 C 504 560 501 640 502 725 Q 484 737 462 733 C 472 620 476 470 463 352 Z" fill="${url("gShirtQb")}"/>
<path d="M 375 364 C 402 470 408 620 396 733 M 463 362 C 476 470 472 620 462 733" fill="none" stroke="${S.shirtLine}" stroke-width="3.4"/>
<path d="M 364 382 C 390 480 396 620 385 734 M 471 380 C 484 480 481 620 471 734 M 298 716 Q 344 730 397 721 M 502 714 Q 484 726 462 722" fill="none" stroke="${S.shirtLine}" stroke-width="1.8" stroke-dasharray="6 5" opacity=".65"/>
${[440, 520, 600, 680].map((y, i) => `<circle cx="${[384, 394, 397, 395][i]}" cy="${y}" r="4" fill="${S.shirtLine}"/>`).join("")}
<path d="M 312 606 Q 336 620 358 615 M 314 638 Q 332 648 348 645" fill="none" stroke="${S.shirtLine}" stroke-width="3" stroke-linecap="round" opacity=".5"/>
<path d="M 350 318 C 341 334 332 344 324 350 L 352 408 L 396 385 C 380 366 362 346 350 318 Z" fill="${S.shirtLt}" stroke="${S.shirtLine}" stroke-width="3" stroke-linejoin="round"/>
<path d="M 445 324 C 456 335 466 344 474 350 L 472 402 L 444 384 C 450 364 449 346 445 324 Z" fill="${S.shirt}" stroke="${S.shirtLine}" stroke-width="3" stroke-linejoin="round"/>`;

  // ----- head: near eye "a", far eye "b" (narrower)
  const place = { a: "translate(-4 -122) scale(.98 1)", b: "translate(62 -122) scale(.72 1)" };
  const eye = (k, s) => {
    const p = eyePaths(s, ex.eye);
    return `<g transform="${place[k]}"><g opacity="${ex.bags ? 1 : 0}" id="${u(`bag${k}`)}"><path d="M ${-19 * s} 17 Q 0 29 ${20 * s} 15" fill="none" stroke="${S.skinLine}" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>
<g id="${u(`eye${k}`)}" transform="scale(1 1)"><clipPath id="${u(`cpEye${k}`)}"><path id="${u(`ec${k}`)}" d="${p.white}"/></clipPath><path id="${u(`ew${k}`)}" d="${p.white}" fill="#FBF6EF"/>
<g clip-path="${url(`cpEye${k}`)}"><g id="${u(`ir${k}`)}" transform="${irisT(look)}"><circle r="12.5" fill="#3A2219"/><circle r="6.8" fill="#120A0A"/><circle cx="4" cy="-4.6" r="3.6" fill="#fff"/><circle cx="-4" cy="4.5" r="1.7" fill="#fff" opacity=".6"/></g>
<path id="${u(`es${k}`)}" d="${p.lash}" fill="none" stroke="#5B3A36" stroke-width="13" opacity=".22"/></g>
<path id="${u(`eb${k}`)}" d="${p.low}" fill="none" stroke="${S.skinLine}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
<path id="${u(`el${k}`)}" d="${p.lash}" fill="none" stroke="#21171A" stroke-width="5.4" stroke-linecap="round"/></g></g>`;
  };
  const brow = (k, s, at) => `<g transform="${at}"><path id="${u(`br${k}`)}" d="${browPath(s, k === "b" && ex.browB ? ex.browB : ex.brow)}" fill="${S.hair}"/></g>`;
  const m = mouthPaths(ex.mouth);
  const mouth = `<g transform="translate(41 -47) scale(.8 1)"><clipPath id="${u("cpM")}"><path id="${u("mc")}" d="${m.shape}"/></clipPath><path id="${u("mf")}" d="${m.shape}" fill="#5A1C22"/>
<g clip-path="${url("cpM")}"><g id="${u("mg")}" transform="${m.tongue}"><ellipse rx="19" ry="12" fill="#C75B58"/></g><g id="${u("mt")}" transform="${m.teeth}"><rect x="-48" y="0" width="96" height="30" rx="4" fill="#FBF7F0"/></g></g>
<path id="${u("ml")}" d="${m.shape}" fill="none" stroke="#7A3329" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"/>
<g id="${u("mp")}" transform="${m.lip}"><path d="M -10 0 Q 0 4 10 0" fill="none" stroke="${S.skinLine}" stroke-width="2.6" stroke-linecap="round" opacity=".55"/></g></g>`;
  const tear = (at) => `<g transform="${at}"><path d="M 0 -104 C 6 -80 12 -58 8 -36 C 4 -28 -4 -34 -2 -46 C 1 -64 -4 -84 -8 -104 Z" fill="#BFE6F5" opacity=".88"/></g>`;

  const head = (headTf) => `<g transform="translate(400 310)"><g id="${u("head")}" transform="${headTf}">
<clipPath id="${u("cpHead")}"><path d="${HEAD}"/></clipPath><path d="${HEAD}" fill="${url("gFace")}"/>
<g clip-path="${url("cpHead")}"><path d="M -60 -66 C -30 -24 10 -6 60 -12 L 60 20 L -70 20 Z" fill="${S.skinDk}" opacity=".3"/></g>
<path d="${SKULL}" fill="none" stroke="${S.skinLine}" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>
<g clip-path="${url("cpHead")}"><g id="${u("face")}" transform="${shiftT(look, 5, 6)}">
<ellipse cx="-20" cy="-80" rx="25" ry="16" fill="${url("gBlush")}"/><ellipse cx="76" cy="-80" rx="16" ry="16" fill="${url("gBlush")}"/>
${eye("a", -1)}${eye("b", 1)}${brow("a", -1, "translate(-6 -160) scale(.96 1)")}${brow("b", 1, "translate(63 -160) scale(.7 1)")}
<g id="${u("nose")}" transform="${shiftT(look, 3, 2)}"><path d="M 39 -109 C 45 -100 57 -92 57 -84 C 57 -76 48 -73 40 -75" fill="none" stroke="${S.skinLine}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M 31 -80 Q 27 -76 31 -73" fill="none" stroke="${S.skinLine}" stroke-width="2.8" stroke-linecap="round" opacity=".7"/></g>
${mouth}
<g id="${u("tears")}" opacity="${ex.tears || 0}">${tear("translate(-5 0)")}${tear("translate(64 0) scale(.8 1)")}</g></g></g>
<g id="${u("sweat")}" opacity="${ex.sweat || 0}"><path d="M 72 -178 C 80 -164 82 -156 75 -151 C 67 -148 62 -156 65 -164 Z M -26 -96 C -19 -84 -18 -77 -24 -73 C -31 -71 -34 -78 -32 -84 Z" fill="#C6E9F6" stroke="#7FB4C9" stroke-width="1.5"/></g>
<g id="${u("shade")}" opacity="${ex.shade || 0}" clip-path="${url("cpHead")}"><rect x="-60" y="-210" width="170" height="117" fill="${url("gShade")}"/></g>
<g id="${u("hair")}" transform="${shiftT(look, 0, 2)}"><path d="${HAIR}" fill="${url("gHair")}"/>
<path d="M -62 -244 C -30 -268 24 -268 66 -246 M -82 -208 C -50 -238 4 -244 44 -230 M 46 -206 C 62 -214 78 -212 90 -200 M -92 -166 C -86 -188 -70 -204 -50 -210" fill="none" stroke="${S.hairLt}" stroke-width="4" stroke-linecap="round" opacity=".5"/></g>
<g transform="translate(-63 -112) scale(.88 1)"><path d="M 14 -14 C 10 -34 -16 -36 -20 -14 C -24 6 -12 30 2 28 C 10 26 8 14 12 4 Z" fill="${S.skin}" stroke="${S.skinLine}" stroke-width="2.6"/><path d="M 5 -12 C 0 -22 -12 -18 -12 -6 C -11 0 -4 0 -4 8 C -4 13 -2 15 1 16" fill="none" stroke="${S.skinLine}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/></g>
</g></g>`;
  return { torso, head };
}
