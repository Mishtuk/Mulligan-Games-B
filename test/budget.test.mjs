import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { SITE_URL } from '../src/lib/site.js';
import { dist, html, needsBuild, pages, ranOn, read, root, walk } from './built.mjs';

const bytes = (f) => fs.readFileSync(path.join(dist, f));
// The most a page may weigh (HTML, CSS and scripts gzipped; raw adds the fonts): Home and Events (a page with a form, D36) as measured on 2026-12-22 plus 5%,
// less what the comments and spaces weighed that no longer ship (D41.10: 5,362 and 6,945 bytes gzipped). That room is speed for visitors: trim before raising a limit.
// The one sheet for every change (DESIGN.md, Motion): Events 1,239 zipped more, 45,500 at most.
const PLAIN = { raw: 143015, gzip: 35499 }, FORM = { raw: 165146, gzip: 45500 };
// Home alone: what it measures with the deal on the stage, a line for each day of the week and one style sheet (D42.10, once: 38,900 gzipped and 149,000 raw at most). Out went the built dates, the other days' full rows,
// the second and third championship card, the stage's fades, two small modules and the form rules.
// D45: 550 more zipped and 699 raw (38,302 and 146,912 measured), for cards that come up under the pointer and whose links take a press, a pile that lies on no words and a card back painted in CSS. First the hand's rules left site.css, so the other pages weigh less than before.
// Then the one sheet for every change: 990 zipped and 2,980 raw more, for a page where nothing is suddenly there or gone.
const HOME = { raw: 149900, gzip: 39300 };
// That was with 10 sets in Home's data. Each set more brings its own bytes (850 raw measured on 2026-12-22, with pictures), so whoever adds one stays green; after four more an old one has to go.
const SETS = 10, MORE = 4, SET = { raw: 850, gzip: 250 };
function homeLimit(h) {
  const n = JSON.parse(h.match(/id="releases-data"[^>]*>([\s\S]*?)<\/script>/)[1]).length, more = Math.max(0, n - SETS);
  assert.ok(more <= MORE, `Home carries ${n} sets, ${SETS + MORE} is the most: take the oldest one out of src/data/releases.json, and its pictures out of public/media/releases`);
  return { raw: HOME.raw + more * SET.raw, gzip: HOME.gzip + more * SET.gzip };
}
// As if the address were still the placeholder, so that a longer real one costs nothing.
const page = (p) => Buffer.from(html(p).replaceAll(SITE_URL, 'https://mulligangames.example'));

// Every CSS and JS file the page loads: linked files plus the modules they import.
function assets(h) {
  const seen = new Set(), queue = [...h.matchAll(/(?:href|src)="(\/(?:_astro|js)\/[^"]+)"/g)].map((m) => m[1]);
  for (let f; (f = queue.pop());) {
    if (seen.has(f)) continue; seen.add(f);
    if (f.endsWith('.js')) for (const m of bytes(f).toString().matchAll(/(?:from|import)\s*["'](?:\.\/|\/js\/)([^"']+)["']/g)) queue.push('/js/' + m[1]);
  }
  return [...seen];
}
const fonts = () => fs.readdirSync(path.join(dist, 'fonts')).filter((f) => f.endsWith('.woff2')).map((f) => '/fonts/' + f);

test('page weight: HTML, CSS, scripts and fonts stay within the limit for Home, with a form within the one for Events', needsBuild, (t) => {
  ranOn(t); const f = fonts().reduce((n, x) => n + bytes(x).length, 0);
  for (const p of pages) {
    const most = /<form\b[^>]*method="post"/.test(html(p)) ? FORM : p === 'index.html' ? homeLimit(html(p)) : PLAIN, files = [page(p), ...assets(html(p)).map(bytes)], raw = files.reduce((n, x) => n + x.length, f), gzip = files.reduce((n, x) => n + zlib.gzipSync(x).length, 0);
    t.diagnostic(`${p}: ${raw} raw, ${gzip} gzipped`);
    assert.ok(raw <= most.raw, `${p}: ${raw} raw`); assert.ok(gzip <= most.gzip, `${p}: ${gzip} gzipped`);
  }
});

test('fonts: each file has its @font-face, and every page preloads both', needsBuild, (t) => {
  ranOn(t); const css = walk(path.join(dist, '_astro')).filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  for (const f of fonts()) assert.ok(css.includes(f), f);
  for (const p of pages) {
    const links = [...html(p).matchAll(/<link rel="preload"[^>]*as="font"[^>]*>/g)].map((m) => m[0]);
    assert.deepEqual(links.map((l) => l.match(/href="([^"]+)"/)[1]), ['/fonts/protest-strike.woff2', '/fonts/familjen-grotesk.woff2'], p);
    for (const l of links) assert.match(l, /crossorigin/); // a font fetch is a CORS request; without it the preload is wasted
  }
});

// No code is left here: only the font licences and what 08b keeps on purpose. An entry that is used or gone fails too, so the list stays true.
const LATER = 'kept on purpose (08b)';
const UNUSED = {
  'public/fonts/familjen-grotesk-LICENSE.txt': 'the licence ships with the font', 'public/fonts/protest-strike-LICENSE.txt': 'the licence ships with the font',
  ...Object.fromEntries(['public/img/logo/mulligan-games-240.webp', 'public/img/logo/mulligan-games-960.webp', 'public/img/logo/mulligan-games-1280.webp', 'src/lib/photo.js', 'src/data/instagram.json',
    ...['championships', 'series'].flatMap((n) => ['480.webp', '960.webp', '960.jpg'].map((x) => `public/media/instagram/ig-${n}-${x}`))].map((f) => [f, LATER])),
};
test('dead code: every file in public/ and src/ is used by a built page, the Worker or a tool, or named here', needsBuild, (t) => {
  ranOn(t);
  const rel = (f) => path.relative(root, f).replaceAll('\\', '/'), all = [...walk(path.join(root, 'public')), ...walk(path.join(root, 'src'))].map(rel), used = new Set();
  const add = (f) => { if (used.has(f) || !all.includes(f)) return; used.add(f); if (/\.(?:js|ts|astro|css)$/.test(f)) scan(read(f).replace(/(^|\s)\/\/ .*$/gm, ''), f); }; // a path in a comment is not a use
  const scan = (s, from) => {
    for (const [u] of s.matchAll(/\/(?:js|img|media|fonts)\/[\w./-]+|\/favicon[\w.-]*/g)) add('public' + u);
    if (from) for (const m of s.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) add(path.posix.join(path.posix.dirname(from), m[1]));
  };
  for (const p of pages) scan(html(p));
  for (const f of ['public/_headers', 'src/worker.js', ...all.filter((x) => x.startsWith('src/pages/'))]) add(f);
  for (const f of fs.readdirSync(path.join(root, 'tools')).filter((x) => x !== 'art.mjs')) { const s = read('tools/' + f); for (const m of s.matchAll(/['"](?:\.\.\/)?((?:src|public)\/[^'"]+)['"]/g)) add(m[1]); }
  assert.deepEqual(all.filter((f) => !used.has(f)).sort(), Object.keys(UNUSED).sort());
});
