# serial-kit

Reusable pieces for "Rule-Bound Serial Story" films, the long-form serial style written up in
[`real-len-style-v2/style_template_reallens_v2.md`](../../real-len-style-v2/style_template_reallens_v2.md) (§9 cards, §8 captions and 9:16 layout, §10 camera, §15 production).
Every component is a plain ES module that returns strings (HTML, CSS and GSAP timeline code), so any HyperFrames
build script can drop them into a composition. Timing defaults from the template are built in and can be overridden.
First used by [`reallens-v2-demo/`](../../reallens-v2-demo/) (see its `scripts/build-video.mjs`).

```js
import * as SK from "../../shared/serial-kit/index.mjs";
const card = SK.receiptCard({ id: "rc", head: "ซักรีด", tagline: "NO STAINS LEFT", place: "ซอยหลังตลาดสด · 02:00–04:00",
  ep: 1, title: "รอยที่ไม่ยอมออก", queue: ["ใบที่", "208"], time: "คืนวันอังคาร 02:13", item: ["1 × ซักอบ", "60"],
  nameLine: "รอยที่อยากให้หาย (ไม่บังคับ)", stamp: ["ตอน", "1"], rest: 1 });
// composition: <style>${card.css}</style> … ${card.html} … <script> ${card.js(0.57, 4.37)} </script>
```

## Components

| module | what | timing built in (style template) |
|---|---|---|
| `receipt-card.mjs` · `receiptCard()` | episode card as an in-world receipt: big loopless header, tagline, place + hours, "ตอนที่ …… N", episode title, queue/time, item/price, the "(ไม่บังคับ)" name line, barcode, thanks, round red stamp. Rest position 1 (centre-left) or 2 (top-left), narrow variant | prints out of an invisible slot in 1.4 s, tears 0.42 s later (drops 62 px, swings 2.6°, settles 0.3 s at 0.6°), stamp 0.9 s after printing, 2-frame fade out (§9.1) |
| `rule-sign.mjs` · `ruleSign()` | dark top-left sign: "กฎข้อ N" typed like a typewriter, then the rule in red with growing drips | ~1.2 s of typing per Thai grapheme cluster, drips 0.8–1.4 s (§9.4) |
| `clock-ticket.mjs` · `clockTicket()` | order ticket clipped to a silver rail: header, day, big time; red digits for the ritual counter, black for story time | 2–3 frame fade-in with a pendulum swing −10° → +1.5° → rest in 0.66 s, holds 2.4 s (§9.3) |
| `price-board.mjs` · `priceBoard()` | the world / menu board: maroon chalkboard on brick, name, hours, five items with dotted leaders, three red rules with drips | static; the shot's push-in moves it (§9.4) |
| `captions.mjs` · `captionTrack()`, `splitCaption()`, `captionCues()` | burned-in captions from the script: one breath phrase each, white bold looped Thai at 53 px, 8 px stroke drawn under the fill (~4 px shows), soft shadow, centred at 88.5 % height, no highlight | in +0.09 s after the voice with a 2.5-frame fade, hard cut out, ~0.2 s gaps (§8.3, §15.4) |
| `camera.mjs` · `pushIn()`, `punchIn()`, `pullOut()` | the per-shot camera | `1 + 0.021 × T × ease` (power1.inOut) from 1.00 at every cut, anchor on a third; punch-in 0.15 /s for 1–1.5 s accent shots (§10.2) |
| `overlay.mjs` · `watermark()`, `VIGNETTE_CSS` | channel watermark top right (cap top y≈96, cap height ≈23 px, #BDB9C5, geometric Latin semi-bold) and the heavy vignette | static (§8.3, §7.4) |
| `title-9x16.mjs` · `titlePageHtml()` | a 1080×1920 transparent HyperFrames page with the series title (rule 1) centred on y≈471, for rendering to PNG | static (§8.2) |
| `pack-9x16.mjs` | CLI + `pack9x16()`: black 1080×1920 canvas, master scaled to 1080×608 at y = 656, title PNG on top, x264 CRF 18 + AAC 192k 48 kHz | the ffmpeg command of §15.5 |

## Fonts

Components only reference CSS variables, so a project picks its files once:
`--sk-head` (loopless heavy: receipt header and numbers, e.g. Kanit), `--sk-body` (episode title), `--sk-mono` (small receipt
print), `--sk-type` (typed sign label), `--sk-looped` (looped Thai bold: captions, rule, board, title), `--sk-digits` (clock/prices).
The template asks for **Noto Sans Thai Looped Bold** for `--sk-looped`; `reallens-v2-demo/assets/fonts/NotoSansThaiLooped-VF.ttf`
(OFL, variable weight 100–900, from google/fonts, licence alongside) is the copy to reuse. Sizes calibrated with it: captions
53 px (same width as the source caption in `ref_frames/07`), 9:16 title 62 px (36 px consonants; the source's own title string
measures 491 px wide vs ~496 in the source).

## Not built yet (§15.2)

`news-card`, `live-ui`, `lab-report`, `magnifier-compare`, `id-file`, `police-tape`, `end-card` (the "จบ" receipt can reuse
`receiptCard` with different rows plus a pen; its timing is in §9.2).
