// จอกล้องวงจรปิดซ่า: เปิดใช้เฉพาะช็อตที่เรียก
// เกรน + เส้นสแกน + แถบสว่างเลื่อนลงตลอดเวลา · ช่วงสัญญาณเสียเป็นชุด (ภาพซ่าหนัก ภาพฉีกแนวนอน สัญญาณหลุด)
// และสลับภาพในจอระหว่าง "ไม่มีแก้ว" กับ "มีแก้วยืนอยู่ข้างหลัง" ตามจังหวะที่ถี่และนานขึ้นเรื่อยๆ
// เวลาทุกค่าเป็นวินาทีบนไทม์ไลน์ของตอน (สัมบูรณ์) แล้วแปลงเป็นเวลาในช็อตด้วย shotStart และปัดให้ตรงเฟรม

const FPS_DEFAULT = 30;
const snap = (t, fps) => Math.round(t * fps) / fps;
const r3 = (n) => Math.round(n * 1e6) / 1e6;
// สุ่มแบบกำหนดค่าได้ เพื่อให้ทุกครั้งที่ build ได้ผลเหมือนกัน
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/**
 * cctvStatic(id, { shotStart, fps, screen, bursts, shows, kaew, kaewOpacity, jitter, grain, band })
 *  screen   กรอบภาพในจอ [x, y, w, h] ในพิกัดของ svg ที่ใส่ (ค่าเริ่มกรอบจอ CCTV เต็มจอ)
 *  bursts   ช่วงสัญญาณเสีย [{ at, frames, loss }] · loss = จำนวนเฟรมที่สัญญาณหลุด (จอมืดมีแต่ซ่า) ท้ายช่วง
 *  shows    ช่วงที่เห็นแก้ว [{ at, frames }] (at/frames นับเป็นเฟรมก็ได้ถ้าใส่หน่วยวินาทีไม่ได้ ให้ใช้วินาที)
 *  kaew     selector ของกลุ่มแก้วในจอ (ค่าเริ่ม "#<id>-kref")
 *  jitter   selector ของภาพในจอที่จะเลื่อนแนวนอนตอนภาพฉีก (ไม่ใส่ = ไม่เลื่อน)
 * คืน { svg, js, bursts } · bursts = เวลาสัมบูรณ์ของช่วงสัญญาณเสีย ใช้ตั้งเสียงใน sound.json
 */
export function cctvStatic(id, o = {}) {
  const fps = o.fps ?? FPS_DEFAULT, F = 1 / fps;
  const s0 = o.shotStart ?? 0;
  const [sx, sy, sw, sh] = o.screen ?? [170, 44, 1580, 862];
  const kaew = o.kaew ?? "#" + id + "-kref";
  const kaewOn = o.kaewOpacity ?? 0.92;
  const grainOp = o.grain ?? 0.2;
  const local = (t) => r3(snap(t, fps) - s0);
  const R = rng(o.seed ?? 404);

  const defs = '<defs>' +
    '<filter id="' + id + '-csn" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85 0.95" numOctaves="1" seed="3" stitchTiles="stitch" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.80  0 0 0 0 0.95  0 0 0 0 0.86  2.6 0 0 0 -1.15"/></filter>' +
    '<filter id="' + id + '-cgr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.55 0.7" numOctaves="2" seed="7" stitchTiles="stitch" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.8  0 0 0 0 0.95  0 0 0 0 0.86  0 0 0 1.3 -0.3"/></filter>' +
    '<linearGradient id="' + id + '-cbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8FFEA" stop-opacity="0"/><stop offset="0.55" stop-color="#D8FFEA" stop-opacity="0.16"/><stop offset="0.8" stop-color="#F2FFF8" stop-opacity="0.26"/><stop offset="1" stop-color="#D8FFEA" stop-opacity="0"/></linearGradient>' +
    '<clipPath id="' + id + '-csc"><rect x="' + sx + '" y="' + sy + '" width="' + sw + '" height="' + sh + '"/></clipPath>' +
    '</defs>';

  // แถบภาพฉีก: แถบซ่าแนวนอนที่เลื่อนซ้ายขวา
  const tearYs = [0.12, 0.31, 0.47, 0.63, 0.81];
  const tears = tearYs.map((u, i) => {
    const h = Math.round(sh * (0.025 + 0.03 * ((i * 7) % 3) / 2));
    return '<rect id="' + id + '-cst' + i + '" x="' + (sx - 80) + '" y="' + r3(sy + sh * u) + '" width="' + (sw + 160) + '" height="' + h + '" filter="url(#' + id + '-csn)" opacity="0"/>';
  }).join("");

  const svg = '<g id="' + id + '-cs" pointer-events="none">' + defs +
    '<g clip-path="url(#' + id + '-csc)">' +
    '<rect id="' + id + '-cgrain" x="' + sx + '" y="' + sy + '" width="' + sw + '" height="' + sh + '" filter="url(#' + id + '-cgr)" opacity="' + grainOp + '" style="mix-blend-mode:screen"/>' +
    '<rect id="' + id + '-cband" x="' + sx + '" y="' + sy + '" width="' + sw + '" height="' + Math.round(sh * 0.16) + '" fill="url(#' + id + '-cbg)" opacity="' + (o.band ?? 0.9) + '" style="mix-blend-mode:screen"/>' +
    '<rect id="' + id + '-closs" x="' + sx + '" y="' + sy + '" width="' + sw + '" height="' + sh + '" fill="#030806" opacity="0"/>' +
    '<rect id="' + id + '-cgray" x="' + sx + '" y="' + sy + '" width="' + sw + '" height="' + sh + '" fill="#9DBCAA" opacity="0"/>' +
    '<rect id="' + id + '-csnow" x="' + (sx - 60) + '" y="' + (sy - 60) + '" width="' + (sw + 120) + '" height="' + (sh + 120) + '" filter="url(#' + id + '-csn)" opacity="0"/>' +
    tears +
    '</g></g>';

  const L = [];
  const q = (s) => "#" + id + s;
  const carried = (o.shows ?? []).some((s) => snap(s.at, fps) < s0 - 1e-6 && (s.hold || snap(s.at, fps) + Math.max(1, Math.round(s.frames ?? 2)) * F > s0 + 1e-6));
  L.push('tl.set("' + kaew + '", { opacity: ' + (carried ? kaewOn : 0) + ' }, 0);');
  L.push('tl.set("' + [q("-csnow"), q("-closs"), q("-cgray"), ...tearYs.map((_, i) => q("-cst" + i))].join(", ") + '", { opacity: 0 }, 0);');

  // เกรนขยับทุกเฟรม และแถบสว่างเลื่อนลงวนซ้ำ
  const dur = o.dur ?? 0;
  // ใส่เฉพาะเหตุการณ์ที่อยู่ในช็อตนี้ (เหตุการณ์ของช็อตก่อน/หลังถูกข้าม ไม่ปล่อยเวลาติดลบลงไทม์ไลน์)
  const inShot = (tl) => tl >= -1e-6 && tl < dur - 1e-6;
  const push = (line, tl) => { if (inShot(tl)) L.push(line); };
  const nFrames = Math.ceil(dur * fps);
  for (let f = 0; f < nFrames; f++) {
    L.push('tl.set("' + q("-cgrain") + '", { attr: { x: ' + r3(sx - R() * 40) + ', y: ' + r3(sy - R() * 40) + ' } }, ' + r3(f * F) + ");");
  }
  const period = o.bandPeriod ?? 2.2;
  for (let t = 0; t < dur; t += period) {
    L.push('tl.fromTo("' + q("-cband") + '", { y: ' + r3(-sh * 0.16) + ' }, { y: ' + sh + ', duration: ' + period + ', ease: "none", immediateRender: ' + (t === 0 ? "true" : "false") + ' }, ' + r3(t) + ");");
  }

  const burstsAbs = [];
  for (const b of o.bursts ?? []) {
    const at = snap(b.at, fps), n = Math.max(1, Math.round(b.frames ?? 3)), loss = Math.max(0, Math.round(b.loss ?? 0));
    burstsAbs.push({ at: r3(at), end: r3(at + n * F), frames: n });
    for (let i = 0; i < n; i++) {
      const t = local(at + i * F);
      const isLoss = i >= n - loss;
      const heavy = isLoss ? 0.95 : (i % 2 ? 0.5 : 0.72) * (b.strength ?? 1);
      push('tl.set("' + q("-csnow") + '", { opacity: ' + r3(Math.min(1, heavy)) + ', attr: { x: ' + r3(sx - 60 + (R() - 0.5) * 70) + ', y: ' + r3(sy - 60 + (R() - 0.5) * 70) + ' } }, ' + t + ");", t);
      push('tl.set("' + q("-closs") + '", { opacity: ' + (isLoss ? 0.7 : 0) + ' }, ' + t + ");", t);
      push('tl.set("' + q("-cgray") + '", { opacity: ' + (isLoss ? 0 : (i % 2 ? 0.16 : 0.26)) + ' }, ' + t + ");", t);
      tearYs.forEach((_, k) => {
        const on = R() < (isLoss ? 0.25 : 0.7);
        push('tl.set("' + q("-cst" + k) + '", { opacity: ' + (on ? r3(0.55 + R() * 0.4) : 0) + ', x: ' + r3((R() - 0.5) * 160) + ' }, ' + t + ");", t);
      });
      if (o.jitter) {
        const dx = isLoss ? 0 : r3((R() - 0.5) * 2 * (b.jitter ?? 26));
        push('tl.set("' + o.jitter + '", { x: ' + dx + ' }, ' + t + ");", t);
      }
    }
    const te = local(at + n * F);
    push('tl.set("' + [q("-csnow"), q("-closs"), q("-cgray"), ...tearYs.map((_, i) => q("-cst" + i))].join(", ") + '", { opacity: 0, x: 0 }, ' + te + ");", te);
    if (o.jitter) push('tl.set("' + o.jitter + '", { x: 0 }, ' + te + ");", te);
  }

  for (const s of o.shows ?? []) {
    const at = snap(s.at, fps), n = Math.max(1, Math.round(s.frames ?? 2));
    push('tl.set("' + kaew + '", { opacity: ' + (s.opacity ?? kaewOn) + ' }, ' + local(at) + ");", local(at));
    if (!s.hold) push('tl.set("' + kaew + '", { opacity: 0 }, ' + local(at + n * F) + ");", local(at + n * F));
  }

  return { svg, js: L.join("\n"), bursts: burstsAbs };
}
