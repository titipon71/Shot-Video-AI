// shared/hud-serial-kit/index.mjs
export * from "./util.mjs";
export * from "./camera.mjs";
export * from "./vignette-overlay.mjs";
export * from "./cream-rule-card.mjs";
export * from "./cream-time-card.mjs";
export * from "./cream-status-card.mjs";
export * from "./blueprint-map.mjs";
export * from "./countdown-flowchart.mjs";
export * from "./tool-viewfinder.mjs";
export * from "./audio-waveform-card.mjs";
export * from "./black-ep-bumper.mjs";
export * from "./captions.mjs";

import { BASE_HUD_CSS } from "./util.mjs";
import { VIGNETTE_CSS } from "./vignette-overlay.mjs";
import { RULE_CARD_CSS } from "./cream-rule-card.mjs";
import { TIME_CARD_CSS } from "./cream-time-card.mjs";
import { STATUS_CARD_CSS } from "./cream-status-card.mjs";
import { BLUEPRINT_CSS } from "./blueprint-map.mjs";
import { FLOWCHART_CSS } from "./countdown-flowchart.mjs";
import { VIEWFINDER_CSS } from "./tool-viewfinder.mjs";
import { MISC_HUD_CSS } from "./audio-waveform-card.mjs";
import { BUMPER_CSS } from "./black-ep-bumper.mjs";

export const ALL_HUD_CSS = [
  BASE_HUD_CSS,
  VIGNETTE_CSS,
  RULE_CARD_CSS,
  TIME_CARD_CSS,
  STATUS_CARD_CSS,
  BLUEPRINT_CSS,
  FLOWCHART_CSS,
  VIEWFINDER_CSS,
  MISC_HUD_CSS,
  BUMPER_CSS,
].join("\n");
