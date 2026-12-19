// Camera moves (style template §10.2 / §15.4).
// Every shot pushes in from 1.00 and the zoom resets at each cut:
//   scale(t) = 1 + rate × T × ease(t / T), rate 0.021 /s, ease power1.inOut
// The anchor sits on a third (default 62% 42%) so the frame drifts as it zooms.
// Accent shots of 1–1.5 s use a punch-in at 0.15 /s instead.
import { f1, f3 } from "./util.mjs";

export const PUSH_RATE = 0.021;
export const PUNCH_RATE = 0.15;

export function pushIn(sel, dur, { rate = PUSH_RATE, anchor = [62, 42], ease = "power1.inOut", at = 0 } = {}) {
  return `tl.fromTo("${sel}", { scale: 1, transformOrigin: "${anchor[0]}% ${anchor[1]}%" }, { scale: ${f3(1 + rate * dur)}, duration: ${f1(dur)}, ease: "${ease}" }, ${f1(at)});`;
}

export const punchIn = (sel, dur, o = {}) => pushIn(sel, dur, { rate: PUNCH_RATE, ...o });

// 11% of the source's shots pull out instead; same curve, reversed
export function pullOut(sel, dur, { rate = PUSH_RATE, anchor = [50, 45], ease = "power1.inOut", at = 0 } = {}) {
  return `tl.fromTo("${sel}", { scale: ${f3(1 + rate * dur)}, transformOrigin: "${anchor[0]}% ${anchor[1]}%" }, { scale: 1, duration: ${f1(dur)}, ease: "${ease}" }, ${f1(at)});`;
}
