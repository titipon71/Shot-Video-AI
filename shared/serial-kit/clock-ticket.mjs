// clock-ticket: the hanging time card (style template §9.3, ref_frames/12).
// An order ticket clipped to a silver rail: tiny header, dashes, the day in bold, then a big time.
// Story-time digits are black (#1E161C); the ritual counter ("03:00") is red (#C71E14).
// Enters with a 2–3 frame fade while it swings like a pendulum: −10° → +1.5° → rest within 0.6–0.75 s,
// holds 2.1–2.7 s, then fades (or leaves on the cut). Master size ≈331×247 at x≈93–139, y≈45–53.
// Fonts: --sk-type (header), --sk-looped (day line), --sk-digits (the time).
import { esc, f1, FRAME } from "./util.mjs";

export const CLOCK_TIMING = { swingS: 0.66, holdS: 2.4, fadeS: 2 * FRAME };
export const CLOCK_COLORS = { red: "#C71E14", black: "#1E161C" };

const zigBottom = (w, h, tooth = 8, step = 15) => {
  const n = Math.max(2, Math.round(w / step)), pts = ["0px 0px", `${w}px 0px`];
  for (let i = n; i >= 0; i--) pts.push(`${f1((i * w) / n)}px ${f1(h - (i % 2 ? tooth : 0))}px`);
  return `polygon(${pts.join(", ")})`;
};

export const CLOCK_CSS = `
.sk-ck { position: absolute; opacity: 0; }
.sk-ck-rail { position: absolute; left: 0; right: 0; top: 0; height: 13px; border-radius: 7px;
  background: linear-gradient(180deg, #ECEBEF 0%, #D9D7DC 40%, #A9AAB1 100%); box-shadow: 0 4px 8px rgba(0,0,0,.45); }
.sk-ck-swing { position: absolute; top: 4px; }
.sk-ck-paper { position: absolute; left: 0; top: 0; filter: drop-shadow(7px 10px 9px rgba(0,0,0,.5)); }
.sk-ck-sheet { position: absolute; inset: 0; padding: 30px 18px 0; text-align: center; color: #2B2125;
  background: linear-gradient(180deg, #F1E3DC, #E9D9D1 55%, #E0CEC5); }
.sk-ck-head { font: 600 12px/1 var(--sk-type); letter-spacing: 4px; opacity: .8; white-space: nowrap; }
.sk-ck-dash { border-top: 2px dashed rgba(43,33,37,.45); margin: 9px 6px 8px; }
.sk-ck-day { font: 700 31px/1.25 var(--sk-looped); white-space: nowrap; }
.sk-ck-time { font: 700 92px/1 var(--sk-digits); letter-spacing: 2px; margin-top: 2px; white-space: nowrap; }
.sk-ck-clip { position: absolute; left: 50%; top: -9px; width: 38px; height: 34px; margin-left: -19px; border-radius: 6px 6px 9px 9px;
  background: linear-gradient(180deg, #F2F1F4, #B9BAC2 60%, #8E8F98); box-shadow: 0 3px 5px rgba(0,0,0,.4); }
`;

/**
 * clockTicket(o) → { css, html, js(t0, tOut?) }
 * o: id, header, day, time, digits ("red" | "black" | hex), x, y, w, h
 */
export function clockTicket(o) {
  const c = { id: "ck", header: "", digits: "black", x: 96, y: 46, w: 331, h: 247, ...o };
  const T = { ...CLOCK_TIMING, ...(c.timing || {}) };
  const ink = CLOCK_COLORS[c.digits] || c.digits;
  const railW = c.w + 64;
  const html = `<div class="sk-ck" id="${c.id}" data-layout-allow-occlusion data-layout-allow-overflow style="left:${c.x - 32}px;top:${c.y}px;width:${railW}px;height:${c.h + 6}px">
  <div class="sk-ck-swing" id="${c.id}-swing" style="left:32px;width:${c.w}px;height:${c.h}px">
    <div class="sk-ck-paper" style="width:${c.w}px;height:${c.h}px"><div class="sk-ck-sheet" style="clip-path:${zigBottom(c.w, c.h)}">
      ${c.header ? `<div class="sk-ck-head">${esc(c.header)}</div><div class="sk-ck-dash"></div>` : ""}
      <div class="sk-ck-day">${esc(c.day)}</div>
      <div class="sk-ck-time" style="color:${ink}">${esc(c.time)}</div>
    </div></div>
    <div class="sk-ck-clip"></div>
  </div>
  <div class="sk-ck-rail"></div>
</div>`;
  const js = (t0, tOut) => {
    const s = T.swingS;
    const out = [
      `tl.fromTo("#${c.id}", { opacity: 0 }, { opacity: 1, duration: ${f1(2.5 * FRAME)}, ease: "none" }, ${f1(t0)});`,
      `tl.fromTo("#${c.id}-swing", { rotation: -10, transformOrigin: "50% 0%" }, { keyframes: [{ rotation: 1.5, duration: ${f1(s * 0.5)}, ease: "power2.out" }, { rotation: -0.4, duration: ${f1(s * 0.27)}, ease: "sine.inOut" }, { rotation: 0, duration: ${f1(s * 0.23)}, ease: "sine.inOut" }] }, ${f1(t0)});`,
    ];
    const end = tOut ?? t0 + s + T.holdS;
    out.push(`tl.to("#${c.id}", { opacity: 0, duration: ${f1(T.fadeS)}, ease: "none" }, ${f1(end - T.fadeS)});`);
    return out.join("\n");
  };
  return { css: CLOCK_CSS, html, js, timing: T };
}
