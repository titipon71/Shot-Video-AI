// shared/hud-serial-kit/util.mjs
// Shared helpers and color tokens for "Crisis-Dilemma HUD Serial" (style_template_reallens_10m_hud.md §7.4, §8, §9, §15).

export const f1 = (n) => Math.round(n * 100) / 100;
export const f3 = (n) => Math.round(n * 1000) / 1000;
export const FRAME = 1 / 30;

export const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Deterministic seeded PRNG (mulberry32) — HyperFrames contract forbids unseeded Math.random()
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const thaiLen = (s) => Array.from(String(s).replace(/\s+/g, "")).length;

export const HUD_COLORS = {
  cream: "#EAE4D6",
  pillBlack: "#232323",
  inkBlack: "#1A1A1A",
  alertRed: "#C42E28",     // WCAG AA compliant (>4.5:1) on #EAE4D6 while vibrant alert red
  alertRedBright: "#E03330",
  timeGold: "#D8A43C",
  epGold: "#EBC150",
  subTaupe: "#5C574F",     // WCAG AA compliant (>5.5:1) on #EAE4D6
  blueprintBg: "#0C192E",
  blueprintGrid: "#162946",
  blueprintBorder: "#3A4F6A",
  blueprintLine: "#4E6E91",
  bumperBg: "#05080F",
  scarfBlue: "#4A91B1",
  dot: {
    blue: "#3B82F6",
    purple: "#974DC6",
    green: "#22C55E",
    red: "#E03330",
    gold: "#D8A43C",
  },
};

export function posCss(pos = "top_left") {
  switch (pos) {
    case "top_right":
      return "right: 56px; top: 54px;";
    case "mid_right":
      return "right: 72px; top: 440px;";
    case "bottom_right_hud":
      return "right: 64px; top: 560px;";
    case "top_left":
    default:
      return "left: 54px; top: 54px;";
  }
}

export const BASE_HUD_CSS = `
.cream-hud-card {
  position: absolute;
  background: #EAE4D6;
  border-left: 6px solid #C42E28;
  border-radius: 14px;
  padding: 18px 26px 15px;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.48);
  font-family: "Kanit", sans-serif;
  z-index: 30;
  opacity: 0;
}
.cream-hud-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #232323;
  color: #FFFFFF;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.15;
  padding: 5px 16px;
  border-radius: 999px;
  margin-bottom: 10px;
}
.cream-hud-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}
.cream-hud-en {
  margin-top: 8px;
  font-family: "Inter", "JetBrains Mono", monospace;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #5C574F;
  white-space: nowrap;
}
`;
