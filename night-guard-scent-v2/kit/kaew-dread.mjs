// kit/kaew-dread.mjs
// Opt-in dread levels (ep01..ep05) built on top of kaew() in kit/people.mjs.
// Preserves all rig IDs and wraps act() for dread >= 3 so animations never break the horror look.

const f = (n) => Math.round(n * 100) / 100;

function span(svg, id) {
  const at = svg.indexOf(`<g id="${id}"`);
  if (at < 0) return null;
  const openEnd = svg.indexOf(">", at) + 1;
  const re = /<g[\s>]|<\/g>/g;
  re.lastIndex = at;
  let d = 0, m;
  while ((m = re.exec(svg))) {
    d += m[0] === "</g>" ? -1 : 1;
    if (!d) return { at, openEnd, closeAt: m.index, end: m.index + 4 };
  }
  return null;
}

function inside(svg, id, art) {
  const g = span(svg, id);
  return g ? svg.slice(0, g.closeAt) + art + svg.slice(g.closeAt) : svg;
}

function replaceInner(svg, id, inner) {
  const g = span(svg, id);
  return g ? svg.slice(0, g.openEnd) + inner + svg.slice(g.closeAt) : svg;
}

function setAttr(svg, id, attr, value) {
  const g = span(svg, id);
  if (!g) return svg;
  const open = svg.slice(g.at, g.openEnd);
  const re = new RegExp(`${attr}="[^"]*"`);
  const next = re.test(open) ? open.replace(re, `${attr}="${value}"`) : open.replace(">", ` ${attr}="${value}">`);
  return svg.slice(0, g.at) + next + svg.slice(g.openEnd);
}

function toWorldFn(dx, dy, deg) {
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad), s = Math.sin(rad);
  return (hx, hy) => [f(400 + dx + hx * c - hy * s), f(310 + dy + hx * s + hy * c)];
}

function toHeadbFn(dx, dy, deg) {
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad), s = Math.sin(rad);
  return (hx, hy) => [f(dx + hx * c - hy * s), f(dy + hx * s + hy * c)];
}

function stripFlowers(svg) {
  return svg.replace(/<g transform="translate\([^)]+\) scale\([^)]+\)">(?:<ellipse cx="0" cy="-6\.4"[^/]+\/>){5}<circle r="3\.2" fill="#E3C46A"\/><\/g>/g, "");
}

function dimFlowers(svg, op = 0.22) {
  return svg.replace(/(<g transform="translate\([^)]+\) scale\([^)]+\)">)((?:<ellipse cx="0" cy="-6\.4"[^/]+\/>){5}<circle r="3\.2" fill="#E3C46A"\/>)(<\/g>)/g,
    `<g opacity="${op}">$1$2$3</g>`);
}

function horrorDefs(id, level, skin, useMask) {
  const ep04 = level === 4 && useMask ? `
    <filter id="${id}-ep04dark" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values="0.14 0.02 0.02 0 0  0.02 0.16 0.03 0 0.004  0.02 0.05 0.24 0 0.012  0 0 0 1 0"/>
    </filter>
    <radialGradient id="${id}-ep04spot" cx="55%" cy="24%" r="19%">
      <stop offset="0%" stop-color="#fff" stop-opacity="0.96"/>
      <stop offset="44%" stop-color="#fff" stop-opacity="0.68"/>
      <stop offset="78%" stop-color="#fff" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <mask id="${id}-ep04mask">
      <rect x="0" y="0" width="800" height="1300" fill="url(#${id}-ep04spot)"/>
    </mask>
  ` : "";

  const ep05 = level === 5 ? `
    <filter id="${id}-ep05cold" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values="0.86 0.02 0.02 0 -0.025  0.01 0.89 0.04 0 -0.015  0.03 0.06 1.04 0 0.02  0 0 0 1 0"/>
    </filter>
  ` : "";

  return `
    <radialGradient id="${id}-gSocketOuter" cx="50%" cy="52%" r="50%">
      <stop offset="0%" stop-color="#191426" stop-opacity="0.74"/>
      <stop offset="48%" stop-color="#272238" stop-opacity="0.46"/>
      <stop offset="80%" stop-color="#2F2A42" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#2F2A42" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-gSocketInner" cx="50%" cy="56%" r="50%">
      <stop offset="0%" stop-color="#120E1D" stop-opacity="0.82"/>
      <stop offset="55%" stop-color="#201A30" stop-opacity="0.40"/>
      <stop offset="100%" stop-color="#201A30" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-gCheekHollow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#2A263C" stop-opacity="0.34"/>
      <stop offset="55%" stop-color="#353149" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#353149" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-gForeheadSoft" cx="50%" cy="18%" r="54%">
      <stop offset="0%" stop-color="#151929" stop-opacity="0.42"/>
      <stop offset="52%" stop-color="#1D2234" stop-opacity="0.18"/>
      <stop offset="84%" stop-color="#1D2234" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#1D2234" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-gChinBounce" cx="50%" cy="92%" r="52%">
      <stop offset="0%" stop-color="#D6E8FC" stop-opacity="0.40"/>
      <stop offset="54%" stop-color="#C6DCF4" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#C6DCF4" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-gBruise" cx="48%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#332648" stop-opacity="0.82"/>
      <stop offset="44%" stop-color="#483A60" stop-opacity="0.54"/>
      <stop offset="76%" stop-color="#584B6C" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="#584B6C" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-gJawShadow" cx="50%" cy="45%" r="52%">
      <stop offset="0%" stop-color="#1D192B" stop-opacity="0.64"/>
      <stop offset="55%" stop-color="#2A253C" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#2A253C" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}-gNeckSkin" x1="0.1" y1="0.8" x2="0.9" y2="0.2">
      <stop offset="0%" stop-color="${skin}"/>
      <stop offset="65%" stop-color="${skin}"/>
      <stop offset="100%" stop-color="#989CAB"/>
    </linearGradient>
    <linearGradient id="${id}-gHemWet" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stop-color="#232633" stop-opacity="0.78"/>
      <stop offset="38%" stop-color="#373B4A" stop-opacity="0.42"/>
      <stop offset="76%" stop-color="#484C5C" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#484C5C" stop-opacity="0"/>
    </linearGradient>
    ${ep04}${ep05}
  `;
}

function brokenNeckSvg(id, level, skin, skinLine, W) {
  const [lx, ly] = W(-48, -42);
  const [rx, ry] = W(22, -16);
  const [mx, my] = W(-14, -26);
  const bruiseOp = level === 3 ? 0.78 : level === 4 ? 0.96 : 0.92;

  const lc1x = f(356 + (lx - 356) * 0.22);
  const lc1y = f(342 + (ly - 342) * 0.42);
  const lc2x = f(356 + (lx - 356) * 0.64);
  const lc2y = f(342 + (ly - 342) * 0.88);

  const neckPath = `M 336 364
    C 348 356 355 349 358 338
    C ${lc1x} ${lc1y} ${lc2x} ${lc2y} ${lx} ${ly}
    L ${rx} ${ry}
    C ${f(rx + 6)} ${f(ry + 12)} 440 348 464 364
    L 400 412 Z`;

  const leftContour = `M 358 338 C ${lc1x} ${lc1y} ${lc2x} ${lc2y} ${lx} ${ly}`;
  const bx1 = f(364 + (lx - 364) * 0.46), by1 = f(346 + (ly - 346) * 0.46);
  const bx2 = f(384 + (mx - 384) * 0.44), by2 = f(352 + (my - 352) * 0.44);

  return `
    <clipPath id="${id}-cpBNeck"><path d="${neckPath}"/></clipPath>
    <path d="${neckPath}" fill="url(#${id}-gNeckSkin)"/>
    <g clip-path="url(#${id}-cpBNeck)">
      <g opacity="${bruiseOp}">
        <ellipse cx="${bx1}" cy="${by1}" rx="36" ry="23" transform="rotate(-28 ${bx1} ${by1})" fill="url(#${id}-gBruise)"/>
        <ellipse cx="${bx2}" cy="${by2}" rx="30" ry="19" transform="rotate(-14 ${bx2} ${by2})" fill="url(#${id}-gBruise)"/>
        <ellipse cx="${f(bx1 + 12)}" cy="${f(by1 + 16)}" rx="24" ry="14" transform="rotate(-18 ${f(bx1 + 12)} ${f(by1 + 16)})" fill="url(#${id}-gBruise)" opacity="0.72"/>
      </g>
      <ellipse cx="${f(mx + 4)}" cy="${f(my + 22)}" rx="46" ry="26" transform="rotate(${level >= 5 ? 68 : 56} ${f(mx + 4)} ${f(my + 22)})" fill="url(#${id}-gJawShadow)" opacity="${level >= 4 ? 0.84 : 0.64}"/>
    </g>
    <path d="${leftContour}" fill="none" stroke="${skinLine}" stroke-width="2.1" stroke-linecap="round" opacity="0.64"/>
  `;
}

function scalpCapSvg() {
  return `
    <path d="M 0 -224
      C 30 -218 60 -198 73 -162
      C 82 -134 85 -100 83 -70
      C 97 -82 106 -110 107 -146
      C 108 -198 94 -250 64 -272
      C 44 -286 22 -290 0 -288
      C -22 -290 -44 -286 -64 -272
      C -94 -250 -108 -198 -107 -146
      C -106 -110 -97 -82 -83 -70
      C -85 -100 -82 -134 -73 -162
      C -60 -198 -30 -218 0 -224 Z" fill="#120F18"/>
    <path d="M 0 -286 L 0 -224" fill="none" stroke="#08060C" stroke-width="2.8" stroke-linecap="round" opacity="0.72"/>
    <path d="M 22 -272 C 58 -250 82 -204 86 -144 M -22 -272 C -58 -250 -82 -204 -86 -144"
      fill="none" stroke="#30293B" stroke-width="2.4" stroke-linecap="round" opacity="0.28"/>
  `;
}

function gravityBackHairSvg(level, HL) {
  const [slX, slY] = HL(-96, -180);
  const [topX, topY] = HL(-18, -284);
  const [crX, crY] = HL(20, -284);
  const [srX, srY] = HL(92, -205);
  const [jawLX, jawLY] = HL(-76, -86);

  const farR = f(Math.max(crX + 18, srX + 26));
  const leftX = f(Math.min(jawLX + 4, slX - 18));
  const drop = level === 5 ? 430 : level === 4 ? 405 : 385;

  const body = `M ${leftX} ${f(jawLY + 10)}
    C ${f(leftX - 8)} ${f(slY + 25)} ${f(slX - 10)} ${f(slY - 6)} ${slX} ${slY}
    C ${f((slX + topX) * 0.5)} ${f(Math.min(slY, topY) - 18)} ${f(topX - 8)} ${f(topY - 8)} ${topX} ${topY}
    C ${f(crX + 14)} ${f(crY - 4)} ${f(farR + 8)} ${f(crY + 42)} ${farR} ${f(crY + 118)}
    C ${f(farR + 5)} ${f(crY + 225)} ${f(farR - 4)} ${f(drop - 110)} ${f(farR - 10)} ${f(drop - 14)}
    C ${f(farR - 15)} ${f(drop + 26)} ${f(farR - 22)} ${f(drop + 48)} ${f(farR - 27)} ${f(drop + 62)}
    C ${f(farR - 34)} ${f(drop + 32)} ${f(farR - 38)} ${f(drop - 10)} ${f(farR - 45)} ${f(drop - 38)}
    C ${f(farR - 54)} ${f(drop - 12)} ${f(farR - 60)} ${f(drop + 16)} ${f(farR - 72)} ${f(drop + 28)}
    C ${f(farR - 86)} ${f(drop + 12)} ${f(farR - 92)} ${f(drop - 24)} ${f(farR - 106)} ${f(drop - 48)}
    C ${f(farR - 118)} ${f(drop - 18)} ${f(farR - 130)} ${f(drop + 4)} ${f(farR - 142)} ${f(drop + 12)}
    C ${f(farR - 148)} ${f(drop - 24)} ${f(farR - 150)} ${f(drop - 68)} ${f(farR - 154)} ${f(drop - 104)}
    C ${f(leftX + 14)} ${f(drop - 135)} ${f(leftX - 4)} ${f(jawLY + 160)} ${leftX} ${f(jawLY + 10)} Z`;

  const tail1 = `M ${f(farR - 24)} ${f(drop - 75)}
    C ${f(farR - 18)} ${f(drop - 10)} ${f(farR - 26)} ${f(drop + 38)} ${f(farR - 36)} ${f(drop + 82)}
    C ${f(farR - 40)} ${f(drop + 36)} ${f(farR - 36)} ${f(drop - 14)} ${f(farR - 36)} ${f(drop - 75)} Z`;

  return `<path d="${body}" fill="#0D0A12"/><path d="${tail1}" fill="#0B0810"/>`;
}

function gravityFrontHairSvg(level, W) {
  const [crownTopX, crownTopY] = W(-22, -280);
  const [crownApexX, crownApexY] = W(16, -282);
  const [crownMidX, crownMidY] = W(62, -258);
  const [templeRX, templeRY] = W(86, -162);

  const col = "#120F18";
  const sheenCol = "#2F283C";
  const heavy = level >= 5;
  const dropY = heavy ? 748 : level === 4 ? 718 : 695;
  const outerX = f(Math.max(crownApexX + 6, crownMidX + 12));

  const waterfall = `M ${crownTopX} ${crownTopY}
    C ${f(crownApexX + 4)} ${f(crownApexY - 4)} ${f(outerX + 8)} ${f(crownApexY + 34)} ${outerX} ${f(crownMidY + 36)}
    C ${f(outerX + 4)} ${f(crownMidY + 150)} ${f(outerX - 1)} ${f(dropY - 140)} ${f(outerX - 8)} ${f(dropY - 18)}
    C ${f(outerX - 12)} ${f(dropY + 24)} ${f(outerX - 18)} ${f(dropY + 52)} ${f(outerX - 24)} ${f(dropY + 72)}
    C ${f(outerX - 29)} ${f(dropY + 34)} ${f(outerX - 30)} ${f(dropY - 12)} ${f(outerX - 35)} ${f(dropY - 52)}
    C ${f(outerX - 42)} ${f(dropY - 8)} ${f(outerX - 50)} ${f(dropY + 22)} ${f(outerX - 58)} ${f(dropY + 38)}
    C ${f(outerX - 66)} ${f(dropY + 14)} ${f(outerX - 70)} ${f(dropY - 26)} ${f(outerX - 76)} ${f(dropY - 76)}
    C ${f(outerX - 84)} ${f(dropY - 32)} ${f(outerX - 94)} ${f(dropY - 6)} ${f(outerX - 102)} ${f(dropY + 10)}
    C ${f(outerX - 108)} ${f(dropY - 28)} ${f(outerX - 106)} ${f(templeRY + 135)} ${f(templeRX - 6)} ${f(templeRY + 4)}
    C ${f(templeRX - 14)} ${f(templeRY - 44)} ${f(crownMidX - 28)} ${f(crownMidY - 10)} ${crownTopX} ${crownTopY} Z`;

  const waterfallSheen = `
    <path d="M ${f(crownApexX - 4)} ${f(crownApexY + 28)} C ${f(outerX - 10)} ${f(crownMidY + 120)} ${f(outerX - 14)} ${f(dropY - 140)} ${f(outerX - 20)} ${f(dropY - 20)}"
      fill="none" stroke="${sheenCol}" stroke-width="2.4" stroke-linecap="round" opacity="0.30"/>
    <path d="M ${f(crownMidX - 16)} ${f(crownMidY + 22)} C ${f(outerX - 48)} ${f(crownMidY + 150)} ${f(outerX - 54)} ${f(dropY - 130)} ${f(outerX - 60)} ${f(dropY - 35)}"
      fill="none" stroke="${sheenCol}" stroke-width="2.0" stroke-linecap="round" opacity="0.24"/>
  `;

  function ribbonLock(p0, p1, p2, p3, w0, op = 1) {
    const pts = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6, mt = 1 - t;
      const x = mt*mt*mt*p0[0] + 3*mt*mt*t*p1[0] + 3*mt*t*t*p2[0] + t*t*t*p3[0];
      const y = mt*mt*mt*p0[1] + 3*mt*mt*t*p1[1] + 3*mt*t*t*p2[1] + t*t*t*p3[1];
      const dx = 3*mt*mt*(p1[0]-p0[0]) + 6*mt*t*(p2[0]-p1[0]) + 3*t*t*(p3[0]-p2[0]);
      const dy = 3*mt*mt*(p1[1]-p0[1]) + 6*mt*t*(p2[1]-p1[1]) + 3*t*t*(p3[1]-p2[1]);
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const hw = w0 * 0.5 * Math.pow(1 - t, 1.15);
      pts.push({ x, y, lx: f(x + nx * hw), ly: f(y + ny * hw), rx: f(x - nx * hw), ry: f(y - ny * hw) });
    }
    const left = pts.map((p, i) => (i === 0 ? `M ${p.lx} ${p.ly}` : `L ${p.lx} ${p.ly}`)).join(" ");
    const right = pts.slice(0, -1).reverse().map((p) => `L ${p.rx} ${p.ry}`).join(" ");
    return `<path d="${left} ${right} Z" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  }

  const [v1X, v1Y] = W(14, -228);
  const [eyeRX, eyeRY] = W(40, -118);
  const veilLowerSide = ribbonLock(
    [v1X, v1Y],
    [f((v1X + eyeRX) * 0.5 + 14), f((v1Y + eyeRY) * 0.5 - 6)],
    [f(eyeRX + 16), f(eyeRY + 28)],
    [f(eyeRX + 24), f(eyeRY + (heavy ? 150 : 125))],
    heavy ? 26 : 20,
    0.96
  );

  const [v2X, v2Y] = W(58, -198);
  const veilOuter = ribbonLock(
    [v2X, v2Y],
    [f(v2X - 18), f(v2Y + 34)],
    [f(v2X - 24), f(v2Y + 95)],
    [f(v2X - 14), f(v2Y + (heavy ? 185 : 158))],
    heavy ? 18 : 14,
    0.94
  );

  const [v3X, v3Y] = W(-76, -172);
  const [cheekLX, cheekLY] = W(-74, -68);
  const upperTempleWisp = ribbonLock(
    [v3X, v3Y],
    [f((v3X + cheekLX) * 0.5 - 6), f((v3Y + cheekLY) * 0.5 - 10)],
    [f(cheekLX - 4), f(cheekLY + 28)],
    [f(cheekLX + 4), f(cheekLY + (heavy ? 105 : 88))],
    heavy ? 11 : 8.5,
    0.86
  );

  const px = f(outerX - 42), py = f(dropY - 165);
  const petals = `
    <ellipse cx="${px}" cy="${py}" rx="8.0" ry="4.2" transform="rotate(-22 ${px} ${py})" fill="#CFCCC1" stroke="#6E6D68" stroke-width="1.2" opacity="0.86"/>
    <ellipse cx="${f(px + 11)}" cy="${f(py + 18)}" rx="7.2" ry="3.8" transform="rotate(34 ${f(px + 11)} ${f(py + 18)})" fill="#C6C3B8" stroke="#6E6D68" stroke-width="1.2" opacity="0.82"/>
  `;

  return `<g class="dread-hair-front">${waterfall}${waterfallSheen}${veilLowerSide}${veilOuter}${upperTempleWisp}${petals}</g>`;
}

function bareFootSvg(skin, skinLine) {
  return `
    <ellipse cy="2" rx="22" ry="11" fill="#6F7180" opacity="0.40"/>
    <g transform="scale(0.88 1) translate(-351 -1190)">
      <path d="M 326 1188 L 376 1188 C 380 1205 386 1222 384 1239 C 382 1246 372 1249 360 1249 L 314 1249 C 304 1249 299 1244 301 1236 C 304 1220 315 1204 326 1188 Z" fill="${skin}" stroke="${skinLine}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M 318 1236 L 316 1248 M 332 1235 L 331 1248 M 346 1235 L 346 1248 M 360 1236 L 361 1248" fill="none" stroke="${skinLine}" stroke-width="1.9" stroke-linecap="round" opacity="0.72"/>
      <path d="M 328 1192 C 334 1210 340 1224 334 1234 L 306 1234 C 310 1218 318 1204 328 1192 Z" fill="#656B84" opacity="0.28"/>
      <path d="M 303 1243 Q 342 1252 382 1243" fill="none" stroke="#484C60" stroke-width="2.3" stroke-linecap="round" opacity="0.50"/>
    </g>
  `;
}

function hemStainsSvg(id, level) {
  const op = level === 5 ? 0.90 : 0.46;
  return `
    <g class="dread-hem-stains" opacity="${op}">
      <path d="M 258 1176 C 260 1120 264 1055 276 1030 C 288 1006 298 1068 314 1054 C 330 1040 338 996 354 1018 C 368 1036 382 1084 400 1066 C 418 1048 430 1008 446 1032 C 462 1056 476 1088 492 1060 C 508 1032 520 1016 534 1056 C 538 1098 540 1142 542 1176 C 500 1196 450 1184 400 1192 C 350 1184 300 1196 258 1176 Z" fill="url(#${id}-gHemWet)"/>
      <path d="M 342 1206 C 346 1152 354 1090 368 1076 C 384 1060 398 1106 416 1090 C 434 1074 448 1112 458 1206 C 428 1218 372 1218 342 1206 Z" fill="url(#${id}-gHemWet)" opacity="0.86"/>
    </g>
  `;
}

function faceHorrorOverlay(id, level) {
  if (level === 2) {
    return `
      <g class="dread-face-ep02" clip-path="url(#${id}-cpHead)">
        <ellipse cx="-40" cy="-106" rx="24" ry="10" fill="url(#${id}-gSocketOuter)" opacity="0.42"/>
        <ellipse cx="40" cy="-106" rx="24" ry="10" fill="url(#${id}-gSocketOuter)" opacity="0.42"/>
      </g>
    `;
  }

  const sockOp = level === 3 ? 0.88 : level === 4 ? 0.96 : 1.0;
  const cheekOp = level === 3 ? 0.65 : 0.88;

  const underLight = level === 5 ? `
    <g clip-path="url(#${id}-cpHead)">
      <ellipse cx="0" cy="-210" rx="108" ry="86" fill="url(#${id}-gForeheadSoft)"/>
      <ellipse cx="0" cy="4" rx="82" ry="44" fill="url(#${id}-gChinBounce)"/>
    </g>
  ` : "";

  return `
    <g class="dread-face-sockets" clip-path="url(#${id}-cpHead)">
      <ellipse cx="-40" cy="-114" rx="38" ry="28" fill="url(#${id}-gSocketOuter)" opacity="${sockOp}"/>
      <ellipse cx="40" cy="-114" rx="38" ry="28" fill="url(#${id}-gSocketOuter)" opacity="${sockOp}"/>
      <ellipse cx="-38" cy="-112" rx="27" ry="19" fill="url(#${id}-gSocketInner)" opacity="${f(sockOp * 0.82)}"/>
      <ellipse cx="38" cy="-112" rx="27" ry="19" fill="url(#${id}-gSocketInner)" opacity="${f(sockOp * 0.82)}"/>
      <ellipse cx="-62" cy="-58" rx="22" ry="34" transform="rotate(-16 -62 -58)" fill="url(#${id}-gCheekHollow)" opacity="${cheekOp}"/>
      <ellipse cx="62" cy="-58" rx="22" ry="34" transform="rotate(16 62 -58)" fill="url(#${id}-gCheekHollow)" opacity="${cheekOp}"/>
      <path d="M -13 -22 Q 0 -17 13 -22" fill="none" stroke="#363148" stroke-width="2.0" stroke-linecap="round" opacity="0.38"/>
    </g>
    ${underLight}
  `;
}

function heavyLidsOverlay(level) {
  const lidOp = level === 3 ? 0.56 : level === 4 ? 0.68 : 0.74;
  return `
    <g class="dread-heavy-lids">
      <path d="M -68 -124 C -54 -137 -24 -135 -13 -120" fill="none" stroke="#231D30" stroke-width="3.0" stroke-linecap="round" opacity="${lidOp}"/>
      <path d="M -65 -119 C -52 -129 -26 -128 -15 -116 C -26 -122 -52 -123 -65 -119 Z" fill="#181324" opacity="${f(lidOp * 0.85)}"/>
      <path d="M 68 -124 C 54 -137 24 -135 13 -120" fill="none" stroke="#231D30" stroke-width="3.0" stroke-linecap="round" opacity="${lidOp}"/>
      <path d="M 65 -119 C 52 -129 26 -128 15 -116 C 26 -122 52 -123 65 -119 Z" fill="#181324" opacity="${f(lidOp * 0.85)}"/>
    </g>
  `;
}

const SLACK_REST = "M -20 2 C -11 -2.5 11 -2.5 20 2 C 13 7.8 -13 7.8 -20 2 Z";
const SLACK_OPEN = "M -21 2 C -11 -3.2 11 -3.2 21 2 C 13 13.5 -13 13.5 -21 2 Z";

/** Filter generated GSAP lines on dread >= 3 so head fold, gravity hair, dead stare, and slack mouth stay intact */
function sanitizeDreadJs(js, id) {
  const dropRe = new RegExp(`"#${id}-(?:head|headb|eyea|eyeb|ira|irb|eca|ecb|ewa|ewb|ela|elb|eba|ebb|esa|esb|bra|brb|mt|mg|mp)"`);
  const mouthRe = new RegExp(`"#${id}-(?:mc|mf|ml)"`);
  return js
    .split("\n")
    .filter((line) => !dropRe.test(line))
    .map((line) => {
      if (!mouthRe.test(line)) return line;
      // Remap big cartoon talk-open mouth to subtle dark slack opening, and closed mouth to slack rest
      const isClosed = /C -?\d+(?:\.\d+)? [01] /.test(line) || /"d":"M -24 0/.test(line);
      return line.replace(/"d":"[^"]+"/, `"d":"${isClosed ? SLACK_REST : SLACK_OPEN}"`);
    })
    .join("\n");
}

function wrapDreadAct(origAct, id) {
  return function act(...args) {
    const ctrl = origAct.apply(this, args);
    const origJs = ctrl.js.bind(ctrl);
    ctrl.js = () => sanitizeDreadJs(origJs(), id);
    return ctrl;
  };
}

export function parseDread(d) {
  if (!d) return 0;
  if (typeof d === "number") return Math.max(0, Math.min(5, Math.round(d)));
  const m = String(d).match(/([1-5])/);
  return m ? Number(m[1]) : 0;
}

export function applyKaewDread(baseKaew, o = {}) {
  const level = parseDread(o.dread);
  if (level <= 1) return baseKaew(o);

  const { dread: _d, dreadMask = true, ...rest } = o;

  const palettes = {
    2: { skin: "#DCD4CD", shirt: "#EAE4D8", pants: "#CFC9BC", shoes: "#D0C8BA" },
    3: { skin: "#C2C1C8", shirt: "#DDDAD2", pants: "#C2BFC4", shoes: "#BEB9B2" },
    4: { skin: "#AEB3C0", shirt: "#C8C9CE", pants: "#AEB0B8", shoes: "#A4A6AE" },
    5: { skin: "#B2B8C4", shirt: "#CECCC6", pants: "#B3B2B0", shoes: "#ACA9A4" },
  };
  const colors = { ...palettes[level], ...(o.colors || {}) };

  const defaultExpr = level === 2 ? "smile" : "neutral";
  const defaultPose = level === 2 ? "tilt" : "tilt3";

  const m = baseKaew({
    ...rest,
    view: level >= 3 ? "front" : (rest.view || "front"),
    wet: level <= 2,
    pale: false,
    pose: o.pose || defaultPose,
    expression: o.expression || defaultExpr,
    colors,
  });

  const id = m.id;
  let s = m.svg;

  const defsAt = s.indexOf("<defs>");
  if (defsAt >= 0) {
    s = s.slice(0, defsAt + 6) + horrorDefs(id, level, colors.skin, dreadMask) + s.slice(defsAt + 6);
  }

  // ---- LEVEL 2: Uncanny almost-normal ----
  if (level === 2) {
    if (!o.pose || o.pose === "tilt") {
      s = setAttr(s, `${id}-head`, "transform", "translate(0 0) rotate(14)");
      s = setAttr(s, `${id}-headb`, "transform", "translate(0 0) rotate(14)");
    }

    s = s.replace('<g opacity="0.35"><ellipse cx="-51.26"', '<g opacity="0.05"><ellipse cx="-51.26"');
    s = s.replaceAll('fill="#FBF7F0"', 'fill="#ECEEF2"');
    s = s.replaceAll('r="12.6" fill="#2A1A18"', 'r="11.6" fill="#22171A"');
    s = s.replaceAll('r="3.65" fill="#fff"', 'r="1.8" fill="#E6EEF8" opacity="0.58"');
    s = s.replaceAll('r="1.8" fill="#fff" opacity=".6"', 'r="0.8" fill="#E6EEF8" opacity="0.25"');
    s = s.replaceAll('stroke="#A03C48"', 'stroke="#8A515B"');

    const faceG = span(s, `${id}-face`);
    if (faceG) {
      s = s.slice(0, faceG.openEnd) + faceHorrorOverlay(id, 2) + s.slice(faceG.openEnd);
    }

    s = inside(s, `${id}-head`, `<path d="M -78 -160 C -84 -112 -78 -62 -68 -18 M 78 -158 C 84 -110 78 -60 68 -16" fill="none" stroke="#15111A" stroke-width="2.6" stroke-linecap="round" opacity="0.68"/>`);

    return { ...m, svg: s };
  }

  // ---- LEVELS 3, 4, 5: Broken neck, continuous gravity hair, heavy-lidded dead stare, asymmetric body ----
  const headCfg = {
    3: { ang: 60, dx: 14, dy: 16, gaze: [-6.5, -1.8], lipStroke: "#5C5260", lipFill: "#1A121C", sclera: "#CFD4DE", irisR: 9.4 },
    4: { ang: 68, dx: 15, dy: 20, gaze: [-7.5, -2.0], lipStroke: "#4C4454", lipFill: "#140E18", sclera: "#C3C9D6", irisR: 8.8 },
    5: { ang: 76, dx: 16, dy: 24, gaze: [-8.2, -2.2], lipStroke: "#4A4252", lipFill: "#120C16", sclera: "#C1C7D6", irisR: 8.4 },
  }[level];

  const W = toWorldFn(headCfg.dx, headCfg.dy, headCfg.ang);
  const HL = toHeadbFn(headCfg.dx, headCfg.dy, headCfg.ang);
  const skinLine = level === 3 ? "#6A6A7A" : "#5B6073";
  const coolShade = level === 3 ? "#9595A6" : "#808699";

  const headSlice = s.slice(s.indexOf(`id="${id}-head"`), s.indexOf(`id="${id}-face"`));
  const warmStrokeM = headSlice.match(/stroke="(#[0-9a-fA-F]{6})"/);
  const warmShadeM = headSlice.match(/clip-path="url\(#[^)]+-cpHead\)"><path[^>]+fill="(#[0-9a-fA-F]{6})"/);
  if (warmStrokeM) s = s.replaceAll(`stroke="${warmStrokeM[1]}"`, `stroke="${skinLine}"`);
  if (warmShadeM) s = s.replaceAll(`fill="${warmShadeM[1]}"`, `fill="${coolShade}"`);

  s = setAttr(s, `${id}-head`, "transform", `translate(${headCfg.dx} ${headCfg.dy}) rotate(${headCfg.ang})`);
  s = setAttr(s, `${id}-headb`, "transform", "translate(0 0) rotate(0)");
  s = replaceInner(s, `${id}-headb`, gravityBackHairSvg(level, HL));

  const oldNeckRe = /<path d="M 367 256 L 433 256[^"]+" fill="[^"]+"\/><g clip-path="url\(#[^)]+-cpNeck\)">.*?<\/g>/;
  s = s.replace(oldNeckRe, brokenNeckSvg(id, level, colors.skin, skinLine, W));

  s = replaceInner(s, `${id}-hair`, scalpCapSvg());
  s = s.replace(/<ellipse cx="296" cy="322"[^/]+\/><ellipse cx="309" cy="339"[^/]+\/>/, "");
  s = inside(s, `${id}-v-head-front`, gravityFrontHairSvg(level, W));

  s = s.replace('<g opacity="0.35"><ellipse cx="-51.26"', '<g opacity="0"><ellipse cx="-51.26"');
  const faceG = span(s, `${id}-face`);
  if (faceG) {
    s = s.slice(0, faceG.openEnd) + faceHorrorOverlay(id, level) + s.slice(faceG.openEnd);
  }

  s = s.replaceAll('fill="#FBF7F0"', `fill="${headCfg.sclera}"`);
  s = s.replaceAll('r="12.6" fill="#2A1A18"', `r="${headCfg.irisR}" fill="#151018"`);
  s = s.replaceAll('r="6.68" fill="#130A09"', `r="${f(headCfg.irisR * 0.54)}" fill="#050308"`);
  s = s.replaceAll('r="3.65" fill="#fff"', `r="1.15" fill="#DCEBFC" opacity="${level === 5 ? 0.80 : 0.65}"`);
  s = s.replaceAll('r="1.8" fill="#fff" opacity=".6"', 'r="0" fill="#fff" opacity="0"');
  s = s.replaceAll('stroke="#5B3A36" stroke-width="13" opacity=".22"', 'stroke="#1B1528" stroke-width="16" opacity=".46"');
  s = setAttr(s, `${id}-eyea`, "transform", "scale(1 0.94)");
  s = setAttr(s, `${id}-eyeb`, "transform", "scale(1 0.94)");
  s = setAttr(s, `${id}-ira`, "transform", `translate(${headCfg.gaze[0]} ${headCfg.gaze[1]})`);
  s = setAttr(s, `${id}-irb`, "transform", `translate(${headCfg.gaze[0]} ${headCfg.gaze[1]})`);
  s = inside(s, `${id}-face`, heavyLidsOverlay(level));

  s = replaceInner(s, `${id}-mg`, "");
  s = replaceInner(s, `${id}-mt`, "");
  s = s.replace(new RegExp(`<path id="${id}-mc" d="[^"]+"`), `<path id="${id}-mc" d="${SLACK_REST}"`);
  s = s.replace(new RegExp(`<path id="${id}-mf" d="[^"]+" fill="#5A1C22"`), `<path id="${id}-mf" d="${SLACK_REST}" fill="${headCfg.lipFill}"`);
  s = s.replace(new RegExp(`<path id="${id}-ml" d="[^"]+" fill="none" stroke="#A03C48" stroke-width="5.4"`), `<path id="${id}-ml" d="${SLACK_REST}" fill="none" stroke="${headCfg.lipStroke}" stroke-width="2.1"`);
  s = s.replaceAll('stroke="#A03C48"', `stroke="${headCfg.lipStroke}"`);

  if (level === 3) {
    s = setAttr(s, `${id}-lift`, "transform", "translate(-2 2) rotate(2.6 400 710)");
    s = setAttr(s, `${id}-upb`, "transform", "translate(316 414) rotate(8.5) scale(1 1.03)");
    s = setAttr(s, `${id}-lob`, "transform", "translate(290 582) rotate(-3.5) scale(1 1.01)");
    s = setAttr(s, `${id}-hab`, "transform", "translate(298 732) rotate(-4)");
    s = dimFlowers(s, 0.22);
    s = inside(s, `${id}-v-legs-front`, hemStainsSvg(id, 3));
  }

  if (level === 4) {
    s = setAttr(s, `${id}-lift`, "transform", "translate(-4 4) rotate(3.8 400 710)");
    s = setAttr(s, `${id}-upb`, "transform", "translate(316 418) rotate(8) scale(1 1.05)");
    s = setAttr(s, `${id}-lob`, "transform", "translate(290 590) rotate(-3) scale(1 1.02)");
    s = setAttr(s, `${id}-hab`, "transform", "translate(298 744) rotate(-3)");
    s = stripFlowers(s);
    s = inside(s, `${id}-v-legs-front`, hemStainsSvg(id, 5));

    if (dreadMask) {
      const moveG = span(s, `${id}-move`);
      if (moveG) {
        const innerMove = s.slice(moveG.openEnd, moveG.closeAt);
        const revealed = `<g filter="url(#${id}-ep04dark)">${innerMove}</g><g mask="url(#${id}-ep04mask)" opacity="0.92">${innerMove.replaceAll(`id="${id}-`, `id="${id}-rev-`)}</g>`;
        s = s.slice(0, moveG.openEnd) + revealed + s.slice(moveG.closeAt);
      }
    }
  }

  if (level === 5) {
    s = setAttr(s, `${id}-lift`, "transform", "translate(-8 12) rotate(5.6 400 710)");

    s = setAttr(s, `${id}-upb`, "transform", "translate(312 426) rotate(6.0) scale(0.95 1.16)");
    s = setAttr(s, `${id}-lob`, "transform", "translate(292 612) rotate(-1.5) scale(0.95 1.16)");
    s = setAttr(s, `${id}-hab`, "transform", "translate(297 786) rotate(-4) scale(0.96 1.06)");

    s = setAttr(s, `${id}-upa`, "transform", "translate(320 402) rotate(13.5) scale(0.95 1.14)");
    s = setAttr(s, `${id}-loa`, "transform", "translate(276 582) rotate(-5.5) scale(0.95 1.15)");
    s = setAttr(s, `${id}-haa`, "transform", "translate(290 754) rotate(7) scale(0.96 1.06)");

    s = stripFlowers(s);
    s = inside(s, `${id}-v-legs-front`, hemStainsSvg(id, 5));

    s = setAttr(s, `${id}-ftb`, "transform", "translate(340 1196) rotate(7.5) scale(1 1)");
    s = replaceInner(s, `${id}-ftb`, bareFootSvg(colors.skin, skinLine));

    s = setAttr(s, `${id}-turn`, "filter", `url(#${id}-ep05cold)`);
  }

  return { ...m, svg: s, act: wrapDreadAct(m.act, id) };
}
