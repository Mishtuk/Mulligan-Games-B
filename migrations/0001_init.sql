-- The whole database. Apply: npx wrangler d1 migrations apply mulligan --remote. Never edit after it has been applied: add 0002.
-- date and time are the store's own clock (YYYY-MM-DD, HH:MM). Seats left is counted, never stored.
CREATE TABLE weekly (
  id TEXT PRIMARY KEY,
  day INTEGER NOT NULL CHECK (day BETWEEN 0 AND 6),
  time TEXT NOT NULL,
  game TEXT NOT NULL,
  title TEXT NOT NULL,
  fee_cents INTEGER,
  seats INTEGER,
  notes TEXT NOT NULL DEFAULT '',
  hidden INTEGER NOT NULL DEFAULT 0
);
-- A weekly night's date has the id <weekly id>-<date>. time NULL = not announced.
CREATE TABLE events (
  id TEXT PRIMARY KEY,
  weekly_id TEXT REFERENCES weekly(id),
  date TEXT NOT NULL,
  time TEXT,
  game TEXT NOT NULL,
  title TEXT NOT NULL,
  fee_cents INTEGER,
  seats INTEGER,
  notes TEXT NOT NULL DEFAULT '',
  signup_url TEXT NOT NULL DEFAULT '',
  cancelled INTEGER NOT NULL DEFAULT 0,
  hidden INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX events_date ON events(date);
-- price_cents NULL = ask at the counter.
CREATE TABLE items (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('single', 'sealed', 'other')),
  game TEXT NOT NULL,
  name TEXT NOT NULL,
  set_name TEXT NOT NULL DEFAULT '',
  cond TEXT NOT NULL DEFAULT '',
  foil INTEGER NOT NULL DEFAULT 0,
  price_cents INTEGER,
  qty INTEGER NOT NULL,
  release_id TEXT NOT NULL DEFAULT '',
  hidden INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE sales (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  starts_on TEXT NOT NULL,
  ends_on TEXT NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0
);
-- Who changed what. at is UTC; before and after are JSON of the changed fields. Inbox rows hold the row id only.
CREATE TABLE log (
  id INTEGER PRIMARY KEY,
  at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  who TEXT NOT NULL,
  action TEXT NOT NULL,
  area TEXT NOT NULL,
  row_id TEXT NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  before TEXT,
  after TEXT
);

-- Public forms.
CREATE TABLE registrations (
  id INTEGER PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  players_note TEXT NOT NULL DEFAULT '',
  waitlist INTEGER NOT NULL DEFAULT 0,
  created TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (event_id, email)
);
CREATE TABLE buylists (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  payout TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  done INTEGER NOT NULL DEFAULT 0,
  created TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE buylist_items (
  id INTEGER PRIMARY KEY,
  buylist_id INTEGER NOT NULL REFERENCES buylists(id),
  item_name TEXT NOT NULL,
  item_set TEXT NOT NULL DEFAULT '',
  item_cond TEXT NOT NULL,
  qty INTEGER NOT NULL
);
CREATE TABLE requests (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  game TEXT NOT NULL,
  cards TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  created TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE contacts (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  created TEXT DEFAULT CURRENT_TIMESTAMP
);
