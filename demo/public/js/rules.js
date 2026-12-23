// One field checker for the Worker, the forms and the demo. Pure: no DOM, no fetch. src/lib/rules.js re-exports it.
import { BLANK, emailOk } from './form-state.js';

export const GAMES = ['magic', 'pokemon', 'one-piece', 'riftbound', 'hololive', 'tabletop', 'dnd', 'other']; // games.json ids plus other (tested equal)
export const CONDS = ['NM', 'LP', 'MP', 'HP', 'DMG'];

// opt: may be empty (stored as '' for words, null for numbers, dates and times). def: value when nothing is sent. multi: line breaks allowed. midnight: 24:00 allowed. seen: at least one character that shows.
const text = (max, more) => ({ type: 'text', max, ...more });
const int = (min, max, more) => ({ type: 'int', min, max, ...more });
const pick = (of, more) => ({ type: 'pick', of, ...more });
const opt = { opt: 1 }, notes = text(500, { opt: 1, multi: 1 }), flag = int(0, 1, { def: 0 }), email = { type: 'email' }, people = int(1, 4, { def: 1 }), cards = { type: 'lines', max: 50, line: 100 }, name = text(80, { seen: 1 });

export const RULES = {
  // Manager tables: the keys are also the column names.
  weekly: { day: int(0, 6), time: { type: 'time' }, game: pick(GAMES), title: text(100), fee_cents: int(0, 1e6, opt), seats: int(0, 500, opt), notes, hidden: flag },
  events: { date: { type: 'date' }, time: { type: 'time', opt: 1 }, game: pick(GAMES), title: text(100), fee_cents: int(0, 1e6, opt), seats: int(0, 500, opt), notes,
    signup_url: { type: 'https', max: 300, opt: 1 }, cancelled: flag, hidden: flag },
  items: { kind: pick(['single', 'sealed', 'other']), game: pick(GAMES), name: text(100), set_name: text(80, opt), cond: pick(CONDS, opt), foil: flag,
    price_cents: int(0, 1e6, opt), qty: int(0, 999), release_id: { type: 'slug', max: 80, opt: 1 }, hidden: flag },
  days: { date: { type: 'date' }, open: { type: 'time', opt: 1 }, close: { type: 'time', opt: 1, midnight: 1 }, hidden: flag },
  sales: { title: text(100), details: notes, starts_on: { type: 'date' }, ends_on: { type: 'date' }, hidden: flag },
  // What a manager may change on an inbox row. A sign-up can only move up off the waitlist.
  signups: { waitlist: int(0, 0) },
  buylists: { done: int(0, 1) }, requests: { done: int(0, 1), until: { type: 'date', opt: 1 } }, contacts: { done: int(0, 1) },
  walkin: { event_id: text(150), name, people },
  // Public forms.
  signup: { event_id: text(150), name, email, people, players_note: text(200, { opt: 1, multi: 1 }) },
  buylist: { name, email, payout: pick(['cash', 'credit']), cards, note: notes },
  request: { name, email, game: pick(GAMES), cards },
  contact: { name, email, message: text(1000, { multi: 1 }) },
};

const realDate = (s) => { const t = new Date(s + 'T00:00:00Z'); return /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(t) && t.toISOString().startsWith(s); };
const httpsUrl = (s) => { try { const u = new URL(s); return /^https:\/\/[^\s\\]+$/i.test(s) && u.protocol === 'https:' && !u.username && !u.password; } catch { return false; } };
const SEEN = new RegExp('[^' + BLANK + ']', 'u');
const tooLong = (s, max) => s.length > max && `Up to ${max} characters`;

// Each takes the trimmed text and its rule; returns a message, or a falsy value when it is fine.
const CHECKS = {
  text: (s, f) => tooLong(s, f.max) || ((f.multi ? /[^\P{Cc}\n\r\t]/u : /\p{Cc}/u).test(s) && 'Plain text only'),
  int: (s, f) => (!/^\d{1,9}$/.test(s) || +s < f.min || +s > f.max) && `Whole number, ${f.min} to ${f.max}`,
  pick: (s, f) => !f.of.includes(s) && 'Choose one',
  email: (s) => (s.length > 120 || !emailOk(s)) && 'Valid email required',
  date: (s) => !realDate(s) && 'Pick a date',
  time: (s, f) => !(/^([01]\d|2[0-3]):[0-5]\d$/.test(s) || (f.midnight && s === '24:00')) && 'Pick a time',
  https: (s, f) => tooLong(s, f.max) || (!httpsUrl(s) && 'Start the link with https://'),
  slug: (s, f) => tooLong(s, f.max) || (!/^[a-z0-9-]+$/.test(s) && 'Small letters, numbers and dashes'),
  lines: (s, f) => (s.split('\n').length > f.max || s.split('\n').some((l) => l.length > f.line)) && `Up to ${f.max} lines of ${f.line} characters`,
};

// Checks b against RULES[name]. Returns { errors: {field: message}, v: {field: clean value} }; v is only usable when errors is empty.
export function check(name, b) {
  const errors = {}, v = {};
  for (const [k, f] of Object.entries(RULES[name])) {
    const raw = b[k] ?? f.def ?? '';
    let s = typeof raw === 'object' ? '' : String(raw).trim();
    if (typeof raw === 'object') { errors[k] = 'Not valid'; continue; }
    if (f.type === 'email') s = s.toLowerCase();
    if (f.type === 'lines') s = s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join('\n');
    if (!s || (f.seen && !SEEN.test(s))) {
      if (!f.opt) errors[k] = 'Fill this in';
      v[k] = ['int', 'date', 'time'].includes(f.type) ? null : '';
      continue;
    }
    const bad = CHECKS[f.type](s, f);
    if (bad) errors[k] = bad;
    v[k] = f.type === 'int' ? Number(s) : s;
  }
  if (name === 'sales' && !errors.starts_on && !errors.ends_on && v.ends_on < v.starts_on) errors.ends_on = 'Pick the first day or later';
  if (name === 'days' && !errors.open && !errors.close) {
    if (!v.open !== !v.close) errors[v.open ? 'close' : 'open'] = 'Give both times, or neither for closed';
    else if (v.open && v.close <= v.open) errors.close = 'Must be after opening';
  }
  return { errors, v };
}

// Fields in b that RULES[name] does not have. Null prototype, so a field called __proto__ is reported too.
export function unknown(name, b) {
  const out = Object.create(null);
  for (const k of Object.keys(b)) if (!Object.hasOwn(RULES[name], k)) out[k] = 'Unknown field';
  return out;
}
