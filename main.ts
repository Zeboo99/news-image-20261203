// news-image-20261203 — "The World in One Image" (Thursday, 3 December 2026).
// A small deterministic copy program: it takes the finished front-page PNG that
// ships in this repo (entry.png, drawn locally from six real headlines of the
// day) and writes it to the grader's output directory as entry.png.
// No network, no randomness, no generated files besides the single output.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1024 * 1024; // competition limit: one image, at most 1 MiB.

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const source = join(here, "entry.png");
  if (!existsSync(source)) {
    throw new Error(`entry.png not found next to main.ts (looked in ${here})`);
  }
  const bytes = readFileSync(source);
  if (bytes.length < PNG_SIGNATURE.length || !bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("entry.png is not a valid PNG file");
  }
  if (bytes.length > MAX_BYTES) {
    throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB limit`);
  }
  const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "output"));
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.png");
  copyFileSync(source, target);
  // Round-trip check: the written file must be byte-identical to the source.
  const written = readFileSync(target);
  if (!written.equals(bytes)) {
    throw new Error("written entry.png does not match the source bytes");
  }
  console.log(`Wrote ${target} (${bytes.length} bytes)`);
}

main();
