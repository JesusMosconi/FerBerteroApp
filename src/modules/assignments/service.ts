import { pool } from "@/db/client";
import { z } from "zod";
import { setAssignmentExerciseTechnique } from "@/modules/techniques/pairing";

const id = z.coerce.number().int().positive();
export const assignmentInput = z.object({ studentId:id, templateId:id });
export const exerciseInput = z.object({ id:id, studentId:id, name:z.string().trim().min(1).max(120), sets:z.union([z.literal(""),z.coerce.number().int().positive().max(100)]), prescription:z.string().trim().max(100), weight:z.string().trim().max(60), rpe:z.string().trim().max(60), rest:z.string().trim().max(60), comments:z.string().trim().max(500), description:z.string().trim().max(1000).optional(), instructions:z.string().trim().max(2000).optional(), techniqueId:z.union([z.literal(""),id]).optional(), partnerExerciseId:z.union([z.literal(""),id]).optional() });
export const addAssignmentExerciseInput = z.object({ studentId:id, blockId:id, catalogExerciseId:id });
export const removeAssignmentExerciseInput = z.object({ studentId:id, exerciseId:id });
export const copyAssignmentDayInput = z.object({ studentId:id, sourceDayId:id, targetWeeks:z.array(z.coerce.number().int().min(1).max(5)).min(1).max(4) });

export async function copyAssignmentDay(input: unknown): Promise<void> {
  const data = copyAssignmentDayInput.parse(input);
  if (new Set(data.targetWeeks).size !== data.targetWeeks.length) throw new Error("Choose each target week once");
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const source = await client.query<{id:number;assignment_id:number;week_number:number;weekday:number;title:string}>("SELECT d.* FROM assignment_days d JOIN assignments a ON a.id=d.assignment_id WHERE d.id=$1 AND a.student_id=$2 FOR UPDATE OF d",[data.sourceDayId,data.studentId]);
    if (!source.rowCount) throw new Error("Assignment day not found");
    const day = source.rows[0];
    if (data.targetWeeks.includes(day.week_number)) throw new Error("Source week cannot be a destination");
    const targets = await client.query<{id:number;week_number:number}>("SELECT id,week_number FROM assignment_days WHERE assignment_id=$1 AND weekday=$2 AND week_number=ANY($3::integer[]) ORDER BY id FOR UPDATE",[day.assignment_id,day.weekday,data.targetWeeks]);
    if (targets.rows.length !== data.targetWeeks.length) throw new Error("One or more target weeks do not contain this day");
    const started = await client.query("SELECT 1 FROM completions WHERE assignment_day_id=ANY($1::integer[]) LIMIT 1",[targets.rows.map(target=>target.id)]);
    if (started.rowCount) throw new Error("A selected week has training records; no weeks were changed");
    const sourceBlocks = await client.query<{id:number;position:number;name:string}>("SELECT id,position,name FROM assignment_blocks WHERE day_id=$1 ORDER BY position",[day.id]);
    for (const target of targets.rows) {
      await client.query("DELETE FROM assignment_blocks WHERE day_id=$1",[target.id]);
      await client.query("UPDATE assignment_days SET title=$2 WHERE id=$1",[target.id,day.title]);
      for (const block of sourceBlocks.rows) {
        const newBlock = await client.query<{id:number}>("INSERT INTO assignment_blocks(day_id,position,name) VALUES($1,$2,$3) RETURNING id",[target.id,block.position,block.name]);
        const exercises = await client.query<{id:number;position:number;name:string;sets:number|null;prescription:string|null;weight:string|null;rpe:string|null;rest:string|null;comments:string|null;work_type_name:string|null;description:string|null;instructions:string|null;video_url:string|null;technique_id:number|null;partner_exercise_id:number|null}>("SELECT id,position,name,sets,prescription,weight,rpe,rest,comments,work_type_name,description,instructions,video_url,technique_id,partner_exercise_id FROM assignment_exercises WHERE block_id=$1 ORDER BY position",[block.id]);
        const copied = new Map<number,number>();
        for (const exercise of exercises.rows) {
          const inserted = await client.query<{id:number}>("INSERT INTO assignment_exercises(block_id,position,name,sets,prescription,weight,rpe,rest,comments,work_type_name,description,instructions,video_url,technique_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING id",[newBlock.rows[0].id,exercise.position,exercise.name,exercise.sets,exercise.prescription,exercise.weight,exercise.rpe,exercise.rest,exercise.comments,exercise.work_type_name,exercise.description,exercise.instructions,exercise.video_url,exercise.technique_id]);
          copied.set(exercise.id,inserted.rows[0].id);
        }
        for (const exercise of exercises.rows) if (exercise.partner_exercise_id) {
          const ownId = copied.get(exercise.id); const partnerId = copied.get(exercise.partner_exercise_id);
          if (!ownId || !partnerId) throw new Error("Technique pair is incomplete in source block");
          await client.query("UPDATE assignment_exercises SET partner_exercise_id=$2 WHERE id=$1",[ownId,partnerId]);
        }
      }
    }
    await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function addAssignmentExercise(input: unknown): Promise<number> {
  const data = addAssignmentExerciseInput.parse(input);
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const block = await client.query<{day_id:number}>("SELECT b.day_id FROM assignment_blocks b JOIN assignment_days d ON d.id=b.day_id JOIN assignments a ON a.id=d.assignment_id WHERE b.id=$1 AND a.student_id=$2 FOR UPDATE OF d",[data.blockId,data.studentId]);
    if (!block.rowCount) throw new Error("Assignment block not found");
    const result = await client.query<{id:number}>(`INSERT INTO assignment_exercises(block_id,position,name,work_type_name,description,instructions,video_url,rest)
      SELECT $1,COALESCE((SELECT MAX(position)+1 FROM assignment_exercises WHERE block_id=$1),1),e.name,w.name,e.description,e.instructions,e.video_url,
        CASE WHEN e.default_rest_seconds IS NOT NULL THEN e.default_rest_seconds::text || ' s' END
      FROM catalog_exercises e JOIN work_types w ON w.id=e.work_type_id
      WHERE e.id=$2 AND e.archived_at IS NULL AND NOT EXISTS(SELECT 1 FROM completions WHERE assignment_day_id=$3) RETURNING id`,[data.blockId,data.catalogExerciseId,block.rows[0].day_id]);
    if (!result.rowCount) throw new Error("Catalog exercise unavailable or assignment day already started");
    await client.query("COMMIT");
    return result.rows[0].id;
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function removeAssignmentExercise(input: unknown): Promise<void> {
  const { studentId, exerciseId } = removeAssignmentExerciseInput.parse(input);
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const exercise = await client.query<{ day_id: number; block_id: number }>(
      `SELECT d.id AS day_id,e.block_id FROM assignment_exercises e
       JOIN assignment_blocks b ON b.id=e.block_id
       JOIN assignment_days d ON d.id=b.day_id
       JOIN assignments a ON a.id=d.assignment_id
       WHERE e.id=$1 AND a.student_id=$2 AND a.id=(
         SELECT recent.id FROM assignments recent
         LEFT JOIN student_programs p ON p.student_id=recent.student_id
         WHERE recent.student_id=$2 AND recent.mesocycle_number=COALESCE(((p.current_week-1)/5)+1,1)
         ORDER BY recent.created_at DESC,recent.id DESC LIMIT 1)
       FOR UPDATE OF d`, [exerciseId, studentId]);
    if (!exercise.rowCount) throw new Error("Assignment exercise is unavailable");
    const started = await client.query("SELECT id FROM completions WHERE assignment_day_id=$1 LIMIT 1", [exercise.rows[0].day_id]);
    if (started.rowCount) throw new Error("This day has training records; no exercise was removed");
    await client.query("UPDATE assignment_exercises SET technique_id=NULL,partner_exercise_id=NULL WHERE partner_exercise_id=$1 AND block_id=$2", [exerciseId, exercise.rows[0].block_id]);
    const deleted = await client.query("DELETE FROM assignment_exercises WHERE id=$1 AND block_id=$2", [exerciseId, exercise.rows[0].block_id]);
    if (!deleted.rowCount) throw new Error("Assignment exercise is unavailable");
    await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function assignTemplate(input:unknown) {
  const {studentId,templateId} = assignmentInput.parse(input);
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT id FROM students WHERE id=$1 FOR UPDATE", [studentId]);
    const assignment = await client.query<{id:number}>("INSERT INTO assignments(student_id,template_id,mesocycle_number) SELECT $1,$2,COALESCE((SELECT ((current_week-1)/5)+1 FROM student_programs WHERE student_id=$1),1) WHERE EXISTS(SELECT 1 FROM students WHERE id=$1) AND EXISTS(SELECT 1 FROM routine_templates t JOIN template_days d ON d.template_id=t.id JOIN template_blocks b ON b.day_id=d.id JOIN template_exercises e ON e.block_id=b.id WHERE t.id=$2) ON CONFLICT DO NOTHING RETURNING id",[studentId,templateId]);
    if (!assignment.rowCount) throw new Error("Assignment already exists, template is empty, or selection is invalid");
    const aid = assignment.rows[0].id;
    const days = await client.query<{id:number;weekday:number;title:string}>("SELECT id,weekday,title FROM template_days WHERE template_id=$1 ORDER BY weekday",[templateId]);
    for (const weekNumber of [1, 2, 3, 4, 5]) for (const day of days.rows) {
      const copyDay = await client.query<{id:number}>("INSERT INTO assignment_days(assignment_id,week_number,weekday,title) VALUES($1,$2,$3,$4) RETURNING id",[aid,weekNumber,day.weekday,day.title]);
      const blocks = await client.query<{id:number;position:number;name:string}>("SELECT id,position,name FROM template_blocks WHERE day_id=$1 ORDER BY position",[day.id]);
      for (const block of blocks.rows) {
        const copyBlock = await client.query<{id:number}>("INSERT INTO assignment_blocks(day_id,position,name) VALUES($1,$2,$3) RETURNING id",[copyDay.rows[0].id,block.position,block.name]);
        const sourceExercises = await client.query<{id:number;position:number;name:string;sets:number|null;prescription:string|null;weight:string|null;rpe:string|null;rest:string|null;comments:string|null;work_type_name:string|null;description:string|null;instructions:string|null;video_url:string|null;technique_id:number|null;partner_exercise_id:number|null}>("SELECT id,position,name,sets,prescription,weight,rpe,rest,comments,work_type_name,description,instructions,video_url,technique_id,partner_exercise_id FROM template_exercises WHERE block_id=$1 ORDER BY position",[block.id]);
        const copied = new Map<number,number>();
        for (const exercise of sourceExercises.rows) {
          const copy = await client.query<{id:number}>("INSERT INTO assignment_exercises(block_id,position,name,sets,prescription,weight,rpe,rest,comments,work_type_name,description,instructions,video_url,technique_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING id",[copyBlock.rows[0].id,exercise.position,exercise.name,exercise.sets,exercise.prescription,exercise.weight,exercise.rpe,exercise.rest,exercise.comments,exercise.work_type_name,exercise.description,exercise.instructions,exercise.video_url,exercise.technique_id]);
          copied.set(exercise.id,copy.rows[0].id);
        }
        for (const exercise of sourceExercises.rows) if (exercise.partner_exercise_id) {
          const ownId = copied.get(exercise.id); const partnerId = copied.get(exercise.partner_exercise_id);
          if (!ownId || !partnerId) throw new Error("Technique pair is incomplete in the template block");
          await client.query("UPDATE assignment_exercises SET partner_exercise_id=$2 WHERE id=$1",[ownId,partnerId]);
        }
      }
    }
    await client.query("COMMIT");
    return aid;
  } catch(error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function updateExercise(input:unknown) {
  const data = exerciseInput.parse(input);
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const day = await client.query("SELECT d.id FROM assignment_exercises e JOIN assignment_blocks b ON b.id=e.block_id JOIN assignment_days d ON d.id=b.day_id JOIN assignments a ON a.id=d.assignment_id WHERE e.id=$1 AND a.student_id=$2 FOR UPDATE OF d",[data.id,data.studentId]);
    if (!day.rowCount) throw new Error("Exercise is unavailable");
    const result = await client.query("UPDATE assignment_exercises e SET name=$1,sets=$2,prescription=$3,weight=$4,rpe=$5,rest=$6,comments=$7,description=COALESCE($8,description),instructions=COALESCE($9,instructions) FROM assignment_blocks b JOIN assignment_days d ON d.id=b.day_id JOIN assignments a ON a.id=d.assignment_id WHERE e.block_id=b.id AND e.id=$10 AND a.student_id=$11 AND NOT EXISTS(SELECT 1 FROM completions c WHERE c.assignment_day_id=d.id) RETURNING e.id",[data.name,data.sets===""?null:data.sets,data.prescription||null,data.weight||null,data.rpe||null,data.rest||null,data.comments||null,data.description??null,data.instructions??null,data.id,data.studentId]);
    if (!result.rowCount) throw new Error("Exercise is unavailable or its week has already been completed");
    if (data.techniqueId !== undefined || data.partnerExerciseId !== undefined) await setAssignmentExerciseTechnique({ exerciseId:data.id, studentId:data.studentId, techniqueId:data.techniqueId === "" || data.techniqueId === undefined ? null : data.techniqueId, partnerExerciseId:data.partnerExerciseId === "" || data.partnerExerciseId === undefined ? null : data.partnerExerciseId }, client);
    await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function getStudentAssignment(studentId:number) { return (await pool().query<{id:number;template_id:number;template_name:string}>("SELECT a.id,a.template_id,t.name AS template_name FROM assignments a JOIN routine_templates t ON t.id=a.template_id LEFT JOIN student_programs p ON p.student_id=a.student_id WHERE a.student_id=$1 AND a.mesocycle_number=COALESCE(((p.current_week-1)/5)+1,1) ORDER BY a.created_at DESC,a.id DESC LIMIT 1",[studentId])).rows[0]??null; }

export async function listStudentAssignments(studentId: number) {
  return (await pool().query<{ id: number; template_id: number; template_name: string; mesocycle_number: number }>(
    "SELECT a.id,a.template_id,t.name AS template_name,a.mesocycle_number FROM assignments a JOIN routine_templates t ON t.id=a.template_id WHERE a.student_id=$1 ORDER BY a.created_at DESC,a.id DESC",
    [studentId])).rows;
}
