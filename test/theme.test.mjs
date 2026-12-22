import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

// Run theme-init.js against a fake document and storage. load() plays the page's load event.
function init(storage, dataset = {}) {
  const classes = new Set(), meta = { content: '', setAttribute(k, v) { this.content = v; } }, on = [];
  const document = { documentElement: { dataset, classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c) } }, querySelector: () => meta };
  vm.runInNewContext(read('public/js/theme-init.js'), { document, localStorage: storage, addEventListener: (type, f) => { if (type === 'load') on.push(f); } });
  return { theme: dataset.theme, dataset, classes, meta, load: () => on.forEach((f) => f()) };
}
const store = (v) => ({ getItem: (k) => (k === 'theme' ? v : null) });
const throwing = { getItem() { throw new Error('blocked'); } };

test('theme-init: dark by default, stored light respected, junk and blocked storage stay dark', () => {
  assert.equal(init(store(null)).theme, 'dark');
  assert.equal(init(store('light')).theme, 'light');
  assert.equal(init(store('light')).meta.content, '#cde3ee');
  assert.equal(init(store('dark')).theme, 'dark');
  assert.equal(init(store('purple')).theme, 'dark');
  assert.equal(init(throwing).theme, 'dark');
});

test('theme-init: a page whose script has not finished by the load event drops the js class', () => {
  const failed = init(store(null), { wait: '' }); assert.ok(failed.classes.has('js')); failed.load(); assert.ok(!failed.classes.has('js'));
  const fine = init(store(null), { wait: '' }); delete fine.dataset.wait; fine.load(); assert.ok(fine.classes.has('js'));
  const plain = init(store(null)); plain.load(); assert.ok(plain.classes.has('js'), 'a page without the mark keeps it');
});

test('layout: dark in the static HTML, external theme-init first in head, one named button, not a switch', () => {
  const s = read('src/layouts/Base.astro');
  assert.match(s, /<html lang="en" data-theme="dark"/);
  assert.match(s, /<script is:inline src="\/js\/theme-init\.js"><\/script>/); // external: has src, no defer
  assert.ok(s.indexOf('theme-init.js') < s.indexOf('<title>') && s.indexOf('theme-init.js"') < s.indexOf('shell.js"'));
  const btn = s.match(/<button class="theme needs-js"[^>]*>[\s\S]*?<\/button>/)[0];
  assert.match(btn, /aria-label="Switch to light theme"/);
  assert.doesNotMatch(btn, /aria-pressed|role="switch"/);
  assert.match(btn, /<svg[^>]*aria-hidden="true"/);
  assert.ok(s.indexOf('</footer>') < s.indexOf('<button class="theme'), 'button after main and footer so Tab reaches it last');
});

test('one key everywhere: every script and check saves and reads "theme"', () => {
  for (const f of ['public/js/theme.js', 'public/js/theme-init.js', 'tools/a11y-check.mjs', 'tools/check-site.mjs']) {
    const keys = [...read(f).matchAll(/localStorage\.(?:get|set|remove)Item\(['"]([^'"]+)['"]/g)].map((m) => m[1]).filter((k) => k !== 'motion');
    assert.ok(keys.length && keys.every((k) => k === 'theme'), `${f}: ${keys}`);
  }
  assert.match(read('public/js/theme.js'), /try \{ localStorage\.setItem\('theme', [^)]*\); \} catch/);
});

test('CSS: 48px round button that Tab can always reach', () => {
  const css = read('src/styles/site.css');
  assert.match(css, /\.theme \{[^}]*width: 48px; height: 48px[^}]*border-radius: 50%/);
  assert.doesNotMatch(css.match(/\.theme\.away[^}]*\}/)[0], /visibility|display/);
});

test('Pages build: theme-init.js ships under the base path, external, first in head', { skip: !fs.existsSync(path.join(root, 'dist-pages/index.html')) }, () => {
  const h = fs.readFileSync(path.join(root, 'dist-pages/index.html'), 'utf8');
  assert.match(h, /<html lang="en" data-theme="dark"[ >]/);
  assert.match(h, /<script src="\/Mulligan-Games-B\/js\/theme-init\.js"><\/script>/);
  assert.ok(fs.existsSync(path.join(root, 'dist-pages/js/theme-init.js')));
  assert.ok(h.indexOf('theme-init.js') < h.indexOf('<title>'));
  assert.doesNotMatch(h.replace(/<script type="(?:application\/(?:ld\+)?json)"[^>]*>[\s\S]*?<\/script>/g, ''), /<script(?![^>]*\ssrc=)[^>]*>/, 'no inline script');
});
