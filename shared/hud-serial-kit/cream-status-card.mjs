// shared/hud-serial-kit/cream-status-card.mjs
// Cream Context / Status / Resource Card (§9.4):
// Supports blue / purple / green / red / gold dot colors and live counter flip (e.g. "199 → 200").
import { esc, f1, HUD_COLORS, posCss } from "./util.mjs";

export const STATUS_CARD_CSS = `
.hud-status-card {
  min-width: 340px;
  max-width: 540px;
}
.hud-status-val {
  font-size: 38px;
  font-weight: 800;
  line-height: 1.18;
  color: #1A1A1A;
  font-variant-numeric: tabular-nums;
}
.hud-status-val--red {
  color: #BC2A24;
}
`;

export function creamStatusCard({
  id,
  pos = "top_right",
  dotColor = "blue",
  badgeText = "",
  mainValue = "",
  subEn = "",
  at = 0,
  flipAt = 0.72,
  animate = true,
}) {
  const dotHex = HUD_COLORS.dot[dotColor] || HUD_COLORS.dot.blue;
  const borderHex = dotColor === "red" ? "#C42E28" : dotColor === "gold" ? "#D8A43C" : dotHex;
  const isRedVal = dotColor === "red";
  const hasArrowFlip = mainValue.includes("→");
  let valHtml = "";
  let flipJs = "";

  if (hasArrowFlip) {
    const [vFrom, vTo] = mainValue.split("→").map((s) => s.trim());
    valHtml = `
    <div style="position:relative;height:46px">
      <div id="${id}-v0" class="hud-status-val" style="position:absolute;left:0;top:0">${esc(vFrom)}</div>
      <div id="${id}-v1" class="hud-status-val" style="position:absolute;left:0;top:0;opacity:0;color:#1D5FBF">${esc(vTo)}</div>
    </div>`;
    flipJs = `
tl.to("#${id}-v0", { opacity: 0, y: -8, duration: 0.14, ease: "power2.in" }, ${f1(at + flipAt)});
tl.fromTo("#${id}-v1", { opacity: 0, y: 10, scale: 1.08 }, { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: "back.out(2)" }, ${f1(at + flipAt + 0.08)});`;
  } else {
    valHtml = `<div id="${id}-val" class="hud-status-val${isRedVal ? " hud-status-val--red" : ""}"${animate ? ' style="opacity:0"' : ""}>${esc(mainValue)}</div>`;
  }

  const html = `
<div id="${id}" class="cream-hud-card hud-status-card" style="${posCss(pos)} border-left-color:${borderHex};${animate ? "" : " opacity: 1;"}">
  <div class="cream-hud-pill">
    <span class="cream-hud-dot" style="background:${dotHex}"></span>
    <span>${esc(badgeText)}</span>
  </div>
  ${valHtml}
  <div id="${id}-en" class="cream-hud-en" data-layout-ignore${animate ? ' style="opacity:0"' : ""}>${esc(subEn)}</div>
</div>`;

  const innerTargets = hasArrowFlip ? `["#${id}-en"]` : `["#${id}-val", "#${id}-en"]`;
  const js = animate
    ? `
tl.fromTo("#${id}", { opacity: 0, scale: 0.96, y: 7 }, { opacity: 1, scale: 1, y: 0, duration: 0.24, ease: "power2.out" }, ${f1(at)});
tl.fromTo(${innerTargets}, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.20, stagger: 0.05, ease: "power1.out" }, ${f1(at + 0.16)});${flipJs}`
    : `tl.set(["#${id}", "#${id}-en"${hasArrowFlip ? "" : `, "#${id}-val"`}], { opacity: 1 }, ${f1(at)});`;

  return { html, js };
}
