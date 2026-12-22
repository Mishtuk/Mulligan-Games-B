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
