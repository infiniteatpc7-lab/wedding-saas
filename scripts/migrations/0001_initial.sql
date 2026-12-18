CREATE TABLE IF NOT EXISTS invites (
  slug text PRIMARY KEY,
  draft jsonb NOT NULL,
  live jsonb,
  modified bigint NOT NULL
);
CREATE TABLE IF NOT EXISTS replies (
  slug text REFERENCES invites(slug) ON DELETE CASCADE,
  phone text NOT NULL,
  name text NOT NULL,
  count integer NOT NULL CHECK (count BETWEEN 0 AND 999),
  message text NOT NULL DEFAULT '',
  updated bigint NOT NULL,
  PRIMARY KEY (slug,phone)
);
CREATE TABLE IF NOT EXISTS sessions (
  token text PRIMARY KEY,
  expires bigint NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires);
CREATE INDEX IF NOT EXISTS replies_recent ON replies(slug,updated DESC);

CREATE TABLE IF NOT EXISTS song_parts (
  path text NOT NULL,
  part integer NOT NULL CHECK (part BETWEEN 0 AND 7),
  total integer NOT NULL CHECK (total BETWEEN 1 AND 16777216),
  filename text NOT NULL,
  audio bytea NOT NULL CHECK (octet_length(audio) BETWEEN 1 AND 2097152),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (path,part)
);
