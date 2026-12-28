// shared/hud-serial-kit/audio-waveform-card.mjs
// Animated Audio Waveform HUD Card, Incoming Call Banner, Porthole Peephole Mask,
// Sepia Flashback Frame, and Floating Onomatopoeia SFX (§9.7).
import { esc, f1, HUD_COLORS, posCss, rng } from "./util.mjs";

export const MISC_HUD_CSS = `
.hud-wave-bars {
  display: flex;
  align-items: center;
  gap: 5px;
  height: 38px;
  margin: 6px 0 8px;
}
.hud-wave-bar {
  width: 7px;
  height: 34px;
  border-radius: 99px;
  transform-origin: 50% 100%;
}
.hud-call-banner {
  position: absolute;
  right: 56px;
  top: 52px;
  background: #EAE4D6;
  border-left: 6px solid #22C55E;
  border-radius: 14px;
  padding: 14px 22px;
  box-shadow: 0 12px 26px rgba(0, 0, 0, 0.48);
  font-family: "Kanit", sans-serif;
  z-index: 30;
  display: flex;
  align-items: center;
  gap: 12px;
}
.hud-flashback-frame {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 26;
}
.hud-flashback-border {
  position: absolute;
  left: 150px;
  right: 150px;
  top: 64px;
  bottom: 175px;
  border: 10px solid #18181A;
  border-radius: 18px;
  box-shadow: 0 0 0 220px rgba(10, 10, 12, 0.82);
}
.hud-flashback-tag {
  position: absolute;
  left: 182px;
  bottom: 196px;
  background: rgba(24, 24, 26, 0.92);
  color: #EBC150;
  font-family: "Kanit", sans-serif;
  font-size: 23px;
  font-weight: 700;
  padding: 7px 18px;
  border-radius: 8px;
}
.hud-sfx-float {
  position: absolute;
  right: 170px;
  top: 230px;
  font-family: "Kanit", sans-serif;
  font-size: 54px;
  font-weight: 900;
  letter-spacing: 0.03em;
  -webkit-text-stroke: 4px #000000;
  paint-order: stroke fill;
  text-shadow: 0 6px 14px rgba(0, 0, 0, 0.7);
  z-index: 32;
  opacity: 0;
}
`;

export function audioWaveformCard({
  id,
  pos = "top_right",
  dotColor = "purple",
  badgeText = "♪ ริงโทนของริน",
  songTitle = "“คำสาบานทะเลดาว”",
  subEn = "RINGTONE · OUR WEDDING MUSIC BOX",
  at = 0,
  dur = 2.0,
  animate = true,
}) {
  const hex = HUD_COLORS.dot[dotColor] || "#974DC6";
  const r = rng(77);
  const barCount = 20;
  const barsHtml = Array.from({ length: barCount }, (_, i) => `<span id="${id}-b${i}" class="hud-wave-bar" style="background:${hex}"></span>`).join("");

  const html = `
<div id="${id}" class="cream-hud-card" style="${posCss(pos)} border-left-color:${hex}; min-width:440px;${animate ? "" : " opacity:1;"}">
  <div class="cream-hud-pill">
    <span class="cream-hud-dot" style="background:${hex}"></span>
    <span>${esc(badgeText)}</span>
  </div>
  <div class="hud-wave-bars" data-layout-ignore>${barsHtml}</div>
  <div style="font-size:27px;font-weight:700;color:#1A1A1A">${esc(songTitle)}</div>
  <div class="cream-hud-en" data-layout-ignore>${esc(subEn)}</div>
</div>`;

  const usable = Math.max(0.4, dur - 0.06);
  const barTweens = Array.from({ length: barCount }, (_, i) => {
    const lo = f1(0.22 + r() * 0.25);
    const hi = f1(0.65 + r() * 0.35);
    const targetD = 0.22 + r() * 0.20;
    const steps = Math.max(2, Math.floor(usable / targetD));
    const d = Math.floor((usable / steps) * 1000) / 1000;
    return `tl.fromTo("#${id}-b${i}", { scaleY: ${lo} }, { scaleY: ${hi}, duration: ${d}, yoyo: true, repeat: ${steps - 1}, ease: "sine.inOut" }, ${f1(at)});`;
  }).join("\n");

  const js = `
${animate ? `tl.fromTo("#${id}", { opacity: 0, scale: 0.96, y: 6 }, { opacity: 1, scale: 1, y: 0, duration: 0.22, ease: "power2.out" }, ${f1(at)});` : `tl.set("#${id}", { opacity: 1 }, ${f1(at)});`}
${barTweens}`;

  return { html, js };
}

export function callBanner({ id, caller = "สายจาก ภาค ♥ · 00:14", at = 0, animate = true }) {
  const html = `
<div id="${id}" class="hud-call-banner" style="${animate ? "opacity:0" : "opacity:1"}">
  <span class="cream-hud-dot" style="background:#16A34A;width:13px;height:13px"></span>
  <div>
    <div style="font-size:22px;font-weight:700;color:#1A1A1A">${esc(caller)}</div>
    <div style="font-size:14px;font-weight:600;color:#5C574F" data-layout-ignore>INCOMING VOICE CALL · CONNECTED</div>
  </div>
</div>`;
  const js = animate
    ? `tl.fromTo("#${id}", { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" }, ${f1(at)});`
    : `tl.set("#${id}", { opacity: 1 }, ${f1(at)});`;
  return { html, js };
}

export function flashbackFrame({ id, caption = "▶ งานแต่ง ภาค–ริน · 3 ปีก่อน", at = 0 }) {
  const html = `
<div id="${id}" class="hud-flashback-frame">
  <div class="hud-flashback-border"></div>
  <div class="hud-flashback-tag">${esc(caption)}</div>
</div>`;
  const js = `tl.fromTo("#${id}", { opacity: 0 }, { opacity: 1, duration: 0.20 }, ${f1(at)});`;
  return { html, js };
}

export function floatingSfx({ id, text = "ปัง!", color = "#FFFFFF", at = 0.12 }) {
  const html = `<div id="${id}" class="hud-sfx-float" style="color:${color}" data-layout-ignore>${esc(text)}</div>`;
  const js = `
tl.fromTo("#${id}", { opacity: 0, scale: 0.72, rotation: -6 }, { opacity: 1, scale: 1.06, rotation: -2, duration: 0.16, ease: "back.out(2.2)" }, ${f1(at)});
tl.to("#${id}", { opacity: 0, y: -12, duration: 0.25, ease: "power1.in" }, ${f1(at + 0.75)});`;
  return { html, js };
}

export function peepholeMask({ id }) {
  const html = `
<svg id="${id}" width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;inset:0;z-index:25;pointer-events:none" data-layout-ignore>
  <defs>
    <mask id="${id}-m">
      <rect width="1920" height="1080" fill="white"/>
      <circle cx="960" cy="485" r="415" fill="black"/>
    </mask>
  </defs>
  <rect width="1920" height="1080" fill="#04060A" mask="url(#${id}-m)"/>
  <circle cx="960" cy="485" r="418" fill="none" stroke="#2D3644" stroke-width="18"/>
  <circle cx="960" cy="485" r="408" fill="none" stroke="#5A687C" stroke-width="3" opacity="0.65"/>
</svg>`;
  return { html, js: "" };
}
