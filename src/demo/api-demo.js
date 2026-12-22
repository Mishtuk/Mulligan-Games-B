// The preview's stand-in for public/js/api.js: the Worker's own admin, form, live and stock code over a real SQLite in this browser, saved in
// localStorage. Nothing is sent anywhere. Only tools/build-pages.mjs ships it, and it writes generated/: sql.js, its wasm, and data.js
// (the migration and the seed as text).
import initSqlJs from './generated/sql.js';
import { SCHEMA, SEED, WEEKLY } from './generated/data.js';
import { admin as adminRoute } from '../admin/index.js';
import { seedEvents } from '../lib/seed-events.js';
import { outcome } from '../../public/js/outcome.js';
import worker from '../worker.js';
import { live as liveRoute, stock as stockRoute } from '../worker/public.js';
import { fill, storeNow } from '../worker/store-day.js';
import { d1 } from './d1-sqljs.js';
import { sampleRows } from './sample-rows.js';

const KEY = 'mulligan-demo-db', SITE = 'http://localhost'; // localhost: the Worker's own local mode, so no sign-in
const NOT_SAVING = 'This browser is not saving the demo. Your changes last until you leave this page.';
const SETTINGS = 'PRAGMA foreign_keys = ON; PRAGMA secure_delete = ON'; // secure_delete: deleted text is overwritten, so it is not in the save
let SQL, sqlite, DB, last = null, note = '', turn = Promise.resolve();

const toText = (bytes) => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); };
const toBytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

function read() { try { return localStorage.getItem(KEY); } catch { note = NOT_SAVING; return null; } }

// The save carries its table layout: one from an older preview does not fit this code and counts as unreadable.
function save() {
  const text = JSON.stringify({ schema: SCHEMA, db: toText(sqlite.export()) });
  sqlite.run(SETTINGS); // export() resets them
  try { localStorage.setItem(KEY, text); last = text; note = ''; } catch { note = NOT_SAVING; }
}

async function use(db) {
  db.run(SETTINGS);
  const d = d1(db);
  await fill(d).run();
  sqlite = db; DB = d;
}

async function open(saved) {
  if (saved) {
    try {
      const { schema, db } = JSON.parse(saved), old = new SQL.Database(toBytes(db));
      if (schema === SCHEMA && old.exec('PRAGMA integrity_check')[0].values[0][0] === 'ok') return await use(old);
    } catch { /* unreadable: start again below */ }
  }
  const db = new SQL.Database(), { today } = storeNow();
  db.exec(SCHEMA + SEED);
  await use(db);
  for (const [table, rows] of Object.entries(sampleRows(today, seedEvents(WEEKLY, today)))) {
    for (const r of rows) db.run(`INSERT INTO ${table} (${Object.keys(r).join(', ')}) VALUES (${Object.keys(r).map(() => '?').join(', ')})`, Object.values(r));
  }
}

const reply = async (res) => { const data = await res.json(); return { ok: res.ok, status: res.status, data: note ? { ...data, note } : data }; };
const failed = (status, error) => ({ ok: false, status, data: { error, fields: {} } });

// One call at a time, and always from the newest save, so a second open tab builds on what the first one changed.
const inTurn = (job) => (turn = turn.then(async () => {
  try {
    SQL ??= await initSqlJs({ locateFile: () => new URL('./generated/sql-wasm.wasm', import.meta.url).href });
    const saved = read();
    if (!DB || saved !== last) { await open(saved); last = saved; }
    return await job();
  } catch (err) {
    console.error('demo failed', err?.message ?? err);
    return SQL ? failed(500, 'That did not work. Nothing was saved.') : failed(0, 'The demo could not load. Check your connection and reload.');
  }
}));

export const live = () => inTurn(async () => reply(await liveRoute(DB)));
export const stock = () => inTurn(async () => reply(await stockRoute(DB)));

// A public form through the Worker itself, so the managers' demo in this browser finds it. LOCAL: no spam check here.
export const send = (form, data) => inTurn(async () => {
  const { headers, body } = new Response(data); // a Request has no body stream in Firefox
  const res = await worker.fetch({ method: 'POST', url: `${SITE}/api/${form}`, headers, body }, { DB, LOCAL: '1' });
  const out = res.status === 303 ? outcome(form, SITE + res.headers.get('Location')) : { ok: false, data: {} };
  if (out.ok) save();
  return { ...out, status: res.status };
});

export const admin = (method, path, body) => inTurn(async () => {
  // A plain object, not a Request: browsers drop Origin from a Request, and the route checks it.
  const res = await adminRoute({ method, url: `${SITE}/admin/api/${path}`, headers: new Headers({ Origin: SITE, 'Content-Type': 'application/json' }),
    body: body === undefined ? null : new Blob([JSON.stringify(body)]).stream() }, { DB, LOCAL: '1' });
  if (method !== 'GET' && res.ok) save();
  return reply(res);
});

// Back to the starting data.
export const reset = () => inTurn(async () => {
  try { localStorage.removeItem(KEY); } catch { note = NOT_SAVING; }
  last = null;
  await open(null);
  return { ok: true, status: 200, data: note ? { note } : {} };
});
