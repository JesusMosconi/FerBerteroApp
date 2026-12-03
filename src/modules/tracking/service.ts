import { pool } from "@/db/client";
import { z } from "zod";

export async function completeDay(input:unknown) {
  const {studentId,dayId} = z.object({studentId:z.coerce.number().int().positive(),dayId:z.coerce.number().int().positive()}).parse(input);
  const result = await pool().query("INSERT INTO completions(assignment_day_id,performed_on) SELECT d.id,(now() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date FROM assignment_days d JOIN assignments a ON a.id=d.assignment_id WHERE d.id=$1 AND a.student_id=$2 ON CONFLICT(assignment_day_id,performed_on) DO NOTHING RETURNING id",[dayId,studentId]);
  return !!result.rowCount;
}

export async function getStudentCompletions(studentId:number) {
  return (await pool().query<{week_number:number; weekday:number; title:string; performed_on:string}>("SELECT d.week_number,d.weekday,d.title,to_char(c.performed_on,'YYYY-MM-DD') AS performed_on FROM completions c JOIN assignment_days d ON d.id=c.assignment_day_id JOIN assignments a ON a.id=d.assignment_id WHERE a.student_id=$1 ORDER BY c.performed_on DESC,c.id DESC",[studentId])).rows;
}
