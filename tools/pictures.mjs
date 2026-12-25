// Cuts a publisher's picture to the widths the site loads: node tools/pictures.mjs <publisher's file> <name> <width> [<width> ...] [--large <the same picture from tools/enlarge.py>]
// Plain resizing, and only smaller: an AI enlarger on its own draws faces and small print that are not on the box (D52). Look for a larger file first; without one, tools/enlarge.py makes a larger picture that is still the same one (D53).
import path from 'node:path';
import sharp from 'sharp';

const args = process.argv.slice(2), at = args.indexOf('--large'), large = at < 0 ? null : args.splice(at, 2)[1], [file, name, ...widths] = args;
if (!file || !/^[a-z0-9-]+$/.test(name ?? '') || !widths.length || (at >= 0 && !large)) { console.error('node tools/pictures.mjs <publisher\'s file> <name> <width> [<width> ...] [--large <file>]'); process.exit(1); }
const open = async (f) => {
  let img = sharp(f), quality = 82;
  if ((await img.metadata()).hasAlpha && !(await img.stats()).isOpaque) quality = 86, img = sharp(await img.trim({ background: '#0000', threshold: 1 }).png().toBuffer()); // a box that is cut out: its own width counts, not the empty room around it
  return { img, quality, width: (await img.metadata()).width };
};
const own = await open(file), big = large ? await open(large) : own, rows = [];
let last;
for (const w of [...new Set(widths.map((x) => Math.min(+x, big.width)))].sort((a, b) => a - b)) {
  const url = `/media/releases/${name}-${w}.webp`, { img, quality } = w > own.width ? big : own; // up to its own width always from the publisher's file
  last = await img.clone().resize({ width: w, kernel: 'lanczos3' }).webp({ quality, effort: 6, smartSubsample: true }).toFile(path.join(import.meta.dirname, '../public', url));
  rows.push([url, w]);
}
console.log(JSON.stringify({ webp: rows, width: last.width, height: last.height, fileWidth: own.width }, null, 2));
