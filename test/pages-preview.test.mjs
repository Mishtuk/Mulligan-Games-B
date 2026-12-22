import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { addDemo, previewPass } from '../tools/build-pages.mjs';
import { dist, needsBuild, pages, ranOn } from './built.mjs';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'dist-pages');
const BASE = '/Mulligan-Games-B';
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const read = (f) => fs.readFileSync(f, 'utf8');
let files;
before(() => {
  const r = spawnSync(process.execPath, ['tools/build-pages.mjs'], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  files = walk(out);
});
const text = () => files.filter((f) => /\.(html|css|js|xml|txt)$/.test(f));
const isAdmin = (f) => path.relative(out, f).split(path.sep)[0] === 'admin'; // the managers' pages work in the preview: own test below
const html = () => files.filter((f) => f.endsWith('.html') && !isAdmin(f));

// Written by a script or held in a data block, a path is only a string: '/shop/?hold=', "/media/releases/x.webp". The demo's own copies answer for /admin/api and stay as they are.
test('Pages build: no root path left inside a script or a data block', () => {
  const bad = [], isDemo = (f) => path.relative(out, f).split(path.sep)[0] === 'demo';
  for (const f of files.filter((x) => /\.(js|html)$/.test(x) && !isDemo(x))) for (const m of read(f).replace(/^\s*\/\/.*$/gm, '').matchAll(/["'`(=]\/(?:js|img|media|fonts|_astro|admin|api|events|shop|sell|visit|privacy)\b[^"'`)\s]*/g)) bad.push(path.relative(out, f) + ': ' + m[0]);
  assert.deepEqual(bad, []);
  const has = (f, s) => assert.ok(read(path.join(out, f)).includes(BASE + s), f + ' ' + s);
  has('js/art.js', '/img/art.svg#'); has('js/nights.js', '/events/?night='); has('index.html', '/media/releases/');
});
test('Pages build: no root-absolute internal URLs left', () => {
  const bad = [];
  const re = /(?:href=|src=|action=)["']\/(?!Mulligan-Games-B\/|Mulligan-Games-B["'])|url\(\s*["']?\/(?!Mulligan-Games-B\/)|(?:import|from)\s*["']\/(?!Mulligan-Games-B\/)|fetch\(\s*["'`]\/(?!Mulligan-Games-B\/)/;
  for (const f of text()) { const m = read(f).match(re); if (m) bad.push(path.relative(out, f) + ': ' + m[0]); }
  assert.deepEqual(bad, []);
});
test('Pages build: never a double slash from the rewrite', () => {
  for (const f of text()) assert.doesNotMatch(read(f), /Mulligan-Games-B\/\//, f);
});
test('Pages build: noindex, banner in the site\'s own colours and preview script on every HTML page; no _headers; robots disallows all', (t) => {
  ranOn(t, html().map((f) => path.relative(out, f).replaceAll('\\', '/')));
  assert.ok(html().length >= 2); // Home and the preview's own form page
  for (const f of files.filter((x) => /\.(html|css)$/.test(x))) assert.doesNotMatch(read(f), /5B2A86|DDF0FB|1B1030|FAF8FF/i, f); // the first build's purple
  for (const f of html()) {
    if (f.endsWith('preview-form.html')) continue;
    const s = read(f);
    assert.match(s, /<meta name="robots" content="noindex"/, f);
    assert.match(s, /Preview of a concept site\. Forms don't send here\./, f);
    assert.match(s, /js\/preview-forms\.js/, f);
  }
  assert.ok(!fs.existsSync(path.join(out, '_headers')));
  assert.match(read(path.join(out, 'robots.txt')), /Disallow: \/\s/);
  assert.doesNotMatch(read(path.join(out, 'robots.txt')), /Allow: \//);
});
test('Pages build: canonical, sitemap use the Pages origin; forms point at preview-form.html with GET', () => {
  const home = read(path.join(out, 'index.html'));
  assert.match(home, /rel="canonical" href="https:\/\/mishtuk\.github\.io\/Mulligan-Games-B\/"/);
  assert.match(read(path.join(out, 'sitemap.xml')), /<loc>https:\/\/mishtuk\.github\.io\/Mulligan-Games-B\/<\/loc>/);
  assert.doesNotMatch(home, /mulligangames\.example/);
  for (const f of html()) for (const m of read(f).matchAll(/<form\b[^>]*>/g)) {
    assert.match(m[0], new RegExp(`action="${BASE}/preview-form\.html"`), f);
    assert.match(m[0], /method="get"/, f);
  }
  const pf = read(path.join(out, 'preview-form.html'));
  assert.match(pf, /Forms don't send in this preview/);
  assert.match(pf, new RegExp(`href="${BASE}/"`));
});
test('preview-forms.js: capture-phase, stops the real handlers, never claims success', () => {
  const s = read(path.join(out, 'js/preview-forms.js'));
  assert.match(s, /addEventListener\('submit'[\s\S]*true\)/);
  assert.match(s, /preventDefault\(\)/);
  assert.match(s, /stopImmediatePropagation\(\)/);
  assert.match(s, /Forms don't send in this preview/);
  assert.doesNotMatch(s, /thanks|success|received|we got/i);
});
test('normal build has none of the Pages additions', needsBuild, (t) => {
  ranOn(t);
  for (const f of walk(dist).filter((f) => /\.(html|txt|xml)$/.test(f))) {
    const s = read(f);
    assert.doesNotMatch(s, /Mulligan-Games-B|preview-forms|Preview of a concept site/, f);
  }
  for (const f of walk(dist)) assert.doesNotMatch(path.relative(dist, f), /demo|fixtures|sample|sql|^design/i);
  for (const f of walk(dist).filter((f) => /\.(html|js|css)$/.test(f))) assert.doesNotMatch(read(f), /\/design\/|fixtures\.js|api-demo|sample-rows/, f);
  assert.ok(!fs.existsSync(path.join(dist, 'js/preview-forms.js')));
  assert.ok(!fs.existsSync(path.join(dist, 'preview-form.html')));
});
test('Pages build (D11C): no name= on any form field, so a no-JS GET submit carries nothing; the banner is slim', (t) => {
  let fields = 0;
  for (const f of html()) for (const m of read(f).matchAll(/<(?:input|select|textarea|button)\b[^>]*>/g)) { if (/\btype="radio"/.test(m[0])) continue; fields++; assert.doesNotMatch(m[0], /\sname=/, f + ' ' + m[0]); }
  t.diagnostic(fields + ' fields and buttons'); // the sample page below has a field with a name
  assert.match(read(path.join(out, 'index.html')), /\.preview-banner\{[^}]*min-height:28px/);
});
test('Pages build: every page of dist/ is there, and every href, src and srcset starts with the sub-path or https', needsBuild, (t) => {
  ranOn(t);
  for (const p of pages) {
    const s = read(path.join(out, p));
    for (const m of s.matchAll(/\s(?:href|src)="([^"]+)"/g)) assert.match(m[1], /^(?:\/Mulligan-Games-B(?:\/|$)|https?:|#|mailto:|tel:)/, p + ' ' + m[1]);
    for (const m of s.matchAll(/srcset="([^"]+)"/g)) for (const u of m[1].split(',')) assert.match(u.trim(), /^\/Mulligan-Games-B\//, p + ' ' + u);
  }
});
test('Pages build: theme-init.js ships under the base path, external, first in head', () => {
  const h = read(path.join(out, 'index.html'));
  assert.match(h, /<html lang="en" data-theme="dark"[ >]/);
  assert.match(h, /<script src="\/Mulligan-Games-B\/js\/theme-init\.js"><\/script>/);
  assert.ok(fs.existsSync(path.join(out, 'js/theme-init.js'))); assert.ok(h.indexOf('theme-init.js') < h.indexOf('<title>'));
  assert.doesNotMatch(h.replace(/<script type="(?:application\/(?:ld\+)?json)"[^>]*>[\s\S]*?<\/script>/g, ''), /<script(?![^>]*\ssrc=)[^>]*>/, 'no inline script');
});

// A small managers' page and a public page through the same steps, in a scratch folder.
test('Pages steps on a sample admin page: forms keep their names and cannot reach a URL, demo banner, links rewritten, the demo behind js/api.js', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-pages-'));
  const put = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s); }, get = (f) => read(path.join(dir, f));
  try {
    put('admin/events/index.html', '<!doctype html><html><head><title>x</title></head><body class="a"><a href="/admin/">Home</a><a href="/">Site</a><a href="/admin">A</a>' +
      '<form id="f" action="/admin/events/" method="get"><label>Title <input name="title" type="text"></label><select name="game"></select><textarea name="notes"></textarea>' +
      '<button name="go" value="1" formaction="/admin/x" formmethod="get">Save</button></form><script type="module" src="/admin/js/events.js"></script></body></html>');
    put('admin/js/events.js', "import { admin } from '/js/api.js';\nlocation.assign('/admin/log/');\n");
    put('index.html', '<!doctype html><html><head></head><body><a href="/admin/">Staff</a><form action="/api/contact" method="post"><input name="email"></form></body></html>');
    put('js/api.js', read(path.join(root, 'public/js/api.js')));
    put('_headers', '/*');
    previewPass(dir);
    addDemo(dir);

    const admin = get('admin/events/index.html'), form = admin.match(/<form\b[^>]*>/)[0];
    assert.equal(form, '<form method="dialog" id="f">');
    assert.doesNotMatch(admin, /action=|method="(?!dialog)|preview-form/);
    for (const n of ['title', 'game', 'notes', 'go']) assert.ok(admin.includes(`name="${n}"`), n);
    assert.ok(admin.includes('<body class="a"><div class="preview-banner" role="note">Demo: changes stay in this browser. Nothing here reaches the store or its website.</div>'));
    assert.doesNotMatch(admin, /Forms don't send|password|sign in/i);
    assert.match(admin, /<meta name="robots" content="noindex"/);
    assert.deepEqual([...admin.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]), [`${BASE}/admin/`, `${BASE}/`, `${BASE}/admin`, `${BASE}/admin/js/events.js`]);
    assert.equal(get('admin/js/events.js'), `import { admin } from '${BASE}/js/api.js';\nlocation.assign('${BASE}/admin/log/');\n`);

    const home = get('index.html');
    assert.match(home, /<form action="\/Mulligan-Games-B\/preview-form\.html" method="get">/);
    assert.doesNotMatch(home, / name="email"/);
    assert.match(home, /preview-forms\.js/);

    assert.match(get('js/api.js'), /from '\.\.\/demo\/src\/demo\/api-demo\.js'/);
    // The copied back end is the accepted code, byte for byte, and every import in it lands on a file.
    const copied = walk(path.join(dir, 'demo')).filter((f) => f.endsWith('.js'));
    assert.ok(copied.length > 12);
    for (const f of copied) {
      const from = path.relative(path.join(dir, 'demo'), f);
      if (!from.includes('generated')) assert.equal(read(f), read(path.join(root, from)), from);
      for (const m of read(f).matchAll(/^(?:import|export)[^;]* from '([^']+)'/gm)) assert.ok(m[1].startsWith('.') && fs.existsSync(path.join(path.dirname(f), m[1])), from + ' ' + m[1]);
    }
    assert.ok(fs.existsSync(path.join(dir, 'demo/src/demo/generated/sql-wasm.wasm')) && /MIT/.test(get('demo/src/demo/generated/sql.js-LICENSE')));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
