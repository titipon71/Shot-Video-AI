// shared/hud-serial-kit/cream-rule-card.mjs
// Cream Survival Rule Card (§9.2 & §15.4):
// #EAE4D6 background, 6px #C42E28 left bar, #232323 capsule with red dot + warning triangle,
// 2 Thai lines (black condition + red prohibition), uppercase English summary, 2-stage entrance (250ms + 220ms).
import { esc, f1, posCss } from "./util.mjs";

export const RULE_CARD_CSS = `
.hud-rule-card {
  min-width: 540px;
  max-width: 640px;
  border-left-color: #C42E28;
}
.hud-rule-line1 {
  font-size: 35px;
  font-weight: 700;
  line-height: 1.22;
  color: #1A1A1A;
  opacity: 0;
}
.hud-rule-line2 {
  font-size: 35px;
  font-weight: 700;
  line-height: 1.22;
  color: #BC2A24;
  margin-top: 2px;
  opacity: 0;
}
`;

export function creamRuleCard({
  id,
  pos = "top_left",
  ruleNo = "กฎข้อ 1",
  line1Black = "",
  line2Red = "",
  enSub = "",
  at = 0,
  animate = true,
}) {
  const html = `
<div id="${id}" class="cream-hud-card hud-rule-card" style="${posCss(pos)}${animate ? "" : " opacity: 1;"}">
  <div class="cream-hud-pill">
    <span class="cream-hud-dot" style="background:#E03330"></span>
    <span data-layout-ignore style="color:#EBC150;font-size:17px">▲</span>
    <span>${esc(ruleNo)}</span>
  </div>
  <div id="${id}-l1" class="hud-rule-line1"${animate ? "" : ' style="opacity:1"'}>${esc(line1Black)}</div>
  <div id="${id}-l2" class="hud-rule-line2"${animate ? "" : ' style="opacity:1"'}>${esc(line2Red)}</div>
  <div id="${id}-en" class="cream-hud-en" data-layout-ignore${animate ? ' style="opacity:0"' : ""}>${esc(enSub)}</div>
</div>`;

  const js = animate
    ? `
tl.fromTo("#${id}", { opacity: 0, scale: 0.96, y: 8 }, { opacity: 1, scale: 1, y: 0, duration: 0.24, ease: "power2.out" }, ${f1(at)});
tl.fromTo(["#${id}-l1", "#${id}-l2", "#${id}-en"], { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.22, stagger: 0.06, ease: "power1.out" }, ${f1(at + 0.18)});`
    : `tl.set(["#${id}", "#${id}-l1", "#${id}-l2", "#${id}-en"], { opacity: 1 }, ${f1(at)});`;

  return { html, js };
}
