import test from 'node:test';
import assert from 'node:assert/strict';
import { emailOk, plural } from '../public/js/form-check.js';
import { holdHref } from '../src/lib/shop.js';

globalThis.document = { getElementById: () => null }; // cards.js looks for its template as soon as it is read
const { left, oneLine, price } = await import('../public/js/items.js');

test('holds: the link for a set, and for one box of it', () => {
  assert.equal(holdHref('mtg-star-trek'), '/shop/?hold=mtg-star-trek#hold-mtg-star-trek');
  assert.equal(holdHref('mtg-star-trek', 'mtg-star-trek-bundle'), '/shop/?hold=mtg-star-trek&box=mtg-star-trek-bundle#hold-mtg-star-trek');
});

test('form helpers: an email address, one thing or more things', () => {
  assert.ok(emailOk('a@b.co') && !emailOk('a@b') && !emailOk('a b@c.d') && !emailOk(''));
  assert.equal(plural(1), '1 thing'); assert.equal(plural(3), '3 things');
});

test('stock words: a price somebody typed, else ask; at 0 it is sold out', () => {
  assert.equal(price({ qty: 2, price_cents: 150 }), '$1.50'); assert.equal(price({ qty: 2, price_cents: null }), 'Ask at the counter'); assert.equal(price({ qty: 0, price_cents: 500 }), 'Sold out');
  assert.equal(left({ qty: 3 }), '3 here'); assert.equal(left({ qty: 0 }), '');
});

test('words from an address: one line of at most 100 letters, still plain text', () => {
  assert.equal(oneLine(null), ''); assert.equal(oneLine(' Sol\r\nRing\t\0x '), 'Sol Ring x'); assert.equal(oneLine('<b>' + 'a'.repeat(200)).length, 100);
});
