import { pool } from "@/db/client";
import { z } from "zod";

const id = z.coerce.number().int().positive();
export const weekInput = z.coerce.number().int().min(1).max(15);
export const positionInput = z.object({ studentId: id, week: weekInput });
export const advanceInput = z.object({ studentId: id, expectedWeek: weekInput });
export const editPositionInput = z.object({ studentId: id, expectedWeek: weekInput, week: weekInput });

export function mesocycleForWeek(week: number) { return Math.floor((week - 1) / 5) + 1; }
export function localWeek(week: number) { return ((week - 1) % 5) + 1; }

export type ProgramPosition = { current_week: number; entry_week: number };
export async function getProgramPosition(studentId: number): Promise<ProgramPosition | null> {
  return (await pool().query<ProgramPosition>("SELECT current_week,entry_week FROM student_programs WHERE student_id=$1", [studentId])).rows[0] ?? null;
}

export async function setProgramPosition(input: unknown): Promise<void> {
  const { studentId, week } = positionInput.parse(input);
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const student = await client.query("SELECT id FROM students WHERE id=$1 FOR UPDATE", [studentId]);
    if (!student.rowCount) throw new Error("Student not found");
    const current = await client.query("SELECT student_id FROM student_programs WHERE student_id=$1", [studentId]);
    if (current.rowCount) throw new Error("Program position already exists");
    const latest = await client.query<{ id: number }>("SELECT id FROM assignments WHERE student_id=$1 ORDER BY created_at DESC,id DESC LIMIT 1", [studentId]);
    if (latest.rows[0]) await client.query("UPDATE assignments SET mesocycle_number=$2 WHERE id=$1", [latest.rows[0].id, mesocycleForWeek(week)]);
    await client.query("INSERT INTO student_programs(student_id,current_week,entry_week) VALUES($1,$2,$2)", [studentId, week]);
    await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function advanceProgramWeek(input: unknown): Promise<boolean> {
  const { studentId, expectedWeek } = advanceInput.parse(input);
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const position = await client.query<{ current_week: number }>("SELECT current_week FROM student_programs WHERE student_id=$1 FOR UPDATE", [studentId]);
    if (position.rows[0]?.current_week !== expectedWeek || expectedWeek >= 15) {
      await client.query("ROLLBACK");
      return false;
    }
    const assignment = await client.query<{ id: number }>("SELECT id FROM assignments WHERE student_id=$1 AND mesocycle_number=$2 ORDER BY created_at DESC,id DESC LIMIT 1", [studentId, mesocycleForWeek(expectedWeek)]);
    const days = assignment.rows[0] ? await client.query<{ weekday: number; title: string; completed: boolean }>(`SELECT d.weekday,d.title,EXISTS(
      SELECT 1 FROM completions c WHERE c.assignment_day_id=d.id AND c.finalized_at IS NOT NULL
    ) AS completed FROM assignment_days d WHERE d.assignment_id=$1 AND d.week_number=$2 ORDER BY d.weekday`, [assignment.rows[0].id, localWeek(expectedWeek)]) : { rows: [] };
    await client.query("INSERT INTO weekly_closures(student_id,global_week,assignment_id) VALUES($1,$2,$3)", [studentId, expectedWeek, assignment.rows[0]?.id ?? null]);
    for (const day of days.rows) await client.query(
      "INSERT INTO weekly_day_outcomes(student_id,global_week,weekday,title,completed) VALUES($1,$2,$3,$4,$5)",
      [studentId, expectedWeek, day.weekday, day.title, day.completed]);
    await client.query("UPDATE student_programs SET current_week=current_week+1,updated_at=now() WHERE student_id=$1 AND current_week=$2", [studentId, expectedWeek]);
    await client.query("COMMIT");
    return true;
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function getWeeklyDayStatus(studentId: number, globalWeek: number) {
  const assignment = await pool().query<{ id: number }>("SELECT id FROM assignments WHERE student_id=$1 AND mesocycle_number=$2 ORDER BY created_at DESC,id DESC LIMIT 1", [studentId, mesocycleForWeek(globalWeek)]);
  if (!assignment.rows[0]) return [];
  return (await pool().query<{ weekday: number; title: string; completed: boolean }>(`SELECT d.weekday,d.title,EXISTS(
    SELECT 1 FROM completions c WHERE c.assignment_day_id=d.id AND c.finalized_at IS NOT NULL
  ) AS completed FROM assignment_days d WHERE d.assignment_id=$1 AND d.week_number=$2 ORDER BY d.weekday`, [assignment.rows[0].id, localWeek(globalWeek)])).rows;
}

export async function getWeeklyOutcomes(studentId: number, assignmentId: number) {
  return (await pool().query<{ global_week: number; weekday: number; title: string; completed: boolean }>(`SELECT o.global_week,o.weekday,o.title,o.completed FROM weekly_day_outcomes o
    JOIN weekly_closures c ON c.student_id=o.student_id AND c.global_week=o.global_week
    WHERE o.student_id=$1 AND c.assignment_id=$2 ORDER BY o.global_week,o.weekday`, [studentId, assignmentId])).rows;
}

export async function editProgramWeek(input: unknown): Promise<boolean> {
  const { studentId, expectedWeek, week } = editPositionInput.parse(input);
  const result = await pool().query(
    "UPDATE student_programs SET current_week=$3,updated_at=now() WHERE student_id=$1 AND current_week=$2 AND entry_week<=$3 RETURNING current_week",
    [studentId, expectedWeek, week]);
  return !!result.rowCount;
}
