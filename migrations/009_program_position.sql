BEGIN;

CREATE TABLE IF NOT EXISTS student_programs (
  student_id integer PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
  current_week integer NOT NULL CHECK (current_week BETWEEN 1 AND 15),
  entry_week integer NOT NULL CHECK (entry_week BETWEEN 1 AND 15),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (current_week >= entry_week)
);

ALTER TABLE assignments ADD COLUMN IF NOT EXISTS mesocycle_number integer NOT NULL DEFAULT 1
  CHECK (mesocycle_number BETWEEN 1 AND 3);
ALTER TABLE assignments DROP CONSTRAINT IF EXISTS assignments_student_id_template_id_key;
CREATE UNIQUE INDEX IF NOT EXISTS assignments_student_template_mesocycle_key
  ON assignments(student_id, template_id, mesocycle_number);

COMMIT;
