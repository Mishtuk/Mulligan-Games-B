// Made-up rows for the local server and the preview's demo mode, so the managers' area has something to show. Never real people,
// never in the real database: src/worker.js and tools/seed-d1.mjs do not import this (tested). Every name starts "Sample:".
import { addDays } from '../lib/seed-events.js';

// today = store date; nights = seedEvents() for that date. Keys are table names, in the order they must be inserted.
export function sampleRows(today, nights) {
  const night = nights.find((n) => n.date > today && n.seats);
  const item = (n, kind, game, name, more) => ({ id: `sample-item-${n}`, kind, game, name: `Sample: ${name}`, set_name: '', cond: '', foil: 0, price_cents: null, qty: 1, release_id: '', hidden: 0, ...more });
  const single = { set_name: 'Sample set', cond: 'NM' };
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
    registrations: [
      { id: 1, event_id: night.id, name: 'Sample: Player One', email: 'one@example.com', players_note: '', waitlist: 0 },
      { id: 2, event_id: night.id, name: 'Sample: Player Two', email: 'two@example.com', players_note: 'First time here', waitlist: 1 },
    ],
    buylists: [{ id: 1, name: 'Sample: Seller', email: 'seller@example.com', payout: 'credit', note: 'Can come in on Friday.', done: 0 }],
    buylist_items: [
      { id: 1, buylist_id: 1, item_name: 'Sample: red goblin', item_set: 'Sample set', item_cond: 'NM', qty: 2 },
      { id: 2, buylist_id: 1, item_name: 'Sample: white knight', item_set: '', item_cond: 'LP', qty: 1 },
    ],
    requests: [{ id: 1, name: 'Sample: Collector', email: 'collector@example.com', game: 'pokemon', cards: 'Sample: fire lizard', done: 0 }],
    contacts: [{ id: 1, name: 'Sample: Parent', email: 'parent@example.com', message: 'Is Saturday good for a first visit?', done: 0 }],
  };
}
