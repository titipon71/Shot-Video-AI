// Opt-in front-view expression: kaew({ expression: "tornGrin", ... }).
// grinReveal: { at, duration } animates from the original face; otherwise the full grin is drawn.
const NL = "\n";
const f = (n) => Math.round(n * 100) / 100;
const lerp = (a, b, t) => a + (b - a) * t;

function span(svg, id) {
  const at = svg.indexOf(`<g id="${id}"`);
  if (at < 0) return null;
  return scan(svg, at);
}
function scan(svg, at) {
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
function wrap(svg, g, oldId, hidden) {
  if (!g) return svg;
  return svg.slice(0, g.at) + `<g id="${oldId}" opacity="${hidden ? 0 : 1}">` +
    svg.slice(g.at, g.end) + "</g>" + svg.slice(g.end);
}

function mouth(t) {
  const w = lerp(21, 56.5, t);
  const cy = lerp(-39.5, -63, t);
  const top = lerp(-39.2, -43.5, t);
  const bot = lerp(-36.8, -29.5, t);
  // Asymmetric right corner rises slightly higher.
  const ry = cy - 2 * t;
  const curve = (center, left, right) => {
    const a = (center - 0.125 * left - 0.125 * right) / 0.75;
    return a;
  };
  const ut = curve(top, cy, ry), lb = curve(bot, cy, ry);
  return `M ${f(-w)} ${f(cy)} C ${f(-w * .57)} ${f(ut - 3 * t)} ${f(w * .52)} ${f(ut + 3 * t)} ${f(w)} ${f(ry)} ` +
    `C ${f(w * .60)} ${f(lb - 1 * t)} ${f(-w * .55)} ${f(lb + 1 * t)} ${f(-w)} ${f(cy)} Z`;
}
// Keep the tooth band aligned with the upper lip throughout the reveal.
function teeth(t) {
  const w = lerp(21, 56.5, t);
  const cy = lerp(-39.5, -63, t);
  const top = lerp(-39.2, -43.5, t);
  const ry = cy - 2 * t;
  const a = (top - .125 * cy - .125 * ry) / .75;
  const th = lerp(0.5, 4.3, t);
  return `M ${f(-w)} ${f(cy)} C ${f(-w * .57)} ${f(a - 3*t)} ${f(w * .52)} ${f(a + 3*t)} ${f(w)} ${f(ry)} ` +
    `C ${f(w * .52)} ${f(a + 3*t + th)} ${f(-w * .57)} ${f(a - 3*t + th)} ${f(-w)} ${f(cy)} Z`;
}
function corners(t) {
  const w = lerp(21, 56.5, t);
  const cy = lerp(-39.5, -63, t);
  const ry = cy - 2 * t;
  return "M " + f(-w + 2) + " " + f(cy + 1) +
    " Q " + f(-w - 2 * t) + " " + f(cy - 3 * t) + " " + f(-w - 3.5 * t) + " " + f(cy - 11 * t) +
    " M " + f(w - 2) + " " + f(ry + 1) +
    " Q " + f(w + 2 * t) + " " + f(ry - 3 * t) + " " + f(w + 3.5 * t) + " " + f(ry - 11 * t);
}
function lowerLip(t) {
  const w = lerp(17, 51, t);
  const cy = lerp(-38, -57, t);
  const bot = lerp(-34, -25.8, t);
  const a = (bot - .25 * cy) / .75;
  return `M ${f(-w)} ${f(cy)} C ${f(-w*.55)} ${f(a)} ${f(w*.55)} ${f(a)} ${f(w)} ${f(cy - 1)}`;
}
function faceArt(id, level, t) {
  const dark = level >= 3 ? "#100C18" : "#21171F";
  const eye = (side) => {
    const x = side * 40;
    return `<g transform="translate(${x} -118) scale(${side} 1)">
      <ellipse cx="0" cy="2" rx="33" ry="22" fill="url(#${id}-grin-eyelid)"/>
      <path d="M -25 12 C -13 19 15 18 26 10 C 13 14 -13 15 -25 12 Z" fill="#211A30" opacity=".42"/>
      <path d="M -29 5 C -20 -14 17 -17 29 3 Q 28 5 26 4 C 15 -7 -15 -5 -27 6 Q -29 7 -29 5 Z" fill="${dark}" stroke="${dark}" stroke-width="1.1" stroke-linejoin="round"/>
    </g>`;
  };
  const toothLines = [-36, -23, -10, 3, 16, 29, 41].map((x) => {
    const y = -43.5 - 19.5 * Math.pow(Math.abs(x) / 56.5, 1.85);
    return `M ${x} ${f(y-3)} L ${f(x*1.025)} ${f(y+8)}`;
  }).join(" ");
  return `<defs>
      <linearGradient id="${id}-grin-fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#09070D"/><stop offset=".65" stop-color="#170D19"/><stop offset="1" stop-color="#2B1726"/>
      </linearGradient>
      <radialGradient id="${id}-grin-eyelid"><stop offset="0" stop-color="#B2B8C4" stop-opacity=".40"/><stop offset=".6" stop-color="#B2B8C4" stop-opacity=".24"/><stop offset="1" stop-color="#B2B8C4" stop-opacity="0"/></radialGradient>
      <clipPath id="${id}-grin-clip"><path id="${id}-grin-clip-path" d="${mouth(t)}"/></clipPath>
    </defs>
    <g id="${id}-grin-eyes" opacity="${t === 0 ? 0 : 1}">${eye(-1)}${eye(1)}</g>
    <g id="${id}-grin-mouth" opacity="${t === 0 ? 0 : 1}" clip-path="url(#${id}-cpHead)">
      <path id="${id}-grin-lip" d="${lowerLip(t)}" fill="none" stroke="#454052" stroke-width="2.2" stroke-linecap="round" opacity=".48"/>
      <path id="${id}-grin-shape" d="${mouth(t)}" fill="url(#${id}-grin-fill)" stroke="#211827" stroke-width="1.5" stroke-linejoin="round"/>
      <g clip-path="url(#${id}-grin-clip)">
        <path id="${id}-grin-teeth" d="${teeth(t)}" fill="#B4B1B3" opacity=".78"/>
        <path id="${id}-grin-tooth-lines" d="${toothLines}" fill="none" stroke="#292230" stroke-width="1.35" opacity="${t === 0 ? 0 : 1}"/>
      </g>
      <path id="${id}-grin-corners" d="${corners(t)}" fill="none" stroke="#17101D" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`;
}

function applyToFace(svg, id, level, t) {
  let s = svg;
  if (!span(s, id + "-face")) return { s, ok: false };
  let count = 0;
  const hide = (g, part) => {
    if (!g) return;
    s = wrap(s, g, id + "-grin-old-" + part + "-" + count++, t !== 0);
  };
  for (const name of ["eyea", "eyeb", "baga", "bagb"]) hide(span(s, id + "-" + name), "eyes");
  const mc = s.indexOf('<clipPath id="' + id + '-cpM"');
  if (mc >= 0) hide(scan(s, s.lastIndexOf("<g transform=", mc)), "mouth");
  const face = span(s, id + "-face");
  const lids = s.indexOf('<g class="dread-heavy-lids">', face.at);
  if (lids >= 0 && lids < face.closeAt) hide(scan(s, lids), "eyes");
  const chin = "<path d=\"M -13 -22 Q 0 -17 13 -22\" fill=\"none\" stroke=\"#363148\" stroke-width=\"2.0\" stroke-linecap=\"round\" opacity=\"0.38\"/>";
  const faceNow = span(s, id + "-face");
  const chinAt = s.indexOf(chin, faceNow.at);
  if (chinAt >= 0 && chinAt < faceNow.closeAt) {
    const name = id + "-grin-old-mouth-" + count++;
    s = s.slice(0, chinAt) + '<g id="' + name + '" opacity="' + (t !== 0 ? 0 : 1) + '">' + chin + '</g>' + s.slice(chinAt + chin.length);
  }
  const end = span(s, id + "-face").closeAt;
  s = s.slice(0, end) + faceArt(id, level, t) + s.slice(end);
  const old = [...s.matchAll(new RegExp('id="(' + id + '-grin-old-(eyes|mouth)-[0-9]+)"', "g"))]
    .map((m) => ({ id: m[1], part: m[2] }));
  return { s, ok: true, old };
}

export function applyTornGrin(makeKaew, o, level) {
  const { grinReveal = null, views: _views, ...rest } = o;
  const animated = grinReveal !== null && grinReveal !== false;
  // The torn grin is drawn on the front rig.
  const m = makeKaew({ ...rest, view: "front", expression: "neutral" });
  let s = m.svg;
  const applied = [];
  for (const id of [m.id, m.id + "-rev"]) {
    const out = applyToFace(s, id, level, animated ? 0 : 1);
    s = out.s;
    if (out.ok) applied.push({ id, old: out.old });
  }

  const grinJs = (tl = "tl") => {
    if (!animated) return "";
    const at = f(Math.max(0, Number(grinReveal.at ?? 0)));
    const duration = f(Math.max(0.01, Number(grinReveal.duration ?? 0.5)));
    const out = [];
    for (const { id, old } of applied) {
      const hide = (name, time) => out.push(tl + '.set("#' + name + '", { attr: { opacity: 0 } }, ' + f(time) + ");");
      const show = (name, time) => out.push(tl + '.set("#' + name + '", { attr: { opacity: 1 } }, ' + f(time) + ");");
      // Switch cleanly so the original and new features never overlap.
      for (const g of old) if (g.part === "mouth") hide(g.id, at);
      show(id + "-grin-mouth", at);
      const eyeAt = at + Math.min(0.12, duration * 0.25);
      for (const g of old) if (g.part === "eyes") hide(g.id, eyeAt);
      show(id + "-grin-eyes", eyeAt);
      const morph = (name, fn) => {
        const from = JSON.stringify({ attr: { d: fn(0) } });
        const to = JSON.stringify({ attr: { d: fn(1) }, duration, ease: "power2.inOut", immediateRender: false });
        out.push(tl + '.fromTo("#' + id + "-grin-" + name + '", ' + from + ", " + to + ", " + at + ");");
      };
      morph("shape", mouth);
      morph("clip-path", mouth);
      morph("teeth", teeth);
      morph("lip", lowerLip);
      morph("corners", corners);
      out.push(tl + '.fromTo("#' + id + "-grin-tooth-lines" + '", { attr: { opacity: 0 } }, { attr: { opacity: 1 }, duration: ' +
        f(duration * .5) + ', ease: "none", immediateRender: false }, ' + f(at + duration * .5) + ");");
    }
    return out.join(NL);
  };

  const act = function (...args) {
    const ctrl = m.act.apply(this, args);
    const origJs = ctrl.js.bind(ctrl);
    const tl = args[0]?.tl || "tl";
    ctrl.js = () => {
      const facial = new RegExp('"#' + m.id + '-(?:eyea|eyeb|ira|irb|eca|ecb|ewa|ewb|ela|elb|eba|ebb|esa|esb|baga|bagb|mc|mf|ml|mt|mg|mp)"');
      const kept = origJs().split(NL).filter((line) => !facial.test(line)).join(NL);
      return [kept, grinJs(tl)].filter(Boolean).join(NL);
    };
    return ctrl;
  };
  return { ...m, svg: s, act, grinJs };
}
