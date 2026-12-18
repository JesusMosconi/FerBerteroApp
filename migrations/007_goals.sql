BEGIN;

CREATE TABLE IF NOT EXISTS goals (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  default_definition text NOT NULL CHECK (length(btrim(default_definition)) > 0)
);

INSERT INTO goals (name, default_definition) VALUES
  ('Hipertrofia', 'Aumentar la masa muscular mediante entrenamiento de fuerza progresivo y una recuperación adecuada.'),
  ('Bajar de peso', 'Reducir el peso corporal de forma gradual y sostenible, combinando entrenamiento, hábitos de alimentación y descanso.'),
  ('Definir/Tonificar', 'Mejorar la apariencia y visibilidad muscular mediante trabajo de fuerza y una reducción gradual de grasa corporal, según cada caso.'),
  ('Fuerza/Potencia', 'Mejorar la capacidad de mover cargas y de aplicar fuerza con rapidez, respetando la técnica y una progresión adecuada.'),
  ('Resistencia', 'Mejorar la capacidad de sostener un esfuerzo durante más tiempo y recuperarse entre esfuerzos.')
ON CONFLICT (name) DO UPDATE SET default_definition = EXCLUDED.default_definition;

CREATE TABLE IF NOT EXISTS student_goals (
  student_id integer PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
  goal_id integer NOT NULL REFERENCES goals(id),
  definition_override text CHECK (definition_override IS NULL OR length(btrim(definition_override)) > 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMIT;
