CREATE TABLE IF NOT EXISTS work_types (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  name text NOT NULL UNIQUE
);

INSERT INTO work_types(slug, name) VALUES
  ('mobility', 'Movilidad'),
  ('activation', 'Activación'),
  ('strength', 'Fuerza'),
  ('endurance', 'Resistencia'),
  ('stability', 'Estabilidad'),
  ('conditioning', 'Acondicionamiento')
ON CONFLICT(slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS catalog_exercises (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  work_type_id integer NOT NULL REFERENCES work_types(id),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  instructions text NOT NULL DEFAULT '',
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS catalog_exercises_name_type_idx
  ON catalog_exercises(work_type_id, lower(name)) WHERE archived_at IS NULL;

ALTER TABLE template_exercises
  ADD COLUMN IF NOT EXISTS catalog_exercise_id integer REFERENCES catalog_exercises(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS work_type_name text,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS instructions text;

ALTER TABLE assignment_exercises
  ADD COLUMN IF NOT EXISTS work_type_name text,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS instructions text;
