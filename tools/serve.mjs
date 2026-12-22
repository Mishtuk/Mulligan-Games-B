// Local server for this computer only: sends every request to the Worker (so /admin and /api/* behave as they will live), with dist/ as its
// ASSETS (404.html with 404, /path/ -> index.html), public/_headers applied, an in-memory database, no Turnstile and no rate limit.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from '../src/worker.js';
import { makeD1 } from '../src/worker/d1-shim.js';
import { zoned } from '../src/lib/hours.js';
import { seedEvents, TZ } from '../src/lib/seed-events.js';
import { sampleRows } from '../src/demo/sample-rows.js';
import { seedSql } from './seed-d1.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const PORT = Number(process.env.PORT ?? 4321);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon', '.xml': 'application/xml' };

// The real migration and seed, then the made-up "Sample:" rows. Lost when the server stops.
const events = JSON.parse(fs.readFileSync(path.join(root, 'src/data/events.json'), 'utf8')), today = zoned(TZ).date;
const DB = makeD1(fs.readFileSync(path.join(root, 'migrations/0001_init.sql'), 'utf8') + seedSql(events, today));
for (const [table, rows] of Object.entries(sampleRows(today, seedEvents(events.weekly, today)))) {
  for (const r of rows) DB.raw.prepare(`INSERT INTO ${table} (${Object.keys(r).join(', ')}) VALUES (${Object.keys(r).map(() => '?').join(', ')})`).run(...Object.values(r));
}
const env = { DB, LOCAL: '1', ASSETS: { fetch: asset } };

// public/_headers: a line starting at column 0 is a path pattern, indented lines are "Name: value".
function loadHeaders() {
  const rules = [];
  let cur = null;
  for (const line of fs.readFileSync(path.join(root, 'public', '_headers'), 'utf8').split(/\r?\n/)) {
    if (!line.trim() || line.startsWith('#')) continue;
    if (!/^\s/.test(line)) { cur = { re: new RegExp('^' + line.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$'), h: {} }; rules.push(cur); }
    else if (cur) { const i = line.indexOf(':'); cur.h[line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
  }
  return rules;
}
const rules = loadHeaders();
function headersFor(pathname, own) {
  const out = {};
  for (const r of rules) if (r.re.test(pathname)) for (const [k, v] of Object.entries(r.h)) out[k.toLowerCase()] = v;
  Object.assign(out, Object.fromEntries(own)); // what the Worker or the file sets wins
  // Plain http on localhost: do not upgrade requests or pin HSTS.
  delete out['strict-transport-security'];
  if (out['content-security-policy']) out['content-security-policy'] = out['content-security-policy'].replace(/;?\s*upgrade-insecure-requests/, '');
  return out;
}

function findFile(pathname) {
  const rel = path.normalize(decodeURIComponent(pathname)).replace(/^([/\\])+/, '');
  const full = path.join(dist, rel);
  if (full !== dist && !full.startsWith(dist + path.sep)) return null;
  const tries = pathname.endsWith('/') ? [path.join(full, 'index.html')] : [full, path.join(full, 'index.html'), full + '.html'];
  return tries.find((f) => fs.existsSync(f) && fs.statSync(f).isFile()) ?? null;
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks);
}

function asset(req) {
  let file = findFile(new URL(req.url).pathname), status = 200;
  if (!file) { file = path.join(dist, '404.html'); status = 404; }
  if (!fs.existsSync(file)) return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  return new Response(fs.readFileSync(file), { status, headers: { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' } });
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(`http://${req.headers.host}${req.url}`); // the address really asked for, so the Worker's localhost check means something
    const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : await readBody(req);
    const r = await worker.fetch(new Request(url, { method: req.method, headers: req.headers, body }), env);
    res.writeHead(r.status, headersFor(url.pathname, r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (err) {
    console.error(err);
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Server error');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Serving dist/ at http://localhost:${PORT}`));
