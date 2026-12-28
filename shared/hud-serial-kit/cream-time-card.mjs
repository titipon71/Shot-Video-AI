// shared/hud-serial-kit/cream-time-card.mjs
// Day & Time Stamp Card (§9.4):
// #EAE4D6 cream card, #D8A43C gold left bar & gold pill (#181818 dark bold text for high WCAG contrast),
// sun/moon/clock SVG icon + 44px Bold HH:MM + bottom progress bar.
import { esc, f1, posCss } from "./util.mjs";

export const TIME_CARD_CSS = `
.hud-time-card {
  min-width: 330px;
  border-left-color: #D8A43C;
  padding: 16px 24px 14px;
}
.hud-time-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}
.hud-time-pill {
  background: #E0AC40;
  color: #181818;
  font-size: 19px;
  font-weight: 700;
  padding: 3px 13px;
  border-radius: 999px;
}
.hud-time-en {
  font-family: "Inter", "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #5C574F;
}
.hud-time-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.hud-time-digits {
  font-family: "Kanit", sans-serif;
  font-size: 46px;
  font-weight: 800;
  line-height: 1.05;
  color: #181818;
  font-variant-numeric: tabular-nums;
}
.hud-time-track {
  margin-top: 10px;
  width: 100%;
  height: 5px;
  background: #D0C9B8;
  border-radius: 99px;
  overflow: hidden;
}
.hud-time-fill {
  height: 100%;
  background: #C99126;
  border-radius: 99px;
  transform-origin: 0% 50%;
}
`;

function iconSvg(kind) {
  if (kind === "clock") {
    return `<svg width="28" height="28" viewBox="0 0 28 28" data-layout-ignore><circle cx="14" cy="14" r="11" fill="none" stroke="#1F2738" stroke-width="2.6"/><path d="M14 8 L14 14 L18.5 16.5" fill="none" stroke="#1F2738" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  }
  if (kind === "sun_low") {
    return `<svg width="28" height="28" viewBox="0 0 28 28" data-layout-ignore><circle cx="14" cy="15" r="6.5" fill="#1F2738"/><path d="M4 22 H24" stroke="#1F2738" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  }
  return `<svg width="26" height="26" viewBox="0 0 26 26" data-layout-ignore><path d="M17.5 3.5 A9.5 9.5 0 1 0 22.5 18.5 A7.5 7.5 0 1 1 17.5 3.5 Z" fill="#1F2738"/></svg>`;
}

export function creamTimeCard({
  id,
  pos = "top_left",
  dayNo = "วันที่ 1",
  dayEn = "FRIDAY · DUSK",
  periodIcon = "moon",
  timeHHMM = "17:40",
  progress = 0.25,
  at = 0,
  animate = true,
}) {
  const pct = Math.max(8, Math.min(100, Math.round(progress * 100)));
  const html = `
<div id="${id}" class="cream-hud-card hud-time-card" style="${posCss(pos)}${animate ? "" : " opacity: 1;"}">
  <div class="hud-time-head">
    <span class="hud-time-pill">${esc(dayNo)}</span>
    <span class="hud-time-en" data-layout-ignore>${esc(dayEn)}</span>
  </div>
  <div id="${id}-row" class="hud-time-row"${animate ? ' style="opacity:0"' : ""}>
    ${iconSvg(periodIcon)}
    <span class="hud-time-digits">${esc(timeHHMM)}</span>
  </div>
  <div class="hud-time-track">
    <div id="${id}-bar" class="hud-time-fill" style="width:${pct}%"></div>
  </div>
</div>`;

  const js = animate
    ? `
tl.fromTo("#${id}", { opacity: 0, scale: 0.96, y: 6 }, { opacity: 1, scale: 1, y: 0, duration: 0.24, ease: "power2.out" }, ${f1(at)});
tl.fromTo("#${id}-row", { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.20, ease: "power1.out" }, ${f1(at + 0.16)});
tl.fromTo("#${id}-bar", { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: "power2.out" }, ${f1(at + 0.18)});`
    : `tl.set(["#${id}", "#${id}-row"], { opacity: 1 }, ${f1(at)});`;

  return { html, js };
}
