// rule-sign: the rule-1 sign of the cold open (style template §9.4, ref_frames/16).
// A dark sign in the top-left corner; "กฎข้อ N" types out like a typewriter, then the rule itself types
// in red and a few letters start to drip (blood drips that lengthen for ~1 s).
// Source timing: the sign is typed over ~1.5 s (00:02.5–00:04.0) and stays until the cut.
// Fonts: --sk-type (the small typed label), --sk-looped (the red rule; looped Thai, bold).
import { esc, f1, graphemes, rng } from "./util.mjs";

export const RULE_SIGN_TIMING = { labelStepS: 0.05, gapS: 0.15, textStepS: 0.04, dripS: [0.8, 1.4] };

export const RULE_SIGN_CSS = `
.sk-rs { position: absolute; opacity: 0; border-radius: 10px; padding: 14px 28px 34px 26px; white-space: nowrap;
  background: linear-gradient(180deg, rgba(34,16,25,.93), rgba(16,7,13,.95)); border: 2px solid rgba(255,235,240,.07);
  box-shadow: 0 12px 28px rgba(0,0,0,.5), inset 0 0 34px rgba(0,0,0,.55); }
.sk-rs-label { font: 600 28px/1.2 var(--sk-type); color: #EDE3E6; letter-spacing: 3px; }
.sk-rs-text { font: 700 62px/1.18 var(--sk-looped); color: #E3302A; margin-top: 4px; text-shadow: 0 0 14px rgba(227,48,42,.4); }
.sk-rs .g { opacity: 0; position: relative; }
.sk-rs .drip { position: absolute; left: 38%; top: 82%; width: 5px; border-radius: 3px; background: linear-gradient(180deg, #E3302A, #A51C18); }
.sk-rs .drip::after { content: ""; position: absolute; left: -2.5px; bottom: -6px; width: 10px; height: 11px; border-radius: 50% 50% 50% 50% / 40% 40% 60% 60%; background: #B21F1A; }
`;

/**
 * ruleSign(o) → { css, html, js(t0) , end }
 * o: id, label ("กฎข้อ 1"), text (the rule), x, y, drips (count, default 3), seed
 * js(t0) returns timeline code; `end(t0)` gives the time the last letter lands.
 */
export function ruleSign(o) {
  const c = { id: "rs", label: "กฎข้อ 1", x: 96, y: 150, drips: 3, seed: 5, ...o };
  const T = { ...RULE_SIGN_TIMING, ...(c.timing || {}) };
  const lab = graphemes(c.label), txt = graphemes(c.text);
  const r = rng(c.seed);
  // drip under a few letters with a base glyph (skip leading vowels, marks-only clusters and spaces)
  const cand = txt.map((g, i) => (/[ก-ฮ]/.test(g) && !/[เแโใไ]/.test(g) ? i : -1)).filter((i) => i > 0);
  const dripAt = new Map();
  for (let k = 0; k < c.drips && cand.length; k++) {
    const i = cand.splice(Math.floor(r() * cand.length), 1)[0];
    dripAt.set(i, { len: Math.round(16 + r() * 34), d: T.dripS[0] + r() * (T.dripS[1] - T.dripS[0]) });
  }
  const span = (pre, g, i, drip) => `<span class="g" id="${c.id}-${pre}${i}">${g === " " ? "&nbsp;" : esc(g)}${drip ? `<i class="drip" id="${c.id}-d${i}" style="height:${drip.len}px"></i>` : ""}</span>`;
  const html = `<div class="sk-rs" id="${c.id}" data-layout-allow-occlusion style="left:${c.x}px;top:${c.y}px">
  <div class="sk-rs-label">${lab.map((g, i) => span("l", g, i)).join("")}</div>
  <div class="sk-rs-text">${txt.map((g, i) => span("t", g, i, dripAt.get(i))).join("")}</div>
</div>`;
  const tText = (t0) => t0 + 0.12 + lab.length * T.labelStepS + T.gapS;
  const js = (t0) => {
    const out = [`tl.fromTo("#${c.id}", { opacity: 0 }, { opacity: 1, duration: 0.1, ease: "none" }, ${f1(t0)});`];
    lab.forEach((_, i) => out.push(`tl.set("#${c.id}-l${i}", { opacity: 1 }, ${f1(t0 + 0.12 + i * T.labelStepS)});`));
    const t1 = tText(t0);
    txt.forEach((_, i) => out.push(`tl.set("#${c.id}-t${i}", { opacity: 1 }, ${f1(t1 + i * T.textStepS)});`));
    for (const [i, d] of dripAt) out.push(`tl.fromTo("#${c.id}-d${i}", { scaleY: 0, transformOrigin: "50% 0%" }, { scaleY: 1, duration: ${f1(d.d)}, ease: "power1.in" }, ${f1(t1 + i * T.textStepS + 0.15)});`);
    return out.join("\n");
  };
  return { css: RULE_SIGN_CSS, html, js, end: (t0) => tText(t0) + txt.length * T.textStepS };
}
