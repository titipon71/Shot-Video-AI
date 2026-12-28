// shared/hud-serial-kit/countdown-flowchart.mjs
// 3-Step Horizontal Flowchart + Live Ticking Digital Countdown + Alert News/Telemetry Ticker (§9.5).
import { esc, f1 } from "./util.mjs";

export const FLOWCHART_CSS = `
.hud-ticker-wrap {
  position: absolute;
  left: 60px;
  right: 60px;
  top: 56px;
  background: rgba(12, 18, 28, 0.94);
  border: 2px solid #C42E28;
  border-left: 10px solid #E03330;
  border-radius: 12px;
  padding: 16px 26px;
  z-index: 30;
  font-family: "Kanit", sans-serif;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6);
}
.hud-ticker-badge {
  display: inline-block;
  background: #C42E28;
  color: #FFFFFF;
  font-size: 18px;
  font-weight: 700;
  padding: 3px 12px;
  border-radius: 6px;
  margin-bottom: 6px;
}
.hud-ticker-head {
  color: #FFFFFF;
  font-family: "JetBrains Mono", "Kanit", monospace;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0.03em;
}
.hud-ticker-sub {
  color: #EBC150;
  font-size: 24px;
  font-weight: 600;
  margin-top: 4px;
}
.hud-flow-wrap {
  position: absolute;
  left: 110px;
  right: 110px;
  top: 250px;
  z-index: 30;
  font-family: "Kanit", sans-serif;
}
.hud-flow-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
}
.hud-flow-step {
  background: #EAE4D6;
  border-left: 6px solid #C42E28;
  border-radius: 14px;
  padding: 20px 28px;
  min-width: 390px;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.5);
  opacity: 0;
}
.hud-flow-num {
  display: inline-block;
  background: #232323;
  color: #FFFFFF;
  font-size: 18px;
  font-weight: 700;
  padding: 3px 12px;
  border-radius: 999px;
  margin-bottom: 8px;
}
.hud-flow-txt {
  font-size: 33px;
  font-weight: 800;
  color: #1A1A1A;
}
.hud-flow-arrow {
  font-size: 40px;
  font-weight: 900;
  color: #EBC150;
  opacity: 0;
}
.hud-timer-box {
  margin: 28px auto 0;
  width: 580px;
  background: #EAE4D6;
  border-left: 8px solid #C42E28;
  border-radius: 16px;
  padding: 20px 32px;
  text-align: center;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.55);
  opacity: 0;
}
.hud-timer-digits {
  font-family: "JetBrains Mono", monospace;
  font-size: 58px;
  font-weight: 800;
  color: #BC2A24;
  letter-spacing: 0.04em;
  font-variant-numeric: tabular-nums;
}
`;

export function alertTicker({ id, headline = "", sub = "", at = 0, animate = true }) {
  const html = `
<div id="${id}" class="hud-ticker-wrap" style="${animate ? "opacity:0" : "opacity:1"}">
  <div class="hud-ticker-badge">● SYSTEM EMERGENCY ALERT</div>
  <div class="hud-ticker-head">${esc(headline)}</div>
  <div class="hud-ticker-sub">${esc(sub)}</div>
</div>`;
  const js = animate
    ? `tl.fromTo("#${id}", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.24, ease: "power2.out" }, ${f1(at)});`
    : `tl.set("#${id}", { opacity: 1 }, ${f1(at)});`;
  return { html, js };
}

function decTimer(hhmmss, deltaSec) {
  const [h, m, s] = hhmmss.split(":").map(Number);
  const tot = Math.max(0, h * 3600 + m * 60 + s - deltaSec);
  const hh = String(Math.floor(tot / 3600)).padStart(2, "0");
  const mm = String(Math.floor((tot % 3600) / 60)).padStart(2, "0");
  const ss = String(tot % 60).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

export function countdownFlowchart({
  id,
  steps = ["เกินเพดาน 120 ม.", "โครงเหล็กบิด", "ยุบตัวใน 8 ชม."],
  timerStartHHMMSS = "07:59:58",
  sourceText = "HULL INTEGRITY & O2 RESERVE",
  at = 0,
  dur = 2.6,
  animate = true,
}) {
  const stepHtml = steps
    .map(
      (st, i) => `
    ${i > 0 ? `<div id="${id}-arr${i}" class="hud-flow-arrow" style="${animate ? "" : "opacity:1"}" data-layout-ignore>➜</div>` : ""}
    <div id="${id}-st${i}" class="hud-flow-step" style="${animate ? "" : "opacity:1"}">
      <div class="hud-flow-num">ขั้นที่ ${i + 1}</div>
      <div class="hud-flow-txt" style="${i === steps.length - 1 ? "color:#BC2A24" : ""}">${esc(st)}</div>
    </div>`
    )
    .join("");

  const ticks = Math.max(1, Math.min(4, Math.ceil(dur)));
  const tickLayers = Array.from({ length: ticks }, (_, k) => {
    const val = decTimer(timerStartHHMMSS, k);
    return `<div id="${id}-tk${k}" class="hud-timer-digits" style="${k === 0 ? "" : "position:absolute;left:0;right:0;top:0;opacity:0"}">${val}</div>`;
  }).join("");

  const html = `
<div id="${id}" class="hud-flow-wrap">
  <div class="hud-flow-row">${stepHtml}</div>
  <div id="${id}-tbox" class="hud-timer-box" style="${animate ? "" : "opacity:1"}">
    <div class="cream-hud-pill" style="margin-bottom:6px">
      <span class="cream-hud-dot" style="background:#E03330"></span>
      <span>เวลาออกซิเจน & โครงเรือที่เหลือ</span>
    </div>
    <div style="position:relative;height:72px">${tickLayers}</div>
    <div class="cream-hud-en" data-layout-ignore>${esc(sourceText)}</div>
  </div>
</div>`;

  const jsLines = [];
  if (animate) {
    steps.forEach((_, i) => {
      const t0 = f1(at + i * 0.22);
      if (i > 0) jsLines.push(`tl.fromTo("#${id}-arr${i}", { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.16 }, ${f1(t0 - 0.08)});`);
      jsLines.push(`tl.fromTo("#${id}-st${i}", { opacity: 0, y: 10, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: "power2.out" }, ${t0});`);
    });
    jsLines.push(`tl.fromTo("#${id}-tbox", { opacity: 0, y: 12, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.25, ease: "power2.out" }, ${f1(at + 0.35)});`);
  } else {
    jsLines.push(`tl.set("#${id}-tbox", { opacity: 1 }, ${f1(at)});`);
  }
  for (let k = 1; k < ticks; k++) {
    const tkAt = f1(at + k * 0.95);
    if (tkAt < at + dur - 0.05) {
      jsLines.push(`tl.set("#${id}-tk${k - 1}", { opacity: 0 }, ${tkAt}); tl.set("#${id}-tk${k}", { opacity: 1 }, ${tkAt});`);
    }
  }

  return { html, js: jsLines.join("\n") };
}
