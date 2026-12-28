// shared/cast/man-views.mjs — side and back drawings of the man. Used by man.mjs; not meant to be imported directly.
// Side art faces the viewer's right ("left" is the same art mirrored). Same space as the front view:
// 800 x 1300, centre x = 400, soles y = 1250, head origin (400, 310).

const f = (n) => Math.round(n * 100) / 100;

// ---------------------------------------------------------------- side poses
// a = near arm (does the acting), b = far arm (behind the body). Forward is +x; hand angle -90 = fingers forward, 180 = up.
const A = (e, w, h, s) => ({ e, w, h, s });
export const SIDE_SHOULDER = { a: [386, 402], b: [408, 402] };
const NEAR = A([376, 566], [398, 712], -4, "relaxed");
const FAR = A([396, 564], [408, 700], -8, "relaxed");
export const SIDE_POSES = {
  stand: { a: NEAR, b: FAR },
  hips: { a: A([286, 520], [376, 622], -62, "fist"), b: A([306, 516], [396, 618], -62, "fist") },
  explain: { a: A([424, 556], [554, 492], -112, "open"), b: FAR },
  shrug: { a: A([410, 562], [540, 512], -106, "open"), b: A([448, 548], [580, 470], -116, "open"), head: -4 },
  point: { a: A([544, 432], [694, 410], -92, "point"), b: FAR },
  pointUp: { a: A([440, 548], [520, 414], -172, "point"), b: FAR },
  stop: { a: A([476, 526], [600, 432], -176, "stopSide"), b: FAR },
  fists: { a: A([404, 566], [516, 478], -142, "fist"), b: A([436, 556], [562, 456], -148, "fist") },
  phone: { a: A([412, 562], [534, 482], -140, "phoneSide"), b: FAR, head: 9, tip: 3 },
  call: { a: A([474, 470], [430, 322], 160, "call"), b: FAR, head: 2 },
  coverMouth: { a: A([486, 478], [518, 326], 152, "flat"), b: FAR, head: 5 },
  holdHead: { a: A([306, 352], [318, 226], -142, "flat"), b: A([492, 352], [470, 226], 150, "flat"), head: 8, tip: 6 },
};
// from behind: arms whose forearm is in front of the chest or face, so the body hides it
export const BACK_HIDDEN = { fists: "ab", phone: "a", call: "a", coverMouth: "a" };

// ---------------------------------------------------------------- side face (constant number count = morphable)
export function lips(m) {
  const c = m.cb; // the livelier corner of a lopsided mouth
  return { up: -51 + m.u * 0.6 + c * 0.15, lo: -51 + m.l * 0.6 + c * 0.15, cx: 80 - m.w * 0.9, cy: -51 + c * 0.8, jaw: Math.max(0, m.l - 2) * 0.36 };
}
/** head outline; lips and chin follow the mouth. fill = closed skull, line = visible contour only (stops under the ear) */
export function sideHeadPath(m) {
  const { up, lo, jaw } = lips(m);
  const face = `M 62 -216 C 82 -202 90 -178 88 -158 C 87 -146 83 -138 84 -130 C 89 -118 98 -107 102 -98 C 106 -88 101 -79 91 -78 C 89 -73 95 ${f(up - 11)} 94 ${f(up - 4)} C 93 ${f(up)} 90 ${f(up)} 87 ${f(up)} C 86 ${f(up + (lo - up) * 0.3)} 84 ${f(up + (lo - up) * 0.7)} 84 ${f(lo)} C 89 ${f(lo)} 92 ${f(lo + 3)} 89 ${f(lo + 8)} C 86 ${f(lo + 13)} 85 ${f(lo + 14)} 85 ${f(-24 + jaw)} C 85 ${f(-5 + jaw)} 70 ${f(4 + jaw)} 52 ${f(4 + jaw)} C 28 ${f(4 + jaw * 0.5)} 4 -8 -12 -28`;
  return { fill: `${face} C -40 -40 -66 -60 -82 -92 C -112 -132 -108 -202 -60 -234 C -20 -252 30 -242 62 -216 Z`, line: `${face} C -20 -40 -22 -56 -20 -78` };
}
export function sideMouth(m) {
  const { up, lo, cx, cy } = lips(m);
  const k = cx + (88 - cx) * 0.45;
  const top = `C ${f(k)} ${f(up)} ${f(k + 10)} ${f(up)} 87.5 ${f(up)}`;
  return {
    shape: `M ${f(cx)} ${f(cy)} ${top} C 86 ${f(up + (lo - up) * 0.3)} 84 ${f(up + (lo - up) * 0.7)} 84 ${f(lo)} C ${f(k + 8)} ${f(lo)} ${f(k)} ${f(lo)} ${f(cx)} ${f(cy)} Z`,
    line: `M 84.5 ${f(lo)} C ${f(k + 8)} ${f(lo)} ${f(k)} ${f(lo)} ${f(cx)} ${f(cy)} ${top}`,
    teeth: `translate(0 ${f(up - 30 + m.th)})`,
    tongue: `translate(0 ${f(lo + 4)})`,
  };
}
export function sideEye(e) {
  const t = e.t * 0.98;
  const b = e.b * 0.92;
  const top = `C -8 ${f(-t * 0.75)} 2 ${f(-t * 1.02)} 13 ${f(-t)}`;
  const bot = `C 0 ${f(b * 1.08)} -9 ${f(b * 0.8)} -17 ${f(e.yo)}`;
  return {
    white: `M -17 ${f(e.yo)} ${top} C ${f(17)} ${f(-t * 0.4)} ${f(16)} ${f(b * 0.5)} 11 ${f(b)} ${bot} Z`,
    lash: `M -19 ${f(e.yo + 1)} ${top}`,
    low: `M 11 ${f(b)} ${bot}`,
  };
}
export const sideBrow = (b) => ({ yi: b.yi * 0.7, ym: b.ym * 0.7, yo: b.yo * 0.8 });
export const sideIris = ([x, y]) => `translate(${f(6 + x * 4)} ${f(y * 5)})`;
export const nodT = ([, y]) => `rotate(${f(y * 9)})`;
const SIDE_HAIR = "M 78 -190 C 100 -204 100 -232 78 -246 C 56 -274 10 -286 -30 -278 C -84 -268 -118 -226 -116 -172 C -115 -138 -104 -108 -84 -84 C -74 -72 -66 -58 -58 -46 C -52 -46 -46 -52 -43 -62 C -45 -80 -44 -96 -40 -108 C -46 -126 -36 -146 -18 -146 C -8 -146 -2 -140 0 -130 L 4 -104 C 12 -108 17 -114 18 -124 C 18 -142 22 -158 32 -172 C 48 -178 64 -182 78 -190 Z";

/** hand holding a phone, seen from the side: the phone is edge-on, screen toward the face */
export const phoneSideArt = (S, { cap, union, crease, wrist, palm }) =>
  union([wrist, ...palm])
  + `<g transform="translate(16 74) rotate(8)"><rect x="-8" y="-58" width="17" height="118" rx="7" fill="#20242E" stroke="#0E1016" stroke-width="3"/><path d="M 9 -50 L 9 52" stroke="#9CC4E8" stroke-width="3.5" stroke-linecap="round"/></g>`
  + union([cap(-14, 40, 16, 50, 13), cap(-13, 53, 15, 64, 13.5), cap(-12, 66, 13, 78, 13), cap(12, 20, 32, 46, 13)])
  + crease("M -12 47 L 15 57") + crease("M -11 60 L 13 71");

/** raised "stop" hand seen from the side: palm faces forward, so only the narrow little-finger edge shows */
export const stopSideArt = (S, { cap, union, crease, wrist }) =>
  union([cap(-8, 28, -20, 54, 12)]) + union([cap(2, 46, 6, 95, 12)]) + union([wrist, cap(0, 20, 1, 42, 25), cap(4, 46, 9, 82, 12.5)])
  + crease("M -5 22 Q -7 34 -4 46") + crease("M 5 62 L 9 62");

/** hand lying flat on the thigh, seen from the side: fingertips drape over it. The far hand shows its thumb. */
export const lapSideArt = (S, { cap, union, crease, wrist }, face) =>
  union([cap(7, 44, 5, 80, 13), cap(5, 80, -5, 99, 12.5)])
  + union([wrist, cap(1, 14, 1, 44, 29), cap(1, 46, -1, 72, 15), cap(-1, 72, -10, 90, 13.5)])
  + (face === "palm" ? union([cap(-1, 20, -7, 40, 14), cap(-7, 40, -9, 58, 12.5)]) : crease("M -6 47 Q -3 51 -3 57"));

// Phone held to the ear: the palm is behind the phone, so each view shows a different face of the same grip.
// Hand space as usual: wrist at 0,0, fingers toward +y, thumb toward +x; the head is on the -x side in front/back.
const slab = `<rect x="-19" y="12" width="21" height="126" rx="8" fill="#20242E" stroke="#0E1016" stroke-width="3"/><path d="M -13 22 L -13 128" stroke="#4A566B" stroke-width="2.5" stroke-linecap="round"/><path d="M 3 104 L 3 126" stroke="#0E1016" stroke-width="6" stroke-linecap="round"/>`;
export const callArt = {
  // the phone is edge-on, the fingers come round its front edge
  front: (S, { cap, union, crease, wrist }) =>
    union([wrist, cap(8, 20, 13, 44, 30), cap(13, 44, 13, 78, 24)]) + slab
    + union([cap(16, 39, -9, 36, 13), cap(18, 53, -11, 50, 13.5), cap(18, 67, -11, 65, 13.5), cap(16, 81, -8, 80, 13)])
    + crease("M 14 46 L -8 43") + crease("M 15 60 L -9 57.5") + crease("M 14 74 L -8 72.5"),
  // back of the hand toward the viewer, over the phone; fingertips hook the front edge, thumb runs up the rear edge
  side: (S, { cap, union, crease, wrist }) =>
    `<rect x="-29" y="6" width="58" height="134" rx="11" fill="#20242E" stroke="#0E1016" stroke-width="3"/><rect x="-24" y="11" width="48" height="124" rx="7" fill="#2D3340"/><rect x="0" y="108" width="19" height="22" rx="6" fill="#171A21"/><circle cx="9.5" cy="124" r="4" fill="#4A566B"/><circle cx="9.5" cy="114" r="4" fill="#4A566B"/>`
    + union([cap(16, 26, 25, 72, 14)]) + union([wrist, cap(-5, 20, -8, 44, 33), cap(8, 20, 10, 46, 30), cap(12, 48, -6, 99, 13.5), cap(3, 48, -25, 88, 13.5), cap(-6, 44, -31, 71, 13.5), cap(-12, 34, -32, 54, 12.5)])
    + crease("M 5 50 L -9 77") + crease("M -4 47 L -20 68") + crease("M -11 40 L -25 56") + crease("M 13 40 Q 9 45 9 52"),
  // from behind only the edge, the back of the hand and the thumb are visible
  back: (S, { cap, union, crease, wrist }) =>
    union([cap(14, 44, 6, 88, 15)]) + slab
    + union([wrist, cap(8, 20, 12, 46, 31), cap(12, 46, 13, 70, 22), cap(4, 32, -8, 72, 14)])
    + crease("M 13 34 Q 7 44 5 56"),
};

// ---------------------------------------------------------------- side drawing
export function sideArt(c) {
  const { S, u, url, ex, look, browPath } = c;
  const torso = `<path d="M 372 236 C 350 240 341 252 341 268 C 343 300 344 328 331 350 L 456 376 C 440 346 436 322 438 296 L 440 256 Z" fill="${S.skin}"/>
<path d="M 440 286 L 440 318 C 420 330 392 322 372 296 Z" fill="${S.skinDk}" opacity=".9"/>
<path d="M 400 356 C 436 356 452 362 462 384 C 482 424 488 480 486 560 C 486 620 486 670 485 722 L 400 724 Z" fill="${url("gTee")}"/>
<path d="M 420 354 Q 434 364 448 367" fill="none" stroke="${S.teeDk}" stroke-width="7"/>
<path d="M 474 470 Q 468 540 474 610" fill="none" stroke="${S.teeDk}" stroke-width="3" stroke-linecap="round" opacity=".7"/>
<path d="M 344 336 C 322 352 306 380 302 420 C 296 480 306 560 312 620 C 314 660 312 700 310 728 Q 380 744 456 732 C 466 640 474 520 464 440 C 460 400 448 372 428 350 Z" fill="${url("gShirtS")}"/>
<path d="M 432 354 C 450 376 460 402 464 440 C 474 520 466 640 456 732" fill="none" stroke="${S.shirtLine}" stroke-width="3.4"/>
<path d="M 424 372 C 440 392 449 412 453 446 C 462 524 455 640 446 733 M 311 714 Q 380 730 457 718" fill="none" stroke="${S.shirtLine}" stroke-width="1.8" stroke-dasharray="6 5" opacity=".65"/>
<path d="M 318 600 Q 340 614 362 610 M 316 640 Q 334 650 350 648 M 452 600 Q 436 612 420 610" fill="none" stroke="${S.shirtLine}" stroke-width="3" stroke-linecap="round" opacity=".5"/>
<path d="M 338 322 C 330 338 326 348 326 358 C 354 372 390 384 424 400 L 446 376 C 430 362 420 350 418 336 C 392 344 362 338 338 322 Z" fill="${S.shirtLt}" stroke="${S.shirtLine}" stroke-width="3" stroke-linejoin="round"/>`;

  const p = sideEye(ex.eye);
  const m = sideMouth(ex.mouth);
  const hp = sideHeadPath(ex.mouth);
  const head = (headTf) => `<g transform="translate(400 310)"><g id="${u("head")}" transform="${headTf}"><g id="${u("nod")}" transform="${nodT(look)}">
<clipPath id="${u("cpHead")}"><path id="${u("hc")}" d="${hp.fill}"/></clipPath>
<path id="${u("hf")}" d="${hp.fill}" fill="${url("gFaceS")}"/>
<g clip-path="${url("cpHead")}"><path d="M -50 -60 C -10 -30 40 -14 100 -8 L 100 40 L -60 40 Z" fill="${S.skinDk}" opacity=".3"/><ellipse cx="40" cy="-80" rx="25" ry="16" fill="${url("gBlush")}"/></g>
<path id="${u("ho")}" d="${hp.line}" fill="none" stroke="${S.skinLine}" stroke-width="2.6" stroke-linejoin="round" opacity=".75"/>
<path d="M 88 -85 Q 82 -90 86 -96" fill="none" stroke="${S.skinLine}" stroke-width="3" stroke-linecap="round" opacity=".8"/>
<g transform="translate(56 -122)"><g id="${u("baga")}" opacity="${ex.bags ? 1 : 0}"><path d="M -14 17 Q -2 26 12 18" fill="none" stroke="${S.skinLine}" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>
<g id="${u("eyea")}" transform="scale(1 1)"><clipPath id="${u("cpEyea")}"><path id="${u("eca")}" d="${p.white}"/></clipPath><path id="${u("ewa")}" d="${p.white}" fill="#FBF6EF"/>
<g clip-path="${url("cpEyea")}"><g id="${u("ira")}" transform="${sideIris(look)}"><ellipse rx="8" ry="12.5" fill="#3A2219"/><ellipse cx="1.5" rx="4.6" ry="6.8" fill="#120A0A"/><circle cx="3" cy="-4.6" r="3" fill="#fff"/></g><path id="${u("esa")}" d="${p.lash}" fill="none" stroke="#5B3A36" stroke-width="13" opacity=".22"/></g>
<path id="${u("eba")}" d="${p.low}" fill="none" stroke="${S.skinLine}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/><path id="${u("ela")}" d="${p.lash}" fill="none" stroke="#21171A" stroke-width="5.4" stroke-linecap="round"/></g></g>
<g transform="translate(58 -160) scale(.82 1)"><path id="${u("bra")}" d="${browPath(-1, sideBrow(ex.brow))}" fill="${S.hair}"/></g>
<clipPath id="${u("cpM")}"><path id="${u("mc")}" d="${m.shape}"/></clipPath><path id="${u("mf")}" d="${m.shape}" fill="#5A1C22"/>
<g clip-path="${url("cpM")}"><g id="${u("mg")}" transform="${m.tongue}"><ellipse cx="72" rx="17" ry="10" fill="#C75B58"/></g><g id="${u("mt")}" transform="${m.teeth}"><rect x="60" y="0" width="40" height="30" rx="4" fill="#FBF7F0"/></g></g>
<path id="${u("ml")}" d="${m.line}" fill="none" stroke="#7A3329" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round"/>
<g id="${u("tears")}" opacity="${ex.tears || 0}"><path d="M 50 -106 C 55 -84 58 -62 53 -40 C 49 -32 41 -38 43 -50 C 46 -66 44 -86 40 -106 Z" fill="#BFE6F5" opacity=".88"/></g>
<g id="${u("sweat")}" opacity="${ex.sweat || 0}"><path d="M 26 -160 C 34 -146 36 -138 29 -133 C 21 -130 16 -138 19 -146 Z M 14 -78 C 21 -66 22 -59 16 -55 C 9 -53 6 -60 8 -66 Z" fill="#C6E9F6" stroke="#7FB4C9" stroke-width="1.5"/></g>
<g id="${u("shade")}" opacity="${ex.shade || 0}" clip-path="${url("cpHead")}"><rect x="-10" y="-215" width="130" height="122" fill="${url("gShade")}"/></g>
<path d="${SIDE_HAIR}" fill="${url("gHair")}"/>
<path d="M -66 -240 C -34 -264 14 -264 54 -246 M -86 -204 C -54 -236 -6 -240 34 -226 M -92 -162 C -84 -186 -66 -202 -44 -208" fill="none" stroke="${S.hairLt}" stroke-width="4" stroke-linecap="round" opacity=".5"/>
<g transform="translate(-18 -112)"><path d="M 14 -14 C 10 -34 -16 -36 -20 -14 C -24 6 -12 30 2 28 C 10 26 8 14 12 4 Z" fill="${S.skin}" stroke="${S.skinLine}" stroke-width="2.6"/><path d="M 5 -12 C 0 -22 -12 -18 -12 -6 C -11 0 -4 0 -4 8 C -4 13 -2 15 1 16" fill="none" stroke="${S.skinLine}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/></g>
</g></g></g>`;
  return { torso, head };
}

// ---------------------------------------------------------------- back drawing (symmetric; man.mjs mirrors it so arm "a" stays the same arm)
export function backArt(c) {
  const { S, u, url, look } = c;
  const torso = `<path d="M 358 250 L 442 250 L 442 334 C 450 348 462 354 474 358 L 400 380 L 326 358 C 338 354 350 348 358 334 Z" fill="${S.skin}"/><path d="M 358 296 Q 400 330 442 296 L 442 340 L 358 340 Z" fill="${S.skinDk}" opacity=".7"/>
<path d="M 352 338 C 330 352 296 358 276 372 C 260 384 262 440 270 480 C 280 560 284 640 282 728 Q 400 748 518 728 C 516 640 520 560 530 480 C 538 440 540 384 524 372 C 504 358 470 352 448 338 Z" fill="${url("gShirtK")}"/>
<path d="M 268 452 Q 400 482 532 452" fill="none" stroke="${S.shirtLine}" stroke-width="3"/><path d="M 268 461 Q 400 491 532 461" fill="none" stroke="${S.shirtLine}" stroke-width="1.8" stroke-dasharray="6 5" opacity=".65"/>
<path d="M 390 476 C 392 560 390 650 388 738 M 410 476 C 408 560 410 650 412 738" fill="none" stroke="${S.shirtLine}" stroke-width="2.6" opacity=".6"/>
<path d="M 283 716 Q 400 736 517 716" fill="none" stroke="${S.shirtLine}" stroke-width="1.8" stroke-dasharray="6 5" opacity=".65"/>
<path d="M 292 600 Q 318 616 344 610 M 294 636 Q 314 646 332 643 M 508 600 Q 482 616 456 610 M 506 636 Q 486 646 468 643" fill="none" stroke="${S.shirtLine}" stroke-width="3" stroke-linecap="round" opacity=".5"/>
<path d="M 352 318 C 342 334 334 346 330 358 Q 400 392 470 358 C 466 346 458 334 448 318 Q 400 340 352 318 Z" fill="${S.shirtLt}" stroke="${S.shirtLine}" stroke-width="3" stroke-linejoin="round"/>`;
  const ear = (s) => `<g transform="translate(${s * 97} -116) scale(${s} 1)"><path d="M -6 -25 C 10 -35 24 -22 20 -2 C 18 14 10 28 -4 26 Z" fill="${S.skin}" stroke="${S.skinLine}" stroke-width="2.6"/><path d="M 4 -20 C 11 -16 11 6 3 18" fill="none" stroke="${S.skinLine}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/></g>`;
  const head = (headTf) => `<g transform="translate(400 310)"><g id="${u("head")}" transform="${headTf}">${ear(-1)}${ear(1)}
<path d="M -92 -120 C -88 -70 -66 -20 -40 -6 L 40 -6 C 66 -20 88 -70 92 -120 Z" fill="${S.skin}"/>
<path d="M -95 -118 C -108 -158 -110 -196 -94 -226 C -76 -256 -40 -276 0 -276 C 40 -276 78 -256 96 -226 C 110 -196 108 -158 95 -118 C 92 -84 82 -58 64 -40 C 56 -30 50 -14 40 -8 C 24 -14 12 -10 0 -4 C -12 -10 -24 -14 -40 -8 C -50 -14 -56 -30 -64 -40 C -82 -58 -92 -84 -95 -118 Z" fill="${url("gHairK")}"/>
<g id="${u("whorl")}" transform="${whorlT(look)}"><path d="M 4 -208 C -10 -214 -22 -204 -18 -192 M 10 -196 C 34 -200 58 -186 70 -160 M -4 -188 C -34 -186 -58 -166 -66 -136 M 4 -182 C 8 -150 4 -116 -6 -88 M 20 -178 C 38 -154 44 -122 40 -92 M -22 -174 C -36 -148 -42 -120 -38 -94" fill="none" stroke="${S.hairLt}" stroke-width="4" stroke-linecap="round" opacity=".5"/></g></g></g>`;
  return { torso, head };
}
export const whorlT = ([x, y]) => `translate(${f(x * 9)} ${f(y * -5)})`;
