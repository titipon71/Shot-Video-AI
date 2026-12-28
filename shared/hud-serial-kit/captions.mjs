// shared/hud-serial-kit/captions.mjs
// Single-Line 100% Burned-in Subtitles (§8.3 & §15.4):
// Placed at y = 88.7% (y = 958px center on 1920x1080), full-width centered container (never clipped),
// Kanit Bold 46px, pure white #FFFFFF, thin 3.5px black outer stroke (paint-order: stroke fill), soft drop shadow.
import { esc, f1 } from "./util.mjs";

export const CAPTION_CSS = `
.cap-slot {
  position: absolute;
  left: 0;
  right: 0;
  top: 926px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  overflow: visible;
}
.cap-txt {
  font-family: "Kanit", sans-serif;
  font-weight: 700;
  font-size: 46px;
  line-height: 1.2;
  color: #FFFFFF;
  white-space: nowrap;
  -webkit-text-stroke: 4px #000000;
  paint-order: stroke fill;
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.65);
  opacity: 0;
}
`;

export function buildCaptionsComposition(captions, totalDur, fontCss) {
  const itemsHtml = [];
  const itemsJs = [];

  captions.forEach((c, idx) => {
    const next = captions[idx + 1];
    const on = f1(c.est_start_s);
    // Continuous single-line captions across spoken scenes (only ~5% blank time during the Black Episode Bumper, §8.3)
    const rawOff = f1(c.est_end_s + 0.45);
    const maxOff = next ? f1(next.est_start_s - 0.03) : f1(c.est_end_s + 0.25);
    const off = f1(Math.max(on + 0.28, Math.min(rawOff, maxOff)));

    itemsHtml.push(
      `      <div id="${c.id}" class="cap-slot"><span id="${c.id}-txt" class="cap-txt">${esc(c.caption_text)}</span></div>`
    );
    itemsJs.push(
      `    tl.fromTo("#${c.id}-txt", { opacity: 0 }, { opacity: 1, duration: 0.06, ease: "none" }, ${on}); tl.set("#${c.id}-txt", { opacity: 0 }, ${off});`
    );
  });

  return `<template>
  <style>
${fontCss}
#root { position: absolute; inset: 0; overflow: visible; background: transparent; }
${CAPTION_CSS}
  </style>
  <div data-hf-id="hf-captions" id="root" data-composition-id="captions" data-width="1920" data-height="1080" data-layout-allow-overflow>
    <div data-hf-id="hf-captions-track" id="captions-track" class="clip" data-start="0" data-duration="${f1(totalDur)}" data-track-index="1" style="position:absolute;inset:0">
${itemsHtml.join("\n")}
    </div>
  </div>
  <script>
  (() => {
    const tl = gsap.timeline({ paused: true });
${itemsJs.join("\n")}
    window.__timelines = window.__timelines || {};
    window.__timelines["captions"] = tl;
  })();
  </script>
</template>
`;
}
