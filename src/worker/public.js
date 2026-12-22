// What anyone may read: nights from today on, sales running today, the stock list. Columns are named one by one, hidden rows
// are skipped, and nothing here says who signed up.
import { json } from './http.js';
import { storeNow } from './store-day.js';

const fresh = (data) => json(data, 200, { 'Cache-Control': 'public, max-age=60' });

export async function live(db) {
  const { today } = storeNow();
  const [events, sales] = await Promise.all([
    db.prepare(`SELECT id, date, time, game, title, fee_cents, seats,
      max(0, seats - (SELECT count(*) FROM registrations WHERE event_id = e.id AND waitlist = 0)) AS seats_left, notes, signup_url, cancelled
      FROM events e WHERE hidden = 0 AND date >= ? ORDER BY date, time IS NULL, time, title`).bind(today).all(),
    db.prepare('SELECT id, title, details, starts_on, ends_on FROM sales WHERE hidden = 0 AND starts_on <= ?1 AND ends_on >= ?1 ORDER BY ends_on, title').bind(today).all(),
  ]);
  return fresh({ events: events.results, sales: sales.results });
}

export async function stock(db) {
  const { results } = await db.prepare(`SELECT id, kind, game, name, set_name, cond, foil, price_cents, qty, release_id FROM items
    WHERE hidden = 0 AND (kind <> 'single' OR qty > 0) ORDER BY name COLLATE NOCASE, id`).all();
  return fresh({ items: results });
}
