// The next four weeks of game nights, worked out from the weekly list in events.json. Pure (no fs).
// The Events page builds from it; the database fill (src/worker/store-day.js) gives the same nights and ids (tested equal).
import { gameId, isShown } from './events.js';

export const TZ = 'America/New_York';
export const DAYS_AHEAD = 28;

export const addDays = (date, n) => { const [y, m, d] = date.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
export const cents = (fee) => (fee === null || fee === undefined ? null : Math.round(fee * 100));

// `from` is a store-clock YYYY-MM-DD; rows run from that date for 28 days, by date then time.
// The id is the weekly id plus the date, so lists made on different days agree on every shared night.
export function seedEvents(weekly, from) {
  const rows = [];
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const date = addDays(from, i), day = new Date(date + 'T00:00:00Z').getUTCDay();
    for (const w of weekly) {
      if (w.day === day && isShown(w)) rows.push({ id: `${w.id}-${date}`, weekly_id: w.id, date, time: w.time, game: gameId(w.game), title: w.format, fee_cents: cents(w.fee), seats: w.cap ?? null });
    }
  }
  return rows.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}
