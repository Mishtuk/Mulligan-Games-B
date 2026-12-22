import test from 'node:test';
import assert from 'node:assert/strict';
import { emailOk, plural } from '../public/js/form-check.js';
import { holdHref, holdLine } from '../src/lib/shop.js';

test('holds: the link and the line a set is held with', () => {
  assert.equal(holdHref('mtg-star-trek'), '/shop/?hold=mtg-star-trek#hold-mtg-star-trek');
  assert.equal(holdLine({ name: 'Star Trek', types: 'Main set' }, true), 'Hold: Star Trek (Main set)');
  assert.equal(holdLine({ name: 'X' }, false), 'Hold: X (preorder)');
});

test('form helpers: an email address, one thing or more things', () => {
  assert.ok(emailOk('a@b.co') && !emailOk('a@b') && !emailOk('a b@c.d') && !emailOk(''));
  assert.equal(plural(1), '1 thing'); assert.equal(plural(3), '3 things');
});
