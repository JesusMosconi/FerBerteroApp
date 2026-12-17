CREATE TABLE IF NOT EXISTS techniques (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  simple text NOT NULL,
  technical text NOT NULL,
  example text NOT NULL,
  pair_required boolean NOT NULL DEFAULT false,
  seeded boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO techniques(name,simple,technical,example,pair_required,seeded) VALUES
  ('Isométricos','Sostén una posición con el músculo activo, sin mover la articulación.','La contracción se mantiene durante un intervalo; la carga y la postura deben permitir una respiración y alineación controladas.','Plancha frontal durante 20 segundos.',false,true),
  ('Tempo 3-1-1','Realiza cada repetición con un ritmo definido.','Los números indican segundos para la fase excéntrica, la pausa y la fase concéntrica, en ese orden.','Sentadilla: 3 s al bajar, 1 s de pausa y 1 s al subir.',false,true),
  ('Serie extendida','Continúa el trabajo con una variante más sencilla y controlada.','Después de la serie prevista, se reduce la exigencia mediante un ajuste de carga, rango o variante, sin perder una ejecución segura.','Flexiones inclinadas después de flexiones en el suelo.',false,true),
  ('Superserie agonista/antagonista','Alterna dos ejercicios para grupos musculares opuestos dentro del mismo bloque.','Se enlazan dos ejercicios con descanso entre rondas según la planificación; cada ejercicio conserva su técnica y dosis propias.','Press de banca y remo, alternados en el mismo bloque.',true,true),
  ('Rest-Pause','Divide una serie en segmentos breves con pausas cortas.','Tras un tramo de repeticiones, se realiza una pausa breve y luego otro tramo con la misma carga, manteniendo un margen y una técnica estable.','8 repeticiones, 20 s de pausa y 3 repeticiones adicionales.',false,true),
  ('Dropset','Reduce la carga y continúa con repeticiones controladas.','Al terminar el tramo planificado, se baja la carga una vez y se continúa sin sacrificar el rango ni la postura.','Elevaciones laterales: 10 kg y luego 7 kg.',false,true),
  ('Cluster sets','Separa una serie en pequeños grupos con pausas breves.','El total de repeticiones se distribuye en clusters para sostener velocidad y calidad, respetando el descanso indicado.','3 grupos de 3 repeticiones con 20 s entre grupos.',false,true),
  ('Contrast Training','Combina un ejercicio de fuerza con un movimiento explosivo relacionado.','Dos ejercicios de patrón similar se organizan en el mismo bloque, con pausas suficientes y una carga que permita moverse con control.','Sentadilla y saltos verticales, en ese orden.',true,true),
  ('Excéntricas sobrecargadas','Controla el descenso con ayuda en la fase de subida.','La fase excéntrica recibe mayor carga relativa que la concéntrica, que se asiste; la progresión debe ser gradual y técnicamente estable.','Dominada asistida al subir y descenso lento.',false,true),
  ('Circuito metabólico','Realiza varios ejercicios en secuencia con pausas planificadas.','Se alternan movimientos para sostener el trabajo global; la selección y las pausas permiten mantener calidad de movimiento.','Bicicleta, remo y transporte de cargas.',false,true),
  ('Descarga activa','Reduce temporalmente la exigencia mientras mantienes el movimiento.','Se disminuye volumen, carga o densidad de entrenamiento para facilitar la recuperación, sin imponer un porcentaje universal.','Una semana con menos series y cargas cómodas.',false,true)
ON CONFLICT(name) DO UPDATE SET simple=EXCLUDED.simple,technical=EXCLUDED.technical,example=EXCLUDED.example,pair_required=EXCLUDED.pair_required,seeded=true;

ALTER TABLE template_exercises
  ADD COLUMN IF NOT EXISTS technique_id integer REFERENCES techniques(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS partner_exercise_id integer REFERENCES template_exercises(id) ON DELETE SET NULL;
ALTER TABLE assignment_exercises
  ADD COLUMN IF NOT EXISTS technique_id integer REFERENCES techniques(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS partner_exercise_id integer REFERENCES assignment_exercises(id) ON DELETE SET NULL;

CREATE OR REPLACE FUNCTION validate_template_technique_pair() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE current_row template_exercises%ROWTYPE;
BEGIN
  SELECT * INTO current_row FROM template_exercises WHERE id=NEW.id;
  IF NOT FOUND THEN RETURN NEW; END IF;
  IF current_row.technique_id IS NOT NULL AND current_row.partner_exercise_id IS NULL AND EXISTS (SELECT 1 FROM techniques WHERE id=current_row.technique_id AND pair_required) THEN
    RAISE EXCEPTION 'This technique requires a partner in the same block';
  END IF;
  IF current_row.partner_exercise_id IS NOT NULL THEN
    IF current_row.partner_exercise_id = current_row.id OR NOT EXISTS (
      SELECT 1 FROM template_exercises p JOIN techniques t ON t.id=current_row.technique_id
      WHERE p.id=current_row.partner_exercise_id AND p.block_id=current_row.block_id
        AND p.partner_exercise_id=current_row.id AND p.technique_id=current_row.technique_id AND t.pair_required
    ) THEN RAISE EXCEPTION 'Technique pair must be reciprocal, use the same paired technique, and stay within one block'; END IF;
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION validate_assignment_technique_pair() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE current_row assignment_exercises%ROWTYPE;
BEGIN
  SELECT * INTO current_row FROM assignment_exercises WHERE id=NEW.id;
  IF NOT FOUND THEN RETURN NEW; END IF;
  IF current_row.technique_id IS NOT NULL AND current_row.partner_exercise_id IS NULL AND EXISTS (SELECT 1 FROM techniques WHERE id=current_row.technique_id AND pair_required) THEN
    RAISE EXCEPTION 'This technique requires a partner in the same block';
  END IF;
  IF current_row.partner_exercise_id IS NOT NULL THEN
    IF current_row.partner_exercise_id = current_row.id OR NOT EXISTS (
      SELECT 1 FROM assignment_exercises p JOIN techniques t ON t.id=current_row.technique_id
      WHERE p.id=current_row.partner_exercise_id AND p.block_id=current_row.block_id
        AND p.partner_exercise_id=current_row.id AND p.technique_id=current_row.technique_id AND t.pair_required
    ) THEN RAISE EXCEPTION 'Technique pair must be reciprocal, use the same paired technique, and stay within one block'; END IF;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS template_technique_pair_valid ON template_exercises;
CREATE CONSTRAINT TRIGGER template_technique_pair_valid
  AFTER INSERT OR UPDATE ON template_exercises
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION validate_template_technique_pair();
DROP TRIGGER IF EXISTS assignment_technique_pair_valid ON assignment_exercises;
CREATE CONSTRAINT TRIGGER assignment_technique_pair_valid
  AFTER INSERT OR UPDATE ON assignment_exercises
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION validate_assignment_technique_pair();

DROP TRIGGER IF EXISTS template_technique_pair_delete ON template_exercises;
DROP TRIGGER IF EXISTS assignment_technique_pair_delete ON assignment_exercises;
DROP FUNCTION IF EXISTS clear_template_technique_partner();
DROP FUNCTION IF EXISTS clear_assignment_technique_partner();
