// The store's own clock, and the statement that writes weekly nights as dated nights.
import { zoned } from '../lib/hours.js';
import { TZ, DAYS_AHEAD } from '../lib/seed-events.js';

// Today and now as the store's wall clock. Always passed to SQL as ?; SQL's own 'now' is UTC, so tonight would vanish at 7 or 8pm.
export function storeNow() {
  const z = zoned(TZ), two = (n) => String(n).padStart(2, '0');
  return { today: z.date, time: `${two(Math.floor(z.min / 60))}:${two(z.min % 60)}` };
}

// ?1 = first date. Every shown weekly night on its weekday for 28 days; dates already there are left alone, so it is safe to re-run.
export const FILL_SQL = `INSERT OR IGNORE INTO events (id, weekly_id, date, time, game, title, fee_cents, seats, notes)
WITH RECURSIVE days(d) AS (SELECT ?1 UNION ALL SELECT date(d, '+1 day') FROM days WHERE d < date(?1, '+${DAYS_AHEAD - 1} days'))
SELECT w.id || '-' || d, w.id, d, w.time, w.game, w.title, w.fee_cents, w.seats, w.notes
FROM days JOIN weekly w ON w.day = CAST(strftime('%w', d) AS INTEGER) WHERE w.hidden = 0`;
export const fill = (db) => db.prepare(FILL_SQL).bind(storeNow().today);
