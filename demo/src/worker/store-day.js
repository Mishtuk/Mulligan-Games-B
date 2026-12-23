// The store's own clock, the statement that writes weekly nights as dated nights, and the SQL every route shares about one night.
import { zoned } from '../lib/hours.js';
import { TZ, DAYS_AHEAD } from '../lib/seed-events.js';

// Today and now as the store's wall clock. Always passed to SQL as ?; SQL's own 'now' is UTC, so tonight would vanish at 7 or 8pm.
export function storeNow() {
  const z = zoned(TZ), two = (n) => String(n).padStart(2, '0');
  return { today: z.date, time: `${two(Math.floor(z.min / 60))}:${two(z.min % 60)}` };
}

// ?1 = first date. Every shown weekly night on its weekday for 28 days; dates already there are left alone, so it is safe to re-run.
export const FILL_SQL = `INSERT OR IGNORE INTO events (id, weekly_id, date, time, game, title, fee_cents, seats, notes)
WITH RECURSIVE dates(d) AS (SELECT ?1 UNION ALL SELECT date(d, '+1 day') FROM dates WHERE d < date(?1, '+${DAYS_AHEAD - 1} days'))
SELECT w.id || '-' || d, w.id, d, w.time, w.game, w.title, w.fee_cents, w.seats, w.notes
FROM dates JOIN weekly w ON w.day = CAST(strftime('%w', d) AS INTEGER) WHERE w.hidden = 0`;
export const fill = (db) => db.prepare(FILL_SQL).bind(storeNow().today);

// Seats taken on a night: people, not rows. Goes before the event id or its column.
export const TAKEN = 'SELECT COALESCE(sum(people), 0) FROM registrations WHERE waitlist = 0 AND event_id = ';
// The next two stand in a query on events. SHUT: a manager typed that date as closed, or with hours this night starts outside of. A night without a time is shut only on a closed date.
export const SHUT = `EXISTS (SELECT 1 FROM days WHERE days.hidden = 0 AND days.date = events.date
  AND (days.open IS NULL OR events.time < days.open OR events.time >= days.close))`;
export const SEATS_LEFT = `CASE WHEN EXISTS (SELECT 1 FROM registrations WHERE event_id = events.id AND waitlist = 1) THEN 0 ELSE max(0, seats - (${TAKEN}events.id)) END`;
