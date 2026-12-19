// receipt-card: the in-world episode card (style template §9.1, ref_frames/11).
// A thermal-paper receipt prints out of an invisible slot (bottom edge first, uniform speed), "tears" off
// (drops ~62 px, swings 2–3°, settles in ~0.3 s), gets a red rubber stamp 0.8–1.0 s after printing, and
// leaves with a 2-frame fade (usually on the next cut). No sound on print or stamp; narration keeps going.
//
// Layout top → bottom: big loopless header · small spaced tagline · place + hours · dashes ·
// "ตอนที่ ……" + big episode number · bold episode title (1–2 lines) · dashes · queue/ticket no. …… day time ·
// item …… price · the optional name line "(ไม่บังคับ)" + a dotted writing line · barcode · thanks ·
// a round red stamp tilted at the lower right.
//
// Sizes are for a 1920×1080 master (≈507×663; the source band measured 380–382 × 496–499 at 1440).
// Fonts come from CSS variables the host composition defines:
//   --sk-head (loopless heavy: header, episode number), --sk-body (episode title), --sk-mono (small receipt text)
import { esc, f1, rng, FRAME } from "./util.mjs";

export const RECEIPT_TIMING = {
  printS: 1.4, // 1.3–1.6 s (ep 7 of the source: 0.8 s)
  tearAfterS: 0.42, // the tear comes 0.33–0.60 s after printing
  dropPx: 62, // 55–70 px
  wobbleDeg: 2.6, // 2–3°
  settleS: 0.32, // ~0.3 s
  restTiltDeg: 0.6, // measured rest tilt 0.6–0.85° (reads as upright)
  stampAfterS: 0.9, // 0.8–1.0 s after printing ends
  fadeS: 2 * FRAME, // 1–3 frames
};
// rest positions in the 1920×1080 master: 1 = centre-left (source eps 1, 2, 7, 8, 10), 2 = top-left (eps 4, 5, 6, 9)
export const RECEIPT_REST = { 1: { x: 84, y: 214 }, 2: { x: 109, y: 11 } };

const zigzag = (w, h, tooth = 9, step = 17) => {
  const n = Math.max(2, Math.round(w / step)), top = [], bot = [];
  for (let i = 0; i <= n; i++) top.push(`${f1((i * w) / n)}px ${i % 2 ? tooth : 0}px`);
  for (let i = n; i >= 0; i--) bot.push(`${f1((i * w) / n)}px ${f1(h - (i % 2 ? tooth : 0))}px`);
  return `polygon(${[...top, ...bot].join(", ")})`;
};

export function barcodeSvg(w, h, seed = 11, ink = "#2B2125") {
  const r = rng(seed);
  let x = 2, bars = "";
  while (x < w - 6) {
    const bw = 1 + Math.floor(r() * 4);
    if (r() > 0.38) bars += `<rect x="${x}" y="0" width="${bw}" height="${h}"/>`;
    x += bw + 1 + Math.floor(r() * 2.2);
  }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="${ink}">${bars}</svg>`;
}

const stampSvg = (lines, color) => `<svg width="140" height="140" viewBox="0 0 140 140">
  <circle cx="70" cy="70" r="62" fill="none" stroke="${color}" stroke-width="6"/>
  <circle cx="70" cy="70" r="53" fill="none" stroke="${color}" stroke-width="2.5"/>
  <text x="70" y="58" text-anchor="middle" style="font: 800 31px var(--sk-head)" fill="${color}">${esc(lines[0])}</text>
  <text x="70" y="104" text-anchor="middle" style="font: 800 46px var(--sk-head)" fill="${color}">${esc(lines[1] ?? "")}</text>
</svg>`;

export const RECEIPT_CSS = `
.sk-rc { position: absolute; overflow: hidden; opacity: 0; }
.sk-rc-paper { position: absolute; left: 0; top: 0; width: 100%; height: 100%; filter: drop-shadow(10px 13px 11px rgba(0,0,0,.52)); }
.sk-rc-sheet { position: absolute; inset: 0; display: flex; flex-direction: column; color: #2B2125; padding: 28px 30px 20px;
  background: repeating-linear-gradient(0deg, rgba(43,33,37,.03) 0 1px, transparent 1px 6px),
    linear-gradient(90deg, rgba(120,90,90,.10), rgba(0,0,0,0) 12%, rgba(0,0,0,0) 88%, rgba(120,90,90,.12)),
    linear-gradient(180deg, #F1E2DA 0%, #E8D7CE 45%, #E1CDC3 100%); }
.sk-rc-head { font: 800 92px/1 var(--sk-head); text-align: center; letter-spacing: 1px; margin-top: 8px; white-space: nowrap; }
.sk-rc-tag { font: 600 13px/1 var(--sk-mono); letter-spacing: 7px; text-align: center; margin-top: 9px; white-space: nowrap; }
.sk-rc-place { font: 500 15px/1.25 var(--sk-mono); text-align: center; margin-top: 6px; opacity: .88; white-space: nowrap; }
.sk-rc-dash { border-top: 2px dashed rgba(43,33,37,.5); margin: 13px 0 10px; }
.sk-rc-row { display: flex; align-items: baseline; font: 500 15px/1.35 var(--sk-mono); white-space: nowrap; }
.sk-rc-row i { flex: 1; border-bottom: 2px dotted rgba(43,33,37,.42); margin: 0 8px; position: relative; top: -4px; }
.sk-rc-ep { display: flex; align-items: flex-end; white-space: nowrap; }
.sk-rc-ep span { font: 600 19px/1.4 var(--sk-body); }
.sk-rc-ep i { flex: 1; border-bottom: 2px dotted rgba(43,33,37,.42); margin: 0 10px 12px; }
.sk-rc-ep b { font: 800 72px/.9 var(--sk-head); }
.sk-rc-title { font: 600 41px/1.14 var(--sk-body); margin-top: 2px; }
.sk-rc-name { font: 500 14px/1.3 var(--sk-mono); margin-top: 9px; white-space: nowrap; }
.sk-rc-line { border-bottom: 2px dotted rgba(43,33,37,.42); height: 24px; margin-right: 150px; }
.sk-rc-bar { margin-top: auto; display: flex; flex-direction: column; align-items: center; gap: 5px; }
.sk-rc-thanks { font: 500 14px/1.2 var(--sk-mono); }
.sk-rc-stampw { position: absolute; right: 22px; bottom: 88px; width: 140px; height: 140px; transform: rotate(-14deg); }
.sk-rc-stamp { width: 140px; height: 140px; opacity: 0; mix-blend-mode: multiply; }
.sk-rc.narrow .sk-rc-head { font-size: 60px; } .sk-rc.narrow .sk-rc-ep b { font-size: 54px; } .sk-rc.narrow .sk-rc-title { font-size: 30px; }
`;

/**
 * receiptCard(o) → { css, html, js(tIn, tOut, timing?) }
 * o: id, head, tagline, place, epLabel ("ตอนที่"), ep, title ("\n" for a second line), queue: [label, value],
 *    time, item: [name, price], nameLine, thanks, stamp: [line1, line2], rest (1|2), x/y (override), narrow,
 *    w/h (override), stampColor, seed
 */
export function receiptCard(o) {
  const c = { id: "rc", epLabel: "ตอนที่", thanks: "ขอบคุณครับ", rest: 1, narrow: false, stampColor: "#A04F43", seed: 7, ...o };
  const w = c.w ?? (c.narrow ? 330 : 507), h = c.h ?? 663;
  const pos = { ...RECEIPT_REST[c.rest], ...(c.x != null ? { x: c.x } : {}), ...(c.y != null ? { y: c.y } : {}) };
  const T = { ...RECEIPT_TIMING, ...(c.timing || {}) };
  const title = esc(c.title).replace(/\n/g, "<br>");
  // the box is the invisible print slot: it sits dropPx above the rest position until the tear
  const html = `<div class="sk-rc${c.narrow ? " narrow" : ""}" id="${c.id}" data-layout-allow-occlusion data-layout-allow-overflow style="left:${pos.x}px;top:${pos.y - T.dropPx}px;width:${w}px;height:${h}px">
  <div class="sk-rc-paper" id="${c.id}-paper"><div class="sk-rc-sheet" style="clip-path:${zigzag(w, h)}">
    <div class="sk-rc-head">${esc(c.head)}</div>
    ${c.tagline ? `<div class="sk-rc-tag">${esc(c.tagline)}</div>` : ""}
    ${c.place ? `<div class="sk-rc-place">${esc(c.place)}</div>` : ""}
    <div class="sk-rc-dash"></div>
    <div class="sk-rc-ep"><span>${esc(c.epLabel)}</span><i></i><b>${esc(c.ep)}</b></div>
    <div class="sk-rc-title">${title}</div>
    <div class="sk-rc-dash"></div>
    ${c.queue ? `<div class="sk-rc-row"><span>${esc(c.queue[0])} ${esc(c.queue[1])}</span><i></i><span>${esc(c.time ?? "")}</span></div>` : ""}
    ${c.item ? `<div class="sk-rc-row"><span>${esc(c.item[0])}</span><i></i><span>${esc(c.item[1])}</span></div>` : ""}
    ${c.nameLine ? `<div class="sk-rc-name">${esc(c.nameLine)}</div><div class="sk-rc-line"></div>` : ""}
    <div class="sk-rc-bar">${barcodeSvg(Math.round(w * 0.62), 50, c.seed)}<div class="sk-rc-thanks">${esc(c.thanks)}</div></div>
    ${c.stamp ? `<div class="sk-rc-stampw"><div class="sk-rc-stamp" id="${c.id}-stamp">${stampSvg(c.stamp, c.stampColor)}</div></div>` : ""}
  </div></div>
</div>`;
  const js = (tIn, tOut) => {
    const printed = tIn + T.printS, tear = printed + T.tearAfterS, sel = `#${c.id}`, paper = `#${c.id}-paper`;
    const lines = [
      `tl.set("${sel}", { opacity: 1 }, ${f1(tIn)});`,
      `tl.fromTo("${paper}", { y: ${-h} }, { y: 0, duration: ${f1(T.printS)}, ease: "none" }, ${f1(tIn)});`,
      `tl.set("${sel}", { overflow: "visible" }, ${f1(tear)});`,
      `tl.to("${paper}", { y: ${T.dropPx}, duration: 0.11, ease: "power2.in" }, ${f1(tear)});`,
      `tl.fromTo("${paper}", { rotation: 0, transformOrigin: "50% 0%" }, { keyframes: [{ rotation: ${T.wobbleDeg}, duration: ${f1(T.settleS * 0.34)}, ease: "sine.out" }, { rotation: ${f1(-T.wobbleDeg * 0.45)}, duration: ${f1(T.settleS * 0.33)}, ease: "sine.inOut" }, { rotation: ${T.restTiltDeg}, duration: ${f1(T.settleS * 0.33)}, ease: "sine.inOut" }] }, ${f1(tear + 0.04)});`,
    ];
    if (c.stamp) lines.push(`tl.fromTo("#${c.id}-stamp", { opacity: 0, scale: 1.35 }, { opacity: 0.82, scale: 1, duration: 0.1, ease: "power3.in" }, ${f1(printed + T.stampAfterS)});`);
    if (tOut != null) lines.push(`tl.to("${sel}", { opacity: 0, duration: ${f1(T.fadeS)}, ease: "none" }, ${f1(tOut - T.fadeS)});`);
    return lines.join("\n");
  };
  return { css: RECEIPT_CSS, html, js, rect: { x: pos.x, y: pos.y, w, h }, timing: T };
}
