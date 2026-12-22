ALTER TABLE template_days DROP CONSTRAINT IF EXISTS template_days_weekday_check;
ALTER TABLE template_days ADD CONSTRAINT template_days_weekday_check CHECK (weekday BETWEEN 1 AND 7);

ALTER TABLE assignment_days DROP CONSTRAINT IF EXISTS assignment_days_weekday_check;
ALTER TABLE assignment_days ADD CONSTRAINT assignment_days_weekday_check CHECK (weekday BETWEEN 1 AND 7);
