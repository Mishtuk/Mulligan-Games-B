// Singles: the hand becomes one request, and nothing a visitor or a manager typed is ever markup.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { askHref, askLine, HOLD, oneLine } from '../public/js/items.js';
import { html, needsBuild, pages } from './built.mjs';

const { skip } = needsBuild, code = (f) => fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8');
const card = { game: 'magic', name: 'Sol Ring', set_name: 'Commander Masters', cond: 'LP', foil: 0, qty: 3 }, EVIL = '<img src=x onerror=alert(1)>';

test('a card is one line of at most 100 letters, and its name is never cut', () => {
  assert.equal(askLine(card), 'Hold one: Magic, Sol Ring, Commander Masters, light play');
  assert.equal(askLine({ ...card, foil: 1, cond: 'NM' }), 'Hold one: Magic, Sol Ring, Commander Masters, near mint, foil');
  assert.equal(askLine({ ...card, game: 'chess', set_name: '', cond: '' }), 'Hold one: Sol Ring');
  assert.equal(askLine({ ...card, name: 'Sol\nRing' }).split('\n').length, 1);
  for (let n = 1; n <= 100; n++) for (const s of [0, 1, 17, 80]) {
    const name = 'N'.repeat(n), l = askLine({ ...card, name, set_name: 's'.repeat(s), foil: 1 });
    assert.ok(l.length <= 100 && l.includes(name), n + ' ' + s + ': ' + l); assert.equal(oneLine(l), l, 'Shop reads it as it was sent');
    if (n <= 90) assert.ok(l.startsWith(HOLD), l); if (n + s < 40) assert.ok(l.endsWith('light play, foil') && l.includes('s'.repeat(s)), l);
  }
  assert.match(askLine({ ...card, set_name: 'Universes Beyond: '.repeat(4) + 'end', foil: 1 }), /^Hold one: Magic, Sol Ring, Universes .+…, light play, foil$/, 'the set is shortened first');
});

test('the hand is one address: a line for each card, their game, "other" when they are of two', () => {
  const at = (hand) => { const u = new URL(askHref(hand), 'https://shop.test'); return [u.pathname, u.searchParams.getAll('want'), u.searchParams.getAll('game'), u.hash]; };
  assert.deepEqual(at([card]), ['/shop/', [askLine(card)], ['magic'], '']);
  assert.deepEqual(at([card, { ...card, name: 'Opt' }]).slice(1, 3), [[askLine(card), askLine({ ...card, name: 'Opt' })], ['magic']]);
  assert.deepEqual(at([card, { ...card, game: 'pokemon', name: 'Fire & Ice #1 + 2 = ?' }])[2], ['other']);
  assert.equal(at([{ ...card, name: 'Fire & Ice #1 + 2 = ?' }])[1][0], 'Hold one: Magic, Fire & Ice #1 + 2 = ?, Commander Masters, light play');
  assert.equal(at([{ ...card, name: EVIL }])[1][0], 'Hold one: Magic, ' + EVIL + ', Commander Masters, light play'); assert.doesNotMatch(askHref([{ ...card, name: EVIL }]), /[<>"]/);
});

test('the scripts of Singles, Shop and a set page write text only, and the hand is stored nowhere', () => {
  for (const f of ['singles.js', 'shop.js', 'product.js', 'items.js']) assert.doesNotMatch(code(f), /innerHTML|outerHTML|insertAdjacentHTML|document\.write|createContextualFragment|DOMParser|setHTML|\beval\(|new Function|\.style\b/, f);
  for (const f of ['singles.js', 'items.js']) assert.doesNotMatch(code(f), /localStorage|sessionStorage|indexedDB|cookie/, f);
  assert.match(code('shop.js'), /slice\(0, 7\)/, 'at most seven lines are read from the address');
});

test('Singles as built: the list and the hand have what the script fills, the ask is a link, and without scripts there is another way', { skip }, () => {
  const h = html('shop/singles/index.html'), hand = h.slice(h.indexOf('id="mine"'), h.indexOf('class="ways-on"'));
  for (const id of ['single-t', 'picked-t', 'facts-t']) assert.equal(h.split('<template id="' + id + '"').length, 2, id);
  assert.match(h, /<p class="vh" id="said" role="status"><\/p>/); assert.match(h, /<section class="mine needs-js[^>]*aria-label="Your hand"/);
  assert.match(hand, /<a class="btn dark ask" hidden>Ask us to hold it<\/a>/); assert.match(hand, /class="note" hidden/); assert.match(h, /Ask at the counter or message us on/);
  assert.match(h, /<button class="take" type="button" aria-pressed="false">/); assert.match(h, /<button class="put-back" type="button">Put it back<\/button>/);
});

test('what somebody typed before the script was here stays, and the page itself says that the list is on its way', { skip }, () => {
  assert.match(html('shop/singles/index.html'), /<p class="needs-js" id="tally" role="status">Getting the list\.<\/p>/, 'needs-js: not with scripts off');
  assert.deepEqual(code('singles.js').match(/^.*\bq\.value = .*$/gm).map((l) => l.trim().slice(0, 14)), ['if (!q.value) ', 'if (!hits.leng'], 'from the address only into an empty field, and emptied only by "Show every card"');
});

test('somebody who comes for a form finds it in the first paint: asks.js stands in the head of Shop and Events, and on no other page', { skip }, () => {
  for (const p of pages) { const h = html(p), head = h.slice(0, h.indexOf('</head>')), at = ['shop/index.html', 'events/index.html'].includes(p); assert.equal(h.includes('asks.js'), at, p); if (at) assert.match(head, /<script src="\/js\/asks\.js"><\/script>/); }
  assert.match(code('shop.js'), /classList\.remove\('asks'\)/, 'shop.js shows the page again'); assert.match(code('events.js'), /classList\.remove\('asks'\)/, 'and events.js the nights');
});
