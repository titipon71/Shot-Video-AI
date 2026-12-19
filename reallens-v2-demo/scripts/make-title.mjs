// Renders the 9:16 series title (title/index.html: 1080×1920, transparent, looped Thai bold) to
// renders/title_1080x1920.png with HyperFrames' png-sequence output (RGBA), for ../shared/serial-kit/pack-9x16.mjs.
// title/index.html is written by scripts/build-video.mjs.
import { spawnSync } from "node:child_process";
import { readdirSync, copyFileSync, rmSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const frames = join(ROOT, "renders/title-frames");
rmSync(frames, { recursive: true, force: true });
mkdirSync(join(ROOT, "renders"), { recursive: true });
const r = spawnSync(`npx --yes hyperframes@0.8.226 render title --format png-sequence -o "${frames}" --quiet`, { cwd: ROOT, stdio: "inherit", shell: true });
if (r.status !== 0) process.exit(r.status ?? 1);
const pngs = readdirSync(frames).filter((f) => f.endsWith(".png")).sort();
if (!pngs.length) throw new Error(`no PNG frames in ${frames}`);
const out = join(ROOT, "renders/title_1080x1920.png");
copyFileSync(join(frames, pngs[0]), out);
console.log(`wrote ${out} (from ${pngs.length} frame(s))`);
