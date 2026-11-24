// Append-only list of schema migrations. Never edit one that has shipped — add a new one.
// Each statement runs separately inside one transaction.

export interface Migration {
  id: number;
  name: string;
  statements: string[];
}

const DATE = String.raw`^\d{4}-\d{2}-\d{2}$`;

export const MIGRATIONS: Migration[] = [
  {
    id: 1,
    name: "ops: staff, departures, assignments, messages",
    statements: [
      // Guides and porters (anyone who works on a trek).
      `CREATE TABLE staff (
        id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name text NOT NULL CHECK (length(trim(name)) > 0),
        role text NOT NULL CHECK (role IN ('guide', 'porter')),
        phone text NOT NULL CHECK (phone ~ '^[0-9]{8,15}$'),
        whatsapp_opt_in boolean NOT NULL DEFAULT true,
        notes text NOT NULL DEFAULT '',
        active boolean NOT NULL DEFAULT true,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )`,
      `CREATE UNIQUE INDEX staff_phone_key ON staff (phone)`,

      // A scheduled trek: one group on one trek on given dates.
      `CREATE TABLE departures (
        id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        trek_id text NOT NULL,
        trek_title text NOT NULL,
        start_date text NOT NULL CHECK (start_date ~ '${DATE}'),
        end_date text NOT NULL CHECK (end_date ~ '${DATE}'),
        client_name text NOT NULL DEFAULT '',
        group_size integer NOT NULL DEFAULT 1 CHECK (group_size BETWEEN 1 AND 60),
        meeting text NOT NULL DEFAULT '',
        team_notes text NOT NULL DEFAULT '',
        internal_notes text NOT NULL DEFAULT '',
        contact_email text NOT NULL DEFAULT '',
        contact_phone text NOT NULL DEFAULT '',
        status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'cancelled')),
        source text NOT NULL DEFAULT 'admin' CHECK (source IN ('admin', 'booking')),
        stripe_session_id text UNIQUE,
        deposit_status text CHECK (deposit_status IN ('paid', 'processing', 'failed')),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CHECK (end_date >= start_date)
      )`,
      `CREATE INDEX departures_start_idx ON departures (start_date)`,

      // Who is on which trek. Removing someone keeps the row (active = false) for history.
      `CREATE TABLE assignments (
        id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        departure_id integer NOT NULL REFERENCES departures (id) ON DELETE CASCADE,
        staff_id integer NOT NULL REFERENCES staff (id),
        position text NOT NULL CHECK (position IN ('lead', 'guide', 'porter')),
        active boolean NOT NULL DEFAULT true,
        response text NOT NULL DEFAULT 'pending' CHECK (response IN ('pending', 'accepted', 'declined')),
        response_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now(),
        removed_at timestamptz,
        UNIQUE (departure_id, staff_id)
      )`,
      `CREATE INDEX assignments_staff_idx ON assignments (staff_id) WHERE active`,

      // Every WhatsApp message sent to (or received from) a team member.
      `CREATE TABLE messages (
        id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        direction text NOT NULL CHECK (direction IN ('out', 'in')),
        staff_id integer REFERENCES staff (id),
        departure_id integer REFERENCES departures (id) ON DELETE SET NULL,
        kind text NOT NULL,
        template text,
        params jsonb,
        body text NOT NULL,
        body_en text,
        phone text,
        status text NOT NULL,
        wa_message_id text UNIQUE,
        error text,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )`,
      `CREATE INDEX messages_created_idx ON messages (created_at DESC)`,
      `CREATE INDEX messages_departure_idx ON messages (departure_id)`,
    ],
  },
  {
    id: 2,
    name: "ops: commission by client source; guides only (porters retired)",
    statements: [
      // 'ours' = a client we found (20% commission); 'partner' = a client the Nepali partner brought (10%).
      `ALTER TABLE departures ADD COLUMN client_source text NOT NULL DEFAULT 'ours' CHECK (client_source IN ('ours', 'partner'))`,
      `ALTER TABLE departures ADD COLUMN trip_price_usd integer CHECK (trip_price_usd IS NULL OR trip_price_usd >= 0)`,
      // Porters are no longer assigned to treks. Keep their rows for history but take them off the active lists.
      `UPDATE assignments SET active = false, removed_at = now() WHERE active AND position = 'porter'`,
      `UPDATE staff SET active = false WHERE role = 'porter'`,
    ],
  },
];
