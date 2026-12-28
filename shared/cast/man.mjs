// shared/cast/man.mjs — one reusable male character (semi-flat vector): front, three-quarter, side and back views.
// Plain ES module without dependencies: returns SVG strings plus GSAP timeline code, so any HyperFrames build
// script can use it. Everything animates through SVG attributes only, so seeking to any frame is deterministic.
//
// Character space: 800 x 1300, centre line x = 400, soles at y = 1250, crown at y = 40.
// Front view: "a" = arm/eye on the viewer's left, "b" = viewer's right. Poses are written for the "a" side; "b" is mirrored.
// Side and back drawings live in man-views.mjs, the three-quarter (45°) one in man-view45.mjs, legs in man-legs.mjs. Heads and bodies are separate, so a head can face another way than its body.

import { SIDE_POSES, SIDE_SHOULDER, BACK_HIDDEN, sideArt, backArt, sideHeadPath, sideMouth, sideEye, sideBrow, sideIris, nodT, whorlT, phoneSideArt, stopSideArt, lapSideArt, callArt } from "./man-views.mjs";
import { Q_POSES, Q_SHOULDER, view45Art } from "./man-view45.mjs";
import { LEGS, LAP, SIT, postureTrack, seated, legTransforms, legsArt, liftT, hemPath, swingArm, chairArt } from "./man-legs.mjs";

const f = (n) => Math.round(n * 100) / 100;
const lerp = (a, b, t) => a + (b - a) * t;
const D2R = Math.PI / 180;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mix two #rrggbb colours. */
export function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, "0")).join("");
}

export const MAN_COLORS = {
  skin: "#DDA67C",
  hair: "#231C1E",
  shirt: "#5F6F57", // open overshirt
  tee: "#EDE6D8",
  pants: "#343A48",
  shoes: "#E4DDD0",
};

// ---------------------------------------------------------------- face data
// eye : t = upper lid height, b = lower lid height, yi / yo = inner / outer corner offset
// brow: yi = inner end, ym = middle, yo = outer end (negative = higher)
// mouth: w = half width, ca / cb = corner height on side a / b, u / l = upper / lower lip, th = visible teeth
const E = (t, b, yi = 2, yo = 0) => ({ t, b, yi, yo });
const B = (yi, ym, yo) => ({ yi, ym, yo });
const M = (w, ca, cb, u, l, th = 0) => ({ w, ca, cb, u, l, th });

export const EXPRESSIONS = {
  neutral: { eye: E(19, 13), brow: B(0, -9, 1), mouth: M(24, 0, 0, 1, 1) },
  smile: { eye: E(18, 10, 2, 0), brow: B(-2, -13, 0), mouth: M(33, -7, -7, 6, 6) },
  happy: { eye: E(18, -7, 3, 2), brow: B(-6, -20, -3), mouth: M(36, -9, -9, -5, 33, 9) },
  worried: { eye: E(20, 13, -1, 5), brow: B(-14, -11, 5), mouth: M(20, 5, 5, -2, -2) },
  sad: { eye: E(12, 12, -1, 7), brow: B(-15, -9, 8), mouth: M(23, 9, 9, -3, -3) },
  scared: { eye: E(27, 19, 0, 2), brow: B(-18, -19, -2), mouth: M(25, 6, 6, -7, 17, 8), sweat: 1 },
  angry: { eye: E(13, 12, 7, -5), brow: B(13, -4, -10), mouth: M(27, 7, 7, -6, 9, 13), shade: 0.35 },
  shocked: { eye: E(30, 23, 0, 0), brow: B(-24, -34, -17), mouth: M(15, 5, 5, -13, 31) },
  suspicious: { eye: E(9, 9, 4, -1), brow: B(6, -3, -4), browB: B(-9, -18, -8), mouth: M(21, 2, -3, 1, 1) },
  smirk: { eye: E(12, 11, 3, -1), brow: B(3, -8, -3), browB: B(-6, -18, -7), mouth: M(27, 2, -11, 3, 3) },
  tired: { eye: E(6, 13, 2, 4), brow: B(-5, -5, 5), mouth: M(19, 3, 3, 0, 0), bags: 1 },
  crying: { eye: E(9, 9, -1, 7), brow: B(-18, -10, 9), mouth: M(26, 10, 10, -6, 9, 9), tears: 1 },
};

// Talking mouth shapes. Blended with the current expression, so an angry line keeps the angry corners.
export const VISEMES = {
  rest: null,
  m: { w: 0.95, u: 1, l: 1, th: 0 },
  e: { w: 1.12, u: -3, l: 13, th: 8 },
  a: { w: 1, u: -6, l: 27, th: 7 },
  o: { w: 0.62, u: -9, l: 20, th: 0 },
  i: { w: 1.18, u: -2, l: 8, th: 8 },
};

// ---------------------------------------------------------------- pose data
// e = elbow, w = wrist (character space, "a" side), h = hand angle (0 = fingers down, 90 = to the viewer's left,
// 180 = up, -90 = toward the body), s = hand shape
// "Palm" at the end of a shape turns the hand over. "a" is his right hand: plain = back of the hand toward a viewer in
// front (thumb on the body side when the fingers point down), Palm = palm toward the viewer (thumb up when reaching out).
const A = (e, w, h, s) => ({ e, w, h, s });
const REST = A([270, 562], [276, 712], -2, "relaxed");
const HIP = A([176, 520], [292, 622], -58, "fist");

export const POSES = {
  stand: { a: REST, b: REST },
  hips: { a: HIP, b: HIP },
  explain: { a: A([228, 545], [138, 470], 125, "openPalm"), b: REST },
  shrug: { a: A([222, 535], [112, 468], 112, "openPalm"), b: A([222, 535], [112, 468], 112, "openPalm"), head: 5 },
  point: { a: REST, b: A([170, 474], [22, 432], 96, "pointPalm") },
  pointUp: { a: A([206, 520], [196, 366], 178, "pointPalm"), b: REST },
  stop: { a: A([224, 520], [192, 372], 176, "openPalm"), b: REST },
  fists: { a: A([226, 540], [300, 440], -166, "fist"), b: A([226, 540], [300, 440], -166, "fist") },
  phone: { a: A([240, 548], [330, 500], -168, "phone"), b: REST, head: 0, tip: 5 },
  call: { a: A([192, 456], [280, 322], 173, "call"), b: REST, head: -4 },
  coverMouth: { a: A([256, 482], [348, 316], -122, "flat"), b: REST, head: 2 },
  holdHead: { a: A([168, 372], [252, 246], -154, "grip"), b: A([168, 372], [252, 246], -154, "grip"), tip: 7 },
};

const L1 = 168;
const L2 = 152;
const SHOULDER = [300, 396];

// ---------------------------------------------------------------- views
// A "rig" is one drawing. "left" and "right" share the side rig, "left45" and "right45" the q rig; the left ones are mirrored.
const ANGLE = { front: 0, right45: 45, right: 90, back: 180, left: 270, left45: 315 }; // where the body faces, seen from above
export const VIEWS = Object.keys(ANGLE);
const RIG_OF = { right45: "q", left45: "q", right: "side", left: "side" };
const rigOf = (view) => RIG_OF[view] || view;
const isLeft = (view) => view === "left" || view === "left45";
const profile = (rig) => rig === "side" || rig === "q"; // far arm behind the body, arms not mirrored
const RIGS = {
  front: { pre: "", poses: POSES, shoulder: { a: SHOULDER, b: SHOULDER }, eyes: [["a", -1], ["b", 1]] },
  q: { pre: "q-", poses: Q_POSES, shoulder: Q_SHOULDER, eyes: [["a", -1], ["b", 1]] },
  side: { pre: "s-", poses: SIDE_POSES, shoulder: SIDE_SHOULDER, eyes: [["a", 1]] },
  back: { pre: "k-", poses: POSES, shoulder: { a: SHOULDER, b: SHOULDER }, eyes: [] },
};
const MIRROR = "translate(800 0) scale(-1 1)";
const NOFLIP = "translate(0 0) scale(1 1)";
const flipT = (view) => (isLeft(view) || view === "back" ? MIRROR : NOFLIP);
const squeezeT = (k) => `translate(400 0) scale(${k} 1) translate(-400 0)`;
const LAYERS = ["far", "legs", "torso", "arms"]; // body layers, back to front; the head sits between torso and arms
const resting = (D, rig, pose, k) => D.rigs[rig].poses[pose][k] === D.rigs[rig].poses.stand[k];
const armOf = (D, rig, pose, k, seat) => (seat && resting(D, rig, pose, k) ? D.lap[rig][k] : D.rigs[rig].poses[pose][k]); // resting hands go to the lap when seated
const hiddenArm = (D, pose, k, seat) => (BACK_HIDDEN[pose] || "").includes(k) || (seat && resting(D, "back", pose, k)); // from behind

const angDown = ([x, y]) => Math.atan2(-x, y) / D2R; // 0 = straight down, clockwise positive
const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

/** pose arm -> polar joint state (interpolating these keeps the bones attached during a move) */
function joints(arm, sh = SHOULDER) {
  const u = [arm.e[0] - sh[0], arm.e[1] - sh[1]];
  const v = [arm.w[0] - arm.e[0], arm.w[1] - arm.e[1]];
  const a1 = angDown(u);
  const rel = wrap(angDown(v) - a1);
  return { a1, rel, r1: Math.hypot(...u), r2: Math.hypot(...v), hr: wrap(arm.h - (a1 + rel)) };
}
const mixJ = (p, q, t) => Object.fromEntries(Object.keys(p).map((k) => [k, lerp(p[k], q[k], t)]));

function armTransforms(j, sh = SHOULDER) {
  const a2 = j.a1 + j.rel;
  const e = [sh[0] - Math.sin(j.a1 * D2R) * j.r1, sh[1] + Math.cos(j.a1 * D2R) * j.r1];
  const w = [e[0] - Math.sin(a2 * D2R) * j.r2, e[1] + Math.cos(a2 * D2R) * j.r2];
  return {
    up: `translate(${f(sh[0])} ${f(sh[1])}) rotate(${f(j.a1)}) scale(1 ${f(j.r1 / L1)})`,
    lo: `translate(${f(e[0])} ${f(e[1])}) rotate(${f(a2)}) scale(1 ${f(j.r2 / L2)})`,
    ha: `translate(${f(w[0])} ${f(w[1])}) rotate(${f(a2 + j.hr)})`,
  };
}

// ---------------------------------------------------------------- path builders (constant number count = morphable)
const EYE_W = 22;
function eyePaths(s, e) {
  const xi = -EYE_W * s;
  const xo = EYE_W * s;
  const top = `C ${f(xi * 0.55)} ${f(-e.t * 1.3)} ${f(xo * 0.6)} ${f(-e.t * 1.3)} ${f(xo)} ${f(e.yo)}`;
  const bot = `C ${f(xo * 0.6)} ${f(e.b * 1.3)} ${f(xi * 0.55)} ${f(e.b * 1.3)} ${f(xi)} ${f(e.yi)}`;
  return {
    white: `M ${f(xi)} ${f(e.yi)} ${top} ${bot} Z`,
    lash: `M ${f(xi)} ${f(e.yi)} ${top}`,
    low: `M ${f(xo)} ${f(e.yo)} ${bot}`,
  };
}
const browPath = (s, b) =>
  `M ${f(-25 * s)} ${f(b.yi + 1)} C ${f(-22 * s)} ${f(b.yi - 7)} ${f(6 * s)} ${f(b.ym - 7)} ${f(30 * s)} ${f(b.yo + 1)} C ${f(8 * s)} ${f(b.ym + 4)} ${f(-14 * s)} ${f(b.yi + 3)} ${f(-22 * s)} ${f(b.yi + 6)} C ${f(-25 * s)} ${f(b.yi + 7)} ${f(-27 * s)} ${f(b.yi + 4)} ${f(-25 * s)} ${f(b.yi + 1)} Z`;

function mouthPaths(m) {
  const upMid = (m.ca + m.cb) / 8 + m.u * 0.75;
  const loMid = (m.ca + m.cb) / 8 + m.l * 0.75;
  const W = m.w;
  return {
    shape: `M ${f(-W)} ${f(m.ca)} C ${f(-W * 0.5)} ${f(m.u)} ${f(W * 0.5)} ${f(m.u)} ${f(W)} ${f(m.cb)} C ${f(W * 0.6)} ${f(m.l)} ${f(-W * 0.6)} ${f(m.l)} ${f(-W)} ${f(m.ca)} Z`,
    teeth: `translate(0 ${f(upMid - 30 + m.th)})`,
    tongue: `translate(0 ${f(loMid + 6)})`,
    lip: `translate(0 ${f(loMid + 13)})`,
  };
}
const viseme = (base, v) => (v ? { ...base, w: base.w * v.w, u: v.u + base.ca * 0.3, l: v.l + base.ca * 0.3, th: v.th } : base);

// ---------------------------------------------------------------- hands (wrist at 0,0, fingers toward +y, thumb toward +x)
const cap = (x1, y1, x2, y2, w) => ({ x1, y1, x2, y2, w });
const line = (c, col, extra = 0) =>
  `<line x1="${c.x1}" y1="${c.y1}" x2="${c.x2}" y2="${c.y2}" stroke="${col}" stroke-width="${c.w + extra}" stroke-linecap="round"/>`;

// face = which side of the hand this viewer sees: "palm" or "back"
function handArt(shape, S, rig, face) {
  const union = (caps) => caps.map((c) => line(c, S.skinLine, 5)).join("") + caps.map((c) => line(c, S.skin)).join("");
  const crease = (d) => `<path d="${d}" fill="none" stroke="${S.skinLine}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>`;
  const wrist = cap(0, -14, 0, 14, 35);
  const palm = [cap(-6, 20, -6, 38, 33), cap(6, 20, 7, 36, 33)];
  if (shape === "open")
    return union([wrist, ...palm, cap(-16, 44, -31, 78, 12.5), cap(-7, 48, -13, 93, 13.5), cap(4, 48, 6, 97, 13.5), cap(14, 44, 25, 88, 13.5), cap(15, 18, 42, 42, 14)])
      + (face === "palm" ? crease("M 12 24 Q 4 34 7 48") + crease("M -17 36 Q -6 31 4 36") : crease("M -14 47 L -16 52") + crease("M -4 50 L -5 56") + crease("M 6 50 L 6.5 56"));
  if (shape === "flat")
    return union([wrist, ...palm, cap(-15, 42, -17, 78, 13), cap(-5, 46, -5, 92, 13.5), cap(6, 46, 7, 94, 13.5), cap(16, 42, 18, 84, 13), cap(16, 18, 33, 52, 13.5)])
      + crease("M -10 54 L -11 82") + crease("M .5 56 L 1 88") + crease("M 11.5 54 L 12.5 84");
  if (shape === "grip") // fingers only: the thumb is hidden behind the head
    return union([wrist, ...palm, cap(-15, 42, -19, 76, 13), cap(-5, 46, -7, 90, 13.5), cap(6, 46, 6, 92, 13.5), cap(16, 42, 19, 82, 13)])
      + crease("M -10 52 L -13 78") + crease("M .5 54 L -.5 84") + crease("M 11 52 L 12.5 82");
  if (shape === "point" && face === "back")
    return union([cap(17, 22, 25, 50, 13)]) + union([wrist, ...palm, cap(-15, 40, -15, 47, 13), cap(-4, 44, -4, 52, 13.5), cap(7, 44, 7, 52, 13.5), cap(16, 40, 19, 96, 14)])
      + crease("M -9.5 46 L -9.5 55") + crease("M 1.5 48 L 1.5 59") + crease("M 12 44 L 13 58");
  if (shape === "fist" && face === "back")
    return union([cap(17, 20, 24, 42, 13)]) + union([wrist, ...palm, cap(-16, 38, -15, 46, 13), cap(-5, 42, -5, 51, 13.5), cap(6, 42, 6, 51, 13.5), cap(15, 38, 15, 46, 13)])
      + crease("M -10 44 L -10 54") + crease("M .5 46 L .5 58") + crease("M 11 44 L 11 54");
  if (shape === "lap") return lapSideArt(S, { cap, union, crease, wrist }, face);
  if (shape === "stopSide") return stopSideArt(S, { cap, union, crease, wrist });
  if (shape === "point")
    return union([wrist, ...palm, cap(-15, 40, -14, 50, 13), cap(-4, 44, -4, 55, 13.5), cap(7, 44, 7, 54, 13.5), cap(16, 40, 19, 96, 14)])
      + crease("M -9.5 44 L -9 57") + crease("M 1.5 46 L 1.5 60") + union([cap(17, 20, 3, 47, 13)]);
  if (shape === "fist")
    return union([wrist, ...palm, cap(-16, 38, -15, 49, 13), cap(-5, 42, -5, 54, 13.5), cap(6, 42, 6, 54, 13.5), cap(16, 38, 16, 49, 13)])
      + crease("M -10 42 L -10 56") + crease("M .5 44 L .5 59") + crease("M 11 42 L 11 56") + union([cap(18, 20, 1, 40, 13)]);
  if (shape === "call") return (callArt[rig] || callArt.side)(S, { cap, union, crease, wrist, palm });
  if (shape === "phoneSide") return phoneSideArt(S, { cap, union, crease, wrist, palm });
  if (shape === "phone") return callArt.side(S, { cap, union, crease, wrist, palm }); // screen toward him: same back-of-hand grip
  // relaxed
  return union([wrist, ...palm, cap(-14, 42, -12, 66, 13), cap(-4, 46, -1, 76, 13.5), cap(6, 46, 9, 76, 13.5), cap(15, 40, 17, 68, 13), cap(16, 16, 27, 48, 13)])
    + crease("M -9 52 L -7 70") + crease("M 1 54 L 3.5 76") + crease("M 11 52 L 13 70");
}
export const HAND_SHAPES = ["relaxed", "open", "flat", "point", "fist", "phone", "call", "grip"];
// only the hands this rig's poses use
const handsOf = (D, rig, k) => [...new Set([...Object.values(D.rigs[rig].poses).map((p) => p[k].s), D.lap[rig][k].s])];
function handSvg(D, name, S, rig, k) {
  const turned = name.endsWith("Palm");
  const viewerInFront = rig === "front" || (profile(rig) && k === "a");
  const art = handArt(name.replace("Palm", ""), S, rig, turned === viewerInFront ? "palm" : "back");
  const h = D.hand; // hand size, 1 when not given
  return turned || h ? `<g transform="scale(${turned ? -(h || 1) : h} ${h || 1})">${art}</g>` : art;
}

// ---------------------------------------------------------------- the man, front view
function frontArt({ S, u, url, ex, look }) {
  // ----- torso
  const torso = `<path d="${NECK}" fill="${S.skin}"/>
<g clip-path="${url("cpNeck")}"><ellipse cx="402" cy="292" rx="72" ry="43" fill="${S.skinDk}"/></g>
<path d="M 340 350 Q 400 408 460 350 L 492 372 L 486 716 L 314 716 L 308 372 Z" fill="${url("gTee")}"/>
<path d="M 347 351 Q 400 402 453 351" fill="none" stroke="${S.teeDk}" stroke-width="7"/>
<path d="M 392 470 Q 386 560 396 640 M 420 520 Q 426 590 418 676" fill="none" stroke="${S.teeDk}" stroke-width="3" stroke-linecap="round" opacity=".7"/>
<path d="M 356 336 C 330 352 296 358 276 372 C 260 384 262 440 270 480 C 280 560 284 640 282 728 Q 318 740 360 732 C 372 620 362 470 340 352 Z" fill="${url("gShirtA")}"/>
<path d="M 444 336 C 470 352 504 358 524 372 C 540 384 538 440 530 480 C 520 560 516 640 518 728 Q 482 740 440 732 C 428 620 438 470 460 352 Z" fill="${url("gShirtB")}"/>
<path d="M 344 364 C 364 470 372 620 360 732 M 456 364 C 436 470 428 620 440 732" fill="none" stroke="${S.shirtLine}" stroke-width="3.4"/>
<path d="M 334 380 C 353 480 360 620 349 734 M 466 380 C 447 480 440 620 451 734" fill="none" stroke="${S.shirtLine}" stroke-width="1.8" stroke-dasharray="6 5" opacity=".65"/>
<path d="M 282 716 Q 318 728 361 720 M 518 716 Q 482 728 439 720" fill="none" stroke="${S.shirtLine}" stroke-width="1.8" stroke-dasharray="6 5" opacity=".65"/>
<path d="M 468 470 L 512 468 L 509 522 Q 489 534 468 524 Z" fill="${S.shirt}" stroke="${S.shirtLine}" stroke-width="2.6" stroke-linejoin="round"/><path d="M 466 468 L 514 466 L 512 484 L 489 494 L 467 486 Z" fill="${S.shirt}" stroke="${S.shirtLine}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="489.5" cy="485" r="3.2" fill="${S.shirtLine}"/>
${[440, 520, 600, 680].map((y, i) => `<circle cx="${[348, 356, 358, 355][i]}" cy="${y}" r="4" fill="${S.shirtLine}"/>`).join("")}
<path d="M 296 610 Q 318 622 336 618 M 298 640 Q 312 648 324 646 M 504 600 Q 486 612 470 610" fill="none" stroke="${S.shirtLine}" stroke-width="3" stroke-linecap="round" opacity=".5"/>
<path d="M 358 326 C 346 336 334 344 326 350 L 338 404 L 372 382 C 362 364 356 346 358 326 Z" fill="${S.shirtLt}" stroke="${S.shirtLine}" stroke-width="3" stroke-linejoin="round"/>
<path d="M 442 326 C 454 336 466 344 474 350 L 462 404 L 428 382 C 438 364 444 346 442 326 Z" fill="${S.shirt}" stroke="${S.shirtLine}" stroke-width="3" stroke-linejoin="round"/>`;

  // ----- head (origin = base of skull at 400,310; the chin sits at y = 2)
  const eye = (k, s) => {
    const p = eyePaths(s, ex.eye);
    return `<g transform="translate(${s * 43} -122)">
<g opacity="${ex.bags ? 1 : 0}" id="${u(`bag${k}`)}"><path d="M ${-19 * s} 17 Q 0 29 ${20 * s} 15" fill="none" stroke="${S.skinLine}" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>
<g id="${u(`eye${k}`)}" transform="scale(1 1)"><clipPath id="${u(`cpEye${k}`)}"><path id="${u(`ec${k}`)}" d="${p.white}"/></clipPath>
<path id="${u(`ew${k}`)}" d="${p.white}" fill="#FBF6EF"/>
<g clip-path="${url(`cpEye${k}`)}"><g id="${u(`ir${k}`)}" transform="${irisT(look)}"><circle r="12.5" fill="#3A2219"/><circle r="6.8" fill="#120A0A"/><circle cx="4" cy="-4.6" r="3.6" fill="#fff"/><circle cx="-4" cy="4.5" r="1.7" fill="#fff" opacity=".6"/></g>
<path id="${u(`es${k}`)}" d="${p.lash}" fill="none" stroke="#5B3A36" stroke-width="13" opacity=".22"/></g>
<path id="${u(`eb${k}`)}" d="${p.low}" fill="none" stroke="${S.skinLine}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
<path id="${u(`el${k}`)}" d="${p.lash}" fill="none" stroke="#21171A" stroke-width="5.4" stroke-linecap="round"/></g></g>`;
  };
  const brow = (k, s) => `<path id="${u(`br${k}`)}" transform="translate(${s * 45} -160)" d="${browPath(s, k === "b" && ex.browB ? ex.browB : ex.brow)}" fill="${S.hair}"/>`;
  const mp = mouthPaths(ex.mouth);
  const mouth = `<g transform="translate(0 -47)"><clipPath id="${u("cpM")}"><path id="${u("mc")}" d="${mp.shape}"/></clipPath>
<path id="${u("mf")}" d="${mp.shape}" fill="#5A1C22"/>
<g clip-path="${url("cpM")}"><g id="${u("mg")}" transform="${mp.tongue}"><ellipse rx="19" ry="12" fill="#C75B58"/></g><g id="${u("mt")}" transform="${mp.teeth}"><rect x="-48" y="0" width="96" height="30" rx="4" fill="#FBF7F0"/></g></g>
<path id="${u("ml")}" d="${mp.shape}" fill="none" stroke="#7A3329" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"/>
<g id="${u("mp")}" transform="${mp.lip}"><path d="M -10 0 Q 0 4 10 0" fill="none" stroke="${S.skinLine}" stroke-width="2.6" stroke-linecap="round" opacity=".55"/></g></g>`;
  const ear = (s) => `<g transform="translate(${s * 97} -116) scale(${s} 1)"><path d="M -6 -25 C 10 -35 24 -22 20 -2 C 18 14 10 28 -4 26 Z" fill="${s < 0 ? S.skin : mix(S.skin, S.skinDk, 0.6)}" stroke="${S.skinLine}" stroke-width="2.6"/><path d="M 1 -15 C 12 -18 14 -6 8 2 C 5 7 6 11 1 14" fill="none" stroke="${S.skinLine}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/></g>`;
  const tear = (s) => `<path d="M ${s * 44} -104 C ${s * 50} -80 ${s * 56} -58 ${s * 52} -36 C ${s * 48} -28 ${s * 40} -34 ${s * 42} -46 C ${s * 45} -64 ${s * 40} -84 ${s * 36} -104 Z" fill="#BFE6F5" opacity=".88"/>`;

  const head = (headTf) => `<g transform="translate(400 310)"><g id="${u("head")}" transform="${headTf}">
<g id="${u("ears")}" transform="${shiftT(look, -5, -2)}">${ear(-1)}${ear(1)}</g>
<path d="${HEAD}" fill="${url("gFace")}"/>
<g clip-path="${url("cpHead")}"><path d="M 100 -160 C 86 -92 72 -48 20 4 L 110 10 Z" fill="${S.skinDk}" opacity=".33"/></g>
<path d="${HEAD}" fill="none" stroke="${S.skinLine}" stroke-width="2.6" opacity=".75"/>
<g id="${u("face")}" transform="${shiftT(look, 15, 7)}">
<ellipse cx="-58" cy="-80" rx="25" ry="16" fill="${url("gBlush")}"/><ellipse cx="58" cy="-80" rx="25" ry="16" fill="${url("gBlush")}"/>
${eye("a", -1)}${eye("b", 1)}${brow("a", -1)}${brow("b", 1)}
<g id="${u("nose")}" transform="${shiftT(look, 5, 2)}"><path d="M 5 -112 C 9 -100 15 -90 14 -82 C 13 -75 5 -73 -3 -75" fill="none" stroke="${S.skinLine}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M -10 -79 Q -13 -76 -10 -73" fill="none" stroke="${S.skinLine}" stroke-width="2.8" stroke-linecap="round" opacity=".7"/></g>
${mouth}
<g id="${u("tears")}" opacity="${ex.tears || 0}">${tear(-1)}${tear(1)}</g>
</g>
<g id="${u("sweat")}" opacity="${ex.sweat || 0}"><path d="M 77 -172 C 85 -158 87 -150 80 -145 C 72 -142 67 -150 70 -158 Z M -80 -98 C -73 -86 -72 -79 -78 -75 C -85 -73 -88 -80 -86 -86 Z" fill="#C6E9F6" stroke="#7FB4C9" stroke-width="1.5"/></g>
<g id="${u("shade")}" opacity="${ex.shade || 0}" clip-path="${url("cpHead")}"><rect x="-110" y="-205" width="220" height="112" fill="${url("gShade")}"/></g>
<g id="${u("hair")}" transform="${shiftT(look, 5, 3)}"><path d="${HAIR}" fill="${url("gHair")}"/>
<path d="M -62 -236 C -30 -262 18 -264 58 -244 M -74 -214 C -44 -240 6 -246 40 -232 M 20 -206 C 44 -218 66 -216 82 -198" fill="none" stroke="${S.hairLt}" stroke-width="4" stroke-linecap="round" opacity=".5"/></g>
</g></g>`;
  return { torso, head };
}

// ---------------------------------------------------------------- the character
/**
 * @param {object} o
 * @param {string} o.id           unique prefix, required when more than one is on the page
 * @param {string} o.expression   key of EXPRESSIONS
 * @param {string} o.pose         key of POSES
 * @param {string} o.view         "front" | "right45" | "right" | "back" | "left" | "left45" (where the body faces, seen by the viewer)
 * @param {string} o.head         same values; default = view. Example: view "back" + head "right" looks over the shoulder
 * @param {string[]} o.views      other views this character turns to later with act().turn()
 * @param {[number,number]} o.look  -1..1 horizontal and vertical (viewer's right / down positive)
 * @param {string} o.posture      "stand" | "sit"
 * @param {boolean|string} o.chair  true = draw a chair facing the same way as he starts; or the view it faces
 * @param {number} o.x            starting distance from his place, so a walk can bring him in (viewer's right positive)
 * @param {object} o.colors       overrides for MAN_COLORS
 */
export function createPerson(D, o = {}) {
  const id = o.id || D.name;
  const col = { ...D.colors, ...(o.colors || {}) };
  const init = { expression: o.expression || "neutral", pose: o.pose || "stand", look: o.look || [0, 0], view: o.view || "front", seat: o.posture === "sit", x: o.x || 0 };
  if (o.posture && !["stand", "sit"].includes(o.posture)) throw new Error(`cast: unknown posture "${o.posture}". Use one of: stand, sit`);
  const chairView = o.chair === true ? init.view : o.chair;
  if (chairView && !VIEWS.includes(chairView)) throw new Error(`cast: unknown chair view "${chairView}". Use true or one of: ${VIEWS.join(", ")}`);
  init.head = o.head || init.view;
  const views = [...new Set([init.view, init.head, ...(o.views || [])])];
  for (const v of views) if (!VIEWS.includes(v)) throw new Error(`cast: unknown view "${v}". Use one of: ${VIEWS.join(", ")}`);
  const rigs = [...new Set(views.map(rigOf))];
  need(EXPRESSIONS, init.expression, "expression");
  need(POSES, init.pose, "pose");

  const S = {
    ...col,
    skinLine: mix(col.skin, "#6B2F20", 0.55),
    skinDk: mix(col.skin, "#8A3F2C", 0.34),
    skinLt: mix(col.skin, "#FFE9CF", 0.4),
    shirtDk: mix(col.shirt, "#10131C", 0.3),
    shirtLt: mix(col.shirt, "#FFF4DC", 0.17),
    shirtLine: mix(col.shirt, "#0C0E15", 0.56),
    teeDk: mix(col.tee, "#6D6480", 0.26),
    pantsDk: mix(col.pants, "#07080D", 0.36),
    pantsLt: mix(col.pants, "#C9D3EA", 0.12),
    hairDk: mix(col.hair, "#000000", 0.38),
    hairLt: mix(col.hair, "#A88D86", 0.27),
    shoeDk: mix(col.shoes, "#4C4456", 0.34),
  };
  const u = (n) => `${id}-${n}`;
  const url = (n) => `url(#${u(n)})`;
  const grad = (n, x1, y1, x2, y2, stops) =>
    `<linearGradient id="${u(n)}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([p, c]) => `<stop offset="${p}" stop-color="${c}"/>`).join("")}</linearGradient>`;

  const defs = `<defs>
${grad("gFace", -98, 0, 98, 0, [[0, S.skinLt], [0.45, S.skin], [1, mix(S.skin, S.skinDk, 0.6)]])}
${grad("gHair", -60, -280, 70, -130, [[0, S.hairLt], [0.5, S.hair], [1, S.hair]])}
${grad("gSleeve", -40, 0, 40, 0, [[0, S.shirtLt], [0.5, S.shirt], [1, S.shirtDk]])}
${grad("gShirtA", 262, 0, 390, 0, [[0, S.shirt], [0.4, S.shirtLt], [1, S.shirt]])}
${grad("gShirtB", 410, 0, 540, 0, [[0, S.shirt], [1, S.shirtDk]])}
${grad("gTee", 0, 340, 0, 720, [[0, S.tee], [1, S.teeDk]])}
${grad("gLegA", -53, 0, 49, 0, [[0, S.pants], [0.35, S.pantsLt], [1, S.pantsDk]])}
<radialGradient id="${u("gShadow")}"><stop offset="0" stop-color="#05060C" stop-opacity=".5"/><stop offset="1" stop-color="#05060C" stop-opacity="0"/></radialGradient>
<radialGradient id="${u("gBlush")}"><stop offset="0" stop-color="#D4573F" stop-opacity=".3"/><stop offset="1" stop-color="#D4573F" stop-opacity="0"/></radialGradient>
<linearGradient id="${u("gShade")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A1414" stop-opacity=".85"/><stop offset="1" stop-color="#3A1414" stop-opacity="0"/></linearGradient>
${grad("gKnee", 0, 40, 0, 150, [[0, S.pantsDk], [1, S.pantsDk]]).replace(/<stop offset="1" /, '<stop offset="1" stop-opacity="0" ')}
<clipPath id="${u("cpNeck")}"><path d="${D.neck}"/></clipPath>
<clipPath id="${u("cpHead")}"><path d="${D.skull}"/></clipPath>
${rigs.includes("side") ? grad("gFaceS", -70, 0, 112, 0, [[0, mix(S.skin, S.skinDk, 0.6)], [0.5, S.skin], [1, S.skinLt]]) + grad("gShirtS", 302, 0, 470, 0, [[0, S.shirtDk], [0.35, S.shirt], [0.75, S.shirtLt], [1, S.shirt]]) + grad("gLegS", -70, 0, 70, 0, [[0, S.pantsDk], [0.6, S.pantsLt], [1, S.pants]]) : ""}
${rigs.includes("q") ? grad("gShirtQ", 284, 0, 404, 0, [[0, S.shirtDk], [0.35, S.shirt], [0.75, S.shirtLt], [1, S.shirt]]) + grad("gShirtQb", 456, 0, 512, 0, [[0, S.shirt], [1, S.shirtDk]]) + grad("gLegQ", -63, 0, 63, 0, [[0, S.pantsDk], [0.5, S.pantsLt], [1, S.pants]]) + grad("gLegQb", -33, 0, 63, 0, [[0, S.pantsDk], [1, S.pants]]) : ""}
${rigs.includes("back") ? grad("gShirtK", 540, 0, 262, 0, [[0, S.shirt], [0.25, S.shirtLt], [0.6, S.shirt], [1, S.shirtDk]]) + grad("gHairK", 80, -270, -40, -90, [[0, S.hairLt], [0.45, S.hair], [1, S.hair]]) : ""}
</defs>`;

  const ex = EXPRESSIONS[init.expression];
  const mirror = (s) => `<g transform="translate(800 0) scale(-1 1)">${s}</g>`;
  const st = seated(init.seat ? 1 : 0, D.sit);
  const legs = (rig) => legsArt(D.legs[rig], { S, st, u: (n) => u(D.rigs[rig].pre + n), fill: { shade: url("gKnee"), ...{ front: { a: url("gLegA"), b: url("gLegA") }, back: { a: url("gLegA"), b: url("gLegA") }, side: { a: url("gLegS"), b: S.pantsDk }, q: { a: url("gLegQ"), b: url("gLegQb") } }[rig] } });
  const hem = (rig, art) => { const n = u(`${D.rigs[rig].pre}hem`); return `<clipPath id="${n}c"><path id="${n}" d="${hemPath(rig, st.sit)}"/></clipPath><g clip-path="url(#${n}c)">${art}</g>`; };

  // ----- arms (drawn once for side a; side b is the same art mirrored)
  // side: "a" = near arm, "b" = far arm, no mirroring. back: the forearm exists twice, in front of and behind the body.
  const arm = (k, rig = "front", part = "all") => {
    const R = D.rigs[rig];
    const u = (n) => `${id}-${R.pre}${part === "hidden" ? "x" : ""}${n}`;
    const p = armOf(D, rig, init.pose, k, init.seat);
    const a = (n) => f(n * (D.sleeve || 1));
    const t = armTransforms(joints(p, R.shoulder[k]), R.shoulder[k]);
    const upper = `<g id="${u(`up${k}`)}" transform="${t.up}"><path d="M ${a(-40)} -4 C ${a(-40)} ${a(-40)} ${a(28)} ${a(-46)} ${a(36)} -8 L ${a(33)} ${L1} A ${a(33)} ${a(33)} 0 0 1 ${a(-33)} ${L1} Z" fill="${url("gSleeve")}"/>
<path d="M ${a(-33)} ${L1} L ${a(-40)} -4 C ${a(-39)} ${a(-24)} ${a(-20)} ${a(-33)} ${a(-2)} ${a(-31)} M ${a(35)} 34 L ${a(33)} ${L1}" fill="none" stroke="${S.shirtLine}" stroke-width="3" stroke-linecap="round" opacity=".85"/></g>`;
    const lower = `<g id="${u(`ha${k}`)}" transform="${t.ha}">${handsOf(D, rig, k).map((h) => `<g id="${u(`h${k}-${h}`)}" opacity="${h === p.s ? 1 : 0}">${handSvg(D, h, S, rig, k)}</g>`).join("")}</g>
<g id="${u(`lo${k}`)}" transform="${t.lo}"><path d="M ${a(-33)} 0 A ${a(33)} ${a(33)} 0 0 1 ${a(33)} 0 L ${a(25)} ${L2 - 4} L ${a(-25)} ${L2 - 4} Z" fill="${url("gSleeve")}"/>
<path d="M ${a(-33)} -7 L ${a(-33)} 2 L ${a(-25)} ${L2 - 22} M ${a(33)} -7 L ${a(33)} 2 L ${a(25)} ${L2 - 22} M ${a(-19)} 8 Q ${a(-4)} 18 ${a(14)} 10 M ${a(-14)} 24 Q 0 31 ${a(12)} 26" fill="none" stroke="${S.shirtLine}" stroke-width="3" stroke-linecap="round" opacity=".8"/>
${D.cuff ? D.cuff(S, L2) : `<rect x="-28" y="${L2 - 24}" width="56" height="25" rx="6" fill="${S.shirt}" stroke="${S.shirtLine}" stroke-width="3"/><circle cx="-15" cy="${L2 - 11}" r="3.2" fill="${S.shirtLine}"/>`}</g>`;
    const vis = (on) => `<g id="${u(`fore${k}`)}" opacity="${on ? 1 : 0}">${lower}</g>`;
    const inner = rig !== "back" ? upper + lower : part === "hidden" ? vis(hiddenArm(D, init.pose, k, init.seat)) : upper + vis(!hiddenArm(D, init.pose, k, init.seat));
    return k === "a" || profile(rig) ? inner : mirror(inner);
  };

  const shadow = `<ellipse cx="400" cy="1248" rx="190" ry="24" fill="${url("gShadow")}"/>`;
  // ----- one entry per drawing, stacked by layer
  const art = {};
  for (const rig of rigs) {
    const pre = D.rigs[rig].pre;
    const c = { S, ex, look: profile(rig) && isLeft(init.head) ? [-init.look[0], init.look[1]] : init.look, browPath: D.face.brow, eyePaths: D.face.eye, mouthPaths, sideMouth: D.face.sideMouth, sideEye: D.face.sideEye, sideHead: D.face.sideHead, irisT, shiftT, url, u: (n) => u(pre + n) };
    c.url = (n) => (n.startsWith("cp") ? `url(#${c.u(n)})` : url(n));
    const a = D.art[rig](c);
    const tf = headT(headOf(D, init.pose, rig));
    const back = a.hairBack ? a.hairBack(tf) : ""; // long hair that falls behind the neck
    if (rig === "front") { art.front = { legs: legs(rig), far: "", hairb: back, torso: hem(rig, a.torso), head: a.head(tf), arms: arm("b") + arm("a") }; continue; }
    art[rig] = profile(rig)
      ? { legs: legs(rig), far: arm("b", rig), hairb: back, torso: hem(rig, a.torso), head: a.head(tf), arms: arm("a", rig) }
      : { legs: legs(rig), far: arm("b", rig, "hidden") + arm("a", rig, "hidden"), torso: hem(rig, a.torso), head: a.head(tf), arms: arm("b", rig) + arm("a", rig) };
  }
  const layer = (name) => rigs.map((rig) => {
    const view = name === "head" || name === "hairb" ? init.head : init.view;
    const on = rigOf(view) === rig;
    return art[rig][name] && `<g id="${u(`v-${name}-${rig}`)}" opacity="${on ? 1 : 0}" transform="${rig === "back" || on ? flipT(rig === "back" ? "back" : view) : NOFLIP}">${art[rig][name]}</g>`;
  }).join("");
  const far = layer("far"); // behind the legs too, so the far hand never lands on the trousers; breathes with the body
  const behind = layer("hairb");
  const lift = liftT(D.legs[rigOf(init.view)], st, isLeft(init.view));
  const chair = chairView ? chairArt(rigOf(chairView)) : { back: "", front: "" }; // stays where it is when he walks away
  const seatOf = (s) => s && `<g transform="${flipT(chairView)}">${s}</g>`;
  const sized = (s) => (s && D.scale !== 1 ? `<g transform="translate(400 1250) scale(${D.scale}) translate(-400 -1250)">${s}</g>` : s);
  const svg = `<g id="${id}">${defs}${sized(seatOf(chair.back))}<g id="${u("move")}" transform="translate(${f(init.x)} 0)">${sized(`${o.shadow === false ? "" : shadow}<g id="${u("turn")}" transform="${squeezeT(1)}">${far && `<g id="${u("liftfar")}" transform="${lift}"><g id="${u("bodyfar")}" transform="translate(0 0)">${far}</g></g>`}${layer("legs")}<g id="${u("lift")}" transform="${lift}"><g id="${u("body")}" transform="translate(0 0)">${behind && `<g id="${u("hturnb")}" transform="${squeezeT(1)}">${behind}</g>`}${layer("torso")}<g id="${u("hturn")}" transform="${squeezeT(1)}">${layer("head")}</g>${layer("arms")}</g></g></g>`)}</g>${sized(seatOf(chair.front))}</g>`;

  return { id, svg, crops: { ...CROPS, ...D.crops }, colors: col, state: init, views, act: (opts) => actor(D, id, init, { ...opts, rigs, views }) };
}

const NECK = "M 360 258 L 440 258 L 440 334 C 448 348 462 354 474 358 L 400 412 L 326 358 C 338 354 352 348 360 334 Z";
const HEAD = "M 0 2 C 30 2 54 -12 71 -38 C 88 -64 97 -98 97 -138 C 97 -204 56 -238 0 -238 C -56 -238 -97 -204 -97 -138 C -97 -98 -88 -64 -71 -38 C -54 -12 -30 2 0 2 Z";
const HAIR = "M -98 -112 C -110 -150 -112 -192 -96 -224 C -84 -254 -44 -274 -6 -270 C 10 -280 46 -276 66 -260 C 98 -246 114 -206 108 -166 C 106 -144 102 -126 98 -112 L 90 -128 C 91 -148 90 -164 84 -178 C 78 -188 70 -196 60 -200 C 44 -192 26 -190 10 -194 C 16 -198 20 -202 22 -208 C 0 -190 -30 -182 -56 -186 C -48 -190 -42 -195 -40 -202 C -56 -190 -72 -182 -84 -172 C -90 -160 -91 -146 -90 -128 Z";

const irisT = ([x, y]) => `translate(${f(x * 9)} ${f(y * 5)})`;
const shiftT = ([x, y], kx, ky) => `translate(${f(x * kx)} ${f(y * ky)})`;
const headT = ({ rot, dy }) => `translate(0 ${f(dy)}) rotate(${f(rot)})`;
const headOf = (D, pose, rig = "front") => ({ rot: D.rigs[rig].poses[pose].head ?? 0, dy: D.rigs[rig].poses[pose].tip ?? 0 });

function need(table, key, what) {
  if (!table[key]) throw new Error(`cast: unknown ${what} "${key}". Use one of: ${Object.keys(table).join(", ")}`);
}

/** Standalone <svg>. crop: "full" | "waist" | "bust" | [x, y, w, h] */
export const CROPS = { full: [0, 20, 800, 1250], waist: [80, 20, 640, 720], bust: [180, 20, 440, 470], sit: [0, 200, 800, 1080] };
export function toSvg(man, { crop = "full", width = "100%", height = "100%" } = {}) {
  const v = Array.isArray(crop) ? crop : (man.crops || CROPS)[crop];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.join(" ")}" width="${width}" height="${height}">${man.svg}</svg>`;
}

// ---------------------------------------------------------------- acting: records cues, prints GSAP code
function actor(D, id, init, { tl = "tl", seed = 7, rigs, views }) {
  const q = (n) => `#${id}-${n}`;
  const rand = rng(seed);
  const ev = { expr: [], pose: [], look: [], talk: [], blink: [], idle: [], turn: [], walk: [], seat: [] };
  const checkView = (v) => { if (!views.includes(v)) throw new Error(`${D.name} "${id}": view "${v}" is not drawn. Add it to the views option: views: [...]. Drawn: ${views.join(", ")}`); };
  const sorted = (l) => [...l].sort((x, y) => x.at - y.at);
  const api = {
    /** change the face; dur in seconds */
    express(name, at, dur = 0.22) { need(EXPRESSIONS, name, "expression"); ev.expr.push({ name, at, dur }); return api; },
    /** move the arms and head to a pose */
    pose(name, at, dur = 0.45) { need(POSES, name, "pose"); ev.pose.push({ name, at, dur }); return api; },
    /** turn eyes and face: x, y in -1..1 */
    look(x, y, at, dur = 0.3) { ev.look.push({ x, y, at, dur }); return api; },
    /** turn the whole body to a view; the head leads. opts.head = where the head ends up when it differs from the body */
    turn(view, at, dur = 0.34, { head = view } = {}) { checkView(view); checkView(head); ev.turn.push({ body: view, head, at, dur }); return api; },
    /** turn only the head */
    turnHead(view, at, dur = 0.24) { checkView(view); ev.turn.push({ head: view, at, dur }); return api; },
    /** move the mouth from start to end. Pass words = [{start, end}] to follow real word timings. */
    say(start, end, words = null) { ev.talk.push({ at: start, end, words }); return api; },
    /** walk from start to end. distance = how far he goes the way he faces (0 = on the spot); steps are counted to fit unless given */
    walk(start, end, { distance = 0, steps = 0 } = {}) {
      if (!(end > start) || distance < 0) throw new Error(`${D.name} "${id}": walk(start, end, { distance }) needs end > start and distance >= 0 (turn him round to walk back)`);
      ev.walk.push({ at: start, end, distance, steps }); return api;
    },
    /** sit down; the feet stay where they are and the hips go back */
    sit(at, dur = 0.8) { ev.seat.push({ at, dur, sit: true }); return api; },
    standUp(at, dur = 0.75) { ev.seat.push({ at, dur, sit: false }); return api; },
    blink(at) { ev.blink.push({ at }); return api; },
    /** breathing, small head sway and automatic blinks */
    idle(start, end) { ev.idle.push({ at: start, end }); return api; },
    js() {
      const out = [];
      const attr = (sel, a, dur, at, ease = "power2.out") => out.push([at, `${tl}.to("${sel}", { attr: ${JSON.stringify(a)}, duration: ${f(dur)}, ease: "${ease}" }, ${f(at)});`]);
      const fade = (sel, v, dur, at) => attr(sel, { opacity: v }, dur, at, "none");
      const has = (rig) => rigs.includes(rig);
      const set = (sel, a, at) => out.push([at, `${tl}.set("${sel}", { attr: ${JSON.stringify(a)} }, ${f(at)});`]);
      const mouthTo = (m, dur, at, ease) => {
        if (has("side")) {
          const p = D.face.sideMouth(m);
          const h = D.face.sideHead(m);
          for (const n of ["hc", "hf"]) attr(q(`s-${n}`), { d: h.fill }, dur, at, ease);
          attr(q("s-ho"), { d: h.line }, dur, at, ease);
          for (const n of ["mc", "mf"]) attr(q(`s-${n}`), { d: p.shape }, dur, at, ease);
          attr(q("s-ml"), { d: p.line }, dur, at, ease);
          attr(q("s-mt"), { transform: p.teeth }, dur, at, ease);
          attr(q("s-mg"), { transform: p.tongue }, dur, at, ease);
        }
        const p = mouthPaths(m);
        for (const pre of ["front", "q"].filter(has).map((g) => D.rigs[g].pre)) {
          for (const n of ["mc", "mf", "ml"]) attr(q(pre + n), { d: p.shape }, dur, at, ease);
          attr(q(`${pre}mt`), { transform: p.teeth }, dur, at, ease);
          attr(q(`${pre}mg`), { transform: p.tongue }, dur, at, ease);
          attr(q(`${pre}mp`), { transform: p.lip }, dur, at, ease);
        }
      };
      const exprs = sorted(ev.expr);
      const exprAt = (t) => EXPRESSIONS[exprs.filter((e) => e.at <= t + 1e-6).pop()?.name || init.expression];

      // face
      const talking = (t) => ev.talk.some((s) => t >= s.at - 1e-6 && t < s.end);
      for (const e of exprs) {
        const x = EXPRESSIONS[e.name];
        for (const rig of rigs.filter((g) => g !== "back")) {
          const { pre, eyes } = D.rigs[rig];
          for (const [k, s] of eyes) {
            const p = rig === "side" ? D.face.sideEye(x.eye) : D.face.eye(s, x.eye);
            const d = { ec: p.white, ew: p.white, el: p.lash, es: p.lash, eb: p.low, br: rig === "side" ? D.face.brow(-1, sideBrow(x.brow)) : D.face.brow(s, k === "b" && x.browB ? x.browB : x.brow) };
            for (const [n, v] of Object.entries(d)) attr(q(pre + n + k), { d: v }, e.dur, e.at);
            fade(q(`${pre}bag${k}`), x.bags || 0, e.dur, e.at);
          }
          fade(q(`${pre}tears`), x.tears || 0, e.dur * 2, e.at);
          fade(q(`${pre}sweat`), x.sweat || 0, e.dur, e.at);
          fade(q(`${pre}shade`), x.shade || 0, e.dur, e.at);
        }
        if (!talking(e.at)) {
          const next = sorted(ev.talk).find((s) => s.at > e.at);
          mouthTo(x.mouth, next ? Math.max(0.04, Math.min(e.dur, next.at - e.at)) : e.dur, e.at);
        }
      }

      // talking: about 7 mouth shapes a second, closed between words
      for (const s of sorted(ev.talk)) {
        const spans = s.words?.length ? s.words : [{ start: s.at, end: s.end }];
        let last = "";
        spans.forEach((w, i) => {
          const n = Math.max(1, Math.round((w.end - w.start) / 0.14));
          const step = (w.end - w.start) / n;
          for (let j = 0; j < n; j++) {
            const pool = ["a", "e", "o", "i", "a", "e", "m"].filter((v) => v !== last);
            last = j === 0 && last !== "a" ? "a" : pool[Math.floor(rand() * pool.length)];
            const t = w.start + j * step;
            mouthTo(viseme(exprAt(t).mouth, VISEMES[last]), step * 0.8, t, "sine.inOut");
          }
          const gap = spans[i + 1] ? spans[i + 1].start - w.end : 1;
          if (gap >= 0.06) { mouthTo(exprAt(w.end).mouth, Math.min(0.12, gap), w.end); last = ""; }
        });
      }

      // turning: squeeze, swap the drawing while it is narrow, open again. The head swaps first.
      const turns = sorted(ev.turn);
      const show = (layers, view, at) => {
        for (const rig of rigs) for (const l of layers[0] === "head" && D.hairBack ? ["head", "hairb"] : layers) {
          if ((l === "far" && rig === "front") || (l === "hairb" && !D.hairBack.includes(rig))) continue;
          const on = rigOf(view) === rig;
          set(q(`v-${l}-${rig}`), on ? { opacity: 1, transform: flipT(view) } : { opacity: 0 }, at);
        }
      };
      // a turn passes through every drawn view in between, the short way round
      const arc = (a, b) => ((ANGLE[b] - ANGLE[a] + 540) % 360) - 180; // signed, -180..179
      const between = (from, to, prefer) => {
        const d = arc(from, to);
        const on = (dir) => views.filter((v) => { const x = (((ANGLE[v] - ANGLE[from]) * dir + 360) % 360); return x > 0 && x < Math.abs(d); })
          .sort((x, y) => dir * (arc(from, x) - arc(from, y)));
        if (Math.abs(d) < 180) return on(Math.sign(d) || 1);
        // half turn: either way round is as short. The preferred view decides, then the side with more drawn views, then the front
        const ways = [on(1), on(-1)].sort((x, y) => y.length - x.length || y.includes("front") - x.includes("front"));
        return ways.find((w) => w.includes(prefer)) || ways[0];
      };
      const now = { body: init.view, head: init.head };
      const bodies = [{ at: -1, view: init.view }]; // and the body
      const heads = [{ at: -1, view: init.head }]; // which way the head faces, over time
      for (const t of turns) {
        const wrap = q(t.body ? "turn" : "hturn");
        const size = Math.min(1, Math.abs(t.body ? arc(now.body, t.body) : arc(now.head, t.head)) / 90); // smaller turn, smaller squeeze
        for (const w of [wrap, ...(!t.body && D.hairBack?.some(has) ? [q("hturnb")] : [])]) {
          attr(w, { transform: squeezeT(f(1 - (t.body ? 0.22 : 0.14) * size)) }, t.dur * 0.5, t.at, "power2.in");
          attr(w, { transform: squeezeT(1) }, t.dur * 0.5, t.at + t.dur * 0.5, "power2.out");
        }
        const run = (layers, list, from, to, only) => list.forEach((v, i) => {
          const at = t.at + t.dur * (list.length > 1 ? lerp(from, to, i / (list.length - 1)) : only);
          show(layers, v, at);
          (layers[0] === "head" ? heads : bodies).push({ at, view: v });
        });
        const half = t.body && Math.abs(arc(now.body, t.body)) === 180;
        const mids = t.body ? between(now.body, t.body, now.head) : [];
        run(["head"], [...between(now.head, t.head, mids[0]), t.head], 0.2, 0.6, half ? 0.5 : t.body ? 0.3 : 0.5);
        if (t.body) run(LAYERS, [...mids, t.body], 0.35, 0.7, half ? 0.5 : 0.55);
        now.head = t.head;
        now.body = t.body || now.body;
      }

      // ---- arms, legs and body, all worked out from the same clock
      const track = postureTrack({ walks: sorted(ev.walk).map((w) => ({ ...w, distance: w.distance / D.scale })), seats: sorted(ev.seat), seatedAtStart: init.seat, sit: D.sit });
      const spans = bodies.map((b, i) => ({ view: b.view, rig: rigOf(b.view), t0: Math.max(0, b.at), t1: bodies[i + 1]?.at ?? Infinity })).filter((b) => b.t1 > b.t0);
      const viewAt = (t) => spans.find((b) => t < b.t1).view;
      const frames = (sel, name, t0, t1, value, always = false) => {
        const n = Math.max(6, Math.ceil(f((t1 - t0) * 30)));
        const v = Array.from({ length: n }, (_, j) => value(t0 + ((t1 - t0) * (j + 1)) / n));
        if (!always && v.every((x) => x === v[0]) && v[0] === value(t0)) return;
        out.push([t0, `${tl}.to("${sel}", { keyframes: ${JSON.stringify(v.map((x) => ({ attr: { [name]: x }, duration: Math.round(((t1 - t0) / n) * 1e4) / 1e4, ease: "none" })))}, ease: "none" }, ${f(t0)});`]);
      };

      // what the arms should be doing: every pose, and every sitting down or standing up
      const plan = [];
      { let pose = init.pose; let seat = init.seat;
        for (const e of [...sorted(ev.pose), ...sorted(ev.seat)].sort((x, y) => x.at - y.at)) {
          if (e.name) pose = e.name; else seat = e.sit;
          plan.push({ at: e.at, dur: e.dur, pose, seat, head: !!e.name });
        }
        plan.forEach((p, i) => { if (plan[i + 1]) p.dur = Math.min(p.dur, plan[i + 1].at - p.at); }); }
      const walking = track.gaits.map((w) => [w.at, w.end]);
      for (const rig of rigs) {
        const { pre, shoulder } = D.rigs[rig];
        let cur = init;
        const start = { a: joints(armOf(D, rig, init.pose, "a", init.seat), shoulder.a), b: joints(armOf(D, rig, init.pose, "b", init.seat), shoulder.b) };
        const from = { ...start };
        const moves = { a: [], b: [] };
        for (const p of plan) {
          for (const k of ["a", "b"]) {
            const hide = hiddenArm(D, p.pose, k, p.seat);
            if (rig === "back" && hiddenArm(D, cur.pose, k, cur.seat) !== hide) {
              set(q(`${pre}fore${k}`), { opacity: hide ? 0 : 1 }, p.at + p.dur * 0.5);
              set(q(`${pre}xfore${k}`), { opacity: hide ? 1 : 0 }, p.at + p.dur * 0.5);
            }
            const [a0, a1] = [armOf(D, rig, cur.pose, k, cur.seat), armOf(D, rig, p.pose, k, p.seat)];
            if (a0 === a1) continue;
            const c = joints(a0, shoulder[k]);
            const J = joints(a1, shoulder[k]);
            // both hands-up poses but folded to opposite sides: go through the folded elbow, not down past the hip
            const fold = c.rel * J.rel < 0 && Math.min(Math.abs(c.rel), Math.abs(J.rel)) > 75 ? 360 * Math.sign(c.rel) : 0;
            const to = { ...J, rel: J.rel + fold + from[k].rel - c.rel }; // keeps counting on from the last angle, never jumps a full turn
            moves[k].push({ at: p.at, dur: p.dur, from: from[k], to, rest0: +resting(D, rig, cur.pose, k), rest1: +resting(D, rig, p.pose, k) });
            from[k] = to;
            const [h0, h1] = [a0.s, a1.s];
            // a phone appears and disappears while the hand is low, near the pocket
            const [p0, p1] = [h0, h1].map((h) => /phone|call/.test(h));
            const swap = p0 === p1 ? 0.45 : p0 ? 0.8 : 0.2;
            if (h0 !== h1) for (const c of rig === "back" ? ["", "x"] : [""]) for (const [h, v] of [[h0, 0], [h1, 1]]) set(q(`${pre}${c}h${k}-${h}`), { opacity: v }, p.at + p.dur * swap);
          }
          if (p.head) for (const n of D.hairBack?.includes(rig) ? ["head", "headb"] : ["head"]) attr(q(pre + n), { transform: headT(headOf(D, p.pose, rig)) }, p.dur, p.at, "power2.inOut");
          cur = p;
        }
        const seen = spans.filter((b) => b.rig === rig);
        for (const k of ["a", "b"]) {
          const armAt = (t) => {
            const m = moves[k].filter((x) => x.at <= t + 1e-6).pop();
            const e = m ? Math.min(1, (t - m.at) / m.dur) : 0;
            const x = e * e * (3 - 2 * e);
            const j = m ? mixJ(m.from, m.to, x) : start[k];
            const rest = m ? lerp(m.rest0, m.rest1, x) : +resting(D, rig, init.pose, k);
            const st = walking.some(([a, b]) => t > a && t < b) && rest ? track.at(t) : null;
            return armTransforms(st ? swingArm(D.legs[rig], j, st.swing[k] * rest, st.amp * rest) : j, shoulder[k]);
          };
          const parts = rig === "back" ? [["", "up"], ["", "lo"], ["", "ha"], ["x", "lo"], ["x", "ha"]] : [["", "up"], ["", "lo"], ["", "ha"]];
          // moving = every pose change, plus walking while this drawing is the one on screen; overlapping ranges become one
          const busy = [...moves[k].map((m) => [m.at, m.at + m.dur]), ...walking.flatMap(([a, b]) => seen.map((v) => [Math.max(a, v.t0), Math.min(b, v.t1)]))]
            .filter(([a, b]) => b - a > 1e-6).sort((x, y) => x[0] - y[0])
            .reduce((l, [a, b]) => { const p = l[l.length - 1]; if (p && a < p[1] - 1e-6) p[1] = Math.max(p[1], b); else l.push([a, b]); return l; }, []);
          const put = (t) => { const v = armAt(t); for (const [c, part] of parts) set(q(pre + c + part + k), { transform: v[part] }, t); };
          if (walking.length) for (const v of seen) if (v.t0 > 0) put(v.t0); // hidden drawings do not follow the walk, so catch up when shown
          for (const [a, b] of busy) for (const [c, part] of parts) frames(q(pre + c + part + k), "transform", a, b, (t) => armAt(t)[part]);
        }
      }

      // legs, hem and the height of the body; only for the drawing on screen
      if (ev.walk.length || ev.seat.length || init.seat) {
        for (const v of spans) {
          const { pre } = D.rigs[v.rig];
          const at = (t) => track.at(t);
          const lifts = ["lift", ...(rigs.some((g) => g !== "front") ? ["liftfar"] : [])];
          const legNames = { th: "transform", td: "d", tc: "transform", sh: "transform", ft: "transform" };
          if (v.t0 > 0) {
            for (const k of ["a", "b"]) { const l = legTransforms(D.legs[v.rig], at(v.t0), k); for (const [n, a] of Object.entries(legNames)) set(q(pre + n + k), { [a]: l[n] }, v.t0); set(q(`${pre}ks${k}`), { opacity: f(at(v.t0).sit) }, v.t0); }
            set(q(`${pre}hem`), { d: hemPath(v.rig, at(v.t0).sit) }, v.t0);
            for (const n of lifts) set(q(n), { transform: liftT(D.legs[v.rig], at(v.t0), isLeft(v.view)) }, v.t0);
          }
          for (const [a0, b0] of track.active) {
            const [a, b] = [Math.max(a0, v.t0), Math.min(b0, v.t1)];
            if (b - a < 1e-6) continue;
            for (const k of ["a", "b"]) {
              for (const [n, name] of Object.entries(legNames)) frames(q(pre + n + k), name, a, b, (t) => legTransforms(D.legs[v.rig], at(t), k)[n]);
              frames(q(`${pre}ks${k}`), "opacity", a, b, (t) => f(at(t).sit));
            }
            frames(q(`${pre}hem`), "d", a, b, (t) => hemPath(v.rig, at(t).sit));
            for (const n of lifts) frames(q(n), "transform", a, b, (t) => liftT(D.legs[v.rig], at(t), isLeft(v.view)));
          }
        }
        // travelling: add up the ground covered, in whichever direction he faces at that moment
        const pos = [init.x, 0];
        for (const w of track.gaits.filter((g) => g.distance)) {
          const n = Math.max(6, Math.ceil(f((w.end - w.at) * 30)));
          const list = [];
          for (let i = 0; i < n; i++) {
            const [a, b] = [i, i + 1].map((x) => w.at + ((w.end - w.at) * x) / n);
            const view = viewAt((a + b) / 2);
            const d = track.walked(w, b) - track.walked(w, a);
            pos[0] += d * D.scale * D.legs[rigOf(view)].kx * (isLeft(view) ? -1 : 1);
            if (D.legs[rigOf(view)].kx) pos[1] += d * D.scale * D.legs[rigOf(view)].ky;
            list.push(`translate(${f(pos[0])} ${f(pos[1])})`);
          }
          frames(q("move"), "transform", w.at, w.end, (t) => list[Math.max(0, Math.round(((t - w.at) / (w.end - w.at)) * n) - 1)], true);
        }
      }

      const gaze = (v, dur, at) => {
        const side = heads.filter((h) => h.at <= at + 1e-6).pop().view;
        const m = isLeft(side) ? [-v[0], v[1]] : v; // the left views are mirrored drawings
        if (has("q")) {
          for (const k of ["a", "b"]) attr(q(`q-ir${k}`), { transform: irisT(m) }, dur * 0.6, at);
          for (const [n, x, y] of [["face", 5, 6], ["nose", 3, 2], ["hair", 0, 2]]) attr(q(`q-${n}`), { transform: shiftT(m, x, y) }, dur, at, "power2.inOut");
        }
        if (has("side")) attr(q("s-ira"), { transform: sideIris(m) }, dur * 0.6, at);
      };
      const looks = sorted(ev.look);
      // when the head swaps between mirrored and plain drawings, the eyes must keep looking the same way on screen
      const flips = heads.filter((h, i) => i && isLeft(h.view) !== isLeft(heads[i - 1].view));
      for (const h of flips) {
        const l = looks.filter((x) => x.at <= h.at).pop();
        const v = l ? [l.x, l.y] : init.look;
        if (v[0]) gaze(v, 0, h.at);
      }
      for (const l of looks) {
        const v = [l.x, l.y];
        if (has("front")) {
          attr(q("ira"), { transform: irisT(v) }, l.dur * 0.6, l.at);
          attr(q("irb"), { transform: irisT(v) }, l.dur * 0.6, l.at);
          for (const [n, x, y] of [["face", 15, 7], ["nose", 5, 2], ["hair", 5, 3], ["ears", -5, -2]]) attr(q(n), { transform: shiftT(v, x, y) }, l.dur, l.at, "power2.inOut");
        }
        const flip = v[0] && flips.find((h) => h.at > l.at && h.at < l.at + l.dur);
        gaze(v, flip ? flip.at - l.at : l.dur, l.at);
        if (has("side")) attr(q("s-nod"), { transform: nodT(v) }, l.dur, l.at, "power2.inOut");
        if (has("back")) attr(q("k-whorl"), { transform: whorlT(v) }, l.dur, l.at, "power2.inOut");
      }

      const blinks = ev.blink.map((b) => b.at);
      for (const s of sorted(ev.idle)) {
        for (let t = s.at + 0.9 + rand() * 1.6; t < s.end - 0.3; t += 2.2 + rand() * 2.6) blinks.push(t);
        const n = Math.max(1, Math.round((s.end - s.at) / 1.7));
        const step = (s.end - s.at) / n;
        for (let i = 0; i < n; i++) for (const b of rigs.some((g) => g !== "front") ? ["body", "bodyfar"] : ["body"]) attr(q(b), { transform: `translate(0 ${i % 2 || i === n - 1 ? 0 : -3.5})` }, step, s.at + i * step, "sine.inOut");
      }
      blinks.sort((x, y) => x - y).filter((t, i, l) => !i || t - l[i - 1] > 0.3).forEach((t) => {
        for (const { pre, eyes } of rigs.map((g) => D.rigs[g])) for (const [k] of eyes) {
          attr(q(`${pre}eye${k}`), { transform: "scale(1 0.06)" }, 0.06, t, "power1.in");
          attr(q(`${pre}eye${k}`), { transform: "scale(1 1)" }, 0.1, t + 0.1, "power1.out");
        }
      });
      return out.sort((x, y) => x[0] - y[0]).map((x) => x[1]).join("\n");
    },
  };
  return api;
}

// ---------------------------------------------------------------- characters
/** everything that makes the man look like himself; another character is another table like this one (see woman.mjs) */
export const MAN = {
  name: "man", colors: MAN_COLORS, scale: 1, rigs: RIGS, legs: LEGS, lap: LAP, sit: SIT, neck: NECK, skull: HEAD,
  art: { front: frontArt, q: view45Art, side: sideArt, back: backArt },
  face: { eye: eyePaths, brow: browPath, sideEye, sideMouth, sideHead: sideHeadPath },
};
export const createMan = (o) => createPerson(MAN, o);
