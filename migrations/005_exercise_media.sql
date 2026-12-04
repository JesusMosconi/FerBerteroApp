BEGIN;

ALTER TABLE catalog_exercises
  ADD COLUMN IF NOT EXISTS video_url text,
  ADD COLUMN IF NOT EXISTS default_rest_seconds integer CHECK (default_rest_seconds BETWEEN 0 AND 3600);

ALTER TABLE template_exercises ADD COLUMN IF NOT EXISTS video_url text;
ALTER TABLE assignment_exercises ADD COLUMN IF NOT EXISTS video_url text;

COMMIT;
