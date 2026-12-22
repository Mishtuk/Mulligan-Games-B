import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { dist, html, needsBuild, pages, ranOn, read, root, walk } from './built.mjs';

const bytes = (f) => fs.readFileSync(path.join(dist, f));
// Home as measured on 2026-12-22 (HTML, CSS and scripts gzipped; raw adds the fonts), plus 5%. Trim before raising it.
const HOME = { raw: 150633, gzip: 38915 };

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

test('page weight: HTML, CSS, scripts and fonts stay within Home as measured plus 5%', needsBuild, (t) => {
  ranOn(t); const f = fonts().reduce((n, x) => n + bytes(x).length, 0);
  for (const p of pages) {
    const files = [bytes(p), ...assets(html(p)).map(bytes)], raw = files.reduce((n, x) => n + x.length, f), gzip = files.reduce((n, x) => n + zlib.gzipSync(x).length, 0);
    t.diagnostic(`${p}: ${raw} raw, ${gzip} gzipped`);
    assert.ok(raw <= HOME.raw * 1.05, `${p}: ${raw} raw`); assert.ok(gzip <= HOME.gzip * 1.05, `${p}: ${gzip} gzipped`);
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

// Files nothing uses yet, or that are not used by a page, each with its reason. An entry that is used or gone fails too, so the list stays true.
const FORMS = 'forms of the first build, gone with the last page that has one (order 11)', LATER = 'kept on purpose for later pages (08b)';
const UNUSED = {
  'public/js/events.js': 'order 09', 'public/js/hold.js': 'order 10', 'public/js/product-live.js': 'order 10', 'public/js/shop-live.js': 'order 10', 'public/js/request-form.js': 'order 10',
  'public/js/sell-rows.js': 'order 11', 'public/js/visit-contact.js': 'order 11', 'public/js/visit-hours.js': 'order 11', 'public/js/form-check.js': FORMS,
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
