// price-board: the world / menu board of the cold open (style template §9.4, ref_frames/07).
// A maroon chalkboard on a brick wall fills the frame: shop name, hours + place, dashes, five items with
// dotted leaders and prices, then the three rules in red, underlined, with a few drips. The shot pushes in slowly.
// Like the source, the rules sit at ~52–73 % of the height, leaving the caption line (88.5 %) clear.
// Built for a 1920×1080 frame; drop it inside the shot's camera wrapper so the push-in moves it.
// Fonts: --sk-looped (all board text), --sk-digits (prices).
import { esc, f1, rng } from "./util.mjs";

export const PRICE_BOARD_CSS = `
.sk-pb { position: absolute; left: 0; top: 0; width: 1920px; overflow: hidden; background: #160A0E; }
.sk-pb-wall, .sk-pb-fx { position: absolute; left: 0; top: 0; }
.sk-pb-board { position: absolute; left: 270px; top: -46px; width: 1380px; border-radius: 8px; overflow: hidden;
  background: radial-gradient(ellipse 74% 62% at 50% 36%, #8A2C33 0%, #66202A 46%, #3C1219 100%);
  box-shadow: 0 0 0 16px #2B1316, 0 0 0 21px #160809, 0 40px 80px rgba(0,0,0,.65); }
.sk-pb-in { position: absolute; left: 200px; right: 160px; top: 44px; color: #F2ECE7; }
.sk-pb-title { font: 700 94px/1.1 var(--sk-looped); text-align: center; text-shadow: 0 0 4px rgba(255,255,255,.35); white-space: nowrap; }
.sk-pb-sub { font: 500 40px/1.3 var(--sk-looped); text-align: center; opacity: .9; margin-top: 6px; white-space: nowrap; }
.sk-pb-dash { border-top: 3px dashed rgba(242,236,231,.48); margin: 18px 30px 14px; }
.sk-pb-row { display: flex; align-items: baseline; font: 600 44px/1.36 var(--sk-looped); white-space: nowrap; text-shadow: 0 0 3px rgba(255,255,255,.25); }
.sk-pb-row i { flex: 1; border-bottom: 4px dotted rgba(242,236,231,.36); margin: 0 24px; position: relative; top: -10px; }
.sk-pb-row b { font: 600 46px/1 var(--sk-digits); text-align: right; }
.sk-pb-rules { margin-top: 30px; margin-left: -40px; }
.sk-pb-rule { position: relative; display: table; font: 700 56px/1.42 var(--sk-looped); color: #EA3B34; white-space: nowrap;
  text-shadow: 0 0 12px rgba(234,59,52,.38); border-bottom: 3px solid rgba(234,59,52,.78); margin-bottom: 10px; }
.sk-pb-rule .drip { position: absolute; top: 100%; width: 4px; border-radius: 2px; background: linear-gradient(180deg, rgba(234,59,52,.9), rgba(160,28,24,.95)); }
`;

function bricks(w, h, seed) {
  const r = rng(seed); let s = "";
  for (let y = 0, row = 0; y < h; y += 46, row++) {
    for (let x = row % 2 ? -60 : 0; x < w; x += 120) {
      const v = Math.floor(30 + r() * 22);
      s += `<rect x="${x + 3}" y="${y + 3}" width="114" height="40" rx="4" fill="rgb(${v + 40},${Math.floor(v * 0.62)},${Math.floor(v * 0.66)})"/>`;
    }
  }
  return `<svg class="sk-pb-wall" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#140709"/>${s}</svg>`;
}

function chalk(w, h, seed) {
  const r = rng(seed); let s = "";
  for (let i = 0; i < 260; i++) s += `<circle cx="${f1(r() * w)}" cy="${f1(r() * h)}" r="${f1(0.8 + r() * 2.2)}" fill="#fff" opacity="${f1(0.03 + r() * 0.09)}"/>`;
  for (let i = 0; i < 9; i++) s += `<ellipse cx="${f1(r() * w)}" cy="${f1(r() * h)}" rx="${f1(120 + r() * 260)}" ry="${f1(30 + r() * 70)}" fill="#fff" opacity="${f1(0.015 + r() * 0.025)}" transform="rotate(${f1(-20 + r() * 40)})"/>`;
  return `<svg style="position:absolute;left:0;top:0" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
}

function bokeh(seed) {
  const r = rng(seed); let s = "";
  for (let i = 0; i < 14; i++) {
    const c = ["#FFD9C8", "#FF8A7A", "#E7B9FF", "#FFE2A8"][i % 4];
    s += `<circle cx="${f1(r() * 1920)}" cy="${f1(r() * 1080)}" r="${f1(50 + r() * 120)}" fill="${c}" opacity="${f1(0.05 + r() * 0.07)}"/>`;
  }
  return `<svg class="sk-pb-fx" width="1920" height="1080" viewBox="0 0 1920 1080">${s}</svg>`;
}

/**
 * priceBoard(o) → { css, html }
 * o: id, title, sub, items: [[name, price]…], rules: [text…] (red), seed,
 *    h: wall height (default 1080; make it taller when the shot scales the board up so the wall still fills the frame)
 */
export function priceBoard(o) {
  const c = { id: "pb", seed: 9, h: 1080, ...o };
  const r = rng(c.seed + 3);
  const rule = (t, k) => {
    const drips = [0, 1].map(() => `<i class="drip" style="left:${f1(12 + r() * 76)}%;height:${f1(14 + r() * 40)}px"></i>`).join("");
    return `<div class="sk-pb-rule" id="${c.id}-r${k}">${esc(t)}${k % 2 === 0 ? drips : drips.slice(0, drips.indexOf("</i>") + 4)}</div>`;
  };
  const bh = c.h + 110;
  const html = `<div class="sk-pb" id="${c.id}" style="height:${c.h}px">
  ${bricks(1920, c.h, c.seed)}
  <div class="sk-pb-board" style="height:${bh}px">${chalk(1380, bh, c.seed + 1)}
    <div class="sk-pb-in">
      <div class="sk-pb-title">${esc(c.title)}</div>
      ${c.sub ? `<div class="sk-pb-sub">${esc(c.sub)}</div>` : ""}
      <div class="sk-pb-dash"></div>
      ${c.items.map(([n, p]) => `<div class="sk-pb-row"><span>${esc(n)}</span><i></i><b>${esc(p)}</b></div>`).join("\n      ")}
      <div class="sk-pb-rules">${c.rules.map(rule).join("")}</div>
    </div>
  </div>
  ${bokeh(c.seed + 2)}
</div>`;
  return { css: PRICE_BOARD_CSS, html };
}
