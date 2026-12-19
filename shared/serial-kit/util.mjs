// serial-kit shared helpers. Every component returns plain strings (HTML / CSS / GSAP timeline code),
// so a build script can drop them into any HyperFrames composition.

export const f1 = (n) => Math.round(n * 100) / 100; // timings and px, 2 decimals
export const f3 = (n) => Math.round(n * 1000) / 1000;
export const FRAME = 1 / 30;

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// seeded PRNG (mulberry32): the contract forbids unseeded Math.random()
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Thai-aware splitting: grapheme clusters keep a consonant with its vowel and tone marks
const GS = new Intl.Segmenter("th", { granularity: "grapheme" });
const WS = new Intl.Segmenter("th", { granularity: "word" });
export const graphemes = (s) => Array.from(GS.segment(s), (x) => x.segment);
export const words = (s) => Array.from(WS.segment(s), (x) => x.segment);

// "ตัวอักษร" as the style template measures it: code points without spaces
export const thaiLen = (s) => Array.from(String(s).replace(/\s+/g, "")).length;
