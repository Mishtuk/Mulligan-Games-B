// Turnstile on the 5 forms, both modes: no site key (local) = no widget and no Cloudflare script anywhere;
// a site key = one widget inside each form and the api.js script once per form page. Deploy builds refuse a missing key.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { TURNSTILE_SITE_KEY, siteKeyProblem, isTestSiteKey } from '../src/lib/site.js';
import worker from '../src/worker.js';
import { makeD1 } from '../src/worker/d1-shim.js';
import { html, needsBuild, pages, ranOn, walk } from './built.mjs';

const root = new URL('..', import.meta.url);
const API = 'https://challenges.cloudflare.com/turnstile/v0/api.js';

test('siteKeyProblem: empty, Cloudflare test keys and junk are refused; a real-looking key passes', () => {
  assert.match(siteKeyProblem(''), /empty/);
  for (const k of ['1x00000000000000000000AA', '2x00000000000000000000AB', '3x00000000000000000000FF']) { assert.ok(isTestSiteKey(k), k); assert.match(siteKeyProblem(k), /test key/); }
  assert.match(siteKeyProblem('0x4AAA "><script>'), /does not look/);
  assert.equal(siteKeyProblem('0x4AAAAAAABkMYinukE8nzYS'), null);
});

const load = (env) => spawnSync(process.execPath, ['-e', "import('./astro.config.mjs')"], { cwd: root, env: { ...process.env, DEPLOY: '', TURNSTILE_SITE_KEY: '', ...env }, encoding: 'utf8' });
test('astro.config.mjs: DEPLOY=1 refuses a missing or test site key; a real-looking key clears that check', () => {
  if (siteKeyProblem(TURNSTILE_SITE_KEY)) assert.match(load({ DEPLOY: '1' }).stderr, /DEPLOY build refused:.*TURNSTILE_SITE_KEY is empty/);
  assert.match(load({ DEPLOY: '1', TURNSTILE_SITE_KEY: '1x00000000000000000000AA' }).stderr, /TURNSTILE_SITE_KEY is a Cloudflare test key/);
  assert.doesNotMatch(load({ DEPLOY: '1', TURNSTILE_SITE_KEY: '0x4AAAAAAABkMYinukE8nzYS' }).stderr, /TURNSTILE_SITE_KEY/);
  assert.equal(load({ TURNSTILE_SITE_KEY: '' }).status, 0); // plain build: no key needed
});

test('local mode (no site key): built pages carry no widget and load nothing from Cloudflare', TURNSTILE_SITE_KEY ? { skip: 'dist/ built with a site key' } : needsBuild, (t) => {
  ranOn(t);
  for (const p of pages) assert.doesNotMatch(html(p), /cf-turnstile|challenges\.cloudflare\.com|Turnstile/, p);
});

test('key mode: a build with TURNSTILE_SITE_KEY puts one widget inside each form that posts, and api.js once on those pages and on no other', (t) => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-turnstile-'));
  const key = '1x00000000000000000000AA'; // Cloudflare's public always-pass test site key (a plain build allows it)
  try {
    const r = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', out, '--silent'],
      { cwd: root, env: { ...process.env, DEPLOY: '', TURNSTILE_SITE_KEY: key }, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const list = walk(out).filter((f) => f.endsWith('.html')); let forms = 0; assert.ok(list.length);
    for (const f of list) {
      const h = fs.readFileSync(f, 'utf8'), own = h.match(/<form\b[^>]*action="\/api\/[\s\S]*?<\/form>/g) ?? []; forms += own.length;
      for (const x of own) assert.equal(x.split(`<div class="cf-turnstile" data-sitekey="${key}"`).length, 2, f);
      assert.equal((h.match(/class="cf-turnstile"/g) ?? []).length, own.length, f + ': no widget outside a form');
      const scripts = h.match(/<script[^>]+src="https:[^"]+"[^>]*>/g) ?? [];
      assert.deepEqual(scripts.map((x) => x.match(/src="([^"]+)"/)[1]), own.length ? [API] : [], f); for (const x of scripts) { assert.match(x, /\bdefer\b/); assert.ok(h.indexOf('type="module"') < h.indexOf(x), 'after the page\'s own modules, which make its callbacks'); }
    }
    // Every other host the policy lets in is one a page loads something from.
    const policy = fs.readFileSync(new URL('../public/_headers', import.meta.url), 'utf8').match(/Content-Security-Policy: (.+)/)[1], loads = new Set(list.flatMap((f) => [...fs.readFileSync(f, 'utf8').matchAll(/\ssrc="(https?:\/\/[^/"]+)/g)].map((m) => m[1])));
    assert.deepEqual(new Set(policy.match(/https?:\/\/[^\s;]+/g)), loads);
    t.diagnostic(`${list.length} page(s), ${forms} form(s)`);
    assert.match(fs.readFileSync(path.join(out, 'privacy/index.html'), 'utf8'), /Cloudflare checks that a person is sending the form/, 'Privacy names the third-party check');
  } finally { fs.rmSync(out, { recursive: true, force: true }); }
});

test('CSP in public/_headers lets the widget run: script-src, frame-src and connect-src allow challenges.cloudflare.com', () => {
  const csp = fs.readFileSync(new URL('../public/_headers', import.meta.url), 'utf8').match(/Content-Security-Policy: (.+)/)[1];
  const dir = (n) => (csp.split(';').map((d) => d.trim()).find((d) => d.startsWith(n + ' ')) || '').split(/\s+/);
  for (const n of ['script-src', 'frame-src', 'connect-src']) assert.ok(dir(n).includes('https://challenges.cloudflare.com'), n);
  assert.ok(!dir('script-src').includes("'unsafe-inline'"));
});

test('Worker reads the field the widget posts (cf-turnstile-response) and sends it to siteverify', async () => {
  const schema = fs.readFileSync(new URL('../migrations/0001_init.sql', import.meta.url), 'utf8');
  const env = { DB: makeD1(schema), TURNSTILE_SECRET: 'real-secret', FORM_LIMIT: { limit: async () => ({ success: true }) }, ASSETS: { fetch: () => new Response('') } };
  const real = globalThis.fetch; const seen = [];
  globalThis.fetch = async (u, init) => { seen.push([String(u), init.body.get('response'), init.body.get('secret')]); return Response.json({ success: init.body.get('response') === 'good' }); };
  try {
    const send = async (token) => {
      const fd = new FormData();
      for (const [k, v] of Object.entries({ name: 'Sam', email: 'sam@example.com', message: 'Hi', 'cf-turnstile-response': token })) fd.append(k, v);
      return (await worker.fetch(new Request('https://mulligan.test/api/contact', { method: 'POST', body: fd }), env)).headers.get('location');
    };
    assert.match(await send('good'), /sent=contact/);
    assert.match(await send('bad'), /contact=error/);
    assert.deepEqual(seen[0], ['https://challenges.cloudflare.com/turnstile/v0/siteverify', 'good', 'real-secret']);
  } finally { globalThis.fetch = real; }
});
