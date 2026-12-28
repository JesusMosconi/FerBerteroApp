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
  const result = await pool().query(
    "UPDATE student_programs SET current_week=current_week+1,updated_at=now() WHERE student_id=$1 AND current_week=$2 AND current_week<15 RETURNING current_week", [studentId, expectedWeek]);
  return !!result.rowCount;
}

export async function editProgramWeek(input: unknown): Promise<boolean> {
  const { studentId, expectedWeek, week } = editPositionInput.parse(input);
  const result = await pool().query(
    "UPDATE student_programs SET current_week=$3,updated_at=now() WHERE student_id=$1 AND current_week=$2 AND entry_week<=$3 RETURNING current_week",
    [studentId, expectedWeek, week]);
  return !!result.rowCount;
}
