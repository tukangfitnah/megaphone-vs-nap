// megaphone-vs-nap — one caption-free picture for the make.fun bounty
// "World's Worst Alarm Clock: Wake the Cat".
// The artwork ships in this repository as entry.png; this program checks
// that it is a whole PNG inside the scorer's limits and writes those exact
// bytes to the output path, so every run is byte-identical.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const picture = readFileSync(join(here, "entry.png"));

const MAX_BYTES = 1024 * 1024;
const MAX_SIDE = 1024;

if (picture.length === 0 || picture.length > MAX_BYTES) {
  throw new Error(`entry.png is ${picture.length} bytes, outside 1..${MAX_BYTES}`);
}

const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
for (let i = 0; i < signature.length; i++) {
  if (picture[i] !== signature[i]) {
    throw new Error("entry.png does not start with the PNG signature");
  }
}

// IHDR is the first chunk: width and height are big-endian at bytes 16..24.
const width = picture.readUInt32BE(16);
const height = picture.readUInt32BE(20);
if (width === 0 || height === 0 || width > MAX_SIDE || height > MAX_SIDE) {
  throw new Error(`entry.png is ${width}x${height}, outside 1..${MAX_SIDE} per side`);
}

// The final 12 bytes must be the empty IEND chunk, so the file is whole.
const tail = picture.subarray(picture.length - 12);
const iend = Buffer.from([0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);
if (!tail.equals(iend)) {
  throw new Error("entry.png does not end with a complete IEND chunk");
}

// The joke is the contrast: every noise-making tool the clock owns, spent
// at once, against one cat whose sleep does not move a whisker. Keeping the
// shipped bytes untouched is what preserves that contrast exactly as drawn.
const outDir = process.env.MAKEFUN_OUTPUT_DIR?.trim() || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), picture);
console.log(`wrote ${picture.length} bytes (${width}x${height}) to ${join(outDir, "entry.png")}`);
