// Prints the first rows for the database from src/data/events.json: weekly nights, dated one-offs, then four weeks of dates.
// Every line is INSERT OR IGNORE, so running it again adds what is missing and never undoes a manager's edit. No made-up rows.
// Usage: node tools/seed-d1.mjs > .work/seed.sql, then npx wrangler d1 execute mulligan --remote --file .work/seed.sql
import fs from 'node:fs';
import { zoned } from '../src/lib/hours.js';
import { gameId, isShown } from '../src/lib/events.js';
import { TZ, cents } from '../src/lib/seed-events.js';
import { FILL_SQL } from '../src/worker/store-day.js';

// A SQL file has no ? to bind, so every value is quoted here.
const q = (v) => (v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replaceAll("'", "''")}'`);
const rows = (into, list) => list.map((r) => `INSERT OR IGNORE INTO ${into} VALUES (${r.map(q).join(', ')});`);

export function seedSql(events, from) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from)) throw new Error('date must be YYYY-MM-DD');
  return [
    ...rows('weekly (id, day, time, game, title, fee_cents, seats)', events.weekly.filter(isShown).map((w) => [w.id, w.day, w.time, gameId(w.game), w.format, cents(w.fee), w.cap])),
    ...rows('events (id, date, time, game, title, fee_cents, seats, signup_url)', events.oneoffs.filter((e) => e.date && isShown(e))
      .map((e) => [e.id, e.date, e.time, gameId(e.game), e.title, cents(e.fee), e.cap, e.signup ?? ''])),
    FILL_SQL.replaceAll('?1', q(from)) + ';',
  ].join('\n') + '\n';
}

if (import.meta.main) {
  const events = JSON.parse(fs.readFileSync(new URL('../src/data/events.json', import.meta.url), 'utf8'));
  process.stdout.write(seedSql(events, process.argv[2] ?? zoned(TZ).date));
}
