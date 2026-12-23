// Made-up rows for the local server and the preview's demo mode, so the managers' area has something to show. Never real people,
// never in the real database: src/worker.js and tools/seed-d1.mjs do not import this (tested). Every name starts "Sample:".
import { addDays } from '../lib/seed-events.js';

// today = store date; nights = seedEvents() for that date. Keys are table names, in the order they must be inserted.
export function sampleRows(today, nights) {
  const night = nights.find((n) => n.date > today && n.seats);
  const item = (n, kind, game, name, more) => ({ id: `sample-item-${n}`, kind, game, name: `Sample: ${name}`, set_name: '', cond: '', foil: 0, price_cents: null, qty: 1, release_id: '', hidden: 0, ...more });
  const single = { set_name: 'Sample set', cond: 'NM' };
  // Every seat of that night is taken, by parties of up to four, and one more person waits.
  const players = []; for (let left = night.seats; left > 0; left -= players.at(-1).people) players.push({ people: Math.min(left, [2, 1, 4, 3][players.length % 4]), players_note: '', waitlist: 0 });
  players.push({ people: 1, players_note: 'First time here', waitlist: 1 });
  return {
    items: [
      item(1, 'single', 'magic', 'blue dragon', { ...single, foil: 1, price_cents: 1200 }),
      item(2, 'single', 'magic', 'green elf', { ...single, cond: 'LP', price_cents: 150, qty: 4 }),
      item(3, 'single', 'pokemon', 'electric mouse', { ...single, qty: 2 }),
      item(4, 'single', 'one-piece', 'pirate captain (sold out)', { ...single, qty: 0 }),
      item(5, 'sealed', 'magic', 'booster box', { price_cents: 10000, qty: 3 }),
      item(6, 'other', 'other', 'card sleeves, pack of 100', { price_cents: 1000, qty: 12 }),
    ],
    sales: [{ id: 'sample-sale-1', title: 'Sample: sleeves week', details: 'Two packs of sleeves for the price of one.', starts_on: today, ends_on: addDays(today, 7), hidden: 0 }],
    registrations: players.map((p, i) => ({ id: i + 1, event_id: night.id, name: 'Sample: Player ' + (i + 1), email: 'player' + (i + 1) + '@example.com', ...p })),
    buylists: [{ id: 1, name: 'Sample: Seller', email: 'seller@example.com', payout: 'credit', cards: '2 Sample: red goblin\nSample: white knight, light play', note: 'Can come in on Friday.', done: 0 }],
    requests: [{ id: 1, name: 'Sample: Collector', email: 'collector@example.com', game: 'pokemon', cards: 'Sample: fire lizard', until: null, done: 0 }],
    contacts: [{ id: 1, name: 'Sample: Parent', email: 'parent@example.com', message: 'Is Saturday good for a first visit?', done: 0 }],
  };
}
