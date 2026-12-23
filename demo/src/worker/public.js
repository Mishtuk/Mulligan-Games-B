// What anyone may read: nights from today on, coming dates with their own hours, sales running today, the stock list. Columns are named one by one, hidden rows
// are skipped, and nothing here says who signed up.
import { json } from './http.js';
import { SEATS_LEFT, SHUT, storeNow } from './store-day.js';

const KEEP = 60, AT = 'X-Read-At', age = (left) => ({ 'Cache-Control': 'public, max-age=' + left }); // seconds
const fresh = (data) => json(data, 200, age(KEEP));

// One read a minute for everybody, in Cloudflare's cache where there is one (not here, not in the preview). Whatever follows the ? is the same answer.
// The visitor keeps it for what is left of the minute, so nobody sees seats older than that. A cache that fails counts as none.
export async function aMinute({ origin, pathname }, read) {
  const cache = globalThis.caches?.default, key = new Request(origin + pathname), old = await cache?.match(key).catch(() => null);
  const left = old ? Math.ceil(KEEP - (Date.now() - Number(old.headers.get(AT))) / 1000) : 0;
  if (left > 0) return json(await old.json(), 200, age(left));
  const res = await read();
  if (cache && res.status === 200) { const copy = new Response(res.clone().body, res); copy.headers.set(AT, String(Date.now())); await cache.put(key, copy).catch(() => {}); }
  return res;
}

export async function live(db) {
  const { today } = storeNow();
  const [events, days, sales] = await Promise.all([
    db.prepare(`SELECT id, date, time, game, title, fee_cents, seats,
      ${SEATS_LEFT} AS seats_left, notes, signup_url, (cancelled OR ${SHUT}) AS cancelled
      FROM events WHERE hidden = 0 AND date >= ? ORDER BY date, time IS NULL, time, title`).bind(today).all(),
    db.prepare('SELECT date, open, close FROM days WHERE hidden = 0 AND date >= ? ORDER BY date').bind(today).all(),
    db.prepare('SELECT id, title, details, starts_on, ends_on FROM sales WHERE hidden = 0 AND starts_on <= ?1 AND ends_on >= ?1 ORDER BY ends_on, title').bind(today).all(),
  ]);
  return fresh({ events: events.results, days: days.results, sales: sales.results });
}

export async function stock(db) {
  const { results } = await db.prepare(`SELECT id, kind, game, name, set_name, cond, foil, price_cents, qty, release_id FROM items
    WHERE hidden = 0 AND (kind <> 'single' OR qty > 0) ORDER BY name COLLATE NOCASE, id`).all();
  return fresh({ items: results });
}
