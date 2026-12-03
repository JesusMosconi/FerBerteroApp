BEGIN;

CREATE TABLE IF NOT EXISTS auth_accounts (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  student_id integer UNIQUE REFERENCES students(id),
  role text NOT NULL CHECK (role IN ('coach', 'client')),
  username text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  must_change_password boolean NOT NULL DEFAULT false,
  disabled_at timestamptz,
  failed_attempts integer NOT NULL DEFAULT 0,
  locked_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((role = 'coach' AND student_id IS NULL) OR (role = 'client' AND student_id IS NOT NULL))
);

CREATE TABLE IF NOT EXISTS auth_sessions (
  token_hash text PRIMARY KEY,
  account_id integer NOT NULL REFERENCES auth_accounts(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS auth_one_coach_idx ON auth_accounts(role) WHERE role = 'coach';
CREATE INDEX IF NOT EXISTS auth_sessions_account_idx ON auth_sessions(account_id);

COMMIT;
