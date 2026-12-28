// shared/hud-serial-kit/tool-viewfinder.mjs
// Protagonist's Engineering Inspection Tablet Viewfinder & LCD Evidence Playback (§9.6).
import { esc, f1 } from "./util.mjs";

export const VIEWFINDER_CSS = `
.hud-vf {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 28;
  font-family: "JetBrains Mono", "Kanit", monospace;
}
.hud-vf-corner {
  position: absolute;
  width: 52px;
  height: 52px;
  border-color: rgba(255, 255, 255, 0.88);
  border-style: solid;
  border-width: 0;
}
.hud-vf-tl { left: 48px; top: 42px; border-left-width: 4px; border-top-width: 4px; }
.hud-vf-tr { right: 48px; top: 42px; border-right-width: 4px; border-top-width: 4px; }
.hud-vf-bl { left: 48px; bottom: 72px; border-left-width: 4px; border-bottom-width: 4px; }
.hud-vf-br { right: 48px; bottom: 72px; border-right-width: 4px; border-bottom-width: 4px; }
.hud-vf-meta-l {
  position: absolute;
  left: 72px;
  bottom: 178px;
  background: rgba(10, 16, 26, 0.76);
  color: #FFFFFF;
  font-size: 20px;
  font-weight: 700;
  padding: 6px 14px;
  border-radius: 8px;
  letter-spacing: 0.05em;
}
.hud-vf-meta-r {
  position: absolute;
  right: 72px;
  top: 58px;
  background: rgba(10, 16, 26, 0.80);
  color: #4ADE80;
  font-size: 22px;
  font-weight: 800;
  padding: 6px 16px;
  border-radius: 8px;
  letter-spacing: 0.05em;
}
.hud-vf-reticle {
  position: absolute;
  left: 870px;
  top: 430px;
  width: 180px;
  height: 130px;
  border: 2px dashed rgba(74, 222, 128, 0.78);
  border-radius: 8px;
}
.hud-vf-flash {
  position: absolute;
  inset: 0;
  background: #FFFFFF;
  opacity: 0;
  z-index: 35;
  pointer-events: none;
}
.hud-playback-bezel {
  position: absolute;
  left: 290px;
  top: 78px;
  width: 1340px;
  height: 760px;
  background: #1E2026;
  border: 6px solid #3C424E;
  border-radius: 24px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.75);
  overflow: hidden;
  z-index: 29;
  opacity: 0;
}
.hud-playback-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 62px;
  background: rgba(12, 15, 20, 0.94);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px;
  color: #FFFFFF;
  font-family: "JetBrains Mono", "Kanit", monospace;
  font-size: 22px;
  font-weight: 700;
}
`;

export function toolViewfinder({
  id,
  mode = "viewfinder",
  metaLeft = "HULL OK · 4.2 BAR",
  counterRight = "LOG #199",
  innerPlaybackSvg = "",
  flashAt = null,
  at = 0,
}) {
  if (mode === "playback") {
    const html = `
<div id="${id}" class="hud-playback-bezel">
  <div style="position:absolute;inset:0 0 62px 0;overflow:hidden">${innerPlaybackSvg}</div>
  <div class="hud-playback-bar">
    <span style="color:#EBC150">${esc(metaLeft)}</span>
    <span style="color:#FF6B66">${esc(counterRight)} · SAVED</span>
  </div>
</div>`;
    const js = `tl.fromTo("#${id}", { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.24, ease: "power2.out" }, ${f1(at)});`;
    return { html, js };
  }

  const isAlert = mode === "viewfinder_alert";
  const accent = isAlert ? "#FF5A54" : "#4ADE80";
  const html = `
<div id="${id}" class="hud-vf" data-layout-ignore>
  <div class="hud-vf-corner hud-vf-tl" style="border-color:${isAlert ? "#FF5A54" : "#FFFFFF"}"></div>
  <div class="hud-vf-corner hud-vf-tr" style="border-color:${isAlert ? "#FF5A54" : "#FFFFFF"}"></div>
  <div class="hud-vf-corner hud-vf-bl" style="border-color:${isAlert ? "#FF5A54" : "#FFFFFF"}"></div>
  <div class="hud-vf-corner hud-vf-br" style="border-color:${isAlert ? "#FF5A54" : "#FFFFFF"}"></div>
  <div id="${id}-ret" class="hud-vf-reticle" style="border-color:${accent}"></div>
  <div class="hud-vf-meta-l" style="color:${isAlert ? "#FFD2D0" : "#FFFFFF"}">${esc(metaLeft)}</div>
  <div class="hud-vf-meta-r" style="color:${accent}">● REC · ${esc(counterRight)}</div>
  <div id="${id}-fl" class="hud-vf-flash"></div>
</div>`;

  const flashTime = flashAt != null ? flashAt : isAlert ? 0.35 : 0.72;
  const js = `
tl.fromTo("#${id}-ret", { scale: 1.08, opacity: 0.5 }, { scale: 1, opacity: 1, duration: 0.25, ease: "power2.out" }, ${f1(at)});
tl.fromTo("#${id}-fl", { opacity: 0 }, { opacity: 0.85, duration: 0.04, yoyo: true, repeat: 1, ease: "none" }, ${f1(at + flashTime)});`;

  return { html, js };
}
