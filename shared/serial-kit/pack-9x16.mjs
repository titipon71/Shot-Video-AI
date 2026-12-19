#!/usr/bin/env node
// 9:16 package (style template §8.2 / §15.5): black 1080×1920 canvas, the 16:9 master scaled to a 1080×608 band at
// y = 656, and the series title PNG (1080×1920, transparent, rendered from HTML with a looped font) on top.
// Usage: node pack-9x16.mjs <film_16x9.mp4> <title_1080x1920.png> <film_9x16.mp4>
import { spawnSync } from "node:child_process";

export function pack9x16(input, title, output) {
  const args = [
    "-y", "-v", "error", "-i", input, "-i", title, "-filter_complex",
    "[0:v]scale=1080:608:flags=lanczos[band];color=c=black:s=1080x1920:r=30[bg];" +
      "[bg][band]overlay=0:656:shortest=1[v1];[v1][1:v]overlay=0:0[v]",
    "-map", "[v]", "-map", "0:a", "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", output,
  ];
  const r = spawnSync("ffmpeg", args, { stdio: "inherit" });
  if (r.status !== 0) throw new Error(`ffmpeg exited with ${r.status}`);
  return output;
}

if (process.argv[1] && process.argv[1].endsWith("pack-9x16.mjs")) {
  const [input, title, output] = process.argv.slice(2);
  if (!input || !title || !output) {
    console.error("usage: node pack-9x16.mjs <film_16x9.mp4> <title_1080x1920.png> <film_9x16.mp4>");
    process.exit(2);
  }
  pack9x16(input, title, output);
  console.log(`wrote ${output}`);
}
