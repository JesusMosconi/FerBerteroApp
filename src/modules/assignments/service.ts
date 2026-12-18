import { pool } from "@/db/client";
import { z } from "zod";
import { setAssignmentExerciseTechnique } from "@/modules/techniques/pairing";

const id = z.coerce.number().int().positive();
export const assignmentInput = z.object({ studentId:id, templateId:id });
export const exerciseInput = z.object({ id:id, studentId:id, name:z.string().trim().min(1).max(120), sets:z.union([z.literal(""),z.coerce.number().int().positive().max(100)]), prescription:z.string().trim().max(100), weight:z.string().trim().max(60), rpe:z.string().trim().max(60), rest:z.string().trim().max(60), comments:z.string().trim().max(500), description:z.string().trim().max(1000).optional(), instructions:z.string().trim().max(2000).optional(), techniqueId:z.union([z.literal(""),id]).optional(), partnerExerciseId:z.union([z.literal(""),id]).optional() });

export async function assignTemplate(input:unknown) {
  const {studentId,templateId} = assignmentInput.parse(input);
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const assignment = await client.query<{id:number}>("INSERT INTO assignments(student_id,template_id) SELECT $1,$2 WHERE EXISTS(SELECT 1 FROM students WHERE id=$1) AND EXISTS(SELECT 1 FROM routine_templates t JOIN template_days d ON d.template_id=t.id JOIN template_blocks b ON b.day_id=d.id JOIN template_exercises e ON e.block_id=b.id WHERE t.id=$2) ON CONFLICT(student_id,template_id) DO NOTHING RETURNING id",[studentId,templateId]);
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
    const result = await client.query("UPDATE assignment_exercises e SET name=$1,sets=$2,prescription=$3,weight=$4,rpe=$5,rest=$6,comments=$7,description=COALESCE($8,description),instructions=COALESCE($9,instructions) FROM assignment_blocks b JOIN assignment_days d ON d.id=b.day_id JOIN assignments a ON a.id=d.assignment_id WHERE e.block_id=b.id AND e.id=$10 AND a.student_id=$11 AND NOT EXISTS(SELECT 1 FROM completions c WHERE c.assignment_day_id=d.id) RETURNING e.id",[data.name,data.sets===""?null:data.sets,data.prescription||null,data.weight||null,data.rpe||null,data.rest||null,data.comments||null,data.description??null,data.instructions??null,data.id,data.studentId]);
    if (!result.rowCount) throw new Error("Exercise is unavailable or its week has already been completed");
    if (data.techniqueId !== undefined || data.partnerExerciseId !== undefined) await setAssignmentExerciseTechnique({ exerciseId:data.id, studentId:data.studentId, techniqueId:data.techniqueId === "" || data.techniqueId === undefined ? null : data.techniqueId, partnerExerciseId:data.partnerExerciseId === "" || data.partnerExerciseId === undefined ? null : data.partnerExerciseId }, client);
    await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function getStudentAssignment(studentId:number) { return (await pool().query<{id:number;template_name:string}>("SELECT a.id,t.name AS template_name FROM assignments a JOIN routine_templates t ON t.id=a.template_id WHERE a.student_id=$1 ORDER BY a.created_at DESC LIMIT 1",[studentId])).rows[0]??null; }
