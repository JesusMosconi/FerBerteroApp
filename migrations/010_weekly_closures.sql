BEGIN;

CREATE TABLE IF NOT EXISTS weekly_closures (
  student_id integer NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  assignment_id integer REFERENCES assignments(id) ON DELETE SET NULL,
  global_week integer NOT NULL CHECK (global_week BETWEEN 1 AND 14),
  closed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, global_week)
);

CREATE TABLE IF NOT EXISTS weekly_day_outcomes (
  student_id integer NOT NULL,
  global_week integer NOT NULL,
  weekday integer NOT NULL CHECK (weekday BETWEEN 1 AND 7),
  title text NOT NULL,
  completed boolean NOT NULL,
  PRIMARY KEY (student_id, global_week, weekday),
  FOREIGN KEY (student_id, global_week) REFERENCES weekly_closures(student_id, global_week) ON DELETE CASCADE
);

COMMIT;
