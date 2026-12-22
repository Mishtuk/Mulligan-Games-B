import test from 'node:test';
import assert from 'node:assert/strict';
import { emailOk, plural } from '../public/js/form-check.js';
import { holdHref, holdLine } from '../src/lib/shop.js';
import { countLines, totalText, showRemove, focusAfterRemove, MAX_ROWS } from '../public/js/sell-rows.js';

test('buylist rows: line count ignores blank names', () => {
  assert.equal(countLines(['', '  ', 'Lightning Bolt', undefined, 'Goblin']), 2);
  assert.equal(countLines([]), 0);
  assert.equal(totalText(['', '  ']), '', 'no total until a card has a name');
  assert.equal(totalText(['', 'Bolt']), 'lines: 1');
  assert.equal(showRemove(1), false, 'no Remove on a single row');
  assert.equal(showRemove(2), true);
  assert.equal(MAX_ROWS, 40); // the Worker's MAX_ITEMS
});

test('buylist rows: focus after removing a row', () => {
  assert.equal(focusAfterRemove(0, 3), 0);
  assert.equal(focusAfterRemove(2, 2), 1); // removed the last row: focus the new last row
  assert.equal(focusAfterRemove(0, 0), -1);
});

test('holds: the link and the line a set is held with', () => {
  assert.equal(holdHref('mtg-star-trek'), '/shop/?hold=mtg-star-trek#hold-mtg-star-trek');
  assert.equal(holdLine({ name: 'Star Trek', types: 'Main set' }, true), 'Hold: Star Trek (Main set)');
  assert.equal(holdLine({ name: 'X' }, false), 'Hold: X (preorder)');
});

test('form helpers: an email address, one thing or more things', () => {
  assert.ok(emailOk('a@b.co') && !emailOk('a@b') && !emailOk('a b@c.d') && !emailOk(''));
  assert.equal(plural(1), '1 thing'); assert.equal(plural(3), '3 things');
});
