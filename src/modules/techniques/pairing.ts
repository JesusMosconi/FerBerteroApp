import { pool } from "@/db/client";
import type { PoolClient } from "pg";
import { techniquePairInput } from "@/modules/techniques/service";

type PairInput = { exerciseId: number; techniqueId: number | null; partnerExerciseId: number | null };

export async function setTemplateExerciseTechnique(input: PairInput, transaction?: PoolClient): Promise<void> {
  const client = transaction ?? await pool().connect();
  try {
    if (!transaction) await client.query("BEGIN");
    const current = await client.query<{ id: number; block_id: number; partner_exercise_id: number | null }>("SELECT id,block_id,partner_exercise_id FROM template_exercises WHERE id=$1 FOR UPDATE", [input.exerciseId]);
    if (!current.rowCount) throw new Error("Template exercise not found");
    let partner: { id: number; block_id: number; partner_exercise_id: number | null } | undefined;
    if (input.partnerExerciseId !== null) {
      techniquePairInput.parse({ exerciseId: input.exerciseId, partnerExerciseId: input.partnerExerciseId });
      const found = await client.query<{ id: number; block_id: number; partner_exercise_id: number | null }>("SELECT id,block_id,partner_exercise_id FROM template_exercises WHERE id=$1 FOR UPDATE", [input.partnerExerciseId]);
      partner = found.rows[0];
      if (!partner || partner.block_id !== current.rows[0].block_id) throw new Error("Technique partners must be in the same block");
      if (!input.techniqueId) throw new Error("A technique is required for a paired exercise");
      const supported = await client.query<{ pair_required: boolean }>("SELECT pair_required FROM techniques WHERE id=$1", [input.techniqueId]);
      if (!supported.rows[0]?.pair_required) throw new Error("This technique does not use exercise pairs");
    } else if (input.techniqueId) {
      const supported = await client.query<{ pair_required: boolean }>("SELECT pair_required FROM techniques WHERE id=$1", [input.techniqueId]);
      if (!supported.rowCount) throw new Error("Technique not found");
      if (supported.rows[0].pair_required) throw new Error("This technique requires a partner in the same block");
    }

    const affected = new Set<number>([input.exerciseId]);
    if (current.rows[0].partner_exercise_id) affected.add(current.rows[0].partner_exercise_id);
    if (partner) {
      affected.add(partner.id);
      if (partner.partner_exercise_id) affected.add(partner.partner_exercise_id);
    }
    await client.query("UPDATE template_exercises SET partner_exercise_id=NULL,technique_id=NULL WHERE id=ANY($1::integer[]) AND id<>$2 AND id<>COALESCE($3,0)", [[...affected],input.exerciseId,partner?.id ?? null]);
    await client.query("UPDATE template_exercises SET partner_exercise_id=NULL WHERE id=ANY($1::integer[])", [[...affected]]);
    await client.query("UPDATE template_exercises SET technique_id=$2,partner_exercise_id=$3 WHERE id=$1", [input.exerciseId, input.techniqueId, partner?.id ?? null]);
    if (partner) await client.query("UPDATE template_exercises SET technique_id=$2,partner_exercise_id=$3 WHERE id=$1", [partner.id, input.techniqueId, input.exerciseId]);
    if (!transaction) await client.query("COMMIT");
  } catch (error) { if (!transaction) await client.query("ROLLBACK"); throw error; }
  finally { if (!transaction) client.release(); }
}

export async function setAssignmentExerciseTechnique(input: PairInput & { studentId: number }, transaction?: PoolClient): Promise<void> {
  const client = transaction ?? await pool().connect();
  try {
    if (!transaction) await client.query("BEGIN");
    const current = await client.query<{ id: number; block_id: number; partner_exercise_id: number | null; day_id: number }>("SELECT e.id,e.block_id,e.partner_exercise_id,b.day_id FROM assignment_exercises e JOIN assignment_blocks b ON b.id=e.block_id JOIN assignment_days d ON d.id=b.day_id JOIN assignments a ON a.id=d.assignment_id WHERE e.id=$1 AND a.student_id=$2 AND NOT EXISTS(SELECT 1 FROM completions c WHERE c.assignment_day_id=d.id) FOR UPDATE OF e", [input.exerciseId,input.studentId]);
    if (!current.rowCount) throw new Error("Exercise is unavailable or its week has already been completed");
    let partner: { id: number; block_id: number; partner_exercise_id: number | null } | undefined;
    if (input.partnerExerciseId !== null) {
      techniquePairInput.parse({ exerciseId: input.exerciseId, partnerExerciseId: input.partnerExerciseId });
      const found = await client.query<{ id: number; block_id: number; partner_exercise_id: number | null }>("SELECT e.id,e.block_id,e.partner_exercise_id FROM assignment_exercises e JOIN assignment_blocks b ON b.id=e.block_id WHERE e.id=$1 FOR UPDATE OF e", [input.partnerExerciseId]);
      partner = found.rows[0];
      if (!partner || partner.block_id !== current.rows[0].block_id) throw new Error("Technique partners must be in the same block");
      if (!input.techniqueId) throw new Error("A technique is required for a paired exercise");
      const supported = await client.query<{ pair_required: boolean }>("SELECT pair_required FROM techniques WHERE id=$1", [input.techniqueId]);
      if (!supported.rows[0]?.pair_required) throw new Error("This technique does not use exercise pairs");
    } else if (input.techniqueId) {
      const supported = await client.query<{ pair_required: boolean }>("SELECT pair_required FROM techniques WHERE id=$1", [input.techniqueId]);
      if (!supported.rowCount) throw new Error("Technique not found");
      if (supported.rows[0].pair_required) throw new Error("This technique requires a partner in the same block");
    }
    const affected = new Set<number>([input.exerciseId]);
    if (current.rows[0].partner_exercise_id) affected.add(current.rows[0].partner_exercise_id);
    if (partner) {
      affected.add(partner.id);
      if (partner.partner_exercise_id) affected.add(partner.partner_exercise_id);
    }
    await client.query("UPDATE assignment_exercises SET partner_exercise_id=NULL,technique_id=NULL WHERE id=ANY($1::integer[]) AND id<>$2 AND id<>COALESCE($3,0)", [[...affected],input.exerciseId,partner?.id ?? null]);
    await client.query("UPDATE assignment_exercises SET partner_exercise_id=NULL WHERE id=ANY($1::integer[])", [[...affected]]);
    await client.query("UPDATE assignment_exercises SET technique_id=$2,partner_exercise_id=$3 WHERE id=$1", [input.exerciseId,input.techniqueId,partner?.id ?? null]);
    if (partner) await client.query("UPDATE assignment_exercises SET technique_id=$2,partner_exercise_id=$3 WHERE id=$1", [partner.id,input.techniqueId,input.exerciseId]);
    if (!transaction) await client.query("COMMIT");
  } catch(error) { if (!transaction) await client.query("ROLLBACK"); throw error; }
  finally { if (!transaction) client.release(); }
}
