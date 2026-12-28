// shared/hud-serial-kit/camera.mjs
// Digital camera moves (§10.2 & §15.4):
//   push        : +2.8%/s (80% of shots)
//   strong_push : +11.0%/s (short shock reveals)
//   pull        : -2.0%/s (~14% of shots)
//   still       : very subtle 0.4% drift or static hold (~5% of shots)
import { f1, f3 } from "./util.mjs";

export const RATES = {
  push: 0.028,
  strong_push: 0.11,
  pull: -0.02,
  still: 0.0,
};

export function animateCameraJs(sel, dur, { mode = "push", origin = "50% 44%", at = 0 } = {}) {
  const rate = RATES[mode] ?? RATES.push;
  if (mode === "still" || rate === 0) {
    return `tl.set("${sel}", { scale: 1, transformOrigin: "${origin}" }, ${f1(at)});`;
  }
  const startScale = rate < 0 ? f3(1 + Math.abs(rate) * dur) : 1;
  const endScale = rate < 0 ? 1 : f3(1 + rate * dur);
  return `tl.fromTo("${sel}", { scale: ${startScale}, transformOrigin: "${origin}" }, { scale: ${endScale}, duration: ${f1(dur)}, ease: "none" }, ${f1(at)});`;
}
