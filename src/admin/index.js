// Managers' area: /admin and /admin/*. Whoever Cloudflare Access lets in is a manager. Every change and its log row go in one batch.
// Table and column names come only from the constants here and in rules.js; every value goes through ?.
import { RULES, check, unknown } from '../lib/rules.js';
import { addDays } from '../lib/seed-events.js';
import { isLocal, json, readCapped } from '../worker/http.js';
import { SHUT, TAKEN, fill, storeNow } from '../worker/store-day.js';
import { verifyAccess } from './auth.js';

const MAX_BODY = 16 * 1024;

// Thrown from anywhere below; admin() sends it.
const refuse = (status, error, fields = {}, headers = {}) => { throw json({ error, fields }, status, headers); };
const refuseFields = (fields) => { if (Object.keys(fields).length) refuse(422, 'Check the marked fields.', fields); };
const allow = (req, ...methods) => { if (!methods.includes(req.method)) refuse(405, 'Method not allowed', {}, { Allow: methods.join(', ') }); };

export async function admin(req, env) {
  let res;
  try {
    const who = isLocal(req, env) ? 'dev@localhost' : await verifyAccess(req, env);
    if (!who) refuse(403, 'Sign in to use this page.');
    res = await route(req, env, who);
  } catch (err) {
    if (!(err instanceof Response)) console.error('admin failed', req.method, err?.message);
    res = err instanceof Response ? err : json({ error: 'That did not work. Nothing was saved.', fields: {} }, 500);
  }
  res = new Response(res.body, res);
  res.headers.set('Cache-Control', 'no-store');
  return res;
}

async function route(req, env, who) {
  const { pathname, searchParams } = new URL(req.url), db = env.DB;
  if (!pathname.startsWith('/admin/api/')) return env.ASSETS.fetch(req); // the pages themselves are static
  if (pathname === '/admin/api/me') { allow(req, 'GET'); return me(db, who); }
  if (pathname === '/admin/api/log') { allow(req, 'GET'); return readLog(db); }

  const [, area, id] = pathname.match(/^\/admin\/api\/(weekly|events|items|sales|days)(?:\/([\w-]{1,150}))?$/) ?? [];
  if (area && !id) {
    allow(req, 'GET', 'POST');
    return req.method === 'GET' ? list(db, area) : add(db, area, await body(req, area), who);
  }
  if (area) { allow(req, 'PATCH'); return change(db, area, id, await body(req, area), who); }

  const [, form, row] = pathname.match(/^\/admin\/api\/inbox\/(signups|buylists|requests|contacts)(?:\/(\d{1,15}))?$/) ?? [];
  if (form && !row) {
    allow(req, 'GET', ...(form === 'signups' ? ['POST', 'DELETE'] : []));
    if (req.method === 'GET') {
      const rows = await INBOX[form](db, searchParams.get('event')); if (form === 'signups') return json({ rows });
      const { n } = await db.prepare(`SELECT count(*) AS n FROM ${TABLE[form]} WHERE done = 0`).first();
      return json({ rows, left: Math.max(0, n - 500) });
    }
    if (req.method === 'POST') return walkIn(db, await body(req, 'walkin'), who);
    await body(req, form); return removeRun(db, searchParams, who);
  }
  if (form) {
    allow(req, 'PATCH', 'DELETE');
    const b = await body(req, form);
    return req.method === 'PATCH' ? mark(db, form, Number(row), b, who) : remove(db, form, Number(row), who);
  }
  return refuse(404, 'Not found');
}

// Every write passes here before the database is touched: sent by this site's own pages, JSON, small, known fields only.
async function body(req, name) {
  if (req.headers.get('Origin') !== new URL(req.url).origin || !['same-origin', null].includes(req.headers.get('Sec-Fetch-Site'))) refuse(403, 'Open this from the store website.');
  if (!/^application\/json\s*(;|$)/i.test(req.headers.get('Content-Type') ?? '')) refuse(415, 'JSON only');
  const raw = await readCapped(req, MAX_BODY);
  if (!raw) refuse(413, 'Too much text.');
  let b;
  try { b = raw.length || req.method !== 'DELETE' ? JSON.parse(new TextDecoder().decode(raw)) : {}; } catch { refuse(400, 'Not valid JSON'); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) refuse(400, 'Not valid JSON');
  refuseFields(unknown(name, b));
  return b;
}

const logRow = (db, who, action, area, id, label = '', before = null, after = null) =>
  db.prepare('INSERT INTO log (who, action, area, row_id, label, before, after) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(who, action, area, String(id), label, before && JSON.stringify(before), after && JSON.stringify(after));

// A want list that is put aside waits for nobody until its date has passed.
async function me(db, who) {
  const counts = await db.prepare(`SELECT (SELECT count(*) FROM buylists WHERE done = 0) AS buylists,
    (SELECT count(*) FROM requests WHERE done = 0 AND COALESCE(until, '') < ?) AS requests, (SELECT count(*) FROM contacts WHERE done = 0) AS contacts`).bind(storeNow().today).first();
  return json({ email: who, counts });
}

async function readLog(db) {
  const { results } = await db.prepare('SELECT id, at, who, action, area, row_id, label, before, after FROM log ORDER BY id DESC LIMIT 500').all();
  return json({ rows: results.map((r) => ({ ...r, before: JSON.parse(r.before), after: JSON.parse(r.after) })) });
}

// ---- weekly nights, events, items, sales, dates with their own hours ----
const COLS = (area) => ['id', ...(area === 'events' ? ['weekly_id'] : []), ...Object.keys(RULES[area])].join(', ');
const ORDER = { weekly: 'day, time, title', events: 'date, time IS NULL, time, title', items: 'name COLLATE NOCASE, id', sales: 'starts_on DESC, title', days: 'date' };
const labelOf = (row) => row.title ?? row.name ?? row.date;

async function list(db, area) {
  const q = area === 'events'
    ? db.prepare(`SELECT ${COLS(area)}, (${TAKEN}events.id) AS seated,
        (SELECT COALESCE(sum(people), 0) FROM registrations WHERE waitlist = 1 AND event_id = events.id) AS waiting, ${SHUT} AS shut FROM events WHERE date >= ? ORDER BY ${ORDER.events}`).bind(storeNow().today)
    : db.prepare(`SELECT ${COLS(area)} FROM ${area} ORDER BY ${ORDER[area]}`);
  return json({ rows: (await q.all()).results });
}

// Hours for one date stand in one row. A hidden row counts too: the manager brings that one back.
async function oneRow(db, area, id, v, errors) {
  if (area === 'days' && !errors.date && await db.prepare('SELECT id FROM days WHERE date = ? AND id <> ?').bind(v.date, id).first()) errors.date = 'Already listed, maybe hidden. Change that one.';
}

async function add(db, area, b, who) {
  const { errors, v } = check(area, b);
  await oneRow(db, area, '', v, errors);
  refuseFields(errors);
  const id = crypto.randomUUID(), cols = Object.keys(v);
  await db.batch([
    db.prepare(`INSERT INTO ${area} (id, ${cols.join(', ')}) VALUES (?${', ?'.repeat(cols.length)})`).bind(id, ...Object.values(v)),
    logRow(db, who, 'add', area, id, labelOf(v), null, v),
    ...(area === 'weekly' ? [fill(db)] : []),
  ]);
  return json({ row: { id, ...v } }, 201);
}

async function change(db, area, id, b, who) {
  const row = await db.prepare(`SELECT ${COLS(area)} FROM ${area} WHERE id = ?`).bind(id).first();
  if (!row) refuse(404, 'Not found');
  const { errors, v } = check(area, { ...row, ...b });
  const changed = Object.keys(RULES[area]).filter((k) => Object.hasOwn(b, k) && v[k] !== row[k]);
  if (area === 'weekly' && changed.includes('day')) errors.day ??= 'The day cannot change. Take this night off the website and add a new one.';
  // A weekly night's date is part of its id, so moving it would sign people up for another night.
  if (row.weekly_id && changed.includes('date')) errors.date ??= 'Cancel this night and add a new event.';
  if (area === 'events' && changed.includes('seats') && v.seats !== null && !errors.seats) {
    const { n } = await db.prepare(`SELECT (${TAKEN}?) AS n`).bind(id).first();
    if (v.seats < n) errors.seats = `Not below ${n}, the seats taken`;
  }
  await oneRow(db, area, id, v, errors);
  refuseFields(errors);
  if (changed.length) {
    // A date's line in the log has its hours even when only hidden changed: it says what the day is now.
    const only = (from) => Object.fromEntries([...changed, ...(area === 'days' ? ['open', 'close'] : [])].map((k) => [k, from[k]]));
    await db.batch([
      db.prepare(`UPDATE ${area} SET ${changed.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`).bind(...changed.map((k) => v[k]), id),
      // Coming dates follow the weekly night, except a field somebody already changed for that one date, and fewer seats than people signed up.
      ...(area === 'weekly' ? changed.map((k) => db.prepare(`UPDATE events SET ${k} = ? WHERE weekly_id = ? AND date >= ? AND ${k} IS ?${k === 'seats' ? ` AND COALESCE((${TAKEN}events.id) <= ?, 1)` : ''}`)
        .bind(v[k], id, storeNow().today, row[k], ...(k === 'seats' ? [v[k]] : []))) : []),
      logRow(db, who, 'change', area, id, labelOf(v), only(row), only(v)),
      ...(area === 'weekly' ? [fill(db)] : []),
    ]);
  }
  return json({ row: { ...row, ...v } });
}

// ---- inbox: what the public forms brought in ----
const TABLE = { signups: 'registrations', buylists: 'buylists', requests: 'requests', contacts: 'contacts' };
// What waits, longest first, then the newest done ones. Past 500 open rows: the oldest 250 and the newest 250; left = how many are not in the list.
const waiting = async (db, cols, table) => (await db.prepare(`SELECT * FROM (SELECT ${cols} FROM ${table} WHERE done = 0 AND (id IN (SELECT id FROM ${table} WHERE done = 0 ORDER BY id LIMIT 250)
    OR id IN (SELECT id FROM ${table} WHERE done = 0 ORDER BY id DESC LIMIT 250)) ORDER BY id)
  UNION ALL SELECT * FROM (SELECT ${cols} FROM ${table} WHERE done = 1 ORDER BY id DESC LIMIT 200)`).all()).results;
const INBOX = {
  // event = one night's id: everybody on it, or somebody is not told that it is cancelled.
  signups: async (db, event) => (await db.prepare(`SELECT r.id, r.event_id, e.title, e.date, e.time, e.seats, (${TAKEN}e.id) AS seated, r.name, r.email, r.people, r.players_note, r.waitlist, r.created
    FROM registrations r JOIN events e ON e.id = r.event_id WHERE ${event === null ? 'e.date >= ? ORDER BY r.id DESC LIMIT 200' : 'e.id = ? ORDER BY r.id DESC'}`)
    .bind(event ?? addDays(storeNow().today, -7)).all()).results,
  buylists: (db) => waiting(db, 'id, name, email, payout, cards, note, done, created', 'buylists'),
  requests: (db) => waiting(db, 'id, name, email, game, cards, until, done, created', 'requests'),
  contacts: (db) => waiting(db, 'id, name, email, message, done, created', 'contacts'),
};

// Log rows for the inbox hold the row id only, or for a run of sign-ups the night and how many. Never a name or email.
// Somebody at the counter: seated at once, also over the seats.
async function walkIn(db, b, who) {
  const { errors, v } = check('walkin', b);
  refuseFields(errors);
  const night = await db.prepare(`SELECT id FROM events WHERE id = ? AND hidden = 0 AND cancelled = 0 AND date >= ? AND NOT ${SHUT}`).bind(v.event_id, storeNow().today).first();
  if (!night) refuseFields({ event_id: 'This night is over, cancelled or not on the website' });
  const [added] = await db.batch([
    db.prepare('INSERT INTO registrations (event_id, name, people) VALUES (?, ?, ?)').bind(v.event_id, v.name, v.people),
    // The newest number is the row just written: the batch is one transaction and numbers are never used again.
    db.prepare("INSERT INTO log (who, action, area, row_id) SELECT ?, 'add', 'signups', max(id) FROM registrations").bind(who),
  ]);
  return json({ row: { id: added.meta.last_row_id, ...v, email: null, waitlist: 0 } }, 201);
}

const ACTION = { waitlist: () => 'move up', done: (x) => (x ? 'done' : 'not done'), until: (x) => (x ? 'put aside' : 'not put aside') };
async function mark(db, form, id, b, who) {
  const cols = Object.keys(RULES[form]), row = await db.prepare(`SELECT ${cols.join(', ')} FROM ${TABLE[form]} WHERE id = ?`).bind(id).first();
  if (!row) refuse(404, 'Not found');
  const { errors, v } = check(form, { ...row, ...b });
  refuseFields(errors);
  const changed = cols.filter((k) => v[k] !== row[k]);
  if (changed.length) {
    await db.batch(changed.flatMap((k) => [
      db.prepare(`UPDATE ${TABLE[form]} SET ${k} = ? WHERE id = ?`).bind(v[k], id),
      logRow(db, who, ACTION[k](v[k]), form, id),
    ]));
  }
  return json({ row: { id, ...v } });
}

// Everybody who signed up on the website for one night, from one number up to another: what the page listed, so nobody newer. Added at the counter = no email = stays.
const RUN = 'event_id = ? AND id BETWEEN ? AND ? AND email IS NOT NULL';
async function removeRun(db, q, who) {
  const event = q.get('event') ?? '', [from, to] = ['from', 'to'].map((k) => (/^[1-9]\d{0,14}$/.test(q.get(k) ?? '') ? Number(q.get(k)) : 0));
  const night = await db.prepare('SELECT title, date FROM events WHERE id = ?').bind(event).first();
  refuseFields({ ...(!night && { event: 'Not a night' }), ...(!from && { from: 'A sign-up number' }), ...((!to || to < from) && { to: 'A sign-up number, not before the first' }) });
  const [, gone] = await db.batch([
    db.prepare(`INSERT INTO log (who, action, area, row_id, label, before) SELECT ?, 'delete run', 'signups', ?, ?, json_object('count', n, 'date', ?)
      FROM (SELECT count(*) AS n FROM registrations WHERE ${RUN}) WHERE n > 0`).bind(who, event, night.title, night.date, event, from, to),
    db.prepare(`DELETE FROM registrations WHERE ${RUN}`).bind(event, from, to),
  ]);
  return json({ removed: gone.meta.changes });
}

async function remove(db, form, id, who) {
  if (!(await db.prepare(`SELECT id FROM ${TABLE[form]} WHERE id = ?`).bind(id).first())) refuse(404, 'Not found');
  await db.batch([
    db.prepare(`DELETE FROM ${TABLE[form]} WHERE id = ?`).bind(id),
    logRow(db, who, 'delete', form, id),
  ]);
  return json({ ok: true });
}
