// Writes demo.html (every view, expression and pose), demo-acting.html (12 s, front view),
// demo-views.html (12 s, turning) and demo-moves.html (14 s, walking and sitting)
// and demo-sit-side.html (12 s, two men talking, seated side-on).
// The woman: demo-woman.html (every view, expression and pose) and demo-couple.html (14 s, both of them).
// Run: node shared/cast/build-demo.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createMan, toSvg, EXPRESSIONS, POSES, VIEWS } from "./man.mjs";
import { createWoman } from "./woman.mjs";

const here = (n) => fileURLToPath(new URL(n, import.meta.url));
let n = 0;
const cell = (label, o, crop, cls = "", make = createMan) => `<figure class="${cls}">${toSvg(make({ id: `m${n++}`, ...o }), { crop })}<figcaption>${label}</figcaption></figure>`;

const css = `*{box-sizing:border-box}body{margin:0;background:#CFC6B8;color:#2B2622;font:600 20px "Leelawadee UI","Noto Sans Thai",sans-serif}
main{width:1800px;padding:32px;margin:auto}h2{font-size:26px;margin:26px 0 12px}
.g{display:grid;gap:14px}.g6{grid-template-columns:repeat(6,1fr)}.g4{grid-template-columns:repeat(4,1fr)}
figure{margin:0;background:#E3DCCF;border-radius:10px;overflow:hidden}figure svg{display:block;width:100%;height:auto}figcaption{padding:8px 12px;background:#F2EDE4}`;

writeFileSync(here("demo.html"), `<!doctype html><html lang="th"><meta charset="utf-8"><title>cast / man</title><style>${css}</style><main>
<h2>ทั้งตัวและการหัน (look)</h2><div class="g g4">${[["หันซ้าย", [-1, 0]], ["ตรง", [0, 0]], ["หันขวา", [1, 0]], ["มองลง", [0, 1]]].map(([l, look]) => cell(l, { look }, "full")).join("")}</div>
<h2>มุม (view / head)</h2><div class="g g6">${[
  ["left", { view: "left" }], ["left45", { view: "left45" }], ["front", {}], ["right45", { view: "right45" }], ["right", { view: "right" }], ["back", { view: "back" }],
  ["ตัว back หน้า right", { view: "back", head: "right" }], ["ตัว front หน้า left", { view: "front", head: "left" }],
  ["ตัว right45 หน้า front", { view: "right45", head: "front" }], ["ตัว right หน้า right45", { view: "right", head: "right45" }],
  ["ตัว front หน้า left45", { view: "front", head: "left45" }], ["ตัว left45 หน้า left", { view: "left45", head: "left" }],
].map(([l, o]) => cell(l, o, "full")).join("")}</div>
<h2>สีหน้า ${Object.keys(EXPRESSIONS).length} แบบ (expression)</h2><div class="g g6">${Object.keys(EXPRESSIONS).map((e) => cell(e, { expression: e }, "bust")).join("")}</div>
<h2>ท่าทาง ${Object.keys(POSES).length} ท่า (pose)</h2><div class="g g6">${Object.keys(POSES).map((p) => cell(p, { pose: p }, [-90, 20, 980, 800])).join("")}</div>
<h2>สีหน้า มุมเฉียง 45°</h2><div class="g g6">${Object.keys(EXPRESSIONS).map((e) => cell(e, { view: "right45", expression: e }, "bust")).join("")}</div>
<h2>ท่าทาง มุมเฉียง 45°</h2><div class="g g6">${Object.keys(POSES).map((p) => cell(p, { view: "right45", pose: p }, [-90, 20, 980, 800])).join("")}</div>
<h2>สีหน้า ด้านข้าง</h2><div class="g g6">${Object.keys(EXPRESSIONS).map((e) => cell(e, { view: "right", expression: e }, "bust")).join("")}</div>
<h2>ท่าทาง ด้านข้าง</h2><div class="g g6">${Object.keys(POSES).map((p) => cell(p, { view: "right", pose: p }, [-90, 20, 980, 800])).join("")}</div>
<h2>ท่าทาง ด้านหลัง</h2><div class="g g6">${Object.keys(POSES).map((p) => cell(p, { view: "back", pose: p }, [-90, 20, 980, 800])).join("")}</div>
<h2>นั่ง (posture: "sit", chair: true)</h2><div class="g g6">${VIEWS.map((v) => cell(v, { view: v, posture: "sit", chair: true }, "sit")).join("")}</div>
<h2>ท่าทางตอนนั่ง</h2><div class="g g6">${["explain", "phone", "call", "fists", "coverMouth", "holdHead"].map((p) => cell(p, { view: "right45", posture: "sit", chair: true, pose: p }, [-60, 200, 860, 1080])).join("")}</div>
<h2>เปลี่ยนสี (colors)</h2><div class="g g4">${[
  ["ค่าตั้งต้น", {}],
  ["กรมท่า", { shirt: "#33496B", tee: "#D9DEE6", pants: "#4B4238" }],
  ["แดงอิฐ ผิวเข้ม", { shirt: "#8C3F35", skin: "#B87C55", pants: "#2C2F36" }],
  ["ขาว ผมน้ำตาล", { shirt: "#D8D3C6", tee: "#3B4450", hair: "#4A3026", skin: "#EBBE98" }],
].map(([l, colors]) => cell(l, { colors }, "waist")).join("")}</div>
</main></html>`);

const man = createMan({ id: "hero", expression: "neutral", pose: "stand" });
const js = man.act()
  .idle(0, 12)
  .say(0.4, 2.2).pose("explain", 0.5)
  .express("smile", 2.4).pose("stand", 2.6)
  .look(1, 0, 3.4).express("suspicious", 3.5)
  .look(0, 0, 4.6).pose("phone", 4.6).look(0, 0.9, 4.9)
  .express("shocked", 6).look(0, 0, 6.05, 0.15)
  .pose("call", 6.8).express("worried", 7).say(7.4, 8.8)
  .express("angry", 9).pose("point", 9).say(9.2, 10.4)
  .pose("coverMouth", 10.7).express("crying", 10.7)
  .js();
const page = (man, js, crop) => `<!doctype html><html lang="th"><meta charset="utf-8"><title>cast / man acting</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>html,body{margin:0;height:100%;background:#4A5664;overflow:hidden}svg{display:block;width:100vw;height:100vh}</style>
${toSvg(man, { crop })}
<script>const tl = gsap.timeline({ paused: true });
${js}
const at = new URLSearchParams(location.search).get("t"); // ?t=3.2 freezes one frame
if (at === null) tl.repeat(-1).play(); else tl.seek(+at);
window.tl = tl;</script></html>`;
writeFileSync(here("demo-acting.html"), page(man, js, [-240, 10, 1280, 720]));

const man2 = createMan({ id: "hero", view: "back", views: ["front", "right45", "right", "left45", "left"] });
const js2 = man2.act()
  .idle(0, 12)
  .turnHead("right", 0.9).express("suspicious", 0.9)             // looks over the shoulder
  .turn("right45", 2.1).express("worried", 2.2)
  .pose("explain", 2.6).say(2.7, 4.1)
  .turn("right", 4.4).pose("phone", 4.5).look(0, 0.7, 4.8)
  .express("shocked", 5.7).look(0, 0, 5.7, 0.15)
  .pose("call", 6.3).express("worried", 6.5).say(6.9, 7.8)
  .pose("stand", 7.95, 0.4)
  .turn("left45", 8.4, 0.5)                                     // passes right45 and front on the way
  .pose("point", 8.6).express("angry", 8.4).say(8.8, 10)
  .turn("back", 10.3).pose("stand", 10.3)
  .turnHead("left", 11.1).express("sad", 11.1)
  .js();
writeFileSync(here("demo-views.html"), page(man2, js2, [-711, 0, 2222, 1280]));
// walks in from the right, turns round, sits, talks, gets a message, stands up and leaves
const man3 = createMan({ id: "hero", view: "left", views: ["left45", "front", "right45", "right"], chair: "right45", x: 1150 });
const js3 = man3.act()
  .idle(0, 14)
  .walk(0, 2.3, { distance: 1150 })
  .turn("right45", 2.4, 0.5)
  .sit(3)
  .express("smile", 3.9).say(4.1, 5.7).pose("explain", 4.1).pose("stand", 5.6)
  .pose("phone", 6.2).look(0, 0.8, 6.5).express("neutral", 6.2)
  .express("shocked", 7.4).look(0, 0, 7.45, 0.15).say(7.8, 8.5)
  .pose("stand", 8.6, 0.4).express("worried", 8.7)
  .standUp(9.1)
  .turn("front", 10).walk(10.4, 11.7).say(10.5, 11.5)              // a few steps on the spot, toward the viewer
  .turn("right", 11.8, 0.4).walk(12.1, 14, { distance: 1150 })
  .js();
writeFileSync(here("demo-moves.html"), page(man3, js3, [-711, 0, 2222, 1280]));

// side view: one walks in and sits down opposite the other
const left = createMan({ id: "hero", view: "right", chair: true, x: -1100 });
const right = createMan({ id: "guest", view: "left", posture: "sit", chair: true, colors: { shirt: "#8C3F35", pants: "#4B4238", hair: "#4A3026", skin: "#EBBE98" } });
const js4 = left.act()
  .idle(0, 12).express("smile", 0)
  .walk(0, 2.2, { distance: 1100 }).sit(2.3)
  .pose("explain", 3.4).say(3.4, 5).pose("stand", 5)
  .express("neutral", 5.6).pose("phone", 7.2).look(0, 0.7, 7.5)
  .express("shocked", 8.3).look(0, 0, 8.35, 0.15).say(8.6, 9.4)
  .pose("stand", 9.6, 0.4).express("worried", 9.6).standUp(10.1).pose("call", 11)
  .js() + "\n" + right.act({ seed: 21 })
  .idle(0, 12).look(0, -0.4, 0.6).express("smile", 1.2).look(0, 0, 2.5)
  .pose("shrug", 5.2).say(5.2, 6.9).pose("stand", 6.9)
  .express("suspicious", 7.8).express("worried", 8.9).say(9.5, 10.2)
  .look(0, -0.5, 10.3).pose("coverMouth", 10.8).express("scared", 10.7)
  .js();
writeFileSync(here("demo-sit-side.html"), page({ svg: `${left.svg}<g transform="translate(620 0)">${right.svg}</g>` }, js4, [-401, 0, 2222, 1280]));

// ---- the woman
const w = (label, o, crop) => cell(label, o, crop, "", createWoman);
const poseCrop = [-90, 20, 980, 800];
const sheet = (view) => `<div class="g g6">${Object.keys(EXPRESSIONS).map((e) => w(e, { view, expression: e }, "bust")).join("")}</div><br><div class="g g6">${Object.keys(POSES).map((p) => w(p, { view, pose: p }, poseCrop)).join("")}</div>`;
writeFileSync(here("demo-woman.html"), `<!doctype html><html lang="th"><meta charset="utf-8"><title>cast / woman</title><style>${css}</style><main>
<h2>มุม (view)</h2><div class="g g6">${VIEWS.map((v) => w(v, { view: v }, "full")).join("")}</div>
<h2>เทียบกับตัวผู้ชาย</h2><div class="g g4">${cell("createMan", {}, "full")}${w("createWoman", {}, "full")}${cell("createMan", { view: "right" }, "full")}${w("createWoman", { view: "right" }, "full")}</div>
<h2>หน้าตรง</h2>${sheet("front")}<h2>มุมเฉียง 45°</h2>${sheet("right45")}<h2>ด้านข้าง</h2>${sheet("right")}
<h2>ท่าทาง ด้านหลัง</h2><div class="g g6">${Object.keys(POSES).map((p) => w(p, { view: "back", pose: p }, poseCrop)).join("")}</div>
<h2>นั่ง</h2><div class="g g6">${VIEWS.map((v) => w(v, { view: v, posture: "sit", chair: true }, "sit")).join("")}</div>
<h2>เปลี่ยนสี (colors)</h2><div class="g g4">${[
  ["ค่าตั้งต้น", {}],
  ["กรมท่า", { shirt: "#3A5578", tee: "#E4E8EE", pants: "#3B3A40", hair: "#241C1E" }],
  ["มัสตาร์ด ผิวเข้ม", { shirt: "#B98534", skin: "#B87C55", pants: "#33424A", hair: "#241816" }],
  ["เทา ผมน้ำตาลอ่อน", { shirt: "#8A8D93", tee: "#2F3640", hair: "#7A4A2E", skin: "#F0C7A4" }],
].map(([l, colors]) => w(l, { colors }, "waist")).join("")}</div>
</main></html>`);

// she walks in and sits down opposite him; he shows her a message; she turns to us, then storms off
const him = createMan({ id: "man", view: "right", posture: "sit", chair: true });
const her = createWoman({ id: "hero", view: "left", views: ["left45", "front", "right45", "right", "back"], chair: "left", x: 1150 });
const js5 = her.act({ seed: 5 })
  .idle(0, 14).express("smile", 0)
  .walk(0, 2.3, { distance: 1150 }).sit(2.4)
  .pose("explain", 3.5).say(3.5, 4.9).pose("stand", 4.9)
  .express("neutral", 5.8).look(0, 0.4, 6.4).express("shocked", 7.1).look(0, 0, 7.15, 0.15)
  .pose("coverMouth", 7.3).pose("stand", 8.5)
  .turn("left45", 8.8).express("suspicious", 8.9).look(0.5, 0, 8.9).turn("left", 9.9).look(0, 0, 9.9)
  .standUp(10.1).express("angry", 10.2).pose("point", 10.8).say(10.9, 11.9).pose("stand", 11.9, 0.4)
  .turn("right", 12.2, 0.4).walk(12.5, 14, { distance: 1000 })
  .js() + "\n" + him.act({ seed: 31 })
  .idle(0, 14).look(0, -0.3, 1).express("smile", 1.4).look(0, 0, 3)
  .pose("phone", 5.2).look(0, 0.7, 5.4).express("worried", 5.6).say(6, 7)
  .look(0, 0, 7.4).pose("stand", 8.2)
  .pose("shrug", 9).say(9, 10).pose("stand", 10.2).look(0, -0.5, 10.5).express("scared", 11)
  .look(0, 0, 12.6).express("sad", 12.7)
  .js();
writeFileSync(here("demo-couple.html"), page({ svg: `${him.svg}<g transform="translate(620 0)">${her.svg}</g>` }, js5, [-401, 0, 2222, 1280]));

console.log("couple", Math.round((him.svg.length + her.svg.length) / 1024), "KB svg · acting", Math.round(js5.length / 1024), "KB js");
console.log("moves", Math.round(man3.svg.length / 1024), "KB svg · acting", Math.round(js3.length / 1024), "KB js");
console.log("views", Math.round(man2.svg.length / 1024), "KB svg · acting", Math.round(js2.length / 1024), "KB js");
console.log("man", Math.round(man.svg.length / 1024), "KB svg · acting", Math.round(js.length / 1024), "KB js,", js.split("\n").length, "tweens");
