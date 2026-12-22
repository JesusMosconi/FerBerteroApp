import { pool } from "@/db/client";
import { z } from "zod";
import { setTemplateExerciseTechnique } from "@/modules/techniques/pairing";

const positiveId = z.coerce.number().int().positive();
const name = z.string().trim().min(1).max(120);
const optionalSets = z.union([z.literal(""), z.coerce.number().int().positive().max(100)]);
const optionalId = z.union([z.literal(""), z.coerce.number().int().positive()]).optional();

export const templateInput = z.object({ name });
export const templateDayInput = z.object({ templateId: positiveId, weekday: z.coerce.number().int().min(1).max(7), title: name });
export const templateBlockInput = z.object({ dayId: positiveId, name });
export const templateExerciseInput = z.object({
  blockId: positiveId,
  catalogExerciseId: positiveId,
  sets: optionalSets,
  prescription: z.string().trim().max(100),
  weight: z.string().trim().max(60),
  rpe: z.string().trim().max(60),
  rest: z.string().trim().max(60),
  comments: z.string().trim().max(500),
  techniqueId: optionalId,
  partnerExerciseId: optionalId,
});
export const templateExerciseEditInput = templateExerciseInput.omit({ blockId: true, catalogExerciseId: true }).extend({ exerciseId: positiveId });

export type TemplateExercise = {
  id: number; name: string; work_type_name: string | null; description: string | null;
  instructions: string | null; video_url: string | null; sets: number | null; prescription: string | null;
  weight: string | null; rpe: string | null;
  rest: string | null; comments: string | null; technique_id: number | null; technique_name: string | null;
  technique_simple: string | null; technique_technical: string | null; technique_example: string | null;
  partner_exercise_id: number | null; partner_exercise_name: string | null;
};
export type TemplateBlock = { id: number; name: string; exercises: TemplateExercise[] };
export type TemplateDay = { id: number; weekday: number; title: string; blocks: TemplateBlock[] };

export async function createTemplate(input: unknown): Promise<number> {
  const data = templateInput.parse(input);
  const result = await pool().query<{ id: number }>("INSERT INTO routine_templates(name) VALUES($1) RETURNING id", [data.name]);
  return result.rows[0].id;
}

export async function renameTemplate(templateId: unknown, input: unknown): Promise<void> {
  const id = positiveId.parse(templateId);
  const data = templateInput.parse(input);
  const result = await pool().query("UPDATE routine_templates SET name=$2 WHERE id=$1 RETURNING id", [id, data.name]);
  if (!result.rowCount) throw new Error("Template not found");
}

export async function addTemplateDay(input: unknown): Promise<number> {
  const data = templateDayInput.parse(input);
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const result = await client.query<{ id: number }>(
      "INSERT INTO template_days(template_id,weekday,title) SELECT id,$2,$3 FROM routine_templates WHERE id=$1 ON CONFLICT(template_id,weekday) DO NOTHING RETURNING template_days.id",
      [data.templateId, data.weekday, data.title],
    );
    if (!result.rowCount) throw new Error("Day already exists or template not found");
    await client.query("INSERT INTO template_blocks(day_id,position,name) VALUES($1,1,'Activación')", [result.rows[0].id]);
    await client.query("COMMIT");
    return result.rows[0].id;
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function renameTemplateDay(dayId: unknown, title: unknown): Promise<void> {
  const id = positiveId.parse(dayId);
  const value = name.parse(title);
  const result = await pool().query("UPDATE template_days SET title=$2 WHERE id=$1 RETURNING id", [id, value]);
  if (!result.rowCount) throw new Error("Day not found");
}

export async function removeTemplateDay(dayId: unknown): Promise<void> {
  const id = positiveId.parse(dayId);
  const result = await pool().query("DELETE FROM template_days WHERE id=$1 RETURNING id", [id]);
  if (!result.rowCount) throw new Error("Day not found");
}

export async function addTemplateBlock(input: unknown): Promise<number> {
  const data = templateBlockInput.parse(input);
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const day = await client.query("SELECT id FROM template_days WHERE id=$1 FOR UPDATE", [data.dayId]);
    if (!day.rowCount) throw new Error("Day not found");
    const result = await client.query<{ id: number }>(
      "INSERT INTO template_blocks(day_id,position,name) SELECT $1,COALESCE(MAX(position),0)+1,$2 FROM template_blocks WHERE day_id=$1 RETURNING id",
      [data.dayId, data.name],
    );
    await client.query("COMMIT");
    return result.rows[0].id;
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function renameTemplateBlock(blockId: unknown, blockName: unknown): Promise<void> {
  const id = positiveId.parse(blockId);
  const value = name.parse(blockName);
  const result = await pool().query("UPDATE template_blocks SET name=$2 WHERE id=$1 RETURNING id", [id, value]);
  if (!result.rowCount) throw new Error("Block not found");
}

export async function removeTemplateBlock(blockId: unknown): Promise<void> {
  const id = positiveId.parse(blockId);
  const result = await pool().query("DELETE FROM template_blocks WHERE id=$1 RETURNING id", [id]);
  if (!result.rowCount) throw new Error("Block not found");
}

export async function addTemplateExercise(input: unknown): Promise<number> {
  const data = templateExerciseInput.parse(input);
  if (data.partnerExerciseId) throw new Error("Pair exercises after both have been added");
  const techniqueId = data.techniqueId === "" ? null : data.techniqueId ?? null;
  if (techniqueId) {
    const technique = await pool().query<{ pair_required: boolean }>("SELECT pair_required FROM techniques WHERE id=$1", [techniqueId]);
    if (!technique.rowCount) throw new Error("Technique not found");
    if (technique.rows[0].pair_required) throw new Error("Add both exercises before selecting a paired technique");
  }
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const block = await client.query("SELECT id FROM template_blocks WHERE id=$1 FOR UPDATE", [data.blockId]);
    if (!block.rowCount) throw new Error("Block not found");
    const result = await client.query<{ id: number }>(
      `INSERT INTO template_exercises(block_id,position,catalog_exercise_id,work_type_name,name,description,instructions,video_url,sets,prescription,weight,rpe,rest,comments,technique_id)
       SELECT $1,(SELECT COALESCE(MAX(position),0)+1 FROM template_exercises WHERE block_id=$1),e.id,w.name,e.name,e.description,e.instructions,e.video_url,$3,$4,$5,$6,COALESCE(NULLIF($7,''),CASE WHEN e.default_rest_seconds IS NOT NULL THEN e.default_rest_seconds::text || ' s' END),$8,$9
       FROM catalog_exercises e JOIN work_types w ON w.id=e.work_type_id WHERE e.id=$2 AND e.archived_at IS NULL RETURNING id`,
      [data.blockId, data.catalogExerciseId, data.sets === "" ? null : data.sets, data.prescription || null, data.weight || null, data.rpe || null, data.rest || null, data.comments || null, techniqueId],
    );
    if (!result.rowCount) throw new Error("Catalog exercise not found");
    await client.query("COMMIT");
    return result.rows[0].id;
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function updateTemplateExercise(input: unknown): Promise<void> {
  const data = templateExerciseEditInput.parse(input);
  const client = await pool().connect();
  try {
  await client.query("BEGIN");
  if (data.techniqueId !== undefined || data.partnerExerciseId !== undefined) {
    await setTemplateExerciseTechnique({ exerciseId: data.exerciseId, techniqueId: data.techniqueId === "" || data.techniqueId === undefined ? null : data.techniqueId, partnerExerciseId: data.partnerExerciseId === "" || data.partnerExerciseId === undefined ? null : data.partnerExerciseId }, client);
  }
  const result = await client.query(
    "UPDATE template_exercises SET sets=$2,prescription=$3,weight=$4,rpe=$5,rest=$6,comments=$7 WHERE id=$1 RETURNING id",
    [data.exerciseId, data.sets === "" ? null : data.sets, data.prescription || null, data.weight || null, data.rpe || null, data.rest || null, data.comments || null],
  );
  if (!result.rowCount) throw new Error("Template exercise not found");
  await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function removeTemplateExercise(exerciseId: unknown): Promise<void> {
  const id = positiveId.parse(exerciseId);
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const current = await client.query<{ partner_exercise_id: number | null }>("SELECT partner_exercise_id FROM template_exercises WHERE id=$1 FOR UPDATE", [id]);
    if (!current.rowCount) throw new Error("Template exercise not found");
    if (current.rows[0].partner_exercise_id) await client.query("UPDATE template_exercises SET technique_id=NULL,partner_exercise_id=NULL WHERE id=$1", [current.rows[0].partner_exercise_id]);
    await client.query("DELETE FROM template_exercises WHERE id=$1", [id]);
    await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function listTemplateDays(templateId: number): Promise<TemplateDay[]> {
  const days = (await pool().query<{ id: number; weekday: number; title: string }>("SELECT id,weekday,title FROM template_days WHERE template_id=$1 ORDER BY weekday", [templateId])).rows;
  return Promise.all(days.map(async day => {
    const blocks = (await pool().query<{ id: number; name: string }>("SELECT id,name FROM template_blocks WHERE day_id=$1 ORDER BY position", [day.id])).rows;
    return { ...day, blocks: await Promise.all(blocks.map(async block => ({
      ...block,
      exercises: (await pool().query<TemplateExercise>(`SELECT e.id,e.name,e.work_type_name,e.description,e.instructions,e.video_url,e.sets,e.prescription,e.weight,e.rpe,e.rest,e.comments,e.technique_id,t.name AS technique_name,t.simple AS technique_simple,t.technical AS technique_technical,t.example AS technique_example,e.partner_exercise_id,p.name AS partner_exercise_name FROM template_exercises e LEFT JOIN techniques t ON t.id=e.technique_id LEFT JOIN template_exercises p ON p.id=e.partner_exercise_id WHERE e.block_id=$1 ORDER BY e.position`, [block.id])).rows,
    }))) };
  }));
}
