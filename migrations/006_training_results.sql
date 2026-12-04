BEGIN;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='completions' AND column_name='finalized_at') THEN
    ALTER TABLE completions ADD COLUMN finalized_at timestamptz;
    UPDATE completions SET finalized_at = created_at;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS exercise_results (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  completion_id integer NOT NULL REFERENCES completions(id) ON DELETE CASCADE,
  assignment_exercise_id integer NOT NULL REFERENCES assignment_exercises(id),
  mode text NOT NULL CHECK (mode IN ('completed', 'representative', 'per_set')),
  weight numeric(8,2) CHECK (weight IS NULL OR weight >= 0),
  reps integer CHECK (reps IS NULL OR reps > 0),
  rpe numeric(3,1) CHECK (rpe IS NULL OR rpe BETWEEN 1 AND 10),
  rir numeric(3,1) GENERATED ALWAYS AS (CASE WHEN rpe IS NULL THEN NULL ELSE 10 - rpe END) STORED,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(completion_id, assignment_exercise_id),
  CHECK ((mode = 'representative' AND weight IS NOT NULL AND reps IS NOT NULL AND rpe IS NOT NULL)
    OR (mode <> 'representative' AND weight IS NULL AND reps IS NULL AND rpe IS NULL))
);

CREATE TABLE IF NOT EXISTS exercise_set_results (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  exercise_result_id integer NOT NULL REFERENCES exercise_results(id) ON DELETE CASCADE,
  set_number integer NOT NULL CHECK (set_number > 0),
  weight numeric(8,2) NOT NULL CHECK (weight >= 0),
  reps integer NOT NULL CHECK (reps > 0),
  rpe numeric(3,1) NOT NULL CHECK (rpe BETWEEN 1 AND 10),
  rir numeric(3,1) GENERATED ALWAYS AS (10 - rpe) STORED,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(exercise_result_id, set_number)
);

CREATE INDEX IF NOT EXISTS exercise_results_completion_idx ON exercise_results(completion_id);
COMMIT;
