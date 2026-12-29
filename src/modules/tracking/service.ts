import { pool } from "@/db/client";
import { z } from "zod";
import { suggestedSetNumber } from "./sets";
import type { PoolClient } from "pg";

const id = z.coerce.number().int().positive();
const date = z.iso.date();
const metrics = z.object({ weight: z.coerce.number().min(0).max(999999.99), reps: z.coerce.number().int().positive().max(1000), rpe: z.coerce.number().min(1).max(10).multipleOf(0.5) });
const resultInput = z.object({ studentId: id, dayId: id, exerciseId: id, performedOn: date, mode: z.enum(["completed", "representative", "per_set"]), weight: z.unknown().optional(), reps: z.unknown().optional(), rpe: z.unknown().optional(), quickComplete: z.boolean().optional(), undoQuickComplete: z.boolean().optional() });

async function ensureWeekOpen(client: PoolClient, studentId: number, dayId: number) {
  await client.query("SELECT current_week FROM student_programs WHERE student_id=$1 FOR SHARE", [studentId]);
  const position = await client.query<{ closed: boolean }>(`SELECT EXISTS (
    SELECT 1 FROM weekly_closures w WHERE w.student_id=a.student_id
      AND w.global_week=(a.mesocycle_number-1)*5+d.week_number
  ) AS closed FROM assignment_days d JOIN assignments a ON a.id=d.assignment_id
    WHERE d.id=$1 AND a.student_id=$2`, [dayId, studentId]);
  if (!position.rowCount) throw new Error("Client day not found");
  if (position.rows[0].closed) throw new Error("This week is already closed");
}

export async function saveExerciseResult(input: unknown) {
  const data = resultInput.parse(input);
  const values = data.mode === "completed" ? null : metrics.parse({ weight: data.weight, reps: data.reps, rpe: data.rpe });
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    await ensureWeekOpen(client, data.studentId, data.dayId);
    const dayLock = await client.query("SELECT d.id FROM assignment_days d JOIN assignments a ON a.id=d.assignment_id WHERE d.id=$1 AND a.student_id=$2 FOR SHARE OF d", [data.dayId, data.studentId]);
    if (!dayLock.rowCount) throw new Error("Client day not found");
    const owned = await client.query<{ sets: number | null }>("SELECT e.sets FROM assignment_exercises e JOIN assignment_blocks b ON b.id=e.block_id JOIN assignment_days d ON d.id=b.day_id JOIN assignments a ON a.id=d.assignment_id WHERE e.id=$1 AND d.id=$2 AND a.student_id=$3 AND lower(trim(b.name)) <> lower('Activación')", [data.exerciseId, data.dayId, data.studentId]);
    if (!owned.rowCount) throw new Error("Exercise does not belong to this client day");
    const undoQuickComplete = data.quickComplete && data.undoQuickComplete && data.mode === "completed";
    const session = await client.query<{ id: number; finalized_at: Date | null }>(
      undoQuickComplete
        ? "SELECT id,finalized_at FROM completions WHERE assignment_day_id=$1 AND performed_on=$2 FOR UPDATE"
        : "INSERT INTO completions(assignment_day_id,performed_on) VALUES($1,$2) ON CONFLICT(assignment_day_id,performed_on) DO UPDATE SET performed_on=EXCLUDED.performed_on RETURNING id,finalized_at",
      [data.dayId, data.performedOn],
    );
    if (!session.rowCount) {
      await client.query("COMMIT");
      return;
    }
    if (session.rows[0].finalized_at) throw new Error("This day is already finalized");
    if (data.quickComplete && data.mode === "completed") {
      // The shortcut never replaces results, even from a stale page or another tab.
      const change = await client.query(
        undoQuickComplete
          ? "DELETE FROM exercise_results WHERE completion_id=$1 AND assignment_exercise_id=$2 AND mode='completed'"
          : "INSERT INTO exercise_results(completion_id,assignment_exercise_id,mode) VALUES($1,$2,'completed') ON CONFLICT(completion_id,assignment_exercise_id) DO NOTHING",
        [session.rows[0].id, data.exerciseId],
      );
      if (undoQuickComplete && change.rowCount) {
        await client.query("DELETE FROM completions WHERE id=$1 AND NOT EXISTS (SELECT 1 FROM exercise_results WHERE completion_id=$1)", [session.rows[0].id]);
      }
      await client.query("COMMIT");
      return;
    }
    const previous = await client.query<{ id: number; mode: string }>("SELECT id,mode FROM exercise_results WHERE completion_id=$1 AND assignment_exercise_id=$2 FOR UPDATE", [session.rows[0].id, data.exerciseId]);
    if (previous.rowCount && previous.rows[0].mode !== data.mode) await client.query("DELETE FROM exercise_results WHERE id=$1", [previous.rows[0].id]);
    const result = await client.query<{ id: number }>("INSERT INTO exercise_results(completion_id,assignment_exercise_id,mode,weight,reps,rpe) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(completion_id,assignment_exercise_id) DO UPDATE SET mode=EXCLUDED.mode,weight=EXCLUDED.weight,reps=EXCLUDED.reps,rpe=EXCLUDED.rpe,recorded_at=now() RETURNING id", [session.rows[0].id, data.exerciseId, data.mode, data.mode === "representative" ? values!.weight : null, data.mode === "representative" ? values!.reps : null, data.mode === "representative" ? values!.rpe : null]);
    if (data.mode === "per_set") {
      const recorded = await client.query<{ set_number: number }>("SELECT set_number FROM exercise_set_results WHERE exercise_result_id=$1 ORDER BY set_number", [result.rows[0].id]);
      const nextSet = suggestedSetNumber(recorded.rows.map(row => row.set_number), owned.rows[0].sets);
      if (nextSet === null) throw new Error("All prescribed sets are already recorded");
      await client.query("INSERT INTO exercise_set_results(exercise_result_id,set_number,weight,reps,rpe) VALUES($1,$2,$3,$4,$5)", [result.rows[0].id, nextSet, values!.weight, values!.reps, values!.rpe]);
    }
    await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function completeDay(input: unknown) {
  const { studentId, dayId, performedOn } = z.object({ studentId: id, dayId: id, performedOn: date.optional() }).parse(input);
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    await ensureWeekOpen(client, studentId, dayId);
    const result = await client.query("INSERT INTO completions(assignment_day_id,performed_on,finalized_at) SELECT d.id,COALESCE($3::date,(now() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date),now() FROM assignment_days d JOIN assignments a ON a.id=d.assignment_id WHERE d.id=$1 AND a.student_id=$2 ON CONFLICT(assignment_day_id,performed_on) DO UPDATE SET finalized_at=COALESCE(completions.finalized_at,now()) WHERE completions.finalized_at IS NULL RETURNING id", [dayId, studentId, performedOn ?? null]);
    await client.query("COMMIT");
    return !!result.rowCount;
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function getDayResults(studentId: number, dayId: number, performedOn: string) {
  return (await pool().query<{ exercise_id: number; mode: string; weight: string | null; reps: number | null; rpe: string | null; rir: string | null; set_number: number | null; set_weight: string | null; set_reps: number | null; set_rpe: string | null; set_rir: string | null; finalized_at: Date | null }>("SELECT er.assignment_exercise_id AS exercise_id,er.mode,er.weight,er.reps,er.rpe,er.rir,s.set_number,s.weight AS set_weight,s.reps AS set_reps,s.rpe AS set_rpe,s.rir AS set_rir,c.finalized_at FROM exercise_results er JOIN completions c ON c.id=er.completion_id JOIN assignment_days d ON d.id=c.assignment_day_id JOIN assignments a ON a.id=d.assignment_id LEFT JOIN exercise_set_results s ON s.exercise_result_id=er.id WHERE a.student_id=$1 AND d.id=$2 AND c.performed_on=$3 ORDER BY er.assignment_exercise_id,s.set_number", [studentId, dayId, performedOn])).rows;
}

export async function getStudentCompletions(studentId: number) {
  return (await pool().query<{ assignment_day_id: number; week_number: number; weekday: number; title: string; performed_on: string; finalized_at: Date | null; done_count: number; total_count: number }>("SELECT d.id AS assignment_day_id,d.week_number,d.weekday,d.title,to_char(c.performed_on,'YYYY-MM-DD') AS performed_on,c.finalized_at,COUNT(DISTINCT er.assignment_exercise_id) FILTER (WHERE lower(trim(eb.name)) <> lower('Activación'))::int AS done_count,(SELECT COUNT(*)::int FROM assignment_exercises e JOIN assignment_blocks b ON b.id=e.block_id WHERE b.day_id=d.id AND lower(trim(b.name)) <> lower('Activación')) AS total_count FROM completions c JOIN assignment_days d ON d.id=c.assignment_day_id JOIN assignments a ON a.id=d.assignment_id LEFT JOIN exercise_results er ON er.completion_id=c.id LEFT JOIN assignment_exercises ee ON ee.id=er.assignment_exercise_id LEFT JOIN assignment_blocks eb ON eb.id=ee.block_id WHERE a.student_id=$1 GROUP BY c.id,d.id ORDER BY c.performed_on DESC,c.id DESC", [studentId])).rows;
}

export async function getStudentProgress(studentId: number, assignmentId: number) {
  const eligibleDaysQuery = `SELECT d.id FROM assignment_days d JOIN assignments a ON a.id=d.assignment_id
    LEFT JOIN student_programs p ON p.student_id=a.student_id
    WHERE a.id=$1 AND a.student_id=$2
      AND (p.entry_week IS NULL OR a.mesocycle_number > ((p.entry_week-1)/5)+1
        OR (a.mesocycle_number = ((p.entry_week-1)/5)+1 AND d.week_number >= ((p.entry_week-1)%5)+1))`;
  const eligibleDays = (await pool().query<{ id: number }>(eligibleDaysQuery, [assignmentId, studentId])).rows;
  const plannedDays = eligibleDays.length;
  const sessions = (await getStudentCompletions(studentId)).filter(item => item.assignment_day_id > 0);
  const assignedDays = new Set(eligibleDays.map(row => row.id));
  const currentSessions = sessions.filter(item => assignedDays.has(item.assignment_day_id));
  const closedDays = new Set(currentSessions.filter(item => item.finalized_at).map(item => item.assignment_day_id)).size;
  const detailedSessions = currentSessions.filter(item => item.done_count > 0);
  const modeCounts = (await pool().query<{ mode: string; total: number }>("SELECT er.mode,COUNT(*)::int AS total FROM exercise_results er JOIN completions c ON c.id=er.completion_id JOIN assignment_days d ON d.id=c.assignment_day_id JOIN assignments a ON a.id=d.assignment_id WHERE a.id=$1 AND a.student_id=$2 GROUP BY er.mode", [assignmentId, studentId])).rows;
  const performance = (await pool().query<{ performed_on: string; assignment_day_id: number; week_number: number; weekday: number; day_title: string; exercise_id: number; exercise_name: string; work_type_name: string | null; mode: string; set_number: number | null; weight: string; reps: number; rpe: string; rir: string }>("SELECT to_char(c.performed_on,'YYYY-MM-DD') AS performed_on,d.id AS assignment_day_id,d.week_number,d.weekday,d.title AS day_title,e.id AS exercise_id,e.name AS exercise_name,e.work_type_name,er.mode,s.set_number,COALESCE(s.weight,er.weight)::text AS weight,COALESCE(s.reps,er.reps) AS reps,COALESCE(s.rpe,er.rpe)::text AS rpe,COALESCE(s.rir,er.rir)::text AS rir FROM exercise_results er JOIN completions c ON c.id=er.completion_id JOIN assignment_days d ON d.id=c.assignment_day_id JOIN assignments a ON a.id=d.assignment_id JOIN assignment_exercises e ON e.id=er.assignment_exercise_id LEFT JOIN exercise_set_results s ON s.exercise_result_id=er.id WHERE a.id=$1 AND a.student_id=$2 AND er.mode <> 'completed' ORDER BY c.performed_on DESC,d.id DESC,e.id,s.set_number ASC", [assignmentId, studentId])).rows;
  return { plannedDays, closedDays, currentSessions, detailedSessions: detailedSessions.length, withoutDetail: currentSessions.filter(item => item.done_count === 0).length, modeCounts: Object.fromEntries(modeCounts.map(item => [item.mode, item.total])) as Record<string, number>, performance };
}

export async function getCoachAdherence() {
  return (await pool().query<{ student_id: number; name: string; planned_days: number; closed_days: number }>(`WITH latest AS (
    SELECT DISTINCT ON (a.student_id) a.id,a.student_id,a.mesocycle_number
    FROM assignments a LEFT JOIN student_programs p ON p.student_id=a.student_id
    WHERE a.mesocycle_number=COALESCE(((p.current_week-1)/5)+1,1)
    ORDER BY a.student_id,a.created_at DESC,a.id DESC
  ) SELECT s.id AS student_id,s.name,COUNT(DISTINCT d.id)::int AS planned_days,
    COUNT(DISTINCT d.id) FILTER (WHERE c.finalized_at IS NOT NULL)::int AS closed_days
    FROM students s LEFT JOIN student_programs p ON p.student_id=s.id
    LEFT JOIN latest a ON a.student_id=s.id
    LEFT JOIN assignment_days d ON d.assignment_id=a.id AND
      (p.entry_week IS NULL OR a.mesocycle_number > ((p.entry_week-1)/5)+1
       OR (a.mesocycle_number = ((p.entry_week-1)/5)+1 AND d.week_number >= ((p.entry_week-1)%5)+1))
    LEFT JOIN completions c ON c.assignment_day_id=d.id GROUP BY s.id,s.name ORDER BY s.name`)).rows;
}
