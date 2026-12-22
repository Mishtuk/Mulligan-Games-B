// npm run build:pages: the GitHub Pages preview build (https://mishtuk.github.io/Mulligan-Games-B/), into dist-pages/.
// Astro builds with PAGES=1 (Pages origin in SITE_URL, outDir dist-pages); then ONE post-build pass here rewrites internal
// root paths to the sub-path and adds the Pages-only preview pieces (noindex, banner, demo notices at the forms). The source and the
// normal `npm run build` (dist/) are untouched. Nothing in this file runs in the normal build.
// Last step: the demo (src/demo/) goes in behind js/api.js, so the forms and the managers' area work in the visitor's own browser.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { zoned } from '../src/lib/hours.js';
import { TZ } from '../src/lib/seed-events.js';
import { seedSql } from './seed-d1.mjs';

const root = path.resolve(import.meta.dirname, '..');
const BASE = '/Mulligan-Games-B';
const DEMO = 'Demo: this stays in your browser. The store does not get it.';

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

// First segments of every root path the site uses (public/ folders, Astro assets, pages, root files). A match must follow a
// quote, "(", "=", or a srcset comma, so "https://x/img/..." and "//" are never touched, and the base itself never matches.
const TOP = '(?:js|img|media|fonts|_astro|admin|api|events|shop|sell|visit|privacy|favicon[\\w.-]*|sitemap\\.xml|robots\\.txt|404)';
const REF = new RegExp('(["\'\\x60(=]|,\\s)\\/(?=' + TOP + '(?:[/"\'\\x60)\\s?#.]|$))', 'g');
const HOME = /(href=["'])\/(["'])/g;     // href="/"
const HASH_HOME = /(["'`])\/(#[\w-]*["'`])/g; // '/#x' style
const rewrite = (s) => s.replace(REF, `$1${BASE}/`).replace(HOME, `$1${BASE}/$2`).replace(HASH_HOME, `$1${BASE}/$2`);

// Above everything on Privacy, which is about the finished site.
const PRIVACY = '<div class="msg ink-yellow"><b>This is a demo</b>What you type stays in this browser, your name and email too, until you reset the demo or clear site data. The store does not get it. The rest of this page is about the finished site.</div>';
const STYLE = `<style>.preview-banner{background:var(--main,#f58b4c);color:var(--main-text,#16130f);font-family:var(--body,system-ui,sans-serif);font-weight:600;padding:.15rem 16px;text-align:center;min-height:28px;font-size:.875rem;line-height:1.3;display:flex;align-items:center;justify-content:center}.preview-note{margin:1.2rem 0 -.8rem;font-weight:700}.sent .preview-note{margin:.5rem 0 0}.msg+h1{margin-top:1.4rem}</style>`;
const BANNER = `<div class="preview-banner" role="note">Preview of a concept site. ${DEMO}</div>`;
const ADMIN_BANNER = `<div class="preview-banner" role="note">Demo: changes stay in this browser. Nothing here reaches the store or its website.</div>`;

export function previewPass(out) {
  // _headers is a Cloudflare file; Pages ignores it and the CSP in it would not apply anyway.
  fs.rmSync(path.join(out, '_headers'), { force: true });
  fs.mkdirSync(path.join(out, 'js'), { recursive: true });

  for (const f of walk(out)) {
    const ext = path.extname(f);
    if (!['.html', '.css', '.js', '.xml', '.txt'].includes(ext)) continue;
    let s = fs.readFileSync(f, 'utf8');
    const isAdmin = path.relative(out, f).split(path.sep)[0] === 'admin';
    if (path.basename(f) === 'robots.txt') { fs.writeFileSync(f, 'User-agent: *\nDisallow: /\n'); continue; }
    if (ext === '.html') {
      // The demo answers the forms and they keep their field names. method="dialog" outside a <dialog> does nothing, so when a script fails
      // nothing typed can reach an address.
      s = s.replace(/<(?:form|button|input)\b[^>]*>/g, (tag) => tag.replace(/\s(?:form)?(?:action|method)=(?:"[^"]*"|'[^']*'|[^\s>]+)/g, '').replace(/^<form/, '<form method="dialog"'));
      // Said at the button and again once it is sent.
      if (!isAdmin) s = s.replace(/<button\b[^>]*type="submit"/g, `<p class="preview-note">${DEMO}</p>$&`).replaceAll('<div class="lines"></div>', `$&<p class="preview-note">${DEMO}</p>`);
    }
    if (path.relative(out, f) === path.join('privacy', 'index.html')) s = s.replace('<h1>', PRIVACY + '$&');
    s = rewrite(s);
    if (ext === '.html') {
      s = s.replace(/<head>/, `<head><meta name="robots" content="noindex" />${STYLE}`)
        .replace(/(<body[^>]*>)/, `$1${isAdmin ? ADMIN_BANNER : BANNER}`);
    }
    fs.writeFileSync(f, s);
  }
}

// Runs after previewPass, so the copied code keeps its own paths. Every module the demo imports goes to demo/ with its folder.
export function addDemo(out) {
  const put = (f, data) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), data); };
  const gen = 'src/demo/generated', sqlJs = path.join(root, 'node_modules/sql.js');
  const files = new Set(['src/demo/api-demo.js']); // grows while it is walked
  for (const f of files) {
    const s = fs.readFileSync(path.join(root, f), 'utf8');
    for (const [, to] of s.matchAll(/from '(\.[^']+)'/g)) { const p = path.posix.join(path.posix.dirname(f), to); if (!p.startsWith(gen)) files.add(p); }
    put(`demo/${f}`, s);
  }
  const events = JSON.parse(fs.readFileSync(path.join(root, 'src/data/events.json'), 'utf8'));
  put(`demo/${gen}/data.js`, Object.entries({ SCHEMA: fs.readFileSync(path.join(root, 'migrations/0001_init.sql'), 'utf8'), SEED: seedSql(events, zoned(TZ).date), WEEKLY: events.weekly })
    .map(([k, v]) => `export const ${k} = ${JSON.stringify(v)};\n`).join(''));
  // sql.js ships a plain script that assigns to an undeclared `module`, which a browser module does not allow.
  put(`demo/${gen}/sql.js`, `var module;\n${fs.readFileSync(path.join(sqlJs, 'dist/sql-wasm-browser.js'), 'utf8')}\nexport default initSqlJs;\n`);
  put(`demo/${gen}/sql-wasm.wasm`, fs.readFileSync(path.join(sqlJs, 'dist/sql-wasm-browser.wasm')));
  put(`demo/${gen}/sql.js-LICENSE`, fs.readFileSync(path.join(sqlJs, 'LICENSE')));
  put('js/api.js', "// Preview only: the demo in place of public/js/api.js.\nexport { live, stock, send, admin, reset } from '../demo/src/demo/api-demo.js';\n");
}

if (import.meta.main) {
  const out = path.join(root, 'dist-pages');
  fs.rmSync(out, { recursive: true, force: true });
  const r = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build'], { cwd: root, stdio: 'inherit', env: { ...process.env, PAGES: '1' } });
  if (r.status !== 0) process.exit(r.status ?? 1);
  previewPass(out);
  addDemo(out);
  console.log(`dist-pages ready (${walk(out).length} files)`);
}
