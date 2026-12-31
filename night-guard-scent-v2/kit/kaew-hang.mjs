// Long hair on a tilted Kaew hangs under gravity instead of staying locked to the head.
// Applied only when the front head starts tilted and dread is below 3, so upright shots
// and dread 3-5 / ep05 stay unchanged.
// The crown, bangs and the hair beside the face stay on the head. Below the jaw the
// front curtains and the back sheet bend until they fall roughly vertical.
// The bend is a counter-rotation around a pivot near the jaw, blended in by height,
// so the hair stays joined to the scalp and does not swing out past the shoulders.

const PIVOT_Y = 20;
const BLEND_START = 20;
const BLEND_END = 160;
const TILT_MIN = 6;

function span(svg, id) {
  const at = svg.indexOf(`<g id="${id}"`);
  if (at < 0) return null;
  const re = /<g[\s>]|<\/g>/g;
  re.lastIndex = at;
  let depth = 0, m;
  while ((m = re.exec(svg))) {
    depth += m[0] === "</g>" ? -1 : 1;
    if (!depth) return { at, close: m.index, end: m.index + 4 };
  }
  return null;
}

const TOK = /[MmCcLlQqZz]|-?\d*\.?\d+(?:e-?\d+)?/g;

function parsePath(d) {
  const toks = d.match(TOK) || [];
  let i = 0, cx = 0, cy = 0, sx = 0, sy = 0;
  const cmds = [];
  while (i < toks.length) {
    const c = toks[i++];
    if (c === "Z" || c === "z") { cmds.push({ t: "Z" }); cx = sx; cy = sy; continue; }
    const rel = c === c.toLowerCase();
    const C = c.toUpperCase();
    const n = { M: 2, L: 2, C: 6, Q: 4 }[C];
    let first = true;
    while (i < toks.length && !/[A-Za-z]/.test(toks[i])) {
      const nums = toks.slice(i, i + n).map(Number);
      i += n;
      const pts = [];
      for (let k = 0; k < n; k += 2) {
        let x = nums[k], y = nums[k + 1];
        if (rel) { x += cx; y += cy; }
        pts.push([x, y]);
      }
      cx = pts[pts.length - 1][0];
      cy = pts[pts.length - 1][1];
      if (C === "M" && first) { sx = cx; sy = cy; cmds.push({ t: "M", pts }); }
      else if (C === "M") cmds.push({ t: "L", pts });
      else cmds.push({ t: C, pts });
      first = false;
    }
  }
  return cmds;
}

function bez(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return [
    u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0],
    u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1],
  ];
}

function sample(cmds, n = 10) {
  const subs = [];
  let cur = null, pos = [0, 0], closed = false;
  const push = () => { if (cur) subs.push({ pts: cur, closed }); };
  for (const c of cmds) {
    if (c.t === "M") {
      push();
      cur = [c.pts[0]]; pos = c.pts[0]; closed = false;
    } else if (c.t === "L") {
      for (let k = 1; k <= 3; k++) {
        const t = k / 3;
        cur.push([pos[0] + (c.pts[0][0] - pos[0]) * t, pos[1] + (c.pts[0][1] - pos[1]) * t]);
      }
      pos = c.pts[0];
    } else if (c.t === "C") {
      for (let k = 1; k <= n; k++) cur.push(bez(pos, c.pts[0], c.pts[1], c.pts[2], k / n));
      pos = c.pts[2];
    } else if (c.t === "Q") {
      for (let k = 1; k <= n; k++) {
        const t = k / n, u = 1 - t;
        cur.push([
          u * u * pos[0] + 2 * u * t * c.pts[0][0] + t * t * c.pts[1][0],
          u * u * pos[1] + 2 * u * t * c.pts[0][1] + t * t * c.pts[1][1],
        ]);
      }
      pos = c.pts[1];
    } else if (c.t === "Z") closed = true;
  }
  push();
  return subs;
}

function rot(p, deg) {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
}

function smooth(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

function deformPoint(p, theta) {
  const w = smooth((p[1] - BLEND_START) / (BLEND_END - BLEND_START));
  const alpha = theta * (1 - w);
  const q = rot([p[0], p[1] - PIVOT_Y], alpha - theta);
  return [q[0], PIVOT_Y + q[1]];
}

const fmt = (v) => {
  const s = v.toFixed(2).replace(/\.?0+$/, "");
  return s === "-0" ? "0" : s;
};

function deformD(d, theta) {
  if (Math.abs(theta) < 0.05) return d;
  return sample(parsePath(d)).map(({ pts, closed }) => {
    const q = pts.map((p) => deformPoint(p, theta));
    return "M " + fmt(q[0][0]) + " " + fmt(q[0][1]) + " " + q.slice(1).map((p) => "L " + fmt(p[0]) + " " + fmt(p[1])).join(" ") + (closed ? " Z" : "");
  }).join(" ");
}

function easeFn(name) {
  const m = String(name || "power1.out");
  if (m === "none" || m === "linear") return (t) => t;
  if (m === "power2.inOut") return (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);
  if (m === "power1.inOut") return (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);
  if (m === "sine.inOut") return (t) => -(Math.cos(Math.PI * t) - 1) / 2;
  if (m === "power2.out") return (t) => 1 - (1 - t) ** 3;
  if (m === "power2.in") return (t) => t ** 3;
  if (m === "power1.out") return (t) => 1 - (1 - t) ** 2;
  return (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);
}

function headAngle(svg, id) {
  const m = svg.match(new RegExp(`<g id="${id}-head" transform="translate\\(([-\\d.]+) ([-\\d.]+)\\) rotate\\(([-\\d.]+)\\)"`));
  return m ? Number(m[3]) : 0;
}

function collectPaths(svg, gid, prefix) {
  const g = span(svg, gid);
  if (!g) return { svg, paths: [] };
  let seg = svg.slice(g.at, g.end);
  const paths = [];
  let k = 0;
  seg = seg.replace(/<path\b([^>]*?)\/?>/g, (all, attrs) => {
    const dm = attrs.match(/(?:^|\s)d="([^"]+)"/);
    if (!dm) return all;
    const id = `${prefix}${k++}`;
    paths.push({ id, d: dm[1] });
    const withId = /\sid="/.test(attrs) ? attrs : ` id="${id}"` + attrs;
    return all.replace(attrs, withId);
  });
  return { svg: svg.slice(0, g.at) + seg + svg.slice(g.end), paths };
}

function setPathD(svg, id, d) {
  const re = new RegExp(`<path id="${id}"([^>]*?)(?:\\s)?d="[^"]*"`);
  if (re.test(svg)) return svg.replace(re, (all) => all.replace(/\sd="[^"]*"/, ` d="${d}"`));
  const re2 = new RegExp(`<path([^>]*\\sid="${id}"[^>]*)>`);
  return svg.replace(re2, (all) => all.replace(/\sd="[^"]*"/, ` d="${d}"`));
}

function rewriteJs(js, id, paths, initial) {
  const headRe = new RegExp(`tl\\.(to|fromTo)\\("#${id}-head", ([\\s\\S]*?)\\);\\s*$`);
  const lines = js.split("\n");
  const extra = [];
  let angle = initial;
  for (const line of lines) {
    const m = line.match(new RegExp(`tl\\.to\\("#${id}-head", \\{ attr: \\{"transform":"translate\\(([-\\d.]+) ([-\\d.]+)\\) rotate\\(([-\\d.]+)\\)"\\}, duration: ([\\d.]+), ease: "([^"]+)" \\}, ([-\\d.]+)\\);`));
    if (!m) continue;
    const to = Number(m[3]);
    const dur = Number(m[4]);
    const ease = m[5];
    const at = Number(m[6]);
    const from = angle;
    angle = to;
    if (Math.abs(to - from) < 0.05) continue;
    const steps = 8;
    const ef = easeFn(ease);
    for (const p of paths) {
      const frames = [];
      for (let i = 1; i <= steps; i++) {
        const u = ef(i / steps);
        const th = from + (to - from) * u;
        frames.push(`{ attr: {"d":"${deformD(p.d, th)}"} }`);
      }
      extra.push(`tl.to("#${p.id}", { keyframes: [${frames.join(", ")}], duration: ${dur}, ease: "none" }, ${at});`);
    }
  }
  return extra.length ? js + "\n" + extra.join("\n") : js;
}

function applyHang(m, o) {
  const dread = o.dread;
  const level = !dread ? 0 : typeof dread === "number" ? dread : Number(String(dread).match(/([1-5])/)?.[1] || 0);
  if (level >= 3) return m;
  const id = m.id;
  let svg = m.svg;
  if (!span(svg, `${id}-hair`) || !span(svg, `${id}-headb`)) return m;
  const initial = headAngle(svg, id);
  if (Math.abs(initial) < TILT_MIN) return m;

  const front = collectPaths(svg, `${id}-hair`, `${id}-hangf`);
  svg = front.svg;
  const back = collectPaths(svg, `${id}-headb`, `${id}-hangb`);
  svg = back.svg;
  const paths = [...front.paths, ...back.paths];
  for (const p of paths) svg = setPathD(svg, p.id, deformD(p.d, initial));

  const origAct = m.act.bind(m);
  const act = (...args) => {
    const ctrl = origAct(...args);
    const origJs = ctrl.js.bind(ctrl);
    ctrl.js = () => rewriteJs(origJs(), id, paths, initial);
    return ctrl;
  };
  return { ...m, svg, act };
}

export function applyKaewHang(m, o = {}) {
  return applyHang(m, o);
}
