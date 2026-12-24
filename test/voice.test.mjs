import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { dist, needsBuild, ranOn, walk } from './built.mjs';

const text = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

// DESIGN.md glossary: a fact we may have wrong says "Confirm with the store"; a fact settled in person says "ask at the counter".
// Every other way of saying "we don't know" is banned. Each entry is one wording, so a failure names what to fix.
const BANNED = [
  /\bask (?:the|in|in the|at the) (?:store|shop)\b/i,   // "ask the store", "ask in store", "ask at the shop" ("ask at the counter" is the allowed one)
  /\bask the counter\b/i,                               // missing "at"
  /\bask staff\b/i,
  /\bcheck with (?:the|us)\b/i,
  /\bconfirm (?:at|in) the\b/i,                         // the allowed form is "confirm with the store"
  /\bcall the (?:store|shop)\b/i,
  /\b(?:Fee|Seats): ask(?! at the counter)/i,            // chip labels that only say "ask"
  /\bTB[AD]\b/,                                         // TBA / TBD, upper case only so "tba" inside a word or id cannot trip it
];

test('built pages use only the two unknown phrases', needsBuild, (t0) => {
  ranOn(t0);
  const bad = [];
  let counter = 0; // "Confirm with the store" is on no page yet
  for (const f of walk(dist).filter((x) => /\.(html|js)$/.test(x))) {
    const raw = fs.readFileSync(f, 'utf8');
    const t = f.endsWith('.html') ? text(raw) : raw;
    for (const re of BANNED) { const m = t.match(re); if (m) bad.push(`${path.relative(dist, f)}: ${m[0]}`); }
    counter += (t.match(/ask at the counter/gi) || []).length;
  }
  assert.deepEqual(bad, []);
  assert.ok(counter > 0);
});

// Loop 48: one spelling (Pokemon) outside the legal line; no exclamation marks.
test('copy: Pokemon spelling, no exclamation marks', needsBuild, (t0) => {
  ranOn(t0);
  const bad = [];
  for (const f of walk(dist).filter((x) => x.endsWith('.html'))) {
    const t = text(fs.readFileSync(f, 'utf8')).replace(/The Pokémon Company/g, ''); // DON!! (One Piece) is printed verbatim from the publisher
    if (/Pokémon/.test(t)) bad.push(`${path.relative(dist, f)}: Pokémon`);
    if (/!/.test(t.replace(/<!doctype html>/i, '').replace(/DON!!/g, 'DON'))) bad.push(`${path.relative(dist, f)}: !`);
  }
  assert.deepEqual(bad, []);
});

// D13: nothing is sold on this site. A rule for the public pages: the managers' screens have "Mark sold out" as a button. "Sold out" is the one stock word, said of an item the store typed in (public/js/items.js), never in a built page.
test('nothing sounds like online checkout, and no page promises stock or that we will write', needsBuild, (t0) => {
  ranOn(t0); const files = walk(dist).filter((x) => !path.relative(dist, x).startsWith('admin' + path.sep) && /\.html$|[\\/]js[\\/](?:shop|product|singles|items|home|events|cards|forms)\.js$/.test(x));
  const NO = /buy (?:it )?online|add to cart|order now|buy now|shop now|checkout|check out|free shipping|\bshipping\b|limited (?:time|stock)|hurry|don'?t miss|\d+% off|\bin stock\b|\bin store\b|hold one for me|we write to you|we will write/i;
  for (const f of files) { const raw = fs.readFileSync(f, 'utf8'), t = f.endsWith('.html') ? text(raw) : raw; assert.equal(t.match(NO)?.[0], undefined, path.relative(dist, f)); if (f.endsWith('.html')) assert.doesNotMatch(t, /sold out/i, path.relative(dist, f)); }
});

// R12: who gives a name and an email knows what for, and what to do when nothing comes. Not one word says that the store writes, or when.
test('forms: one sentence under every email field; after sending: we have it, what it is not yet, what to do when you hear nothing', needsBuild, (t0) => {
  ranOn(t0, ['events/index.html', 'shop/index.html', 'sell/index.html', 'visit/index.html']); const page = (p) => fs.readFileSync(path.join(dist, p, 'index.html'), 'utf8'), js = (f) => fs.readFileSync(path.join(dist, 'js', f + '.js'), 'utf8'), EMAIL = 'email';
  for (const [p, thing, ...panels] of [['events', 'seat', ['You are on the waitlist', 'kept', 'No seat yet', 'Heard nothing?'], ['Your seat is held', 'kept', 'Not paid yet', 'Heard nothing?']], ['shop', 'request', ['We have your request', EMAIL, 'Not held yet', 'Heard nothing?'], ['We have your list', EMAIL, 'Nobody has checked', 'Heard nothing?']],
    ['sell', 'list', ['We have your list', EMAIL, 'Nothing is sold', 'Heard nothing?']], ['visit', 'message', ['We have your message', EMAIL, 'Nobody has read it', 'Heard nothing?']]]) {
    assert.equal(page(p).match(/<small id="f-email-help">([^<]*)</)[1], `The store can reach you here about your ${thing}, but no automatic receipt comes.`, p);
    for (const words of panels) { let at = 0; for (const w of words) { at = js(p).indexOf(w, at); assert.ok(at > -1, `${p}: "${w}" is missing or not in its place`); } }
    for (const s of [text(page(p)), js(p)]) assert.doesNotMatch(s, /\b(?:we|store|shop|somebody)(?: will|’ll)? (?:writes?|calls?|answers?|repl(?:y|ies)|emails?)\b|\bwithin (?:a|\d+|\w+) (?:hours?|days?)\b/i, p);
  }
  for (const f of walk(dist).filter((x) => /\.(?:html|js)$/.test(x))) { const raw = fs.readFileSync(f, 'utf8'); assert.doesNotMatch(raw, /So the store can reach you\./, f); if (f.endsWith('.html')) for (const [b] of raw.matchAll(/<button\b[\s\S]*?<\/button>/g)) assert.doesNotMatch(text(b), /\bdeals\b/i, f); }
  assert.match(page('events'), /No fee listed, another game, or bringing a child\? Ask at the counter or <a href="\/visit\/#write">write to us<\/a>\./); assert.match(page('visit'), /<h3>Never played\?<\/h3>.*?<p>Bringing a child\? <a href="#write">Write to us<\/a> first and tell us the age\.<\/p>.*?id="write"/s);
});
