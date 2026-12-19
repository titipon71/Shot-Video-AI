// Burned-in captions for the 16:9 master (style template §8.3, §15.4).
// One caption = one breath phrase made from the SCRIPT (never from ASR), ~14 Thai characters, numbers already
// written as words, no keyword highlight, no karaoke. White bold looped Thai with a ~4 px black outer stroke and a
// soft grey shadow to the lower right, no box; one line centred on 88.5% of the frame height.
// Timing: in 0.09 s after the voice with a 2–3 frame fade (no scale), out on a hard cut, ~0.2 s gap between captions.
import { esc, f1, thaiLen, words, FRAME } from "./util.mjs";

export const CAPTION_SPEC = {
  topPct: 88.5, // centre line; glyphs span ~85.6–91.5 %
  sizePx: 53, // Noto Sans Thai Looped Bold: matches the width of the source caption in ref_frames/07 (consonants ≈31 px); re-measure if the font changes
  strokePx: 8, // drawn centred, so ~4 px shows outside the glyph (paint-order: stroke fill)
  lagS: 0.09,
  fadeS: 2.5 * FRAME,
  gapS: 0.2,
  maxChars: 16,
  holdAfterS: 0.35, // when a long pause follows, the caption leaves this long after the voice
  longPauseS: 1.2,
};

export const captionCss = (o = {}) => {
  const s = { ...CAPTION_SPEC, ...o };
  return `.cap { position: absolute; left: 50%; top: ${s.topPct}%; transform: translate(-50%, -50%); font: 700 ${s.sizePx}px/1.25 var(--sk-looped);
  color: #fff; white-space: nowrap; -webkit-text-stroke: ${s.strokePx}px #000; paint-order: stroke fill; text-shadow: 3px 4px 6px rgba(0,0,0,.55); opacity: 0; }`;
};

// split a script line into breath phrases of ≤ maxChars, preferring spaces, then Thai word boundaries
export function splitCaption(text, maxChars = CAPTION_SPEC.maxChars) {
  const total = thaiLen(text);
  if (total <= maxChars) return [text.trim()];
  const toks = [];
  for (const chunk of text.trim().split(/(\s+)/)) {
    if (!chunk) continue;
    if (/^\s+$/.test(chunk)) toks.push({ t: " ", space: true });
    else if (thaiLen(chunk) > maxChars) words(chunk).forEach((w) => toks.push({ t: w }));
    else toks.push({ t: chunk });
  }
  const n = Math.ceil(total / maxChars), target = total / n, out = [];
  let cur = "";
  for (const tk of toks) {
    const len = thaiLen(cur), add = thaiLen(tk.t);
    if (!tk.space && len >= target * 0.6 && len + add > target * 1.12 && out.length < n - 1) { out.push(cur.trim()); cur = ""; }
    cur += tk.t;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/**
 * captionCues(lines) → [{ text, on, off, line }]
 * lines: [{ text, start, end, captions? }] with voice times in seconds; phrase times inside a line are
 * proportional to their character counts (swap these for word timestamps once a voice exists).
 */
export function captionCues(lines, o = {}) {
  const s = { ...CAPTION_SPEC, ...o };
  const ph = [];
  lines.forEach((l, li) => {
    const parts = l.captions || splitCaption(l.text, s.maxChars);
    const tot = parts.reduce((a, p) => a + thaiLen(p), 0) || 1;
    let acc = 0;
    for (const p of parts) {
      const vs = l.start + ((l.end - l.start) * acc) / tot;
      acc += thaiLen(p);
      const ve = l.start + ((l.end - l.start) * acc) / tot;
      ph.push({ text: p, vs, ve, on: vs + s.lagS, line: li });
    }
  });
  ph.forEach((p, i) => {
    const nx = ph[i + 1];
    let off;
    if (!nx) off = p.ve + s.holdAfterS;
    else if (nx.line === p.line) off = nx.on; // same breath: swap straight away
    else if (nx.vs - p.ve < s.longPauseS) off = nx.on - s.gapS;
    else off = p.ve + s.holdAfterS;
    p.off = Math.max(off, p.on + 0.4);
  });
  return ph.map(({ text, on, off, line }) => ({ text, on: f1(on), off: f1(off), line }));
}

export function captionTrack(lines, o = {}) {
  const cues = captionCues(lines, o);
  const s = { ...CAPTION_SPEC, ...o };
  const html = cues.map((c, i) => `<div class="cap" id="cap${i}">${esc(c.text)}</div>`).join("\n");
  const js = cues.map((c, i) => `tl.fromTo("#cap${i}", { opacity: 0 }, { opacity: 1, duration: ${f1(s.fadeS)}, ease: "none" }, ${c.on}); tl.set("#cap${i}", { opacity: 0 }, ${c.off});`).join("\n");
  return { css: captionCss(o), html, js, cues };
}
