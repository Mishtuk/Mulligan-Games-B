// The managers' six built pages and their scripts: what may never be in them. test/built.mjs leaves these pages out of the public tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import events from '../src/data/events.json' with { type: 'json' };
import store from '../src/data/store.json' with { type: 'json' };
import { dist, html, read, root, walk } from './built.mjs';

const PAGES = { '': 'Today', events: 'Events', shop: 'Shop items', sales: 'Sales', inbox: 'Inbox', log: 'Log' };
const file = (p) => ['admin', p, 'index.html'].filter(Boolean).join('/');
const skip = !fs.existsSync(path.join(dist, 'admin')) && 'dist/ is not built: run npm run build';
const js = walk(path.join(root, 'public/js/admin')).map((f) => [path.basename(f), fs.readFileSync(f, 'utf8')]);
const each = (fn) => { for (const [p, name] of Object.entries(PAGES)) fn(html(file(p)), name, p); };

test('six pages, each with its own title and heading, none for search engines', { skip }, () => {
  assert.equal(walk(path.join(dist, 'admin')).filter((f) => f.endsWith('.html')).length, 6);
  each((s, name) => {
    assert.match(s, new RegExp('<title>' + name + ', managers, Mulligan Games</title>'));
    assert.equal(s.match(/<h1\b/g).length, 1, name + ': one h1');
    assert.match(s, /<meta name="robots" content="noindex/, name); assert.doesNotMatch(s, /rel="canonical"|property="og:/, name);
  });
  assert.doesNotMatch(fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8'), /admin/);
});

test('"See the website" opens the page that shows what is changed here', { skip }, () => {
  each((s, name, p) => { const to = s.match(/<a class="more" href="([^"]+)">See the website</)[1]; assert.equal(to, { events: '/events/', shop: '/shop/singles/' }[p] ?? '/', name); assert.ok(fs.existsSync(path.join(dist, to, 'index.html')), to); });
});

test('Add a single: what is on the card comes first, and both ways to save stand in the bar that stays in view', { skip }, () => {
  const s = html(file('shop')), form = s.slice(s.indexOf('id="form"'));
  assert.deepEqual([...form.matchAll(/data-f="(\w+)"/g)].map((m) => m[1]), ['kind', 'name', 'price_cents', 'qty', 'cond', 'foil', 'game', 'set_name', 'release_id']);
  assert.deepEqual([...form.match(/foot-acts">(.*?)<\/div>/s)[1].matchAll(/type="submit" id="(\w+)"/g)].map((m) => m[1]), ['again', 'once']);
});

// 15c: ".coming { display: none }", written for the seat form, hid the managers' whole list of nights on a phone.
test('no public style sheet hides something on the managers\' pages by a name both use', { skip }, () => {
  const find = (css) => [...css.matchAll(/(?:^|[{}/])\s*\.([\w-]+)\s*\{\s*display:\s*none/gm)].map((m) => m[1]), hides = ['site', 'shared', 'form'].flatMap((f) => find(fs.readFileSync(path.join(root, 'src/styles', f + '.css'), 'utf8')));
  assert.deepEqual(find('.coming { display: none }'), ['coming'], 'it finds one');
  each((s, name) => { for (const c of hides) assert.doesNotMatch(s, new RegExp('class="(?:[^"]* )?' + c + '[ "]'), name + ' uses .' + c); });
});

// Every night of the store starts on the hour, so nothing showed that 6:30pm broke in two here and 10:30am ran into the name on Events.
test('a column with a time grows with it: 10:30am', () => {
  const css = (f) => fs.readFileSync(path.join(root, 'src/styles', f + '.css'), 'utf8'), cols = (s, sel) => [...s.matchAll(new RegExp(sel + ' \\{[^}]*?grid-template-columns: ([^;}]+)', 'g'))].map((m) => m[1]);
  const all = [...cols(css('events'), '#week [^{}]*\\.rows'), ...cols(css('admin'), '\\n\\.strip')]; assert.ok(all.length > 3, all.join(' | '));
  for (const c of all) assert.match(c, /^minmax\((0|[\d.]+rem), (auto|min-content|1fr)\)/, 'a fixed width: ' + c);
  assert.match(css('admin'), /\.at:not\(\.none\) \{ white-space: nowrap; \}/);
});

test('nothing from the database, no email address, no demo and no sample rows in the live build', { skip }, () => {
  const titles = [...events.weekly, ...events.oneoffs].map((e) => e.title);
  each((s, name) => {
    for (const t of titles) assert.ok(!s.includes(t), name + ' has the night ' + t);
    assert.doesNotMatch(s, /[\w.+-]+@[\w-]+\.\w+/, name + ': an email address'); assert.doesNotMatch(s, /class="demo"|Sample:|fixtures/, name);
  });
  for (const f of walk(path.join(dist, 'js'))) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /Sample:|fixtures/, f);
});

test('typed text can only become text: no HTML sink, no inline script or style, in the pages and in their scripts', { skip }, () => {
  assert.ok(js.length > 9);
  for (const [f, s] of js) assert.doesNotMatch(s, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|createContextualFragment|setHTML|DOMParser|\beval\(|new Function|\sstyle=|\son\w+=["']/, f);
  each((s, name) => {
    assert.doesNotMatch(s, /<[^>]+\s(?:style|on\w+)=/i, name); assert.doesNotMatch(s, /<style/i, name);
    for (const [, attrs] of s.matchAll(/<script\b([^>]*)>/g)) assert.match(attrs, /\bsrc="\/|type="application\/json"/, name + ': script' + attrs);
    assert.doesNotMatch(s, /<form\b[^>]*\baction=/, name + ': a form that could put typed text in an address');
  });
});

test("the scripts take the store's clock, and one list of limits", () => {
  const ui = read('public/js/admin/ui.js');
  assert.ok(ui.includes("'" + store.timezone + "'"), 'time zone of store.json');
  assert.ok(ui.includes("from '../rules.js'"));
});
