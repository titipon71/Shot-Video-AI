// Jump scare ที่เปิดใช้เฉพาะช็อต/ตอนที่เรียก: ช่วงเงียบก่อนหลอก → ตัดภาพหน้าเต็มจอ 6–10 เฟรม พร้อมซูมเข้าหากล้อง
// → ภาพสั่น แฟลช แยกสี RGB และภาพฉีกแบบกลิตช์ → กลับเข้าฉากเดิม
// เวลาทั้งหมดเป็นวินาทีบนไทม์ไลน์ของไฟล์ที่ใส่ (overlay ทั้งตอนใช้เวลาสัมบูรณ์) และถูกปัดให้ตรงเฟรม
import { kaew } from "./people.mjs";

// ปัดลง ไม่ใช่ปัดขึ้น: เวลาของเฟรม 2180 คือ 72.6666… ถ้าเขียน 72.666667 ภาพจะขึ้นช้าไปหนึ่งเฟรม
const r3 = (n) => Math.floor(n * 1e6 + 1e-6) / 1e6;
const snap = (t, fps) => Math.round(t * fps) / fps;

/** หน้าแก้วแบบ tornGrin ระดับหลอนสูง หมุนให้ตั้งตรงและขยายเต็มจอ */
export function kaewTornGrinFace({ id = "jsk", scale = 6.8, x = 1080, y = 580, filter = "brightness(.84) saturate(.42) contrast(1.32)" } = {}) {
  const k = kaew({ id, view: "front", pose: "tilt3", pale: true, expression: "tornGrin", dread: 5 });
  // มุมเอียงจริงของหัวในระดับ dread 5 (76° + การเอียงลำตัว) และจุดกึ่งกลางใบหน้าในพิกัดของตัวละคร วัดจากภาพที่เรนเดอร์แล้ว
  const rot = -81.6, fx = 521, fy = 365;
  return '<g transform="translate(' + x + " " + y + ") rotate(" + rot + ") scale(" + scale + ") translate(" + (-fx) + " " + (-fy) + ')"><g style="filter:' + filter + '">' + k.svg + "</g></g>";
}

const FACES = { kaewTornGrin: kaewTornGrinFace };

function prefixIds(svg, pre) {
  return svg.replace(/id="([^"]+)"/g, 'id="' + pre + '$1"').replace(/url\(#([^)]+)\)/g, "url(#" + pre + "$1)").replace(/href="#([^"]+)"/g, 'href="#' + pre + '$1"');
}

/**
 * jumpScare(id, { at, build, frames, fps, intensity, face, flash, creep })
 *  at        เวลาของเฟรมแรกที่ภาพหลอกปรากฏ (ปัดเข้าเฟรม)
 *  build     ความยาวช่วงปูพื้นก่อนตัดภาพ (ค่าเริ่ม 0.8 วิ)
 *  frames    จำนวนเฟรมที่ภาพหลอกค้าง (6–10)
 *  intensity ตัวคูณความแรงของภาพสั่น/แยกสี/ฉีกภาพ
 *  face      ชื่อแบบหน้า ("kaewTornGrin") หรือฟังก์ชันคืน SVG ของหน้า
 *  flash     "white" | "red"
 * คืน { html, css, js, cues, timing } · cues = [["jumpscare", at, intensity]] ใส่ใน cues ของช็อตที่เวลาเริ่มตรงกับไทม์ไลน์นี้
 */
export function jumpScare(id, o = {}) {
  const fps = o.fps ?? 30;
  const at = snap(o.at, fps);
  const frames = Math.max(1, Math.round(o.frames ?? 8));
  const build = o.build ?? 0.8;
  const b0 = snap(at - build, fps);
  const end = snap(at + frames / fps, fps);
  const inten = o.intensity ?? 1;
  const flashFrames = Math.max(1, Math.min(2, o.flashFrames ?? 1));
  const flashColor = o.flash === "red" ? "#FF2A2A" : "#FFFFFF";
  const faceFn = typeof o.face === "function" ? o.face : FACES[o.face || "kaewTornGrin"];
  if (!faceFn) throw new Error("jumpScare: ไม่รู้จักแบบหน้า " + o.face);
  const face = faceFn({ id: id + "f", ...(o.faceOpts || {}) });

  const svgOpen = (pre, extra = "") => '<svg class="js-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080" preserveAspectRatio="xMidYMid slice"' + extra + ">" + prefixIds(face, pre) + "</svg>";

  // แถบฉีกภาพ: แผ่นหน้าเดิมที่ถูกตัดเป็นแถบแนวนอนแล้วเลื่อนซ้ายขวา
  const bands = [
    [150, 236, -1], [392, 446, 1], [520, 612, -1], [704, 748, 1], [836, 930, -1],
  ];
  const tears = bands.map(([y0, y1, dir], i) =>
    '<div class="js-tear" id="' + id + "-tear" + i + '" style="clip-path:inset(' + y0 + "px 0 " + (1080 - y1) + 'px 0)">' + svgOpen(id + "t" + i + "-") + "</div>"
  ).join("\n");

  const html = [
    '<div class="js-root" id="' + id + '">',
    '<div class="js-dark" id="' + id + '-dark"></div>',
    '<div class="js-hit" id="' + id + '-hit">',
    '<div class="js-shake" id="' + id + '-shake">',
    '<div class="js-punch" id="' + id + '-punch">',
    '<div class="js-ch js-cr" id="' + id + '-cr">' + svgOpen(id + "r-") + "</div>",
    '<div class="js-ch js-cb" id="' + id + '-cb">' + svgOpen(id + "b-") + "</div>",
    '<div class="js-ch js-base" id="' + id + '-base">' + svgOpen(id + "m-") + "</div>",
    tears,
    "</div></div>",
    '<div class="js-scan" id="' + id + '-scan"></div>',
    '<div class="js-flash" id="' + id + '-flash"></div>',
    "</div>",
    "</div>",
  ].join("\n");

  const css = `
.js-root { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.js-dark { position: absolute; inset: 0; opacity: 0; background: radial-gradient(ellipse 70% 70% at 50% 46%, rgba(0,0,0,.35) 0%, rgba(0,0,0,.92) 100%); }
.js-hit { position: absolute; inset: 0; opacity: 0; background: #010104; overflow: hidden; }
.js-shake, .js-punch { position: absolute; inset: 0; }
.js-svg { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; display: block; }
.js-ch { position: absolute; inset: 0; }
.js-cr { filter: url(#${id}-onlyR); mix-blend-mode: screen; }
.js-cb { filter: url(#${id}-onlyC); mix-blend-mode: screen; }
.js-tear { position: absolute; inset: 0; opacity: 0; }
.js-scan { position: absolute; inset: 0; opacity: 0; mix-blend-mode: overlay; background: repeating-linear-gradient(0deg, rgba(255,255,255,.10) 0 2px, rgba(0,0,0,.22) 2px 4px); }
.js-flash { position: absolute; inset: 0; opacity: 0; background: ${flashColor}; }
`;
  const defs = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<filter id="' + id + '-onlyR" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter>' +
    '<filter id="' + id + '-onlyC" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0"/></filter>' +
    "</defs></svg>";

  const F = 1 / fps;
  const L = [];
  const q = (s) => "#" + id + s;
  // เริ่มจากซ่อนทุกชั้น (ตั้งค่าที่เวลา 0 เพื่อให้เลื่อนไทม์ไลน์ไปตำแหน่งใดก็ได้ผลเหมือนกัน)
  L.push('tl.set("' + [q("-dark"), q("-hit"), q("-flash"), q("-scan"), ...bands.map((_, i) => q("-tear" + i))].join(", ") + '", { opacity: 0 }, 0);');

  // ช่วงปูพื้น: มืดลงเรื่อยๆ แบบเร่งตอนท้าย
  L.push('tl.fromTo("' + q("-dark") + '", { opacity: 0 }, { opacity: ' + r3(Math.min(0.92, 0.78 * inten)) + ', duration: ' + r3(at - b0) + ', ease: "power2.in", immediateRender: false }, ' + r3(b0) + ");");
  L.push('tl.set("' + q("-dark") + '", { opacity: 0 }, ' + r3(at) + ");");

  // ตัดภาพหลอก
  L.push('tl.set("' + q("-hit") + '", { opacity: 1 }, ' + r3(at) + ");");
  L.push('tl.set("' + q("-hit") + '", { opacity: 0 }, ' + r3(end) + ");");
  const punchFrom = r3(1 - 0.10 * inten), punchTo = r3(1 + 0.26 * inten);
  L.push('tl.fromTo("' + q("-punch") + '", { scale: ' + punchFrom + ', transformOrigin: "50% 48%" }, { scale: ' + punchTo + ', duration: ' + r3(end - at) + ', ease: "power2.in", immediateRender: false }, ' + r3(at) + ");");

  // แฟลช 1–2 เฟรมแรก
  L.push('tl.set("' + q("-flash") + '", { opacity: ' + 1 + ' }, ' + r3(at) + ");");
  if (flashFrames === 2) L.push('tl.set("' + q("-flash") + '", { opacity: 0.45 }, ' + r3(at + F) + ");");
  L.push('tl.set("' + q("-flash") + '", { opacity: 0 }, ' + r3(at + flashFrames * F) + ");");

  // ภาพสั่นแบบกระตุกทุกเฟรม
  const shake = [[-34, 18, -1.2], [30, -24, 1.0], [-22, -28, -0.8], [36, 14, 1.4], [-28, 26, -1.1], [18, -30, 0.7], [-32, 10, -1.3], [24, 22, 0.9], [-16, -18, -0.6], [12, 14, 0.5]];
  for (let i = 0; i < frames; i++) {
    const [dx, dy, dr] = shake[i % shake.length];
    const decay = 1 - 0.45 * (i / Math.max(1, frames - 1));
    L.push('tl.set("' + q("-shake") + '", { x: ' + r3(dx * inten * decay) + ", y: " + r3(dy * inten * decay) + ", rotation: " + r3(dr * inten * decay) + " }, " + r3(at + i * F) + ");");
  }
  L.push('tl.set("' + q("-shake") + '", { x: 0, y: 0, rotation: 0 }, ' + r3(end) + ");");

  // แยกสี RGB: กว้างในเฟรมแรกแล้วลดลง
  const off = [26, 20, 14, 16, 9, 12, 7, 9, 6, 5];
  for (let i = 0; i < frames; i++) {
    const d = r3(off[i % off.length] * inten);
    L.push('tl.set("' + q("-cr") + '", { x: ' + -d + ", y: " + r3(d * 0.25) + " }, " + r3(at + i * F) + ");");
    L.push('tl.set("' + q("-cb") + '", { x: ' + d + ", y: " + r3(-d * 0.25) + " }, " + r3(at + i * F) + ");");
  }

  // ภาพฉีกแบบกลิตช์: แถบโผล่เป็นช่วงๆ คนละทิศ
  const tearPlan = [[0, 1, -120], [1, 2, 90], [2, 1, 150], [3, 2, -80], [4, 1, 110], [1, 3, -140], [3, 3, 70]];
  tearPlan.forEach(([b, atF, dx], j) => {
    if (atF >= frames || b >= bands.length) return;
    const dir = bands[b][2];
    L.push('tl.set("' + q("-tear" + b) + '", { opacity: 0.95, x: ' + r3(dx * dir * inten) + " }, " + r3(at + atF * F) + ");");
    L.push('tl.set("' + q("-tear" + b) + '", { opacity: 0, x: 0 }, ' + r3(at + (atF + 1) * F) + ");");
  });
  L.push('tl.set("' + q("-scan") + '", { opacity: 0.55 }, ' + r3(at + F) + ");");
  L.push('tl.set("' + q("-scan") + '", { opacity: 0.35 }, ' + r3(at + 3 * F) + ");");
  L.push('tl.set("' + q("-scan") + '", { opacity: 0 }, ' + r3(end) + ");");

  // กล้องค่อยๆ เคลื่อนเข้าในช่วงปูพื้น (ใส่ selector ของช็อตที่อยู่ใต้ overlay ได้)
  for (const c of o.creep || []) {
    const amt = r3((c.amount ?? 0.07) * inten);
    const origin = c.origin || "50% 45%";
    L.push('tl.fromTo("' + c.selector + '", { scale: 1, transformOrigin: "' + origin + '" }, { scale: ' + r3(1 + amt) + ', duration: ' + r3(at - b0) + ', ease: "power1.in", immediateRender: false }, ' + r3(b0) + ");");
  }
  // ฉากหลังกลับมาแล้วยังสั่นค้างสั้นๆ
  if (o.settle) {
    const sel = o.settle.selector;
    const n = o.settle.frames ?? 5;
    const amp = (o.settle.amount ?? 14) * inten;
    for (let i = 0; i < n; i++) {
      const k = 1 - i / n;
      const dx = (i % 2 ? 1 : -1) * amp * k, dy = (i % 3 === 0 ? -1 : 1) * amp * 0.6 * k;
      L.push('tl.set("' + sel + '", { x: ' + r3(dx) + ", y: " + r3(dy) + " }, " + r3(end + i * F) + ");");
    }
    L.push('tl.set("' + sel + '", { x: 0, y: 0 }, ' + r3(end + n * F) + ");");
  }

  return {
    html: defs + "\n" + html,
    css,
    js: L.join("\n"),
    cues: [["jumpscare", r3(at), inten]],
    timing: { buildStart: r3(b0), hit: r3(at), end: r3(end), frames },
  };
}
