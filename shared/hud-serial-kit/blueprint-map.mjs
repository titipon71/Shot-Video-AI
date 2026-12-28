// shared/hud-serial-kit/blueprint-map.mjs
// Blueprint Cross-Section HUD (§9.3):
// #0C192E Blueprint Navy card, #162946 grid, #3A4F6A border, pulsing #E0443E radar dot,
// golden #EBC150 route path & musical notes, supporting both center 4-zone submarine cross-section
// (+ depth profile 0m -> -180m) and left vertical strip mode.
import { esc, f1 } from "./util.mjs";

export const BLUEPRINT_CSS = `
.hud-blueprint {
  position: absolute;
  background: #0C192E;
  background-image:
    linear-gradient(to right, #162946 1px, transparent 1px),
    linear-gradient(to bottom, #162946 1px, transparent 1px);
  background-size: 28px 28px;
  border: 2px solid #3A4F6A;
  border-radius: 16px;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.65);
  font-family: "Kanit", sans-serif;
  z-index: 30;
  opacity: 0;
}
.hud-blueprint--center {
  left: 410px;
  top: 52px;
  width: 1100px;
  height: 790px;
  padding: 24px 32px;
}
.hud-blueprint--strip {
  left: 54px;
  top: 54px;
  width: 340px;
  height: 780px;
  padding: 20px 22px;
}
.hud-bp-title {
  color: #FFFFFF;
  font-size: 30px;
  font-weight: 700;
  line-height: 1.2;
}
.hud-bp-sub {
  font-family: "Inter", "JetBrains Mono", monospace;
  color: #9EB4CC;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.09em;
  margin-top: 2px;
}
`;

export function blueprintMap({
  id,
  mode = "zones_4",
  titleTh = "เรือดำน้ำ อันดามัน เพิร์ล · 4 โซน",
  subEn = "ANDAMAN PEARL S-04 · 4-ZONE CROSS-SECTION",
  activeZone = "ZONE C",
  callerZone = "ZONE B",
  noteIcon = false,
  showDepthHighlight = false,
  at = 0,
  dur = 2.5,
  animate = true,
}) {
  if (mode === "strip_left") {
    const zones = [
      { code: "ZONE D", th: "กระสวยฉุกเฉิน (3 ที่)", y: 90 },
      { code: "ZONE C", th: "ห้องพักช่าง · วาล์ว", y: 240 },
      { code: "ZONE B", th: "แอร์ล็อกกลาง · ควบคุม", y: 390 },
      { code: "ZONE A", th: "โดมกระจกชมวิว", y: 540 },
    ];
    const boxes = zones
      .map((z) => {
        const active = z.code === activeZone;
        return `
        <rect x="24" y="${z.y}" width="250" height="108" rx="10" fill="${active ? "rgba(224,68,62,0.18)" : "rgba(22,41,70,0.65)"}" stroke="${active ? "#E0443E" : "#4E6E91"}" stroke-width="${active ? 2.5 : 1.5}"/>
        <text x="42" y="${z.y + 42}" fill="${active ? "#EBC150" : "#CFE0F2"}" font-family="Kanit" font-weight="700" font-size="22" data-layout-ignore>${z.code}</text>
        <text x="42" y="${z.y + 76}" fill="#FFFFFF" font-family="Kanit" font-weight="600" font-size="20" data-layout-ignore>${z.th}</text>
        ${
          active
            ? `<circle id="${id}-pulse" cx="242" cy="${z.y + 54}" r="16" fill="none" stroke="#E0443E" stroke-width="2.5"/>
               <circle cx="242" cy="${z.y + 54}" r="7" fill="#E0443E"/>`
            : ""
        }`;
      })
      .join("");

    const html = `
<div id="${id}" class="hud-blueprint hud-blueprint--strip" style="${animate ? "" : "opacity:1"}">
  <div class="hud-bp-title" style="font-size:26px">${esc(titleTh)}</div>
  <div class="hud-bp-sub" data-layout-ignore>${esc(subEn)}</div>
  <svg width="296" height="660" viewBox="0 0 296 660" style="margin-top:10px" data-layout-ignore>
    <path id="${id}-route" d="M148 390 L148 348" stroke="#EBC150" stroke-width="4" stroke-dasharray="60" stroke-dashoffset="0" stroke-linecap="round"/>
    ${boxes}
  </svg>
</div>`;
    const usable = Math.max(0.3, dur - 0.05);
    const steps = Math.max(2, Math.floor(usable / 0.85));
    const pd = Math.floor((usable / steps) * 1000) / 1000;
    const js = `
${animate ? `tl.fromTo("#${id}", { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.25, ease: "power2.out" }, ${f1(at)});` : `tl.set("#${id}", { opacity: 1 }, ${f1(at)});`}
tl.fromTo("#${id}-pulse", { scale: 0.7, opacity: 0.95, svgOrigin: "242 294" }, { scale: 1.8, opacity: 0.1, duration: ${pd}, repeat: ${steps - 1}, ease: "power1.out" }, ${f1(at)});`;
    return { html, js };
  }

  // Center full 4-Zone Submarine Cross-Section + Depth Scale (0m -> -180m)
  const html = `
<div id="${id}" class="hud-blueprint hud-blueprint--center" style="${animate ? "" : "opacity:1"}">
  <div style="display:flex;justify-content:space-between;align-items:flex-start">
    <div>
      <div class="hud-bp-title">${esc(titleTh)}</div>
      <div class="hud-bp-sub" data-layout-ignore>${esc(subEn)}</div>
    </div>
    <div style="background:#152A47;border:1.5px solid #4E6E91;border-radius:10px;padding:6px 14px;color:#EBC150;font-size:20px;font-weight:700">
      ความลึกวิกฤต -180 ม.
    </div>
  </div>
  <svg width="1036" height="665" viewBox="0 0 1036 665" style="margin-top:12px" data-layout-ignore>
    <!-- Left Vertical Depth Gauge (0m -> -180m) -->
    <rect x="20" y="30" width="175" height="600" rx="12" fill="rgba(10,22,40,0.85)" stroke="#3A4F6A" stroke-width="1.5"/>
    <text x="38" y="64" fill="#9EB4CC" font-family="Inter" font-weight="700" font-size="14">DEPTH PROFILE</text>
    <line x1="58" y1="92" x2="58" y2="590" stroke="#4E6E91" stroke-width="3"/>
    <!-- 0m -->
    <line x1="46" y1="95" x2="72" y2="95" stroke="#7FA6CE" stroke-width="2"/>
    <text x="82" y="101" fill="#CFE0F2" font-family="Kanit" font-weight="600" font-size="18">0 ม. ผิวน้ำ</text>
    <!-- -40m -->
    <line x1="46" y1="210" x2="72" y2="210" stroke="#7FA6CE" stroke-width="2"/>
    <text x="82" y="216" fill="#CFE0F2" font-family="Kanit" font-weight="600" font-size="18">-40 ม. ปะการัง</text>
    <!-- -120m hull limit -->
    <line x1="36" y1="395" x2="178" y2="395" stroke="#EBC150" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="82" y="386" fill="#EBC150" font-family="Kanit" font-weight="700" font-size="17">-120 ม. เพดานเรือ</text>
    <!-- -180m abyss ledge -->
    <circle cx="58" cy="560" r="8" fill="#E0443E"/>
    <circle id="${id}-dpulse" cx="58" cy="560" r="18" fill="none" stroke="#E0443E" stroke-width="2.5"/>
    <text x="82" y="566" fill="#FF6B66" font-family="Kanit" font-weight="700" font-size="20">-180 ม. ก้นเหว</text>
    ${
      showDepthHighlight
        ? `<path id="${id}-drop" d="M58 210 L58 552" stroke="#E0443E" stroke-width="4" stroke-dasharray="360" stroke-dashoffset="0"/>`
        : ""
    }

    <!-- Right Submarine Hull Cross-Section (4 Zones: A fwd -> B mid -> C aft -> D upper pod) -->
    <!-- Escape Pod Zone D on top aft -->
    <path d="M670 120 C670 84 850 84 865 120 L880 185 L655 185 Z" fill="rgba(30,58,94,0.55)" stroke="#5D84B0" stroke-width="2.5"/>
    <text x="768" y="146" text-anchor="middle" fill="#EBC150" font-family="Kanit" font-weight="700" font-size="19">ZONE D · กระสวย (3 ที่)</text>

    <!-- Main Pressure Hull -->
    <path d="M245 340 C245 245 325 215 390 215 L895 215 C955 215 995 265 995 340 C995 415 955 465 895 465 L390 465 C325 465 245 435 245 340 Z"
          fill="rgba(18,37,66,0.9)" stroke="#6C93BE" stroke-width="3.5"/>
    <!-- Acrylic Dome Nose -->
    <path d="M245 340 C212 340 212 255 268 236" fill="none" stroke="#8CC5F2" stroke-width="3" stroke-dasharray="6 4"/>

    <!-- Bulkhead Dividers -->
    <line x1="455" y1="215" x2="455" y2="465" stroke="#6C93BE" stroke-width="3"/>
    <line x1="685" y1="215" x2="685" y2="465" stroke="#E0443E" stroke-width="4"/>

    <!-- ZONE A (Dome Lounge) -->
    <text x="355" y="268" text-anchor="middle" fill="#9EB4CC" font-family="Inter" font-weight="700" font-size="16">ZONE A</text>
    <text x="355" y="302" text-anchor="middle" fill="#FFFFFF" font-family="Kanit" font-weight="700" font-size="22">โดมชมวิวหน้า</text>

    <!-- ZONE B (Control & Airlock - Caller / Phak) -->
    <rect x="463" y="223" width="214" height="234" rx="8" fill="${callerZone === "ZONE B" ? "rgba(235,193,80,0.12)" : "transparent"}"/>
    <text x="570" y="268" text-anchor="middle" fill="#EBC150" font-family="Inter" font-weight="700" font-size="16">ZONE B</text>
    <text x="570" y="302" text-anchor="middle" fill="#FFFFFF" font-family="Kanit" font-weight="700" font-size="22">ห้องควบคุม · ภาค</text>
    <circle cx="570" cy="366" r="10" fill="#EBC150"/>
    <text x="570" y="404" text-anchor="middle" fill="#EBC150" font-family="Kanit" font-weight="600" font-size="18">จุดที่คุณยืนอยู่</text>

    <!-- ZONE C (Engine & Crew Cabin - Ringtone Target!) -->
    <rect x="693" y="223" width="275" height="234" rx="10" fill="rgba(224,68,62,0.20)" stroke="#E0443E" stroke-width="2"/>
    <text x="830" y="268" text-anchor="middle" fill="#FF7A74" font-family="Inter" font-weight="700" font-size="16">ZONE C · ACTIVE SIGNAL</text>
    <text x="830" y="302" text-anchor="middle" fill="#FFFFFF" font-family="Kanit" font-weight="700" font-size="23">ห้องเครื่องท้ายเรือ</text>
    <circle cx="830" cy="366" r="11" fill="#E0443E"/>
    <circle id="${id}-cpulse" cx="830" cy="366" r="24" fill="none" stroke="#E0443E" stroke-width="3"/>
    <circle id="${id}-cpulse2" cx="830" cy="366" r="40" fill="none" stroke="#EBC150" stroke-width="2" opacity="0.6"/>
    ${
      noteIcon
        ? `<g id="${id}-notes">
             <text x="780" y="346" fill="#EBC150" font-size="34" font-weight="700">♪</text>
             <text x="862" y="338" fill="#EBC150" font-size="30" font-weight="700">♫</text>
           </g>`
        : ""
    }
    <text x="830" y="424" text-anchor="middle" fill="#FFD470" font-family="Kanit" font-weight="700" font-size="20">เสียงริงโทนมือถือริน!</text>

    <!-- Connecting Signal Line B -> C -->
    <path d="M584 366 L814 366" stroke="#EBC150" stroke-width="3" stroke-dasharray="8 6"/>

    <!-- Rocky Abyss Ledge under hull -->
    <path d="M220 560 L340 505 L560 515 L760 485 L920 545 L1015 625 L220 625 Z" fill="#101D30" stroke="#3A4F6A" stroke-width="2"/>
    <text x="615" y="585" text-anchor="middle" fill="#8CA2BC" font-family="Kanit" font-weight="600" font-size="19">ชะง่อนหินดำก้นเหว (-180 เมตร · เกินเพดานรับแรงดัน)</text>
  </svg>
</div>`;

  const usable = Math.max(0.4, dur - 0.06);
  const pSteps = Math.max(2, Math.floor(usable / 0.85));
  const pd = Math.floor((usable / pSteps) * 1000) / 1000;
  const nSteps = Math.max(2, Math.floor(usable / 0.52));
  const nd = Math.floor((usable / nSteps) * 1000) / 1000;
  const js = `
${animate ? `tl.fromTo("#${id}", { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.25, ease: "power2.out" }, ${f1(at)});` : `tl.set("#${id}", { opacity: 1 }, ${f1(at)});`}
tl.fromTo("#${id}-cpulse", { scale: 0.7, opacity: 1, svgOrigin: "830 366" }, { scale: 1.9, opacity: 0.08, duration: ${pd}, repeat: ${pSteps - 1}, ease: "power1.out" }, ${f1(at)});
tl.fromTo("#${id}-dpulse", { scale: 0.7, opacity: 1, svgOrigin: "58 560" }, { scale: 1.8, opacity: 0.1, duration: ${pd}, repeat: ${pSteps - 1}, ease: "power1.out" }, ${f1(at)});
${noteIcon ? `tl.fromTo("#${id}-notes", { y: 4 }, { y: -8, duration: ${nd}, yoyo: true, repeat: ${nSteps - 1}, ease: "sine.inOut" }, ${f1(at)});` : ""}`;

  return { html, js };
}
