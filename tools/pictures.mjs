// Cuts a publisher's picture to the widths the site loads: node tools/pictures.mjs <publisher's file> <name> <width> [<width> ...]
// Plain resizing, and only smaller. An AI enlarger draws faces and small print that are not on the box (owner, 2026-12-25, D52): a picture that is too small needs a larger file.
import path from 'node:path';
import sharp from 'sharp';

const [file, name, ...widths] = process.argv.slice(2);
if (!file || !/^[a-z0-9-]+$/.test(name ?? '') || !widths.length) { console.error('node tools/pictures.mjs <publisher\'s file> <name> <width> [<width> ...]'); process.exit(1); }
let img = sharp(file);
if ((await img.metadata()).hasAlpha && !(await img.stats()).isOpaque) img = sharp(await img.trim({ background: '#0000', threshold: 1 }).png().toBuffer()); // a box that is cut out: its own width counts, not the empty room around it
const fileWidth = (await img.metadata()).width, rows = [];
let last;
for (const w of [...new Set(widths.map((x) => Math.min(+x, fileWidth)))].sort((a, b) => a - b)) {
  const url = `/media/releases/${name}-${w}.webp`;
  last = await img.clone().resize({ width: w, kernel: 'lanczos3' }).webp({ quality: 88, effort: 6 }).toFile(path.join(import.meta.dirname, '../public', url));
  rows.push([url, w]);
}
console.log(JSON.stringify({ webp: rows, width: last.width, height: last.height, fileWidth }, null, 2));
