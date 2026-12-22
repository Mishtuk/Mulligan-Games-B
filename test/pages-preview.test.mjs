import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { addDemo, previewPass } from '../tools/build-pages.mjs';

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

test('Pages build: no root-absolute internal URLs left', () => {
  const bad = [];
  const re = /(?:href=|src=|action=)["']\/(?!Mulligan-Games-B\/|Mulligan-Games-B["'])|url\(\s*["']?\/(?!Mulligan-Games-B\/)|(?:import|from)\s*["']\/(?!Mulligan-Games-B\/)|fetch\(\s*["'`]\/(?!Mulligan-Games-B\/)/;
  for (const f of text()) { const m = read(f).match(re); if (m) bad.push(path.relative(out, f) + ': ' + m[0]); }
  assert.deepEqual(bad, []);
});
test('Pages build: never a double slash from the rewrite', () => {
  for (const f of text()) assert.doesNotMatch(read(f), /Mulligan-Games-B\/\//, f);
});
test('Pages build: noindex, banner and preview script on every HTML page; no _headers; robots disallows all', () => {
  assert.ok(html().length >= 8);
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
  assert.match(read(path.join(out, 'sitemap.xml')), /<loc>https:\/\/mishtuk\.github\.io\/Mulligan-Games-B\/shop\/<\/loc>/);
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
test('normal build has none of the Pages additions', { skip: !fs.existsSync(path.join(root, 'dist')) && 'dist/ is not built: NOT CHECKED' }, () => {
  const dist = path.join(root, 'dist');
  for (const f of walk(dist).filter((f) => /\.(html|txt|xml)$/.test(f))) {
    const s = read(f);
    assert.doesNotMatch(s, /Mulligan-Games-B|preview-forms|Preview of a concept site/, f);
  }
  assert.ok(!fs.existsSync(path.join(dist, 'js/preview-forms.js')));
  assert.ok(!fs.existsSync(path.join(dist, 'preview-form.html')));
});
test('Pages build (D11C): no name= on any form field, so a no-JS GET submit carries nothing; the banner is slim', () => {
  let fields = 0;
  for (const f of html()) {
    const s = read(f);
    for (const m of s.matchAll(/<(?:input|select|textarea|button)\b[^>]*>/g)) { if (/\btype="radio"/.test(m[0])) continue; fields++; assert.doesNotMatch(m[0], /\sname=/, f + ' ' + m[0]); }
    for (const m of s.matchAll(/<form\b[^>]*>/g)) assert.match(m[0], new RegExp(`action="${BASE}/preview-form\.html"`), f);
  }
  assert.ok(fields > 10);
  assert.match(read(path.join(out, 'index.html')), /\.preview-banner\{[^}]*min-height:28px/);
  const dist = path.join(root, 'dist');
  if (fs.existsSync(dist)) assert.match(read(path.join(dist, 'index.html')), /<input[^>]* name="/); // the normal build keeps names
});

test('Pages build: product pages exist and every href, src and srcset starts with the sub-path or https', () => {
  const pages = html().filter((f) => /[\\/]shop[\\/][a-z0-9-]+[\\/]index\.html$/.test(f));
  assert.ok(pages.length >= 5);
  for (const f of pages) {
    const s = read(f);
    for (const m of s.matchAll(/\s(?:href|src)="([^"]+)"/g)) assert.match(m[1], /^(?:\/Mulligan-Games-B(?:\/|$)|https?:|#|mailto:|tel:)/, f + ' ' + m[1]);
    for (const m of s.matchAll(/srcset="([^"]+)"/g)) for (const u of m[1].split(',')) assert.match(u.trim(), /^\/Mulligan-Games-B\//, f + ' ' + u);
    assert.match(s, /<meta name="robots" content="noindex"/);
  }
  assert.match(read(path.join(out, 'sitemap.xml')), /\/shop\/mtg-star-trek\//);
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
