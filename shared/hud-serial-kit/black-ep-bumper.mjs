// shared/hud-serial-kit/black-ep-bumper.mjs
// Black Episode Bumper & End Card (§9.1 & §15.4):
// #05080F Obsidian background, 0.08 subtle scene silhouette, 5 centered typographic layers
// staggering in top-to-bottom 300ms apart after 0.55s dark hold.
import { esc, f1 } from "./util.mjs";

export const BUMPER_CSS = `
.hud-bumper {
  position: absolute;
  inset: 0;
  background: #05080F;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 45;
  font-family: "Kanit", sans-serif;
  text-align: center;
}
.hud-bumper-title {
  font-size: 72px;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: 0.01em;
  opacity: 0;
}
.hud-bumper-ep {
  margin-top: 12px;
  font-size: 35px;
  font-weight: 700;
  color: #EBC150;
  opacity: 0;
}
.hud-bumper-line {
  margin: 26px 0 24px;
  width: 290px;
  height: 2px;
  background: #2D333D;
  opacity: 0;
}
.hud-bumper-next {
  font-size: 30px;
  font-weight: 600;
  color: #E6E8EC;
  opacity: 0;
}
.hud-bumper-teaser {
  margin-top: 12px;
  font-size: 28px;
  font-weight: 400;
  font-style: italic;
  color: #A6AEBA;
  opacity: 0;
}
`;

export function blackEpBumper({
  id,
  titleWhite = "ดำดิ่ง",
  titleRed = "หนี้เลือด",
  epTitle = "EP.1 เที่ยวที่เธอบอกว่าอยู่บนฝั่ง",
  nextTitle = "ตอนต่อไป EP.2 แอร์ล็อกห้องเครื่อง",
  teaserItalic = "สี่ชีวิต หนึ่งห้องเหล็ก สองคนวางแผนฆ่า",
  at = 0,
}) {
  const html = `
<div id="${id}" class="hud-bumper" data-hold>
  <svg width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;inset:0;opacity:0.08;pointer-events:none" data-layout-ignore>
    <path d="M0 900 L420 770 L880 810 L1320 735 L1920 885 L1920 1080 L0 1080 Z" fill="#3A5478"/>
    <ellipse cx="940" cy="700" rx="340" ry="92" fill="#4F739E" transform="rotate(-7 940 700)"/>
    <rect x="860" y="590" width="140" height="44" rx="12" fill="#4F739E" transform="rotate(-7 940 700)"/>
    <circle cx="710" cy="680" r="10" fill="#FFD470"/>
    <circle cx="780" cy="672" r="10" fill="#FFD470"/>
    <circle cx="850" cy="664" r="10" fill="#FFD470"/>
  </svg>
  <div id="${id}-L1" class="hud-bumper-title">
    <span style="color:#FFFFFF">${esc(titleWhite)}</span>
    <span style="color:#E03330;margin-left:14px">${esc(titleRed)}</span>
  </div>
  <div id="${id}-L2" class="hud-bumper-ep">${esc(epTitle)}</div>
  <div id="${id}-L3" class="hud-bumper-line" data-layout-ignore></div>
  <div id="${id}-L4" class="hud-bumper-next">${esc(nextTitle)}</div>
  <div id="${id}-L5" class="hud-bumper-teaser">${esc(teaserItalic)}</div>
</div>`;

  const js = `
tl.fromTo(["#${id}-L1", "#${id}-L2", "#${id}-L3", "#${id}-L4", "#${id}-L5"],
  { opacity: 0, y: 10 },
  { opacity: 1, y: 0, duration: 0.34, stagger: 0.30, ease: "power2.out" },
  ${f1(at + 0.55)});`;

  return { html, js };
}
