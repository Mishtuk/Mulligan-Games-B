// The drill for docs/launch.md, "Going back": a database written out as an SQL file and read into an empty one is the same database.
// It proves our tables and the file, not Cloudflare's own export; docs/launch.md has the owner try that once. Only made-up people.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import worker from '../src/worker.js';
import { makeD1 } from '../src/worker/d1-shim.js';
import { zoned } from '../src/lib/hours.js';
import { TZ, addDays } from '../src/lib/seed-events.js';
import { seedSql } from '../tools/seed-d1.mjs';

const dir = new URL('../migrations/', import.meta.url), schema = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort().map((f) => fs.readFileSync(new URL(f, dir), 'utf8')).join('\n');
const events = JSON.parse(fs.readFileSync(new URL('../src/data/events.json', import.meta.url), 'utf8'));
const HOSTILE = '<img src=x onerror=alert(1)>', ORIGIN = 'http://localhost:4321', today = zoned(TZ).date;

const all = (db, sql) => db.raw.prepare(sql).all().map((r) => ({ ...r }));
const add = (db, table, r) => db.raw.prepare(`INSERT INTO ${table} (${Object.keys(r).join(', ')}) VALUES (${Object.keys(r).map(() => '?').join(', ')})`).run(...Object.values(r));
// In the order they were made, so a night is there before its sign-ups.
const tables = (db) => all(db, "SELECT name, sql FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid");

// The seed, a closed day, a sale, and one entry through each form.
async function shop() {
  const db = makeD1(schema + seedSql(events, today));
  add(db, 'days', { id: 'day-1', date: addDays(today, 5), open: null, close: null });
  add(db, 'sales', { id: 'sale-1', title: HOSTILE, details: "10% off; it's true -- '); DROP TABLE sales;", starts_on: today, ends_on: addDays(today, 3) });
  add(db, 'events', { id: 'night-1', date: addDays(today, 2), time: '19:00', game: 'magic', title: 'Test night', seats: 8 });
  for (const [form, fields] of Object.entries({
    signup: { event_id: 'night-1', people: '2', players_note: 'Two of us' },
    buylist: { payout: 'cash', cards: "2 Sol Ring\r\nUrza's Saga", note: HOSTILE },
    request: { game: 'magic', cards: 'Counterspell' },
    contact: { message: 'Pokémon on Sunday?' },
  })) {
    const r = await worker.fetch(new Request(ORIGIN + '/api/' + form, { method: 'POST', headers: { Origin: ORIGIN }, body: new URLSearchParams({ name: "Pat O'Test", email: 'pat@example.com', ...fields }) }), { DB: db, LOCAL: '1' });
    assert.match(r.headers.get('location'), new RegExp('sent=' + form), form);
  }
  return db;
}

// One line for each table and row; SQLite quotes each value itself.
const dump = (db) => tables(db).flatMap(({ name, sql }) => {
  const cols = all(db, `PRAGMA table_info(${name})`).map((c) => c.name);
  return [sql + ';', ...all(db, `SELECT ${cols.map((c) => `quote(${c}) AS ${c}`).join(', ')} FROM ${name}`).map((r) => `INSERT INTO ${name} (${cols.join(', ')}) VALUES (${cols.map((c) => r[c]).join(', ')});`)];
});

function same(a, b) {
  assert.deepEqual(tables(b), tables(a));
  for (const { name } of tables(a)) assert.deepEqual(all(b, `SELECT * FROM ${name} ORDER BY id`), all(a, `SELECT * FROM ${name} ORDER BY id`), name);
}

test('a database written to an SQL file and read back is the same, table by table, and gives the same /api/live', async () => {
  const from = await shop(), lines = dump(from), folder = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-restore-')), file = path.join(folder, 'backup.sql');
  try {
    fs.writeFileSync(file, lines.join('\n'));
    const to = makeD1(fs.readFileSync(file, 'utf8')), live = async (DB) => (await worker.fetch(new Request(ORIGIN + '/api/live'), { DB })).json();
    same(from, to);
    const a = await live(from);
    assert.deepEqual(await live(to), a);
    assert.equal(a.events.find((e) => e.id === 'night-1').seats_left, 6);
    assert.equal(a.days.length, 1);
    assert.equal(a.sales[0].title, HOSTILE);
  } finally { fs.rmSync(folder, { recursive: true, force: true }); }

  // One row left out is noticed, whichever table it was in: the file is refused (its other rows need that one) or the tables differ.
  const filled = tables(from).map((t) => t.name).filter((name) => all(from, `SELECT 1 FROM ${name}`).length);
  assert.ok(filled.length >= 8, filled.join());
  for (const name of filled) {
    const gone = lines.findLastIndex((l) => l.startsWith(`INSERT INTO ${name} `));
    assert.throws(() => same(from, makeD1(lines.filter((_, i) => i !== gone).join('\n'))), name);
  }
});
