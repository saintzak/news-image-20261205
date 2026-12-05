// news-image-20261205 entry (Node 22, standard library only).
//
// The picture is drawn ahead of time: src/build.mjs turns data/stories.json into a page and screenshots it into
// entry.png. This program only checks that picture against the gate's limits and writes it out, so the grader needs
// no browser and both of its runs write the same bytes.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const LIMITS = { bytes: 1_048_576, width: 1024, height: 1024 };
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const picture = readFileSync(new URL('./entry.png', import.meta.url));

// A PNG starts with an eight-byte signature, then the IHDR chunk holding width and height as big-endian 32-bit numbers.
function pngSize(bytes: Buffer): { width: number; height: number } {
  const isPng = PNG_MAGIC.every((value, index) => bytes[index] === value);
  if (!isPng || bytes.toString('ascii', 12, 16) !== 'IHDR') throw new Error('entry.png is not a PNG');
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

const { width, height } = pngSize(picture);
const problems: string[] = [];
if (picture.length > LIMITS.bytes) problems.push(`${picture.length} bytes is over the ${LIMITS.bytes} byte cap`);
if (width > LIMITS.width || height > LIMITS.height) problems.push(`${width}x${height} is over ${LIMITS.width}x${LIMITS.height}`);
for (const problem of problems) console.error(`entry.png: ${problem}`);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), picture);
