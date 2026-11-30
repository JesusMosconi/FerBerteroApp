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
