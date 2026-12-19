// Frame overlays for the 16:9 master: the channel watermark (§8.3) and the heavy vignette (§7.4).
import { esc } from "./util.mjs";

// Top right, ~2.6 % in from the right edge, cap tops at y≈96 and baseline at y≈119 (cap height ≈23 px),
// geometric Latin semi-bold at ~75 % white (#BDB9C5), on screen for the whole film. Use OUR channel name.
export function watermark({ text, id = "wm", right = 49, capTop = 96, size = 33, color = "#BDB9C5", font = "Poppins", weight = 600 } = {}) {
  // Poppins: ascent 1.05 em, descent 0.35 em, cap height ≈0.70 em → with line-height 1 the cap top sits 0.153 em below the box top
  const top = Math.round(capTop - 0.153 * size);
  const css = `#${id} { position: absolute; right: ${right}px; top: ${top}px; font: ${weight} ${size}px/1 ${font}, sans-serif; color: ${color}; letter-spacing: .5px; white-space: nowrap; }`;
  return { css, html: `<div id="${id}" data-layout-allow-occlusion>${esc(text)}</div>` };
}

// centre ≈2.5× brighter than the edges (source: centre ~115, edge ~45 on 0–255)
export const VIGNETTE_CSS = `.sk-vig { position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(ellipse 76% 80% at 50% 46%, rgba(4,0,6,0) 38%, rgba(4,0,6,.24) 68%, rgba(4,0,6,.5) 100%); }`;
