BEGIN;

ALTER TABLE assignment_days
  ADD COLUMN IF NOT EXISTS week_number integer NOT NULL DEFAULT 1
  CHECK (week_number BETWEEN 1 AND 5);

ALTER TABLE assignment_days
  DROP CONSTRAINT IF EXISTS assignment_days_assignment_id_weekday_key;

CREATE UNIQUE INDEX IF NOT EXISTS assignment_days_assignment_week_weekday_idx
  ON assignment_days(assignment_id, week_number, weekday);

WITH copied_days AS (
  INSERT INTO assignment_days(assignment_id, week_number, weekday, title)
  SELECT assignment_id, weeks.week_number, weekday, title
  FROM assignment_days CROSS JOIN generate_series(2, 5) AS weeks(week_number)
  WHERE assignment_days.week_number = 1
  ON CONFLICT (assignment_id, week_number, weekday) DO NOTHING
  RETURNING id, assignment_id, week_number, weekday
), copied_blocks AS (
  INSERT INTO assignment_blocks(day_id, position, name)
  SELECT copied_days.id, source_block.position, source_block.name
  FROM copied_days
  JOIN assignment_days source_day ON source_day.assignment_id = copied_days.assignment_id
    AND source_day.week_number = 1 AND source_day.weekday = copied_days.weekday
  JOIN assignment_blocks source_block ON source_block.day_id = source_day.id
  RETURNING id, day_id, position
)
INSERT INTO assignment_exercises(
  block_id, position, name, sets, prescription, weight, rpe, rest, comments,
  work_type_name, description, instructions
)
SELECT copied_blocks.id, source_exercise.position, source_exercise.name,
  source_exercise.sets, source_exercise.prescription, source_exercise.weight,
  source_exercise.rpe, source_exercise.rest, source_exercise.comments,
  source_exercise.work_type_name, source_exercise.description, source_exercise.instructions
FROM copied_blocks
JOIN copied_days ON copied_days.id = copied_blocks.day_id
JOIN assignment_days source_day ON source_day.assignment_id = copied_days.assignment_id
  AND source_day.week_number = 1 AND source_day.weekday = copied_days.weekday
JOIN assignment_blocks source_block ON source_block.day_id = source_day.id
  AND source_block.position = copied_blocks.position
JOIN assignment_exercises source_exercise ON source_exercise.block_id = source_block.id;

COMMIT;
