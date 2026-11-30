// ถ้าประเทศไทยใช้ไฟฟ้าแบบไร้สาย — animated video (8 scenes + fx + Thai subtitles + index.html + SRT).
// Reuses the บางดูไบ runtime (GSAP helpers), kit and flat-people characters so the series looks the same.
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import {
  proj, repo, placeChar, txt, asokBg, vehicle, presets,
  signalBadge, powerPill, bubble, comic, heading, bolt, energyWaves, wirelessTower, staticHair,
  riceCooker, fan, phone, dishAntenna, microwave, evCar, evMoto,
  gardenHomeBg, alleyBg, neighborBg, neighborBalconyRail, kitchenFupBg, stormBg, gulfBg,
} from "./draw.mjs";
import { person } from "../../bang-dubai/scripts/video/common.mjs";

const RUNTIME = readFileSync(join(repo, "bang-dubai/scripts/video/runtime.js"), "utf8");
export const BOUNDS = [0, 11.44, 23.63, 35.31, 46.29, 60.54, 77.17, 87.65, 98.30];
export const TOTAL = 105.0;
const r2 = (n) => (+n).toFixed(2);

const DEFS = `<defs>
  <filter id="tbShadow" x="-20%" y="-30%" width="140%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#000" flood-opacity=".35"/></filter>
  <radialGradient id="spot"><stop offset="0" stop-color="#5ad0ff" stop-opacity=".45"/><stop offset="1" stop-color="#5ad0ff" stop-opacity="0"/></radialGradient>
  <linearGradient id="dim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".5" stop-color="#000" stop-opacity="0"/></linearGradient>
</defs>`;
const g = (id, inner, o = "") => `<g id="${id}"${o}>${inner}</g>`;
const hide = ` opacity="0"`;
const hero = (reg, id, x, feet, s, o = {}) => person(reg, id, { ...presets.officeMale, expressions: ["worried", "shocked", "smile", "angry", "neutral"], armL: 10, armR: 10, ...o }, x, feet, s);

const EXTRA = `
const badgeIn = (sel, at) => { pop(sel, at, 540, 205, { d: .5 }); tl.fromTo(sel, { rotation: -5, svgOrigin: "540 205" }, { rotation: 0, svgOrigin: "540 205", duration: .5, ease: "back.out(3)", immediateRender: false }, at); };
const spin = (sel, t0, t1, deg, ox, oy) => tl.fromTo(sel, { rotation: 0, svgOrigin: ox + " " + oy }, { rotation: deg, svgOrigin: ox + " " + oy, duration: t1 - t0, ease: "none", immediateRender: false }, t0);
`;

// ---------------- Scene 0: Hook — Asok without power lines, wireless tower ----------------
function scene0() {
  const reg = [];
  const svg = `
    ${asokBg({ time: "morning", prefix: "s0", trainX: -520 }).replace('<g class="bts">', `${g("s0-tower", wirelessTower(540, 680, 1.4, "#5ad0ff", { h: 360 }))}<g class="bts">`)}
    <rect width="1080" height="1920" fill="url(#dim)"/>
    <circle id="s0-spot" cx="540" cy="700" r="460" fill="url(#spot)"/>
    ${g("s0-b1", bolt(290, 560, 1.1, "#ffd166", -15))}
    ${g("s0-b2", bolt(790, 560, 1.1, "#ffd166", 15))}
    ${person(reg, "s0of", { ...presets.officeFemale, expressions: ["smile", "shocked"], armL: 140, armR: 20, holdL: "phone" }, 160, 1420, 1.05)}
    ${person(reg, "s0win", { ...presets.winMale, expressions: ["smile", "shocked"], holdR: "", armL: 10, armR: 10 }, 880, 1425, 1.08)}
    ${hero(reg, "s0y", 480, 1430, 1.12, { expressions: ["neutral", "shocked"], armL: 50, armR: 50 })}
    ${g("s0-head", heading(["ถ้าประเทศไทยใช้", "ไฟฟ้าแบบไร้สาย"], { y: 200, size: 84 }))}
  `;
  const js = `
    tl.fromTo("#s0-asok .bts-train", { x: -520 }, { x: 1120, duration: 4.2, ease: "none" }, 0);
    pop("#s0-head", 0.15, 540, 240, { d: .55 });
    pop("#s0-tower", 0.4, 540, 960, { d: .6, e: "back.out(1.7)" });
    pop("#s0-b1", 1.1, 290, 560, { d: .35 }); pop("#s0-b2", 1.25, 790, 560, { d: .35 });
    bob("#s0-b1", 1.5, 11.1, 18, 1.1); bob("#s0-b2", 1.6, 11.1, 18, 1.2);
    slide("#s0of-w", 0.1, -280, 0, { d: 1.1 }); slide("#s0win-w", 0.15, 280, 0, { d: 1.1 }); slide("#s0y-w", 0.25, 0, 280, { d: 1.0 });
    ["s0of", "s0win", "s0y"].forEach((id, i) => bob("#" + id + "-b", 0.6, 11.1, 8, 0.45 + i * 0.04));
    face("s0y", "shocked", 2.2); face("s0of", "shocked", 2.3);
    jump("#s0y-b", 8.2, 40, .45);
    cam("#s0-cam", [{ t: 0, s: 1.08, d: .01 }, { t: 0.05, s: 1.0, d: 2.6, e: "sine.out" }, { t: 7.5, s: 1.08, y: 40, d: 3.5, e: "power1.inOut" }]);
  `;
  return { svg, js, reg };
}

// ---------------- Scene 1: Signal 4 bars — wireless home & garden ----------------
function scene1() {
  const reg = [];
  const phoneCharge = `${bolt(0, -40, 1.6, "#2fa36b")}${txt(0, 60, "กำลังชาร์จ 100%", { size: 22, weight: 800, fill: "#2fa36b" })}`;
  const svg = `
    ${gardenHomeBg()}
    ${g("s1-waves", energyWaves(760, 1080, 240, "#5ad0ff", 3))}
    ${g("s1-cooker", riceCooker(740, 1280, 1.2, { steaming: true }))}
    <g id="s1-fan-base">
      <g transform="translate(930 1210) scale(1.0)">
        <ellipse cx="0" cy="140" rx="54" ry="14" fill="#2a3a4a"/>
        <rect x="-10" y="20" width="20" height="120" fill="#c9d3da"/>
        <circle cx="0" cy="0" r="68" fill="#e9f4f8" opacity=".45" stroke="#5a6a7a" stroke-width="6"/>
        <g id="s1-blades" fill="#5ad0ff">
          <ellipse cx="0" cy="-28" rx="14" ry="26"/>
          <ellipse cx="24" cy="16" rx="24" ry="14" transform="rotate(28 24 16)"/>
          <ellipse cx="-24" cy="16" rx="24" ry="14" transform="rotate(-28 -24 16)"/>
        </g>
        <circle cx="0" cy="0" r="14" fill="#2a3a4a"/>
      </g>
    </g>
    ${g("s1-phone", phone(230, 1000, 0.78, -8, phoneCharge))}
    ${hero(reg, "s1y", 460, 1430, 1.12, { expressions: ["smile", "shocked"], armL: 20, armR: 120 })}
    ${g("s1-comic", comic(750, 990, "ไร้ปลั๊ก!", 68, "#ffd166", -6))}
    ${g("s1-pill", powerPill("ความแรงไฟ", "100% ⚡", { color: "#2fa36b" }))}
    ${g("s1-badge", signalBadge(4, "สัญญาณเต็ม 4 ขีด", "ในบ้านไร้ปลั๊ก"))}
  `;
  const js = `
    badgeIn("#s1-badge", 0.25); pop("#s1-pill", 0.65, 880, 410, { d: .4 });
    slide("#s1y-w", 0.1, -320, 0, { d: .9 }); bob("#s1y-b", 0.1, 11.9, 9, .4);
    pop("#s1-phone", 2.4, 230, 1000, { d: .45 }); bob("#s1-phone", 2.9, 11.9, 12, 1.2);
    pop("#s1-cooker", 4.8, 740, 1280, { d: .45 }); bob("#s1-cooker", 5.3, 11.9, 6, .35);
    pop("#s1-fan-base", 5.0, 930, 1210, { d: .45 });
    spin("#s1-blades", 0, 12.2, 360 * 26, 0, 0);
    pop("#s1-waves", 5.2, 760, 1080, { d: .5 });
    pop("#s1-comic", 7.2, 750, 990, { d: .4 });
    wave("s1y", "R", 2.4, 11.5, 110, 135, 0.65);
    cam("#s1-cam", [{ t: 0, s: 1.0, d: .01 }, { t: 4.0, s: 1.06, x: -20, y: -20, d: 4.5, e: "sine.inOut" }]);
  `;
  return { svg, js, reg };
}

// ---------------- Scene 2: High-power zone — Sukhumvit ----------------
function scene2() {
  const reg = [];
  const svg = `
    ${asokBg({ time: "day", prefix: "s2", trainX: -480 }).replace('<g class="bts">', `${g("s2-tower", wirelessTower(540, 680, 1.4, "#5ad0ff", { h: 360 }))}<g class="bts">`)}
    ${g("s2-car", evCar(350, 1300, { color: "#5ad0ff", scale: 1.15 }))}
    ${g("s2-moto", `<g>${evMoto(720, 1325, { color: "#f26a1b", scale: 1.05 })}${placeChar({ ...presets.winMale, id: "s2w", expression: "smile", holdR: "" }, 890, 1380, 1.02)}</g>`)}
    ${hero(reg, "s2y", 170, 1430, 1.10, { expressions: ["neutral", "shocked"], armL: 70, armR: 70 })}
    ${g("s2-hair", staticHair(170, 970, 1.10), hide)}
    ${g("s2-comic", comic(380, 960, "เปรี๊ยะ!", 76, "#ffd166", -8))}
    ${g("s2-pill", powerPill("โซนสุขุมวิท", "220V MAX", { color: "#ffd166" }))}
    ${g("s2-badge", signalBadge(4, "โซนแรงสูง", "ถนนสุขุมวิท"))}
  `;
  const js = `
    badgeIn("#s2-badge", 0.25); pop("#s2-pill", 0.65, 880, 410, { d: .4 });
    tl.fromTo("#s2-asok .bts-train", { x: -480 }, { x: 1120, duration: 5.5, ease: "none" }, 0.3);
    slide("#s2-car", 1.2, -520, 0, { d: 1.0, e: "power2.out" });
    slide("#s2-moto", 1.6, 480, 0, { d: 1.0, e: "power2.out" });
    slide("#s2y-w", 0.2, -300, 0, { d: .9 });
    fadeIn("#s2-hair", 7.6, .15);
    face("s2y", "shocked", 7.6); jump("#s2y-b", 7.6, 55, .5);
    pop("#s2-comic", 7.8, 380, 960, { d: .35 });
    shake("#s2-shk", 7.7, 10, .35);
    cam("#s2-cam", [{ t: 0, s: 1.0, d: .01 }, { t: 7.2, s: 1.1, x: 40, y: -30, d: 2.5, e: "power2.out" }]);
  `;
  return { svg, js, reg };
}

// ---------------- Scene 3: Weak signal (1 bar) — narrow soi ----------------
function scene3() {
  const reg = [];
  const svg = `
    ${alleyBg()}
    <g id="s3-fan">
      <g transform="translate(840 1240) scale(1.15)">
        <ellipse cx="0" cy="140" rx="54" ry="14" fill="#2a3a4a"/>
        <rect x="-10" y="20" width="20" height="120" fill="#c9d3da"/>
        <circle cx="0" cy="0" r="68" fill="#e9f4f8" opacity=".45" stroke="#5a6a7a" stroke-width="6"/>
        <g id="s3-blades" fill="#9aa4aa">
          <ellipse cx="0" cy="-28" rx="14" ry="26"/>
          <ellipse cx="24" cy="16" rx="24" ry="14" transform="rotate(28 24 16)"/>
          <ellipse cx="-24" cy="16" rx="24" ry="14" transform="rotate(-28 -24 16)"/>
        </g>
        <circle cx="0" cy="0" r="14" fill="#2a3a4a"/>
      </g>
    </g>
    ${g("s3-comic", comic(840, 1060, "เอื่อย…", 60, "#ff9f1c", 6))}
    ${hero(reg, "s3y", 420, 1430, 1.12, { expressions: ["worried", "shocked"], armL: 145, armR: 135 })}
    ${g("s3-cooker", riceCooker(420, 920, 0.85, { steaming: false }))}
    ${g("s3-bub", bubble(560, 740, "ขอคลื่นหน่อย!", { w: 410, size: 42, tail: "left" }))}
    ${g("s3-pill", powerPill("ความแรงไฟ", "1 ขีด (อ่อน)", { color: "#ff6b6b" }))}
    ${g("s3-badge", signalBadge(1, "เหลือ 1 ขีด", "จุดอับสัญญาณในซอยลึก"))}
  `;
  const js = `
    badgeIn("#s3-badge", 0.25); pop("#s3-pill", 0.65, 880, 410, { d: .4 });
    spin("#s3-blades", 0, 11.0, 360 * 3.2, 0, 0);
    pop("#s3-comic", 2.2, 840, 1060, { d: .45 });
    slide("#s3y-w", 0.4, -360, 0, { d: 1.2 });
    slide("#s3-cooker", 0.4, -360, 0, { d: 1.2 });
    bob("#s3y-b", 1.8, 10.8, 8, .55);
    bob("#s3-cooker", 1.8, 10.8, 14, .55);
    pop("#s3-bub", 6.2, 560, 740, { d: .4 });
    cam("#s3-cam", [{ t: 0, s: 1.0, d: .01 }, { t: 5.5, s: 1.08, x: 20, y: 10, d: 3.0, e: "sine.inOut" }]);
  `;
  return { svg, js, reg };
}

// ---------------- Scene 4: Neighbor stealing power ----------------
function scene4() {
  const reg = [];
  const pwInner = `${txt(0, -100, "ปลั๊กอากาศ", { size: 28, weight: 900, fill: "#1a1208" })}
    ${txt(0, -56, "พบอุปกรณ์แปลกปลอม", { size: 20, weight: 700, fill: "#e63946" })}
    <rect x="-80" y="-20" width="160" height="54" rx="10" fill="#eef2f6" stroke="#1a1208" stroke-width="3"/>
    ${txt(0, 16, "••••••••", { size: 28, weight: 900, fill: "#1a1208" })}
    <rect x="-70" y="60" width="140" height="46" rx="12" fill="#e63946"/>
    ${txt(0, 91, "บล็อกข้างบ้าน", { size: 20, weight: 800, fill: "#ffffff" })}`;
  const svg = `
    ${neighborBg()}
    ${g("s4-dish", dishAntenna(735, 755, 0.95))}
    ${neighborBalconyRail()}
    <g id="s4-beam" opacity="0">
      ${[55, 115, 175, 235].map((r, i) => {
        const x = (685 - r * 0.788).toFixed(1), y0 = (713 - r * 0.616).toFixed(1), y1 = (713 + r * 0.616).toFixed(1);
        return `<path id="s4-bw${i}" d="M${x} ${y0} A${r} ${r} 0 0 0 ${x} ${y1}" fill="none" stroke="#e63946" stroke-width="8" stroke-linecap="round" opacity="${(1 - i * 0.12).toFixed(2)}"/>`;
      }).join("")}
    </g>
    ${person(reg, "s4n", { gender: "male", hair: "short", shirtColor: "#e8893a", expressions: ["smirk"] }, 840, 1420, 1.10)}
    ${hero(reg, "s4y", 230, 1430, 1.12, { expressions: ["shocked", "angry"], armL: 90, armR: 20 })}
    ${g("s4-phone", phone(540, 1180, 0.85, 4, pwInner))}
    ${g("s4-comic", comic(520, 620, "ดูดไฟ!", 76, "#ff6b6b", -8))}
    ${g("s4-pill", powerPill("บิลค่าไฟ", "฿14,500", { x: 200, color: "#e63946" }))}
    ${g("s4-badge", signalBadge(2, "ตรวจพบอุปกรณ์แปลกปลอม", "ข้างบ้านดูดไฟ", { alert: true }))}
  `;
  const js = `
    badgeIn("#s4-badge", 0.25); pop("#s4-pill", 0.65, 200, 410, { d: .4 });
    slide("#s4y-w", 0.1, -300, 0, { d: .9 });
    pop("#s4-dish", 1.2, 735, 755, { d: .5 });
    fadeIn("#s4-beam", 2.0, .3);
    [3, 2, 1, 0].forEach((wi, idx) => tl.fromTo("#s4-bw" + wi, { opacity: 0.25 }, { opacity: 1, duration: 0.35, yoyo: true, repeat: 22, ease: "sine.inOut" }, 2.0 + idx * 0.12));
    pop("#s4-comic", 4.6, 520, 620, { d: .4 });
    face("s4y", "angry", 6.2); jump("#s4y-b", 6.2, 36, .4);
    pop("#s4-phone", 9.8, 540, 1180, { d: .45 });
    shake("#s4-shk", 6.2, 8, .3);
  `;
  return { svg, js, reg };
}

// ---------------- Scene 5: Quota 12V — kitchen microwave ----------------
function scene5() {
  const reg = [];
  const fupInner = `${txt(0, -110, "ไฟหมดโควต้า", { size: 26, weight: 900, fill: "#e63946" })}
    ${txt(0, -64, "ใช้ไฟครบโควต้าแล้ว", { size: 19, weight: 700, fill: "#5a6a7a" })}
    <rect x="-82" y="-24" width="164" height="66" rx="14" fill="#ff9f1c"/>
    ${txt(0, 16, "+เพิ่มโวลต์ ฿99", { size: 22, weight: 900, fill: "#ffffff" })}`;
  const svg = `
    ${kitchenFupBg()}
    ${g("s5-mw", microwave(660, 1052, 0.82, "30:00"))}
    ${hero(reg, "s5y", 220, 1430, 1.12, { expressions: ["worried", "shocked"], armR: 80 })}
    ${g("s5-phone", phone(910, 1210, 0.78, -5, fupInner))}
    ${g("s5-comic", comic(660, 860, "30 นาที!", 68, "#ff9f1c", 6))}
    ${g("s5-pill", powerPill("โควต้าไฟ", "หมด (12V)", { color: "#ff9f1c" }))}
    ${g("s5-badge", signalBadge(1, "ไฟหมดโควต้า เหลือ 12V", "แพ็กเกจปลายเดือน", { fup: true }))}
  `;
  const js = `
    badgeIn("#s5-badge", 0.25); pop("#s5-pill", 0.65, 880, 410, { d: .4 });
    slide("#s5y-w", 0.2, -320, 0, { d: .9 }); bob("#s5y-b", 0.3, 16.2, 7, .55);
    pop("#s5-mw", 3.2, 660, 1052, { d: .5 });
    pop("#s5-comic", 7.8, 660, 860, { d: .4 });
    face("s5y", "shocked", 8.0);
    pop("#s5-phone", 11.8, 910, 1210, { d: .45 });
    cam("#s5-cam", [{ t: 0, s: 1.0, d: .01 }, { t: 7.5, s: 1.07, x: -20, y: 20, d: 3.5, e: "power1.inOut" }]);
  `;
  return { svg, js, reg };
}

// ---------------- Scene 6: Stormy night — glitching lights ----------------
function scene6() {
  const reg = [];
  const rain = [...Array(28)].map((_, i) => {
    const x = (i * 41) % 1060, y = 340 + ((i * 173) % 900);
    return `<line x1="${x}" y1="${y}" x2="${x - 24}" y2="${y + 70}" stroke="#9ec8ff" stroke-width="4" opacity=".45" stroke-linecap="round"/>`;
  }).join("");
  const svg = `
    ${stormBg()}
    <g id="s6-rain">${rain}</g>
    ${g("s6-b1", bolt(240, 560, 2.2, "#ffd166", 10), hide)}
    ${g("s6-b2", bolt(820, 640, 2.5, "#5ad0ff", -12), hide)}
    ${person(reg, "s6a", { ...presets.officeFemale, expressions: ["shocked"], armL: 30, armR: 30 }, 240, 1420, 1.08)}
    ${hero(reg, "s6y", 540, 1430, 1.12, { expressions: ["shocked"], armL: 25, armR: 25 })}
    ${person(reg, "s6b", { ...presets.winMale, expressions: ["shocked"], holdR: "", armL: 25, armR: 25 }, 840, 1425, 1.08)}
    ${g("s6-comic", comic(540, 820, "ช็อต!!", 90, "#ffd166", -4))}
    ${g("s6-pill", powerPill("สถานะคลื่น", "รวนหนัก ⚡", { color: "#ff6b6b" }))}
    ${g("s6-badge", signalBadge(2, "สัญญาณรวน", "วันพายุเข้า", { alert: true }))}
  `;
  const js = `
    badgeIn("#s6-badge", 0.25); pop("#s6-pill", 0.65, 880, 410, { d: .4 });
    tl.fromTo("#s6-rain", { x: 0, y: -60 }, { x: -40, y: 120, duration: 0.45, repeat: 22, ease: "none" }, 0);
    fadeIn("#s6-b1", 2.0, .08); fadeOut("#s6-b1", 2.4, .2);
    fadeIn("#s6-b2", 3.2, .08); fadeOut("#s6-b2", 3.6, .2);
    fadeIn("#s6-b1", 5.8, .08); fadeIn("#s6-b2", 6.0, .08);
    ${(() => {
      const cols = ["#ff3b8d", "#ffd166", "#5ad0ff", "#7ef0c0"];
      return [...Array(35)].map((_, k) => {
        const at = (4.2 + k * 0.18).toFixed(2);
        const cL = cols[k % 4], cR = cols[(k + 2) % 4];
        const onL = k % 2 === 0;
        return `tl.set("#s6-glow-L", { fill: "${cL}", opacity: ${onL ? 0.65 : 0.08} }, ${at}); tl.set("#s6-bulb-L", { fill: "${onL ? cL : "#384254"}" }, ${at}); tl.set("#s6-glow-R", { fill: "${cR}", opacity: ${!onL ? 0.65 : 0.08} }, ${at}); tl.set("#s6-bulb-R", { fill: "${!onL ? cR : "#384254"}" }, ${at});`;
      }).join("\n    ");
    })()}
    pop("#s6-comic", 7.2, 540, 820, { d: .35 });
    shake("#s6-shk", 2.0, 12, .35); shake("#s6-shk", 7.2, 16, .55);
    ["s6a", "s6y", "s6b"].forEach((id, i) => bob("#" + id + "-b", 7.2, 10.8, 12, 0.14 + i * 0.02));
  `;
  return { svg, js, reg };
}

// ---------------- Scene 7: ASEAN Hub in Gulf of Thailand ----------------
function scene7() {
  const reg = [];
  const svg = `
    ${gulfBg()}
    <circle cx="540" cy="560" r="460" fill="url(#spot)"/>
    ${g("s7-tower", wirelessTower(540, 560, 1.45, "#ffd166", { h: 310 }))}
    ${person(reg, "s7a", { ...presets.officeFemale, expressions: ["smile"] }, 220, 1430, 1.08)}
    ${hero(reg, "s7y", 820, 1435, 1.12, { expressions: ["smile"] })}
    ${g("s7-head", heading(["ฮับพลังงานไร้สาย", "แห่งอาเซียน!"], { y: 200, size: 82, fill: "#ffd166" }))}
  `;
  const js = `
    pop("#s7-tower", 0.3, 540, 720, { d: .6 });
    pop("#s7-head", 1.2, 540, 240, { d: .55 });
    slide("#s7a-w", 0.3, -240, 0, { d: .9 }); slide("#s7y-w", 0.3, 240, 0, { d: .9 });
    bob("#s7a-b", 0.5, 10.3, 8, .5); bob("#s7y-b", 0.5, 10.3, 8, .48);
    cam("#s7-cam", [{ t: 0, s: 1.0, d: .01 }, { t: 2.0, s: 1.06, d: 7.5, e: "sine.inOut" }]);
  `;
  return { svg, js, reg };
}

// ---------------- Scene 8: Punchline — Free-tier blackout + mobile phone ad screen ----------------
function scene8() {
  const reg = [];
  const adInner = `<rect x="-96" y="-180" width="192" height="78" rx="18" fill="#1a1208"/>
    ${txt(0, -142, "แพ็กเกจฟรี", { size: 22, weight: 900, fill: "#ffd166" })}
    ${txt(0, -114, "โฆษณาคั่น", { size: 17, weight: 700, fill: "#ffffff" })}
    ${txt(0, -56, "ไฟดับ 30 วินาที", { size: 22, weight: 900, fill: "#e63946" })}
    ${txt(0, -24, "ทุก ๆ 1 ชั่วโมง", { size: 18, weight: 700, fill: "#5a6a7a" })}
    ${txt(0, 38, "00:30", { size: 42, weight: 900, fill: "#1a1208" })}
    <rect x="-78" y="88" width="156" height="52" rx="12" fill="#e63946"/>
    ${txt(0, 121, "ข้ามโฆษณา ฿199", { size: 17, weight: 800, fill: "#ffffff" })}`;
  const svg = `
    ${kitchenFupBg()}
    <rect id="s8-black" width="1080" height="1920" fill="#07050c" opacity="0"/>
    <circle id="s8-glow" cx="660" cy="1040" r="380" fill="url(#spot)" opacity="0"/>
    ${hero(reg, "s8y", 240, 1430, 1.12, { expressions: ["neutral", "shocked"], armL: 20, armR: 20 })}
    ${g("s8-comic", comic(240, 860, "ปึ๊บ!!", 82, "#ffd166", -8))}
    ${g("s8-ad", phone(660, 1040, 1.05, 4, adInner), hide)}
    ${g("s8-pill", powerPill("แพ็กเกจ", "ฟรี (มีโฆษณา)", { color: "#e63946" }))}
    ${g("s8-badge", signalBadge(0, "ไฟดับ 30 วินาที", "โฆษณาคั่นแพ็กเกจฟรี", { alert: true }))}
  `;
  const js = `
    ${[...Array(11)].map((_, i) => `tl.to("#s8-black", { opacity: ${i % 2 === 0 ? 0.85 : 0.05}, duration: 0.10 }, ${(0.35 + i * 0.55).toFixed(2)});`).join("\n    ")}
    fadeIn("#s8-glow", 0.5, .25);
    face("s8y", "shocked", 0.35);
    arm("s8y", "L", 0.35, 130, .2); arm("s8y", "R", 0.35, -130, .2);
    jump("#s8y-b", 0.35, 42, .45);
    shake("#s8-shk", 0.35, 10, .35);
    pop("#s8-comic", 0.4, 240, 860, { d: .35 });
    badgeIn("#s8-badge", 0.55); pop("#s8-pill", 0.8, 880, 410, { d: .4 });
    pop("#s8-ad", 1.1, 660, 1040, { d: .45 });
    cam("#s8-cam", [{ t: 0, s: 1.0, d: .01 }, { t: 1.0, s: 1.06, d: 3.5, e: "power1.out" }]);
  `;
  return { svg, js, reg, noOut: true };
}

const FNS = [scene0, scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
const FONT_CSS = ["SemiBold:600", "Bold:700", "ExtraBold:800", "Black:900"].map((f) => {
  const [n, w] = f.split(":");
  return `@font-face { font-family: Kanit; font-weight: ${w}; font-display: block; src: url("assets/fonts/Kanit-${n}.ttf") format("truetype"); }`;
}).join("\n");

mkdirSync(join(proj, "compositions"), { recursive: true });
const clips = [];
for (let i = 0; i < 9; i++) {
  const start = BOUNDS[i], end = i < 8 ? BOUNDS[i + 1] : TOTAL, dur = +(end - start).toFixed(3);
  const sc = FNS[i](start);
  const id = `scene-${i}`, p = `s${i}`;
  const ids = sc.reg.map((r) => r.id);
  const html = `<template>
  <style>
    ${FONT_CSS}
    #root { position: absolute; inset: 0; overflow: hidden; background: #0c0806; font-family: Kanit, sans-serif; }
    .clip, .io, .cam, .shk { position: absolute; inset: 0; }
    .io, .cam { transform-origin: 50% 50%; }
    svg.scene { position: absolute; inset: 0; width: 1080px; height: 1920px; overflow: hidden; }
  </style>
  <div data-hf-id="hf-${id}" id="root" data-composition-id="${id}" data-width="1080" data-height="1920" data-layout-allow-overflow data-layout-allow-overlap>
    <div data-hf-id="hf-${id}-clip" class="clip" data-start="0" data-duration="${dur}" data-track-index="1" data-hold>
      <div class="io" id="${p}-io"><div class="cam" id="${p}-cam"><div class="shk" id="${p}-shk">
        <svg class="scene" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
          ${DEFS}
          <defs><radialGradient id="${p}-vig" cx="50%" cy="45%" r="72%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>
          ${sc.svg}
          <rect x="0" y="0" width="1080" height="1920" fill="url(#${p}-vig)" pointer-events="none"/>
        </svg>
      </div></div></div>
    </div>
  </div>
  <script>
  (() => {
    const SCENE_DUR = ${dur};
    ${RUNTIME}
    ${EXTRA}
    ${sc.js}
    blinkAll(${JSON.stringify(ids)}, ${23 + i});
    sceneIO("#${p}-io", { in: ${i > 0}, out: ${!sc.noOut} });
    window.__timelines = window.__timelines || {};
    window.__timelines["${id}"] = tl;
  })();
  </script>
</template>
`;
  writeFileSync(join(proj, "compositions", `${id}.html`), html);
  clips.push(`      <div data-hf-id="hf-clip-${id}" id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${start}" data-duration="${dur}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>`);
  console.log("wrote", id, "dur", dur, "chars", ids.length);
}

// ---------------- Subtitles (timed to assets/audio/wireless-thailand.wav segments) ----------------
const CUES = [
  [0.05, 3.80, "ถ้าวันหนึ่ง ประเทศไทย|ใช้ไฟฟ้าแบบไร้สาย"],
  [3.90, 8.20, "ไม่มีปลั๊ก ไม่มีสายไฟ|และไม่มีเสาไฟพันกันอีกต่อไป"],
  [8.30, 11.20, "และนี่คือสิ่งที่จะเกิดขึ้น"],
  [11.60, 14.30, "สัญญาณเต็ม 4 ขีด… ในบ้านไร้ปลั๊ก"],
  [14.40, 17.50, "มือถือชาร์จเองตั้งแต่อยู่ในกระเป๋า"],
  [17.60, 20.60, "ยกหม้อหุงข้าวไปกลางสวน|ก็ยังหุงได้"],
  [20.70, 23.45, "สายพ่วงทั้งบ้าน… กลายเป็นของโบราณ"],
  [23.80, 26.00, "โซนแรงสูง… ถนนสุขุมวิท"],
  [26.10, 30.20, "รถไฟฟ้าและพี่วิน|ชาร์จแบตกลางถนนแบบไม่มีวันหมด"],
  [30.30, 32.10, "แต่คนเดินริมฟุตบาท…"],
  [32.20, 35.15, "ผมตั้งชี้ฟูกันทั้งซอย|เพราะไฟฟ้าสถิต"],
  [35.50, 38.40, "เหลือ 1 ขีด… จุดอับสัญญาณในซอยลึก"],
  [38.50, 41.50, "พอเดินเข้าซอยแคบ|พัดลมเริ่มหมุนเอื่อย"],
  [41.60, 46.10, "ชาวบ้านต้องถือหม้อหุงข้าวเดินหาคลื่น…|เหมือนชูมือถือหาเน็ต"],
  [46.50, 49.80, "ตรวจพบอุปกรณ์แปลกปลอม…|ข้างบ้านดูดไฟ"],
  [49.90, 52.90, "ไม่อยู่บ้านทั้งเดือน|แต่ค่าไฟพุ่งเป็นหมื่น"],
  [53.00, 56.60, "ชะโงกดู… ข้างบ้านหันจานรับคลื่น|มาทางห้องเราเต็ม ๆ"],
  [56.70, 60.35, "สุดท้ายทุกบ้านต้องตั้งรหัสผ่านให้…|ปลั๊กอากาศ"],
  [60.75, 64.40, "ไฟหมดโควต้า เหลือ 12 โวลต์…|แพ็กเกจปลายเดือน"],
  [64.50, 67.60, "ใช้ไฟเกินโควต้า ความแรงเลยตก"],
  [67.70, 72.10, "ไมโครเวฟอุ่นข้าวกล่องเดียว…|ใช้เวลาครึ่งชั่วโมง"],
  [72.20, 76.95, "อยากต้มมาม่าให้เดือด|ต้องกดซื้อโปรเสริมเพิ่มโวลต์"],
  [77.35, 79.45, "สัญญาณรวน… วันพายุเข้า"],
  [79.55, 82.20, "ฟ้าแลบกลางกรุง|คลื่นไฟฟ้าตีกันกลางอากาศ"],
  [82.30, 84.60, "ไฟถนนกะพริบเป็นดิสโก้"],
  [84.70, 87.45, "ส่วนคนทั้งซอย… เดินตัวเกร็งกันเป็นแถว"],
  [87.85, 91.20, "รัฐบาลเลยแก้เกม…|ตั้งเสาส่งยักษ์กลางอ่าวไทย"],
  [91.30, 94.70, "จนไทยกลายเป็น…|ฮับพลังงานไร้สายแห่งอาเซียน"],
  [94.80, 98.10, "ประเทศเพื่อนบ้านต้องมาขอซื้อคลื่นไฟจากเรา"],
  [98.45, 103.80, "ยกเว้นคนไทยที่ใช้แพ็กเกจฟรี…|มีโฆษณาคั่น ไฟดับ 30 วินาทีทุกชั่วโมง"],
];

const seg = new Intl.Segmenter("th", { granularity: "word" });
const visLen = (s) => [...s].filter((ch) => !/[ัิ-ฺ็-๎\s]/.test(ch)).length;
const cues = CUES.map(([s, e, text0], k) => {
  const parts = text0.split("|"); const text = parts.join("");
  const groups = []; let brk = -1;
  parts.forEach((part, pi) => {
    const words = [...seg.segment(part)].map((x) => x.segment); let cur = ""; const pg = [];
    for (const w of words) {
      if (/^\s+$/.test(w)) { if (cur) pg.push(cur); pg.push(" "); cur = ""; continue; }
      cur += w; if (visLen(cur) >= 4) { pg.push(cur); cur = ""; }
    }
    if (cur) { if (pg.length && pg[pg.length - 1] !== " " && visLen(cur) < 3) pg[pg.length - 1] += cur; else pg.push(cur); }
    groups.push(...pg); if (pi === 0 && parts.length > 1) brk = groups.length - 1;
  });
  const total = visLen(text); let acc = 0; const span = (e - s) * 0.88;
  const gt = groups.map((gp) => { const tt = s + span * (acc / Math.max(1, total)); acc += visLen(gp); return +tt.toFixed(3); });
  return { k, s, e, text, groups, gt, brk };
});
cues.forEach((c, i) => {
  const next = cues[i + 1];
  const hold = next ? Math.min(c.e + 0.6, next.s - 0.04) : Math.min(c.e + 1.2, TOTAL - 0.1);
  c.out = +Math.max(c.e, hold).toFixed(3);
});
const escH = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const cueHtml = cues.map((c) => {
  let inner = "";
  c.groups.forEach((gp, gi) => {
    inner += gp === " " ? `<span class="sp"> </span>` : `<span class="wg">${escH(gp)}</span>`;
    if (gi === c.brk) inner += "<br>";
  });
  return `<div class="cue" id="cue-${c.k}"><div class="ln">${inner}</div></div>`;
}).join("\n      ");
const subJs = cues.map((c) => {
  const L = [`tl.set("#cue-${c.k}", { opacity: 1 }, ${Math.max(0, c.s - 0.05).toFixed(3)});`];
  L.push(`tl.fromTo("#cue-${c.k} .ln", { y: 14, scale: .96 }, { y: 0, scale: 1, duration: .18, ease: "power2.out" }, ${Math.max(0, c.s - 0.05).toFixed(3)});`);
  let wi = 0;
  c.groups.forEach((gp, gi) => {
    if (gp === " ") return;
    const tt = c.gt[gi];
    L.push(`tl.fromTo($$("#cue-${c.k} .wg")[${wi}], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .14, ease: "power2.out" }, ${Math.max(0, tt - 0.04).toFixed(3)});`);
    L.push(`tl.fromTo($$("#cue-${c.k} .wg")[${wi}], { color: "#ffd84a" }, { color: "#ffffff", duration: .5, ease: "power1.in", immediateRender: false }, ${(tt + 0.12).toFixed(3)});`);
    wi++;
  });
  L.push(`tl.set("#cue-${c.k}", { opacity: 0 }, ${c.out.toFixed(3)});`);
  return L.join("\n    ");
}).join("\n    ");

writeFileSync(join(proj, "compositions", "subs.html"), `<template>
  <style>
    ${FONT_CSS}
    #root { position: absolute; inset: 0; overflow: hidden; pointer-events: none; font-family: Kanit, sans-serif; }
    .clip { position: absolute; inset: 0; }
    .cue { position: absolute; left: 50px; width: 860px; bottom: 330px; text-align: center; opacity: 0; }
    .ln { display: inline-block; font-size: 46px; line-height: 1.38; font-weight: 800; color: #fff; padding: 7px 22px 12px; border-radius: 18px;
          background: rgba(16, 10, 6, .62); text-shadow: 0 3px 0 #1a0e06, 0 0 14px rgba(0,0,0,.6); transform-origin: 50% 100%; }
    .wg { display: inline-block; opacity: 0; white-space: nowrap; }
    .sp { display: inline-block; width: .32em; }
  </style>
  <div data-hf-id="hf-subs" id="root" data-composition-id="subs" data-width="1080" data-height="1920" data-layout-allow-overflow data-layout-allow-overlap>
    <div data-hf-id="hf-subs-clip" class="clip" data-start="0" data-duration="${TOTAL}" data-track-index="0">
      ${cueHtml}
    </div>
  </div>
  <script>
  (() => {
    const tl = gsap.timeline({ paused: true });
    const $$ = (s) => Array.from(document.querySelectorAll(s));
    ${subJs}
    window.__timelines = window.__timelines || {};
    window.__timelines["subs"] = tl;
  })();
  </script>
</template>
`);

const ts = (x) => {
  const ms = Math.round(x * 1000);
  const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60, z = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(z).padStart(3, "0")}`;
};
mkdirSync(join(proj, "renders"), { recursive: true });
writeFileSync(join(proj, "renders", "wireless-thailand-v1.srt"), cues.map((c, i) => `${i + 1}\n${ts(c.s)} --> ${ts(c.out)}\n${CUES[i][2].replace("|", "\n")}\n`).join("\n"));

// ---------------- FX: flare + streaks at scene cuts ----------------
writeFileSync(join(proj, "compositions", "fx.html"), `<template>
  <style>
    #root { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
    .clip { position: absolute; inset: 0; }
    #fx-flare { position: absolute; left: -400px; top: 0; width: 1880px; height: 1920px; opacity: 0; mix-blend-mode: screen;
      background: linear-gradient(100deg, rgba(160,220,255,0) 32%, rgba(90,208,255,.45) 46%, rgba(255,250,230,.95) 50%, rgba(255,209,102,.45) 54%, rgba(160,220,255,0) 68%); }
    #fx-burst { position: absolute; inset: 0; opacity: 0; mix-blend-mode: screen; background: radial-gradient(circle at 50% 50%, rgba(220,245,255,.55) 0%, rgba(90,208,255,.18) 40%, rgba(0,0,0,0) 70%); }
    .streak { position: absolute; height: 6px; border-radius: 3px; background: rgba(255,255,255,.85); opacity: 0; }
  </style>
  <div data-hf-id="hf-fx" id="root" data-composition-id="fx" data-width="1080" data-height="1920" data-layout-allow-overflow data-layout-allow-overlap>
    <div data-hf-id="hf-fx-clip" class="clip" data-start="0" data-duration="${TOTAL}" data-track-index="0">
      <div id="fx-burst"></div><div id="fx-flare"></div>
      ${[...Array(8)].map((_, i) => `<div class="streak" id="fx-s${i}" style="top:${180 + i * 210}px;left:-600px;width:${380 + (i * 97) % 300}px"></div>`).join("")}
    </div>
  </div>
  <script>
  (() => {
    const tl = gsap.timeline({ paused: true });
    ${JSON.stringify(BOUNDS.slice(1))}.forEach((b, i) => {
      const dir = i % 2 ? -1 : 1;
      tl.fromTo("#fx-flare", { opacity: 0, x: -900 * dir }, { keyframes: [{ opacity: .55, x: -100 * dir, duration: .22, ease: "power2.in" }, { opacity: 0, x: 700 * dir, duration: .32, ease: "power2.out" }], immediateRender: false }, b - 0.22);
      tl.fromTo("#fx-burst", { opacity: 0 }, { keyframes: [{ opacity: .9, duration: .12 }, { opacity: 0, duration: .3 }], immediateRender: false }, b - 0.08);
      for (let k = 0; k < 8; k++) tl.fromTo("#fx-s" + k, { opacity: 0, x: dir > 0 ? 0 : 2200 }, { keyframes: [{ opacity: .8, duration: .08 }, { x: dir > 0 ? 2200 : -200, opacity: 0, duration: .3 }], immediateRender: false }, b - 0.2 + (k % 4) * 0.025);
    });
    window.__timelines = window.__timelines || {};
    window.__timelines["fx"] = tl;
  })();
  </script>
</template>
`);

writeFileSync(join(proj, "index.html"), `<!doctype html>
<html lang="th">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: #0c0806; }
    </style>
  </head>
  <body>
    <div data-hf-id="hf-main" id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1080" data-height="1920">
${clips.join("\n")}
      <div data-hf-id="hf-clip-fx" id="fx" data-composition-id="fx" data-composition-src="compositions/fx.html" data-start="0" data-duration="${TOTAL}" data-track-index="2" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
      <div data-hf-id="hf-clip-subs" id="subs" data-composition-id="subs" data-composition-src="compositions/subs.html" data-start="0" data-duration="${TOTAL}" data-track-index="3" data-track-kind="captions" data-width="1080" data-height="1920"></div>
      <audio data-hf-id="hf-clip-mix" id="mix" class="clip" src="assets/audio/mix.wav" data-start="0" data-duration="${TOTAL}" data-track-index="4"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
mkdirSync(join(proj, "assets/audio"), { recursive: true });
writeFileSync(join(proj, "assets/audio/cues.json"), JSON.stringify({ BOUNDS, TOTAL, cues: CUES.map(([s, e, x]) => ({ s, e, text: x.replace("|", " ") })) }, null, 1));
console.log("index.html written:", TOTAL, "s;", cues.length, "subtitle cues");
