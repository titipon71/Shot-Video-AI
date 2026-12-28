// shared/cast/man-legs.mjs — jointed legs, walking, sitting and the chair. Shared by every character through man.mjs; not meant to be imported directly.
// Motion is worked out once in the "walking plane" (x = forward, y = down from the standing hip) and then projected into each
// view, so every view walks and sits in step. Knees come from the hip and ankle, so a planted foot stays where it is.

const f = (n) => Math.round(n * 100) / 100;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const D2R = Math.PI / 180;

const BONE = 240.01; // thigh and shin length
const REACH = 480; // hip to ankle when standing
const STEP = 300; // natural step length
const HEEL = [-45, 60]; // from the ankle, foot flat
const BALL = [75, 60];
export const SIT = [-185, 235]; // where the hip goes when seated; the feet stay planted

// kx / ky = how one unit forward moves on screen; r = half widths at hip, knee, ankle; off = far leg offset (none = mirrored)
// shoe = width of the shoe drawing
export const LEGS = {
  front: { rig: "front", kx: 0, ky: 0.16, hip: [349, 710], ankle: [351, 1190], r: [53, 47, 37] },
  back: { rig: "back", kx: 0, ky: -0.16, hip: [349, 710], ankle: [351, 1190], r: [53, 47, 37] },
  side: { rig: "side", kx: 1, ky: 0, hip: [392, 710], ankle: [395, 1190], r: [70, 53.5, 39], off: [20, -4] },
  q: { rig: "q", kx: 0.72, ky: 0.1, hip: [363, 710], ankle: [363, 1190], r: [63, 53, 37], off: [74, -7] },
};

// ---------------------------------------------------------------- movement in the walking plane
const rot = ([u, v], deg) => [u * Math.cos(deg * D2R) - v * Math.sin(deg * D2R), u * Math.sin(deg * D2R) + v * Math.cos(deg * D2R)];

/** foot on the ground, p = 0 (heel lands in front) .. 1 (toes leave behind) */
function planted(p, amp, S) {
  const x = amp * S * (0.5 - p);
  const pitch = amp * (p < 0.16 ? -20 * (1 - p / 0.16) : p > 0.6 ? 32 * ((p - 0.6) / 0.4) ** 1.5 : 0);
  const pivot = pitch < 0 ? HEEL : BALL; // the foot rolls over its heel, then over its ball; that point never slides
  const r = rot(pivot, pitch);
  return { x: x + pivot[0] - r[0], y: REACH + pivot[1] - r[1], pitch };
}
function swinging(q, amp, S) {
  const a = planted(1, amp, S);
  const b = planted(0, amp, S);
  const e = lerp(q, smooth(q), 0.6);
  return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) - amp * 34 * Math.sin(Math.PI * q), pitch: lerp(a.pitch, b.pitch, smooth(q * 1.15)) };
}
/** s = steps taken so far, n = steps in total. Starts and ends standing, feet together. */
function gait(s, n, S) {
  const amp = smooth(s / 0.5) * smooth((n - s) / 0.5);
  const m = (s + 0.5) % 2;
  const leg = (m) => (m < 1 ? planted(m, amp, S) : swinging(m - 1, amp, S));
  const p = m % 1;
  // the hips sink just enough for the front leg to reach the floor almost straight, and rise over the planted foot
  const low = REACH + 0.5 - Math.sqrt(479.5 ** 2 - (0.34 * amp * S) ** 2);
  const drop = lerp(2 * amp, Math.max(2 * amp, low), smooth(Math.abs(p - 0.5) / 0.34));
  return {
    hip: [0, drop], lean: amp * 3, sway: amp * Math.sin(Math.PI * m),
    feet: { a: leg(m), b: leg((m + 1) % 2) }, swing: { a: -amp * Math.cos(Math.PI * m), b: amp * Math.cos(Math.PI * m) }, amp, sit: 0,
  };
}
const FLAT = { x: 0, y: REACH, pitch: 0 };
/** k = 0 standing .. 1 seated */
export function seated(k, sit = SIT) {
  const e = smooth(k);
  return { hip: [sit[0] * e, sit[1] * e ** 1.15], lean: 24 * Math.sin(Math.PI * e), sway: 0, feet: { a: FLAT, b: FLAT }, swing: { a: 0, b: 0 }, amp: 0, sit: e };
}

/** distance walked after s steps, for a step length of 1: follows the planted foot, so it cannot slide */
function mileage(n) {
  const R = 200;
  const T = [0];
  for (let i = 0; i < n * R; i++) {
    const at = (j) => { const s = j / R; const g = (i + 0.5) / R + 0.5; return smooth(s / 0.5) * smooth((n - s) / 0.5) * (0.5 - (s + 0.5 - Math.floor(g))); };
    T.push(T[i] + at(i) - at(i + 1));
  }
  return (s) => { const x = clamp(s / n) * n * R; const i = Math.min(n * R - 1, Math.floor(x)); return lerp(T[i], T[i + 1], x - i); };
}

/** all walking and sitting of one take: state at any time, plus the time ranges in which something moves */
export function postureTrack({ walks, seats, seatedAtStart, sit }) {
  const sits = seats.map((s, i) => ({ ...s, end: s.at + s.dur, from: i ? seats[i - 1].sit : seatedAtStart }));
  sits.forEach((s, i) => { if (sits[i + 1] && sits[i + 1].at < s.end - 1e-6) throw new Error(`cast: sit()/standUp() at ${sits[i + 1].at}s starts before the one at ${s.at}s has finished`); });
  const seatAt = (t) => sits.filter((s) => s.at <= t + 1e-6).pop()?.sit ?? seatedAtStart;
  const gaits = walks.map((w, i) => {
    if (seatAt(w.at) || sits.some((s) => s.at < w.end - 1e-6 && s.end > w.at + 1e-6)) throw new Error(`cast: walk(${w.at}, ${w.end}) overlaps sitting. Call standUp() and let it finish first`);
    if (walks[i + 1] && walks[i + 1].at < w.end - 1e-6) throw new Error(`cast: walk() at ${walks[i + 1].at}s starts before the walk at ${w.at}s has finished`);
    const n = Math.max(1, w.steps || Math.round(w.distance ? w.distance / STEP : (w.end - w.at) / 0.52));
    const far = mileage(n);
    if (w.distance / far(n) > 370) throw new Error(`cast: walk(${w.at}, ${w.end}) needs steps of ${Math.round(w.distance / far(n))}; the longest possible is 370. Use more steps`);
    return { ...w, n, far, S: w.distance ? w.distance / far(n) : STEP };
  });
  const stepsAt = (w, t) => clamp((t - w.at) / (w.end - w.at)) * w.n;
  return {
    seatAt, gaits,
    active: [...sits, ...gaits].map((x) => [x.at, x.end]).sort((x, y) => x[0] - y[0]),
    at(t) {
      const w = gaits.find((g) => t >= g.at && t <= g.end);
      if (w) return gait(stepsAt(w, t), w.n, w.S);
      const s = sits.filter((x) => x.at <= t).pop();
      if (!s) return seated(seatedAtStart ? 1 : 0, sit);
      const k = clamp((t - s.at) / s.dur);
      return seated(s.from === s.sit ? +s.sit : s.sit ? k : 1 - k, sit);
    },
    /** how far he has walked within walk w at time t */
    walked: (w, t) => w.S * w.far(stepsAt(w, t)),
  };
}

// ---------------------------------------------------------------- projection into a view
function knee([hx, hy], foot) {
  const v = [foot.x - hx, foot.y - hy];
  const d = Math.hypot(...v);
  const h = Math.sqrt(Math.max(0, BONE ** 2 - (d / 2) ** 2));
  return [hx + v[0] / 2 + (v[1] / d) * h, hy + v[1] / 2 - (v[0] / d) * h]; // bends forward
}
const thighPath = (R, len, sit) => {
  const k = f(R.r[1] + (R.kx ? 0 : 7 * sit)); // from the front, a knee that comes toward the viewer looks bigger
  return `M ${-R.r[0]} 0 L ${-k} ${f(len)} A ${k} ${k} 0 0 0 ${k} ${f(len)} L ${R.r[0]} 0 A ${R.r[0]} ${R.r[0]} 0 0 0 ${-R.r[0]} 0 Z`;
};
export function legTransforms(R, st, k) {
  const { rig } = R;
  const foot = st.feet[k];
  const P = ([x, y]) => [lerp(R.hip[0], R.ankle[0], clamp(y / REACH)) + R.kx * x, R.hip[1] + y + R.ky * x];
  const [h, n, a] = [st.hip, knee(st.hip, foot), [foot.x, foot.y]].map(P);
  if (rig === "front") n[0] -= 20 * st.sit; // knees slightly apart when seated
  const seg = (p, q) => ({ deg: Math.atan2(p[0] - q[0], q[1] - p[1]) / D2R, len: Math.hypot(q[0] - p[0], q[1] - p[1]) });
  const [t, s] = [seg(h, n), seg(n, a)];
  const pitch = R.kx ? `rotate(${f(foot.pitch * (rig === "q" ? 0.8 : 1))})` : `scale(1 ${f(1 + Math.abs(foot.pitch) / 140)})`;
  return {
    th: `translate(${f(h[0])} ${f(h[1])}) rotate(${f(t.deg)})`, td: thighPath(R, t.len, st.sit), tc: `translate(0 ${f(t.len - 240)})`,
    sh: `translate(${f(n[0])} ${f(n[1])}) rotate(${f(s.deg)}) scale(1 ${f(s.len / 240)})`,
    ft: `translate(${f(a[0])} ${f(a[1])}) ${pitch}`,
  };
}
/** where the upper body goes; in screen space, so the left views need the mirrored values */
export function liftT(R, st, mirrored) {
  const s = mirrored ? -1 : 1;
  const side = R.kx ? 0 : -6 * st.sway; // front and back: weight shifts over the planted foot
  const px = R.kx ? R.hip[0] + (R.off?.[0] || 0) / 2 : 400;
  return `translate(${f(s * (R.kx * st.hip[0] + side))} ${f(st.hip[1] + R.ky * st.hip[0])}) rotate(${f(s * R.kx * st.lean)} ${mirrored ? 800 - px : px} 710)`;
}

// the shirt rests on the lap when seated: the torso is clipped along this hem
const HEM = {
  front: [[760, 760, 760, 760, 760], [712, 690, 684, 690, 712]],
  back: [[760, 760, 760, 760, 760], [760, 760, 760, 760, 760]],
  side: [[760, 760, 760, 760, 760], [742, 738, 718, 672, 646]],
  q: [[760, 760, 760, 760, 760], [744, 726, 688, 670, 664]],
};
export function hemPath(rig, k) {
  const y = HEM[rig][0].map((v, i) => f(lerp(v, HEM[rig][1][i], k)));
  return `M 200 0 L 640 0 L 640 ${y[4]} L 490 ${y[4]} C 455 ${y[3]} 425 ${y[2]} 390 ${y[2]} C 360 ${y[2]} 330 ${y[1]} 296 ${y[0]} L 200 ${y[0]} Z`;
}

/** arm swing while walking, on top of the resting arm. fwd: 1 = arm fully forward, -1 = back */
export function swingArm(R, j, fwd, amp) {
  const front = Math.max(0, fwd);
  if (R.kx) return { ...j, a1: j.a1 - 25 * R.kx * fwd, rel: j.rel - R.kx * (7 * amp + 20 * front) };
  return { ...j, r1: j.r1 * (1 - 0.05 * Math.abs(fwd)), rel: j.rel - 4 * amp - 12 * front, r2: j.r2 * (1 - (R.rig === "front" ? 0.26 : 0.2) * front - 0.06 * Math.max(0, -fwd)) };
}

// resting arms when seated: hands on the thighs (same pose format as POSES)
const A = (e, w, h, s = "relaxed") => ({ e, w, h, s });
const LAP_FRONT = A([256, 546], [322, 664], -10);
export const LAP = {
  front: { a: LAP_FRONT, b: LAP_FRONT },
  back: { a: LAP_FRONT, b: LAP_FRONT },
  side: { a: A([364, 562], [482, 634], -83, "lap"), b: A([430, 560], [566, 640], -83, "lap") },
  q: { a: A([306, 554], [420, 646], -58), b: A([508, 552], [548, 640], -34) },
};

// ---------------------------------------------------------------- drawing
const SHOES = {
  front: (S) => `<path d="M 318 1190 L 384 1190 C 390 1206 393 1222 392 1238 L 300 1238 C 299 1218 306 1202 318 1190 Z" fill="${S.shoes}"/>
<path d="M 330 1190 L 374 1190 L 370 1216 Q 350 1224 332 1216 Z" fill="${S.shoeDk}"/>
<path d="M 333 1199 L 371 1199 M 333 1208 L 370 1208" stroke="${S.shoes}" stroke-width="4" stroke-linecap="round"/>
<path d="M 298 1234 L 393 1234 Q 395 1250 388 1250 L 304 1250 Q 296 1250 298 1234 Z" fill="#F6F2EA"/><path d="M 299 1236 L 393 1236" stroke="${S.shoeDk}" stroke-width="2.5"/>`,
  back: (S) => `<path d="M 318 1190 L 384 1190 C 390 1206 392 1222 391 1238 L 309 1238 C 308 1220 311 1204 318 1190 Z" fill="${S.shoes}"/><path d="M 334 1190 L 368 1190 L 366 1222 Q 351 1230 336 1222 Z" fill="${S.shoeDk}"/>
<path d="M 307 1234 L 393 1234 Q 395 1250 388 1250 L 312 1250 Q 305 1250 307 1234 Z" fill="#F6F2EA"/><path d="M 308 1236 L 393 1236" stroke="${S.shoeDk}" stroke-width="2.5"/>`,
  side: (S, col) => `<path d="M 352 1190 L 432 1190 C 440 1206 462 1212 484 1218 C 500 1222 506 1230 506 1240 L 346 1240 C 344 1220 344 1204 352 1190 Z" fill="${col}"/>
<path d="M 400 1190 L 432 1190 C 438 1202 450 1208 462 1212 L 438 1222 Z" fill="${S.shoeDk}"/><path d="M 430 1210 L 446 1203 M 440 1217 L 456 1209" stroke="${S.shoes}" stroke-width="4" stroke-linecap="round"/>
<path d="M 352 1206 Q 364 1210 366 1228" fill="none" stroke="${S.shoeDk}" stroke-width="3" stroke-linecap="round"/>
<path d="M 344 1234 L 506 1234 Q 510 1250 500 1250 L 350 1250 Q 342 1250 344 1234 Z" fill="#F6F2EA"/><path d="M 345 1236 L 506 1236" stroke="${S.shoeDk}" stroke-width="2.5"/>`,
  q: (S) => `<path d="M 328 1190 L 398 1190 C 405 1204 422 1212 436 1221 C 446 1227 449 1233 449 1240 L 322 1240 C 319 1220 321 1204 328 1190 Z" fill="${S.shoes}"/>
<path d="M 352 1190 L 398 1190 C 404 1202 414 1209 424 1215 Q 404 1230 388 1224 C 374 1214 360 1204 352 1190 Z" fill="${S.shoeDk}"/><path d="M 366 1200 L 400 1196 M 378 1211 L 411 1206" stroke="${S.shoes}" stroke-width="4" stroke-linecap="round"/>
<path d="M 320 1234 L 449 1234 Q 454 1250 444 1250 L 327 1250 Q 318 1250 320 1234 Z" fill="#F6F2EA"/><path d="M 321 1236 L 449 1236" stroke="${S.shoeDk}" stroke-width="2.5"/>`,
};

/** the two legs of one view. u = id maker for this view, fill = { a, b } gradient urls in leg space (x = 0 is the bone) */
export function legsArt(R, { S, u, fill, st }) {
  const { rig } = R;
  const shoeX = LEGS[rig].ankle[0]; // the shoes are drawn around his ankle
  const slim = R.shoe ? ` scale(${R.shoe} 1)` : "";
  const [, kn, an] = R.r;
  const one = (k) => {
    const t = legTransforms(R, st, k);
    const dark = rig === "side" && k === "b";
    return `<g id="${u(`ft${k}`)}" transform="${t.ft}"><ellipse cy="2" rx="${an - 5}" ry="15" fill="${S.pantsDk}"/><g transform="${slim && slim.trim() + " "}translate(${-shoeX} -1190)">${SHOES[rig](S, dark ? S.shoeDk : S.shoes)}</g></g>
<g id="${u(`sh${k}`)}" transform="${t.sh}"><path d="M ${-kn} 0 A ${kn} ${kn} 0 0 1 ${kn} 0 L ${an} 242 L ${-an} 242 Z" fill="${fill[k]}"/>
<path id="${u(`ks${k}`)}" opacity="${st.sit}" d="M ${-kn} 0 L ${kn} 0 L ${an + 4} 150 L ${-an - 4} 150 Z" fill="${fill.shade}"/>
<path d="M ${-an - 1.5} 224 L ${an + 1.5} 224 L ${an} 244 L ${-an} 244 Z" fill="${S.pantsDk}"/></g>
<g id="${u(`th${k}`)}" transform="${t.th}"><path id="${u(`td${k}`)}" d="${t.td}" fill="${fill[k]}"/>
<path id="${u(`tc${k}`)}" transform="${t.tc}" d="M ${-kn * 0.66} 235 Q ${-kn * 0.16} 246 ${kn * 0.42} 237 M ${-kn * 0.6} 251 Q ${-kn * 0.2} 259 ${kn * 0.2} 254" fill="none" stroke="${S.pantsDk}" stroke-width="3.4" stroke-linecap="round" opacity="${dark ? 0 : 0.7}"/></g>`;
  };
  const far = R.off ? `<g transform="translate(${R.off.join(" ")})">${one("b")}</g>` : `<g transform="translate(800 0) scale(-1 1)">${one("b")}</g>`;
  return far + one("a");
}

/** a plain wooden chair that fits the seated pose. Returns the part behind him and the part in front of him. */
export function chairArt(rig) {
  const [w, lt, dk] = ["#8B6A4C", "#A98562", "#5E4531"];
  const box = (x, y, W, H, c = w, r = 5) => `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="${r}" fill="${c}"/>`;
  const poly = (d, c) => `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`;
  if (rig === "side") return {
    back: `<ellipse cx="215" cy="1248" rx="150" ry="16" fill="#05060C" opacity=".18"/>` + box(128, 1030, 18, 218, dk) + box(306, 1030, 18, 218, dk) + poly("M 98 1246 L 114 1246 L 118 1010 L 104 650 L 86 650 L 98 1010 Z", w) + box(328, 1030, 18, 218, w) + box(96, 1012, 256, 25, lt, 8) + box(112, 1096, 224, 11, dk), front: "" };
  if (rig === "q") return {
    back: `<ellipse cx="270" cy="1244" rx="170" ry="20" fill="#05060C" opacity=".18"/>` + poly("M 262 1000 L 276 1000 L 276 1222 L 262 1222 Z", dk) + poly("M 412 1006 L 426 1006 L 426 1232 L 412 1232 Z", dk)
      + poly("M 128 640 L 142 638 L 146 1236 L 132 1236 Z", w) + poly("M 262 632 L 276 631 L 276 990 L 262 990 Z", w) + poly("M 130 642 L 274 630 L 274 676 L 130 690 Z", lt) + poly("M 130 760 L 274 748 L 274 780 L 130 794 Z", w)
      + poly("M 128 986 L 276 974 L 440 996 L 300 1012 Z", lt) + poly("M 128 988 L 300 1014 L 300 1036 L 128 1008 Z", w) + poly("M 300 1014 L 440 998 L 440 1018 L 300 1036 Z", dk) + poly("M 292 1034 L 308 1034 L 306 1248 L 293 1248 Z", w), front: "" };
  if (rig === "front") return {
    back: `<ellipse cx="400" cy="1236" rx="175" ry="18" fill="#05060C" opacity=".18"/>` + box(278, 610, 18, 380) + box(504, 610, 18, 380) + box(278, 612, 244, 44, lt, 9) + box(290, 990, 15, 225, dk) + box(495, 990, 15, 225, dk)
      + poly("M 286 966 L 514 966 L 526 998 L 274 998 Z", lt) + box(272, 998, 256, 24, w, 6) + box(276, 1020, 18, 222) + box(506, 1020, 18, 222), front: "" };
  return {
    back: `<ellipse cx="400" cy="1254" rx="175" ry="18" fill="#05060C" opacity=".18"/>` + box(290, 1040, 15, 190, dk) + box(495, 1040, 15, 190, dk) + poly("M 288 1006 L 512 1006 L 524 1040 L 276 1040 Z", lt),
    front: box(276, 1030, 248, 24, w, 6) + box(276, 640, 20, 620, w) + box(504, 640, 20, 620, w) + box(276, 642, 248, 50, lt, 10) + box(290, 770, 220, 34, w, 6) + box(290, 880, 220, 34, w, 6) };
}
