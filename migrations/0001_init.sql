-- Peak Pursuit operations schema for Cloudflare D1 (SQLite).
-- Applied with `wrangler d1 migrations apply`. Never edit one that has shipped: add 0002_*.sql etc.
-- Timestamps are ISO-8601 UTC text. Booleans are 0/1.

-- Guides (porters are retired but the role is kept so history stays valid).
CREATE TABLE staff (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  role TEXT NOT NULL CHECK (role IN ('guide', 'porter')),
  phone TEXT NOT NULL CHECK (length(phone) BETWEEN 8 AND 15 AND phone NOT GLOB '*[^0-9]*'),
  whatsapp_opt_in INTEGER NOT NULL DEFAULT 1,
  notes TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE UNIQUE INDEX staff_phone_key ON staff (phone);

-- A scheduled trek: one group on one trek on given dates.
CREATE TABLE departures (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  trek_id TEXT NOT NULL,
  trek_title TEXT NOT NULL,
  start_date TEXT NOT NULL CHECK (start_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  end_date TEXT NOT NULL CHECK (end_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  client_name TEXT NOT NULL DEFAULT '',
  group_size INTEGER NOT NULL DEFAULT 1 CHECK (group_size BETWEEN 1 AND 60),
  meeting TEXT NOT NULL DEFAULT '',
  team_notes TEXT NOT NULL DEFAULT '',
  internal_notes TEXT NOT NULL DEFAULT '',
  contact_email TEXT NOT NULL DEFAULT '',
  contact_phone TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'cancelled')),
  source TEXT NOT NULL DEFAULT 'admin' CHECK (source IN ('admin', 'booking')),
  stripe_session_id TEXT UNIQUE,
  deposit_status TEXT CHECK (deposit_status IN ('paid', 'processing', 'failed')),
  -- 'ours' = a client we found (20% commission); 'partner' = a client the Nepali partner brought (10%).
  client_source TEXT NOT NULL DEFAULT 'ours' CHECK (client_source IN ('ours', 'partner')),
  trip_price_usd INTEGER CHECK (trip_price_usd IS NULL OR trip_price_usd >= 0),
  referral_code TEXT,
  -- What the client paid online (cents). The partner collects the balance on arrival.
  deposit_cents INTEGER CHECK (deposit_cents IS NULL OR deposit_cents >= 0),
  -- open -> approved (figures frozen) -> sent (wire made). Reversible until sent.
  payout_status TEXT NOT NULL DEFAULT 'open' CHECK (payout_status IN ('open', 'approved', 'sent')),
  payout_commission_cents INTEGER,
  payout_net_cents INTEGER,
  payout_reference TEXT NOT NULL DEFAULT '',
  payout_approved_at TEXT,
  payout_sent_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK (end_date >= start_date)
);
CREATE INDEX departures_start_idx ON departures (start_date);

-- Who is on which trek. Removing someone keeps the row (active = 0) for history.
CREATE TABLE assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  departure_id INTEGER NOT NULL REFERENCES departures (id) ON DELETE CASCADE,
  staff_id INTEGER NOT NULL REFERENCES staff (id),
  position TEXT NOT NULL CHECK (position IN ('lead', 'guide', 'porter')),
  active INTEGER NOT NULL DEFAULT 1,
  response TEXT NOT NULL DEFAULT 'pending' CHECK (response IN ('pending', 'accepted', 'declined')),
  response_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  removed_at TEXT,
  UNIQUE (departure_id, staff_id)
);
CREATE INDEX assignments_staff_idx ON assignments (staff_id) WHERE active;

-- Every WhatsApp message sent to (or received from) a team member. `params` is JSON text.
CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  direction TEXT NOT NULL CHECK (direction IN ('out', 'in')),
  staff_id INTEGER REFERENCES staff (id),
  departure_id INTEGER REFERENCES departures (id) ON DELETE SET NULL,
  kind TEXT NOT NULL,
  template TEXT,
  params TEXT,
  body TEXT NOT NULL,
  body_en TEXT,
  phone TEXT,
  status TEXT NOT NULL,
  wa_message_id TEXT UNIQUE,
  error TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX messages_created_idx ON messages (created_at DESC);
CREATE INDEX messages_departure_idx ON messages (departure_id);
