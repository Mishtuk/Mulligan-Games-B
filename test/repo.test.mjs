import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['node_modules', 'dist', 'dist-pages', 'downloads', '.git', '.astro', '.wrangler', '.work']);

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

test('no secrets in the repo (keys, tokens, private keys, real Turnstile secrets)', () => {
  const TEST_SECRETS = ['1x0000000000000000000000000000000AA', '2x0000000000000000000000000000000AA', '3x0000000000000000000000000000000AA'];
  const patterns = [
    ['private key block', new RegExp('-----BEGIN [A-Z ]*PRIVATE ' + 'KEY-----')],
    ['GitHub token', /\bgh[pousr]_[A-Za-z0-9]{30,}/],
    ['GitHub fine-grained token', /\bgithub_pat_[A-Za-z0-9_]{30,}/],
    ['Stripe/secret key', /\b[sr]k_(live|test)_[A-Za-z0-9]{16,}/],
    ['AWS key id', /\bAKIA[0-9A-Z]{16}\b/],
    ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
    ['Anthropic/OpenAI key', /\bsk-[A-Za-z0-9_-]{20,}/],
    ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
    ['bearer token', /\bBearer\s+[A-Za-z0-9._~+/-]{24,}/],
  ];
  const hits = [];
  for (const file of walk(root)) {
    if (path.basename(file) === 'package-lock.json') continue;
    let s;
    try { s = fs.readFileSync(file, 'utf8'); } catch { continue; }
    if (s.includes('\0')) continue;
    for (const [name, re] of patterns) if (re.test(s)) hits.push(`${name}: ${path.relative(root, file)}`);
    for (const m of s.matchAll(/(?:SECRET|TOKEN|API_?KEY|PASSWORD)\s*[=:]\s*["']?([A-Za-z0-9_\-./+]{12,})/g)) {
      if (!TEST_SECRETS.includes(m[1]) && !/^</.test(m[1])) hits.push(`assigned secret ${m[1].slice(0, 6)}...: ${path.relative(root, file)}`);
    }
  }
  assert.deepEqual(hits, []);
  assert.ok(!fs.existsSync(path.join(root, '.dev.vars')) || /\.dev\.vars/.test(fs.readFileSync(path.join(root, '.gitignore'), 'utf8')));
});

test('.dev.vars is git-ignored', () => {
  assert.match(fs.readFileSync(path.join(root, '.gitignore'), 'utf8'), /^\.dev\.vars$/m);
});

test('public/_headers: strict CSP and standard headers', () => {
  const h = fs.readFileSync(path.join(root, 'public', '_headers'), 'utf8');
  const csp = h.match(/Content-Security-Policy:\s*(.+)/)?.[1] ?? '';
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /form-action 'self'/);
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /script-src 'self' https:\/\/challenges\.cloudflare\.com(;|$)/);
  assert.doesNotMatch(csp, /'unsafe-(inline|eval)'/); // scripts and styles both
  assert.doesNotMatch(csp, /\*(?!\.)/);
  for (const name of ['X-Content-Type-Options: nosniff', 'Referrer-Policy:', 'Permissions-Policy:']) assert.ok(h.includes(name), name);
  assert.match(h, /^\/img\/art\.svg\n  Cache-Control: public, max-age=600$/m, 'or every deal on Events loads the drawings again and the cards stand there without them');
});

test('wrangler.jsonc has assets, D1 mulligan and the form rate limit', () => {
  const w = fs.readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8');
  for (const s of ['"ASSETS"', '"404-page"', '"/api/*"', '"FORM_LIMIT"', '"src/worker.js"']) assert.ok(w.includes(s), s);
  assert.match(w, /"binding": "DB", "database_name": "mulligan(-\d+)?"/); // -2 after a backup file was read back in (docs/launch.md, way C)
});

test('wrangler.jsonc: no local bypass, only the real domain answers, no kept log, /admin always reaches the Worker, a daily job', () => {
  const w = fs.readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8');
  assert.doesNotMatch(w, /\bLOCAL\b/);
  for (const s of ['"workers_dev": false', '"preview_urls": false', '"/admin", "/admin/*"', '"crons": [', '"observability": { "enabled": false }']) assert.ok(w.includes(s), s); // the last one: change Privacy first, it says the internet address is not saved
});

// The Worker, the seed and everything they import: no made-up rows, no HTML writing, and no value pasted into SQL.
test('back-end code never imports the sample rows; SQL text only ever takes names from constants', () => {
  const seen = new Set(), queue = ['src/worker.js', 'tools/seed-d1.mjs'].map((f) => path.join(root, f));
  for (const f of queue) {
    if (seen.has(f)) continue;
    seen.add(f);
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/from '(\.[^']+)'/g)) queue.push(path.resolve(path.dirname(f), m[1]));
  }
  const files = [...seen].map((f) => path.relative(root, f).replaceAll('\\', '/'));
  assert.ok(files.includes('src/admin/index.js') && files.includes('public/js/rules.js'));
  assert.deepEqual(files.filter((f) => f.startsWith('src/demo/')), []);
  // Every ${...} inside a SQL string of the Worker, listed by hand: a new one fails here until somebody has looked at it.
  const KNOWN = new Set(['COLS(area)', 'ORDER.events', 'ORDER[area]', 'area', 'TAKEN', "cols.join(', ')", "', ?'.repeat(cols.length)", 'k', "changed.map((k) => `${k} = ?`).join(', ')",
    'TABLE[form]', 'cols', 'table', 'DAYS_AHEAD - 1', 'd', 't', "OPEN('?6', '?7')", 'SHUT', 'SEATS_LEFT', 'RUN',
    "k === 'seats' ? ` AND COALESCE((${TAKEN}events.id) <= ?, 1)` : ''", "event === null ? 'e.date >= ? ORDER BY r.id DESC LIMIT 200' : 'e.id = ? ORDER BY r.id DESC'"]);
  const inner = (sql) => { const out = []; for (let i = 0; (i = sql.indexOf('${', i)) >= 0;) { let depth = 1, j = i + 2; while (depth) { const c = sql[j++]; if (c === '{') depth++; if (c === '}') depth--; } out.push(sql.slice(i + 2, j - 1)); i = j; } return out; };
  let count = 0;
  for (const f of files.filter((x) => x.startsWith('src/'))) {
    const s = fs.readFileSync(path.join(root, f), 'utf8');
    for (const m of s.matchAll(/`(?=\s*(?:SELECT|INSERT|UPDATE|DELETE|WITH|EXISTS|CASE|cancelled = 0))/g)) {
      let j = m.index + 1, depth = 0;
      for (; depth || s[j] !== '`'; j++) { if (s.startsWith('${', j)) { depth++; j++; } else if (s[j] === '}') depth--; }
      for (const x of inner(s.slice(m.index + 1, j))) { count++; assert.ok(KNOWN.has(x), `${f}: ${x}`); }
    }
    assert.doesNotMatch(s, /prepare\([^)]*['"`]\s*\+/, `${f}: SQL joined with +`);
  }
  assert.ok(count > 15, 'the scan found the SQL');
});
