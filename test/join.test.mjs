import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { dist, html, needsBuild, walk } from './built.mjs';
import { joinHome } from '../tools/join.mjs';

const sheets = (h) => [...h.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map((m) => m[1]), css = (f) => fs.readFileSync(path.join(dist, f), 'utf8');

test('Home loads one style sheet: the shared one whole, then its own; no sheet is left that no page loads', needsBuild, () => {
  const home = sheets(html('index.html')), shared = css(sheets(html('events/index.html'))[0]);
  assert.equal(home.length, 1); assert.ok(css(home[0]).startsWith(shared + '\n')); assert.match(css(home[0]).slice(shared.length), /\.set\b/);
  const used = new Set(walk(dist).filter((f) => f.endsWith('.html')).flatMap((f) => sheets(fs.readFileSync(f, 'utf8'))));
  assert.deepEqual(walk(path.join(dist, '_astro')).filter((f) => f.endsWith('.css')).map((f) => '/_astro/' + path.basename(f)).sort(), [...used].sort());
});

test('the look of a field, a message and a button that is sending comes with every form and the managers\' pages, and not with Home', needsBuild, () => {
  for (const f of walk(dist).filter((x) => x.endsWith('.html'))) { const h = fs.readFileSync(f, 'utf8'), all = sheets(h).map(css).join('\n'), home = f === path.join(dist, 'index.html'); if (!home && !/<form\b|class="admin"/.test(h)) continue; for (const s of ['.field{', '.msg{', '.btn[aria-disabled']) assert.equal(all.includes(s), !home, f + ' ' + s); }
});

test('the build stops in plain words when Home comes out differently', () => {
  const link = (f) => `<link rel="stylesheet" href="/_astro/${f}">`, both = link('site.a.css') + link('index.b.css');
  const run = (home, { other = link('site.a.css'), own = '.b{}' } = {}) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-join-')), put = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s); };
    try { put('index.html', home); put('shop/index.html', other); put('_astro/site.a.css', '.a{}'); put('_astro/index.b.css', own); joinHome(dir); const h = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); return [h.replace(/home\.\w{8}\./, 'home.x.'), fs.readFileSync(path.join(dir, sheets(h)[0]), 'utf8')]; } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  };
  assert.deepEqual(run('<p>' + both + '</p>'), ['<p>' + link('home.x.css') + '</p>', '.a{}\n.b{}']);
  for (const home of [link('site.a.css'), both + link('c.css'), link('index.b.css') + link('site.a.css'), link('site.a.css') + '<p>' + link('index.b.css'), both.replaceAll('">', '" media="all">'), both + '<style>.c{}</style>']) assert.throws(() => run(home), /Build stopped: .*side by side/, home);
  assert.throws(() => run(both, { other: both }), /Build stopped: .*one of its own/);
  for (const own of ['@import "/c.css";', '.b{background:url(c.png)}', '.b{background:url("../c.png")}']) assert.throws(() => run(both, { own }), /Build stopped: .*style sheets hold/, own);
});
