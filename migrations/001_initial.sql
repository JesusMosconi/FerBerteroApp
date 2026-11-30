CREATE TABLE IF NOT EXISTS students (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS routine_templates (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS template_days (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  template_id integer NOT NULL REFERENCES routine_templates(id) ON DELETE CASCADE,
  weekday integer NOT NULL CHECK (weekday BETWEEN 1 AND 5),
  title text NOT NULL,
  UNIQUE(template_id, weekday)
);
CREATE TABLE IF NOT EXISTS template_blocks (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  day_id integer NOT NULL REFERENCES template_days(id) ON DELETE CASCADE,
  position integer NOT NULL,
  name text NOT NULL,
  UNIQUE(day_id, position)
);
CREATE TABLE IF NOT EXISTS template_exercises (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  block_id integer NOT NULL REFERENCES template_blocks(id) ON DELETE CASCADE,
  position integer NOT NULL,
  name text NOT NULL,
  sets integer CHECK (sets IS NULL OR sets > 0),
  prescription text,
  weight text,
  rpe text,
  rest text,
  comments text,
  UNIQUE(block_id, position)
);
CREATE TABLE IF NOT EXISTS assignments (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  student_id integer NOT NULL REFERENCES students(id),
  template_id integer NOT NULL REFERENCES routine_templates(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(student_id, template_id)
);
CREATE TABLE IF NOT EXISTS assignment_days (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  assignment_id integer NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  weekday integer NOT NULL CHECK (weekday BETWEEN 1 AND 5),
  title text NOT NULL,
  UNIQUE(assignment_id, weekday)
);
CREATE TABLE IF NOT EXISTS assignment_blocks (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  day_id integer NOT NULL REFERENCES assignment_days(id) ON DELETE CASCADE,
  position integer NOT NULL,
  name text NOT NULL,
  UNIQUE(day_id, position)
);
CREATE TABLE IF NOT EXISTS assignment_exercises (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  block_id integer NOT NULL REFERENCES assignment_blocks(id) ON DELETE CASCADE,
  position integer NOT NULL,
  name text NOT NULL,
  sets integer CHECK (sets IS NULL OR sets > 0),
  prescription text,
  weight text,
  rpe text,
  rest text,
  comments text,
  UNIQUE(block_id, position)
);
CREATE TABLE IF NOT EXISTS completions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  assignment_day_id integer NOT NULL REFERENCES assignment_days(id) ON DELETE CASCADE,
  performed_on date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(assignment_day_id, performed_on)
);
CREATE INDEX IF NOT EXISTS completions_day_idx ON completions(assignment_day_id);
