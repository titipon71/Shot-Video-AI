// shared/hud-serial-kit/vignette-overlay.mjs
// Permanent Radial Dark Vignette (§7.1 & §15.4) placed above the camera scene (z-index 20)
// and below HUD cards (z-index 30) and single-line captions (z-index 40+).

export const VIGNETTE_CSS = `
.scene-vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 20;
}
.scene-vignette--normal {
  background: radial-gradient(
    ellipse 68% 64% at 50% 48%,
    rgba(13, 16, 20, 0.00) 34%,
    rgba(13, 16, 20, 0.56) 74%,
    rgba(13, 16, 20, 0.88) 100%
  );
}
.scene-vignette--dark_spot {
  background: radial-gradient(
    ellipse 48% 50% at 50% 45%,
    rgba(8, 11, 16, 0.00) 24%,
    rgba(8, 11, 16, 0.72) 66%,
    rgba(5, 8, 12, 0.94) 100%
  );
}
.scene-vignette--red_alert {
  background: radial-gradient(
    ellipse 66% 62% at 50% 48%,
    rgba(45, 10, 10, 0.05) 30%,
    rgba(58, 14, 14, 0.62) 72%,
    rgba(18, 5, 6, 0.90) 100%
  );
}
.scene-vignette--harsh_white {
  background: radial-gradient(
    ellipse 74% 70% at 50% 46%,
    rgba(13, 16, 20, 0.00) 42%,
    rgba(13, 16, 20, 0.38) 78%,
    rgba(13, 16, 20, 0.76) 100%
  );
}
`;

export function mapLightToVignette(lightMode = "dusk") {
  if (lightMode === "red_alert") return "red_alert";
  if (lightMode === "dark_spot" || lightMode === "dark_red_led") return "dark_spot";
  if (lightMode === "harsh_white") return "harsh_white";
  return "normal";
}

export function vignetteHtml(id, lightMode = "dusk") {
  const variant = mapLightToVignette(lightMode);
  return `<div id="${id}" class="scene-vignette scene-vignette--${variant}" data-layout-allow-occlusion data-layout-ignore></div>`;
}
