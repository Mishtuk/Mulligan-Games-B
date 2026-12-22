// The only place with made-up rows. It answers as src/admin/index.js does: same paths, field names, limits and messages.
// The coder points ui.js at api.js (admin) and the real clock instead, and deletes this file.
// ?case=empty|hostile|closed: other rows.  loading|failed|cut|out: every list.  saving|refused|offline|signedout: every save.   ?text=200 doubles the root text size.
import { RULES, check, unknown } from '/public/js/rules.js';

const q = new URLSearchParams(location.search), what = q.get('case'), KEY = 'mulligan-design-admin-2', WHO = 'you (demo)';
if (q.get('text') === '200') document.documentElement.classList.add('text-200');
export const now = () => new Date(what === 'closed' ? '2026-12-28T20:30:00Z' : '2026-12-26T20:30:00Z');
export const demo = true;
const TODAY = what === 'closed' ? '2026-12-28' : '2026-12-26';
const day = (n) => new Date(Date.parse(TODAY + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const ago = (min) => new Date(now() - min * 6e4).toISOString().slice(0, 19).replace('T', ' ');

// The workshop lives in a folder; page links are the final ones.
if (location.pathname.startsWith('/design/site/')) document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="/admin/"]'); if (!a || e.ctrlKey || e.metaKey) return;
  e.preventDefault(); location.href = '/design/site' + a.getAttribute('href');
});

const NAMES = 'Ada Ben Cleo Dev Eli Fay Gus Hana Ivo Jun Kit Lou Max Nia Oli Pam Quin Rae Sol Tess Uma Vic Wes Xan Yara Zed Amy Bo Cal Dot Ed'.split(' ');
async function start() {
  const { weekly, oneoffs } = await (await fetch('/src/data/events.json')).json(), game = { Magic: 'magic', Pokemon: 'pokemon', Tabletop: 'tabletop' }, cents = (f) => (f == null ? null : Math.round(f * 100));
  const d = { days: [], events: [], items: [], sales: [], registrations: [], buylists: [], requests: [], contacts: [], log: [],
    weekly: weekly.map((w) => ({ id: w.id, day: w.day, time: w.time, game: game[w.game] ?? 'other', title: w.format, fee_cents: cents(w.fee), seats: w.cap ?? null, notes: '', hidden: 0 })) };
  if (what === 'empty') return { ...d, weekly: [] };
  d.events = oneoffs.filter((e) => e.date).map((e) => ({ id: e.id, weekly_id: null, date: e.date, time: e.time, game: game[e.game] ?? 'other', title: e.title, fee_cents: cents(e.fee), seats: e.cap ?? null, notes: '', signup_url: e.signup ?? '', cancelled: 0, hidden: 0 }));
  fill(d);
  const night = (id, date) => d.events.find((e) => e.id === id + '-' + date);
  const sign = (e, seated, waiting = 0) => { for (let i = 0, at = 0, people; e && at < seated + waiting; i++, at += people) { people = i === 3 ? 2 : 1; d.registrations.push({ people, id: d.registrations.length + 1, event_id: e.id, name: 'Sample: ' + NAMES[i], email: NAMES[i].toLowerCase() + '@example.com', players_note: i === 2 ? 'First time here' : '', waitlist: Number(at >= seated), created: ago(3000 - i * 80 - d.registrations.length) }); } };
  sign(night('sat-1800-draft', day(0)), 9); sign(night('wed-1900-pauper-night', '2026-12-30'), 28, 3); sign(night('thu-1900-pre-modern-weekly', '2026-12-31'), 4); sign(night('sat-1800-draft', '2027-01-02'), 12); sign(night('fri-1900-draft-fnm', '2027-01-01'), 11);
  Object.assign(night('thu-1900-pre-modern-weekly', '2026-12-31') ?? {}, { cancelled: 1 }); Object.assign(night('thu-1900-magic-academy-deck-building', '2026-12-31') ?? {}, { hidden: 1 });
  const item = (kind, g, name, more) => d.items.push({ id: 'sample-item-' + (d.items.length + 1), kind, game: g, name: 'Sample: ' + name, set_name: kind === 'single' ? 'Sample set' : '', cond: kind === 'single' ? 'NM' : '', foil: 0, price_cents: null, qty: 1, release_id: '', hidden: 0, ...more });
  item('single', 'magic', 'blue dragon', { foil: 1, price_cents: 1200 }); item('single', 'magic', 'green elf', { cond: 'LP', price_cents: 150, qty: 4 }); item('single', 'pokemon', 'electric mouse', { qty: 2 });
  item('single', 'one-piece', 'pirate captain', { price_cents: 800, qty: 0 }); item('sealed', 'magic', 'booster box', { price_cents: 10000, qty: 3 }); item('other', 'other', 'card sleeves, pack of 100', { price_cents: 1000, qty: 12 });
  item('single', 'magic', 'black knight', { price_cents: 325, qty: 2 }); item('single', 'magic', 'red goblin', { price_cents: 50, qty: 16 }); item('single', 'riftbound', 'storm caller', { price_cents: 425 });
  item('single', 'pokemon', 'fire lizard', { price_cents: 3400, hidden: 1 }); item('sealed', 'hololive', 'starter deck', { price_cents: 1800, qty: 0 }); item('other', 'tabletop', 'dice, set of seven', { price_cents: 900, qty: 7 });
  const sale = (title, details, a, b) => d.sales.push({ id: 'sample-sale-' + (d.sales.length + 1), title: 'Sample: ' + title, details, starts_on: a, ends_on: b, hidden: 0 });
  sale('sleeves week', 'Two packs of sleeves for the price of one.', day(-3), day(4)); sale('New Year singles', '20% off every single in the case', day(6), day(12)); sale('Black Friday boxes', '', '2026-11-27', '2026-11-29');
  d.buylists.push({ id: 1, name: 'Sample: Seller', email: 'seller@example.com', payout: 'credit', note: 'Can come in on Friday.', done: 0, created: ago(190), cards: ['2 red goblin', 'white knight, light play', 'old lotus, played', '4 green elf', 'sea serpent, heavy play', '3 gold ring', '2 stone giant', 'moon hare, foil'].map((c) => 'Sample: ' + c).join('\n') });
  d.requests.push({ id: 1, name: 'Sample: Collector', email: 'collector@example.com', game: 'pokemon', cards: 'Sample: fire lizard\nSample: water turtle, any condition', until: null, done: 0, created: ago(75) }, { id: 2, name: 'Sample: Captain', email: 'captain@example.com', game: 'one-piece', cards: 'Sample: starter deck ST-37, hold one for Tuesday', until: null, done: 0, created: ago(1500) });
  d.requests.push({ id: 3, name: 'Sample: Drummer', email: 'drummer@example.com', game: 'hololive', cards: 'Sample: starter deck, one', until: day(-1), done: 0, created: ago(9000) });
  d.contacts.push({ id: 1, name: 'Sample: Parent', email: 'parent@example.com', message: 'Is Saturday good for a first visit? My kid is nine and has played twice.', done: 0, created: ago(42) }, { id: 2, name: 'Sample: Regular', email: 'regular@example.com', message: 'Did anybody hand in a black deck box on Thursday?', done: 1, created: ago(2900) });
  const log = (min, who, action, area, row_id, label = '', before = null, after = null) => d.log.unshift({ id: d.log.length + 1, at: new Date(now() - min * 6e4).toISOString().slice(0, 19) + 'Z', who, action, area, row_id, label, before, after });
  const sam = 'sample-manager@example.com';
  log(2980, sam, 'change', 'weekly', 'wed-1900-pauper-night', 'Pauper Night', { seats: 24 }, { seats: 28 }); log(2890, sam, 'done', 'contacts', '2'); log(1460, sam, 'change', 'events', 'thu-1900-pre-modern-weekly-2026-12-31', 'Pre-Modern Weekly', { cancelled: 0 }, { cancelled: 1 });
  log(1430, WHO, 'move up', 'signups', '12'); log(1420, WHO, 'delete', 'contacts', '3'); log(200, sam, 'add', 'items', 'sample-item-7', 'Sample: black knight', null, { kind: 'single', game: 'magic', name: 'Sample: black knight', price_cents: 350, qty: 2 });
  log(96, WHO, 'change', 'items', 'sample-item-7', 'Sample: black knight', { price_cents: 350, qty: 3 }, { price_cents: 325, qty: 2 }); log(31, sam, 'change', 'items', 'sample-item-10', 'Sample: fire lizard', { hidden: 0 }, { hidden: 1 });
  if (what === 'hostile') {
    const bad = '<img src=x onerror=alert(1)>';
    for (const t of ['weekly', 'events', 'sales']) for (const r of d[t]) { r.title = 'Sample: ' + bad; if ('notes' in r) r.notes = bad; else r.details = bad; }
    for (const r of d.items) Object.assign(r, { name: 'Sample: ' + bad, set_name: bad });
    for (const t of ['registrations', 'buylists', 'requests', 'contacts']) for (const r of d[t]) { r.name = 'Sample: ' + bad; for (const k of ['players_note', 'note', 'cards', 'message']) if (typeof r[k] === 'string') r[k] = bad; }
    for (const r of d.log) { if (r.label) r.label = bad; if (r.after?.name) r.after.name = bad; }
  }
  return d;
}
// Every shown weekly night on its weekday for 28 days; dates already there are left alone (src/worker/store-day.js).
function fill(d) {
  for (let i = 0; i < 28; i++) for (const w of d.weekly) { const date = day(i), id = w.id + '-' + date;
    if (w.hidden || new Date(date + 'T00:00:00Z').getUTCDay() !== w.day || d.events.some((e) => e.id === id)) continue;
    const { day: _, hidden: __, ...same } = w; d.events.push({ ...same, id, weekly_id: w.id, date, signup_url: '', cancelled: 0, hidden: 0 }); }
}

let db;
const save = () => { if (!what) try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* storage blocked: changes last until you leave */ } };
async function open() { if (db) return; try { db = what ? null : JSON.parse(localStorage.getItem(KEY)); } catch { db = null; } db ??= await start(); }
export async function reset() { try { localStorage.removeItem(KEY); } catch { /* nothing was kept */ } db = await start(); }

const bad = (status, error, fields = {}) => ({ ok: false, status, data: { error, fields } }), good = (data, status = 200) => ({ ok: true, status, data });
const OUT = bad(401, 'You were signed out. Reload to sign in.'), CUT = bad(0, 'No connection. Check your internet and try again.'), BROKE = bad(500, 'That did not work. Nothing was saved.');
const by = (...keys) => (a, b) => { for (const k of keys) { const x = a[k] ?? '~', y = b[k] ?? '~'; if (x !== y) return x < y ? -1 : 1; } return 0; };
const note = (action, area, id, label = '', before = null, after = null) => db.log.unshift({ id: db.log.length + 1, at: now().toISOString().slice(0, 19) + 'Z', who: WHO, action, area, row_id: String(id), label, before, after });
const TABLE = { signups: 'registrations', buylists: 'buylists', requests: 'requests', contacts: 'contacts' };
const count = (id, w) => db.registrations.filter((r) => r.event_id === id && r.waitlist === w).reduce((sum, r) => sum + r.people, 0); // people, not rows
const shut = (e) => Number(db.days.some((d) => !d.hidden && d.date === e.date && (!d.open || (!!e.time && (e.time < d.open || e.time >= d.close)))));
const signups = (rows) => ({ rows: rows.map((r) => { const { title, date, time, seats } = db.events.find((e) => e.id === r.event_id); return { ...r, title, date, time, seats, seated: count(r.event_id, 0) }; }).reverse() });

const LIST = {
  me: () => ({ email: WHO, counts: Object.fromEntries(['buylists', 'requests', 'contacts'].map((t) => [t, db[t].filter((r) => !r.done && !(r.until >= TODAY)).length])) }),
  log: () => ({ rows: db.log.slice(0, 500) }),
  weekly: () => ({ rows: db.weekly.toSorted(by('day', 'time', 'title')) }),
  events: () => ({ rows: db.events.filter((e) => e.date >= TODAY).sort(by('date', 'time', 'title')).map((e) => ({ ...e, seated: count(e.id, 0), waiting: count(e.id, 1), shut: shut(e) })) }),
  days: () => ({ rows: db.days.toSorted(by('date')) }),
  items: () => ({ rows: db.items.toSorted((a, b) => a.name.localeCompare(b.name)) }),
  sales: () => ({ rows: db.sales.toSorted((a, b) => (a.starts_on < b.starts_on ? 1 : -1)) }),
  'inbox/signups': () => { const all = signups(db.registrations); return { rows: all.rows.slice(0, 200) }; },
  'inbox/buylists': () => ({ rows: db.buylists.toReversed() }), 'inbox/requests': () => ({ rows: db.requests.toReversed() }), 'inbox/contacts': () => ({ rows: db.contacts.toReversed() }),
};

export async function admin(method, path, body) {
  const get = method === 'GET';
  if (get ? what === 'loading' && path !== 'me' : what === 'saving') return new Promise(() => {});
  if (get && ['failed', 'cut', 'out'].includes(what)) return { failed: BROKE, cut: CUT, out: OUT }[what];
  if (!get && ['refused', 'offline', 'signedout'].includes(what)) return { refused: BROKE, offline: CUT, signedout: OUT }[what];
  await open();
  const res = structuredClone(get ? good(path.startsWith('inbox/signups?event=') ? signups(db.registrations.filter((r) => r.event_id === decodeURIComponent(path.slice(20)))) : LIST[path]()) : write(method, path, structuredClone(body ?? {})));
  if (!get && res.ok) save();
  return res;
}
const ACTION = { waitlist: () => 'move up', done: (x) => (x ? 'done' : 'not done'), until: (x) => (x ? 'put aside' : 'not put aside') };
function write(method, path, b) {
  if (path === 'inbox/signups') { // a person added by hand: seated at once, also over the seats
    const { errors, v } = check('walkin', b), e = db.events.find((x) => x.id === v.event_id);
    if (!Object.keys(errors).length && (!e || e.hidden || e.cancelled || e.date < TODAY || shut(e))) errors.event_id = 'This night is over, cancelled or not on the website';
    if (Object.keys(errors).length) return bad(422, 'Check the marked fields.', errors);
    const made = { id: Math.max(0, ...db.registrations.map((r) => r.id)) + 1, ...v, email: null, players_note: '', waitlist: 0, created: now().toISOString().slice(0, 19).replace('T', ' ') };
    db.registrations.push(made); note('add', 'signups', made.id); return good({ row: made }, 201);
  }
  const [, form, n] = /^inbox\/(\w+)\/(\d+)$/.exec(path) ?? [];
  if (form) {
    const rows = db[TABLE[form]], i = rows.findIndex((r) => r.id === Number(n));
    if (i < 0) return bad(404, 'Not found');
    if (method === 'DELETE') { rows.splice(i, 1); note('delete', form, n); return good({ ok: true }); }
    const { errors, v } = check(form, { ...rows[i], ...b }); if (Object.keys(errors).length) return bad(422, 'Check the marked fields.', errors);
    for (const k of Object.keys(v)) if (rows[i][k] !== v[k]) { rows[i][k] = v[k]; note(ACTION[k](v[k]), form, n); }
    return good({ row: { id: Number(n), ...v } });
  }
  const [area, id] = path.split('/'), row = db[area].find((r) => r.id === id), odd = unknown(area, b);
  if (Object.keys(odd).length) return bad(422, 'Check the marked fields.', odd);
  if (id && !row) return bad(404, 'Not found');
  const { errors, v } = check(area, { ...row, ...b }), label = v.title ?? v.name ?? v.date;
  if (area === 'days' && !errors.date && db.days.some((d) => d.date === v.date && d.id !== id)) errors.date = 'Already listed, maybe hidden. Change that one.';
  if (!id) {
    if (Object.keys(errors).length) return bad(422, 'Check the marked fields.', errors);
    const made = { id: crypto.randomUUID(), ...(area === 'events' && { weekly_id: null }), ...v }; db[area].push(made); note('add', area, made.id, label, null, v); if (area === 'weekly') fill(db); return good({ row: made }, 201);
  }
  const changed = Object.keys(RULES[area]).filter((k) => Object.hasOwn(b, k) && v[k] !== row[k]);
  if (area === 'weekly' && changed.includes('day')) errors.day ??= 'The day cannot change. Hide this night and add a new one.';
  if (row.weekly_id && changed.includes('date')) errors.date ??= 'Cancel this night and add a new event.';
  if (area === 'events' && changed.includes('seats') && v.seats !== null && !errors.seats && v.seats < count(id, 0)) errors.seats = count(id, 0) + ' already signed up';
  if (Object.keys(errors).length) return bad(422, 'Check the marked fields.', errors);
  if (changed.length) {
    const only = (from) => Object.fromEntries(changed.map((k) => [k, from[k]])); note('change', area, id, label, only(row), only(v));
    if (area === 'weekly') for (const k of changed) for (const e of db.events) if (e.weekly_id === id && e.date >= TODAY && e[k] === row[k] && !(k === 'seats' && v.seats !== null && count(e.id, 0) > v.seats)) e[k] = v[k]; // fewer seats than people: that date keeps its seats
    Object.assign(row, v); if (area === 'weekly') fill(db);
  }
  return good({ row });
}
