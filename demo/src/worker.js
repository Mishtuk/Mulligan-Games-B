// One Worker for the site's forms, the two public read routes and the managers' area. Pattern: kit cloudflare-form-worker.
// Table and column names come from this file, never from the request. Field rules live in public/js/rules.js.
import { admin } from './admin/index.js';
import { check } from './lib/rules.js';
import { HEADERS, counted, isLocal, json, plain, readCapped } from './worker/http.js';
import { aMinute, live, stock } from './worker/public.js';
import { SHUT, TAKEN, fill, storeNow } from './worker/store-day.js';

const TEST_SECRET = '1x0000000000000000000000000000000AA'; // Cloudflare's public always-pass Turnstile test secret
const MAX_BODY = 30000;

// Open for sign-up at store date `d` and store time `t` (placeholders). A night without a time stays open until its day ends. Seats or a fee: takesSeats in public/js/nights.js.
const OPEN = (d, t) => `cancelled = 0 AND hidden = 0 AND (date > ${d} OR (date = ${d} AND (time IS NULL OR time > ${t}))) AND signup_url = '' AND (seats > 0 OR fee_cents > 0) AND NOT ${SHUT}`;
// One statement, so two people cannot take the last seat: seated while the whole party fits (no seats = no limit) and nobody is waiting, else it waits together.
const SIGNUP_SQL = `INSERT INTO registrations (event_id, name, email, players_note, people, waitlist)
  SELECT id, ?2, ?3, ?4, ?5, EXISTS (SELECT 1 FROM registrations WHERE event_id = ?1 AND waitlist = 1)
    OR COALESCE((${TAKEN}?1) + ?5 > seats, 0)
  FROM events WHERE id = ?1 AND ${OPEN('?6', '?7')}`;

const FORMS = {
  '/api/signup': { form: 'signup', home: '/events/', save: saveSignup },
  '/api/buylist': { form: 'buylist', home: '/sell/', save: saveBuylist },
  '/api/request': { form: 'request', home: '/shop/', pages: ['/shop/', '/'], save: saveRequest },
  '/api/contact': { form: 'contact', home: '/visit/', save: saveContact },
};
const READS = { '/api/live': live, '/api/stock': stock };

async function saveSignup(env, v) {
  const { today, time } = storeNow();
  const r = await env.DB.prepare(SIGNUP_SQL).bind(v.event_id, v.name, v.email, v.players_note, v.people, today, time).run();
  if (!r.meta.changes) return { ok: false }; // cancelled, shut, hidden, past or unknown event
  const row = await env.DB.prepare('SELECT waitlist FROM registrations WHERE id = ?').bind(r.meta.last_row_id).first();
  return { ok: true, waitlist: !!row?.waitlist };
}
async function saveBuylist(env, v) {
  await env.DB.prepare('INSERT INTO buylists (name, email, payout, cards, note) VALUES (?, ?, ?, ?, ?)').bind(v.name, v.email, v.payout, v.cards, v.note).run();
  return { ok: true };
}
async function saveRequest(env, v) {
  await env.DB.prepare('INSERT INTO requests (name, email, game, cards) VALUES (?, ?, ?, ?)').bind(v.name, v.email, v.game, v.cards).run();
  return { ok: true };
}
async function saveContact(env, v) {
  await env.DB.prepare('INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)').bind(v.name, v.email, v.message).run();
  return { ok: true };
}

async function human(req, token, ip, env) {
  // No secret, or the public test secret that passes everybody, counts only on this computer.
  if (!env.TURNSTILE_SECRET || env.TURNSTILE_SECRET === TEST_SECRET) return isLocal(req, env);
  if (!token || String(token).length > 2048) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET); body.append('response', token); if (ip) body.append('remoteip', ip);
  try { return (await (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body })).json()).success === true; }
  catch { return false; }
}

// Back to the page that sent the form, but only a page from the form's own fixed list (never a raw Referer path).
function pageOf(req, cfg) {
  try {
    const ref = new URL(req.headers.get('referer') ?? '');
    if (ref.origin === new URL(req.url).origin && (cfg.pages ?? [cfg.home]).includes(ref.pathname)) return ref.pathname;
  } catch { /* no or bad Referer */ }
  return cfg.home;
}

const FORM_TYPES = /^(application\/x-www-form-urlencoded|multipart\/form-data)\b/i;

async function answer(req, env) {
  const url = new URL(req.url);
  if (/^\/admin(\/|$)/.test(url.pathname)) return admin(req, env);
  if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);

  if (Object.hasOwn(READS, url.pathname)) {
    if (req.method !== 'GET') return plain('Method not allowed', 405, { Allow: 'GET' });
    try { return await aMinute(url, () => READS[url.pathname](env.DB)); } catch (err) {
      console.error('read failed', url.pathname, err?.message);
      return json({ error: 'Try again later' }, 500);
    }
  }

  const cfg = FORMS[url.pathname];
  if (!cfg) return json({ error: 'Not found' }, 404);
  if (req.method !== 'POST') return plain('Method not allowed', 405, { Allow: 'POST' });
  // A browser form post names its own origin; a different one is another site posting for the visitor.
  const origin = req.headers.get('origin');
  if (origin && origin !== url.origin) return plain('Forbidden', 403);
  if (!FORM_TYPES.test(req.headers.get('content-type') ?? '')) return plain('Unsupported', 415);

  const page = pageOf(req, cfg);
  // The #<form>-ok|-wait|-err fragment shows the panel by CSS :target when scripts are off; the script reads the query.
  const done = (ok, sent = cfg.form) => new Response(null, { status: 303,
    headers: { 'Cache-Control': 'no-store', Location: `${page}?${ok ? `sent=${sent}` : `${cfg.form}=error`}#${cfg.form}-${!ok ? 'err' : sent === 'waitlist' ? 'wait' : 'ok'}` } });

  const ip = req.headers.get('CF-Connecting-IP') ?? '';
  if (!env.FORM_LIMIT && !isLocal(req, env)) { console.error('no FORM_LIMIT: every form is refused'); return done(false); }
  if (env.FORM_LIMIT && !(await env.FORM_LIMIT.limit({ key: counted(ip) + url.pathname })).success) return plain('Slow down', 429);
  const raw = await readCapped(req, MAX_BODY);
  if (!raw) return done(false); // over the cap, with or without a Content-Length header
  const fd = await new Response(raw, { headers: { 'content-type': req.headers.get('content-type') } }).formData()
    .catch(() => new FormData());
  const b = Object.fromEntries([...fd.entries()].map(([k, x]) => [k, typeof x === 'string' ? x : '']));
  if (b.website) return done(true); // honeypot: pretend success, store nothing
  if (!(await human(req, b['cf-turnstile-response'], ip, env))) return done(false);

  const { errors, v } = check(cfg.form, b);
  if (Object.keys(errors).length) return done(false);
  try {
    const r = await cfg.save(env, v);
    return r.ok ? done(true, r.waitlist ? 'waitlist' : cfg.form) : done(false);
  } catch (err) {
    console.error('form save failed', url.pathname, err?.message);
    return done(false);
  }
}

export default {
  async fetch(req, env) {
    const a = await answer(req, env), res = new Response(a.body, a);
    for (const [k, v] of Object.entries(HEADERS)) res.headers.set(k, v);
    return res;
  },

  // Daily (wrangler.jsonc): keep four weeks of weekly nights on the calendar, drop log rows over 180 days old. Form rows are never deleted here.
  async scheduled(event, env) {
    await env.DB.batch([fill(env.DB), env.DB.prepare("DELETE FROM log WHERE at < strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-180 days')")]);
  },
};
