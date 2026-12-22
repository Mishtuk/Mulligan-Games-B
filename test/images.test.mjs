// Every picture a built page names: the file is there and the page states its real size. Pictures the scripts add: tools/a11y-check.mjs, and releases.test.mjs for their data.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { dist, html, needsBuild, pages, ranOn } from './built.mjs';

const attr = (tag, n) => tag.match(new RegExp(`\\s${n}="([^"]*)"`))?.[1];
const size = async (u) => { const m = await sharp(path.join(dist, u)).metadata(); return [m.width, m.height]; }; // throws when the file is missing

test('every built <img> carries the real pixel size of its file, and every srcset file is as wide as it says', needsBuild, async (t) => {
  ranOn(t); let n = 0;
  for (const p of pages) for (const [tag] of html(p).replace(/<template\b[\s\S]*?<\/template>/g, '').matchAll(/<(?:img|source)\b[^>]*>/g)) {
    if (tag.startsWith('<img')) { n++; assert.deepEqual([+attr(tag, 'width'), +attr(tag, 'height')], await size(attr(tag, 'src')), `${p}: ${tag}`); assert.notEqual(attr(tag, 'alt'), undefined, `${p}: ${tag}`); }
    for (const c of attr(tag, 'srcset')?.split(/,\s*/) ?? []) { const [u, w] = c.split(/\s+/), [real] = await size(u); if (w) assert.equal(w, real + 'w', `${p}: ${u}`); }
  }
  assert.ok(n >= pages.length, n + ' pictures');
});

// "(min-width: 60rem) 40vw, 92vw" at a width. That "sizes" is true to the page is measured in a browser: tools/a11y-check.mjs.
const slot = (sizes, vw) => { for (const s of sizes.split(/,\s*/)) { const [, min, n, unit] = s.match(/^(?:\(min-width: ([\d.]+)rem\) )?([\d.]+)(vw|px)$/); if (!min || vw >= min * 16) return unit === 'vw' ? vw * n / 100 : +n; } };
test('the file a browser picks is at most twice its slot at 390, 768 and 1280', needsBuild, (t) => {
  ranOn(t); let n = 0;
  for (const p of pages) for (const [tag] of html(p).replace(/<template\b[\s\S]*?<\/template>/g, '').matchAll(/<img\b[^>]*\ssizes=[^>]*>/g)) {
    const list = attr(tag, 'srcset').split(/,\s*/).map((c) => c.split(/\s+/)).map(([u, w]) => [u, parseInt(w)]).sort((a, b) => a[1] - b[1]);
    for (const vw of [390, 768, 1280]) { n++; const s = slot(attr(tag, 'sizes'), vw), [u, w] = list.find(([, x]) => x >= s) ?? list.at(-1); assert.ok(w <= 2 * s, `${p}: ${u} for a ${Math.round(s)}px slot at ${vw}`); }
  }
  assert.ok(n > 0);
});

test('a large picture of a set loads first, the others wait', needsBuild, (t) => {
  const list = pages.filter((p) => p.startsWith('shop/')); ranOn(t, list);
  for (const p of list) { const sets = [...html(p).matchAll(/<img\b[^>]*\/media\/releases\/[^>]*>/g)].map((m) => m[0]); for (const [i, tag] of sets.entries()) assert.match(tag, i ? /loading="lazy"/ : /fetchpriority="high"/, p); }
});

test('every drawing a page asks for is in the art file', needsBuild, (t) => {
  ranOn(t); const ids = new Set([...fs.readFileSync(path.join(dist, 'img/art.svg'), 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const p of pages) for (const [, id] of html(p).matchAll(/\/img\/art\.svg#([\w-]+)/g)) assert.ok(ids.has(id), `${p}: ${id}`);
});
