import { pool } from "@/db/client";

export type Student = { id: number; name: string };
export async function listStudents() {
  const result = await pool().query<Student>("SELECT id,name FROM students ORDER BY id");
  return result.rows;
}
export async function getStudent(id: number) {
  const result = await pool().query<Student>("SELECT id,name FROM students WHERE id=$1", [id]);
  return result.rows[0] ?? null;
}

export async function getStudentGoal(studentId: number) {
  const result = await pool().query<{ goal_id: number; goal_name: string; default_definition: string; definition_override: string | null }>(
    `SELECT g.id AS goal_id,g.name AS goal_name,g.default_definition,sg.definition_override
     FROM student_goals sg JOIN goals g ON g.id=sg.goal_id
     WHERE sg.student_id=$1`,
    [studentId],
  );
  return result.rows[0] ?? null;
}
