// The series title for the 9:16 package (style template §8.2, ref_frames/10).
// White bold looped Thai, no outline, centred, glyphs spanning y≈444–498 (centre ≈24.5 % of 1920), ~496 px wide;
// pixel-identical from the first frame to the last. The title IS rule 1, so the hook stays on screen all film.
// titlePageHtml() writes a tiny HyperFrames page (1080×1920, transparent) that `hyperframes render --format
// png-sequence` turns into the PNG that pack-9x16.mjs lays over the black canvas.
import { esc } from "./util.mjs";

export function titlePageHtml({ title, fontFaceCss = "", family = "sans-serif", sizePx = 62, centerY = 471, dy = 0 }) { // 62 px = 36 px consonants in Noto Sans Thai Looped Bold
  return `<!doctype html>
<html lang="th">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      ${fontFaceCss}
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: transparent; }
      #title { position: absolute; left: 0; width: 1080px; top: ${centerY + dy}px; transform: translateY(-50%);
        text-align: center; color: #fff; font: 700 ${sizePx}px/1.3 ${family}; white-space: nowrap; }
    </style>
  </head>
  <body>
    <div data-hf-id="hf-main" id="root" data-composition-id="main" data-start="0" data-duration="0.2" data-width="1080" data-height="1920">
      <div data-hf-id="hf-title" id="title" class="clip" data-start="0" data-duration="0.2" data-track-index="1">${esc(title)}</div>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
}
