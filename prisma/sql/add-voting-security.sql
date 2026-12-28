BEGIN;

CREATE TABLE IF NOT EXISTS "uit_fresher_admin_sessions" (
  "token_hash" text PRIMARY KEY,
  "expires_at" timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS "uit_fresher_admin_sessions_expiry_idx"
  ON "uit_fresher_admin_sessions" ("expires_at");

CREATE TABLE IF NOT EXISTS "uit_fresher_admin_login_limit" (
  "id" integer PRIMARY KEY CHECK ("id" = 1),
  "window_until" timestamptz NOT NULL,
  "attempts" integer NOT NULL
);

REVOKE ALL ON "uit_fresher_admin_sessions", "uit_fresher_admin_login_limit",
  "uit_fresher_ballots" FROM PUBLIC;

COMMIT;
