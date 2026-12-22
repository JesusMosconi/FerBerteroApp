import { pool } from "@/db/client";
import { z } from "zod";

export const weekInput = z.coerce.number().int().min(1).max(5);

export type Exercise = { id:number; name:string; sets:number|null; prescription:string|null; weight:string|null; rpe:string|null; rest:string|null; comments:string|null; work_type_name:string|null; description:string|null; instructions:string|null; video_url:string|null; technique_id:number|null; technique_name:string|null; technique_simple:string|null; technique_technical:string|null; technique_example:string|null; partner_exercise_id:number|null; partner_exercise_name:string|null };
export type Block = { id:number; name:string; exercises:Exercise[] };
export type Day = { id:number; week_number:number; weekday:number; title:string; blocks:Block[] };
export const weekdayNames = ["", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export async function listTemplates() { return (await pool().query<{id:number;name:string}>("SELECT id,name FROM routine_templates ORDER BY id")).rows; }
export async function listAssignableTemplates() { return (await pool().query<{id:number;name:string}>("SELECT DISTINCT t.id,t.name FROM routine_templates t JOIN template_days d ON d.template_id=t.id JOIN template_blocks b ON b.day_id=d.id JOIN template_exercises e ON e.block_id=b.id ORDER BY t.id")).rows; }

export async function getAssignmentDays(assignmentId:number, week:unknown = 1): Promise<Day[]> {
  const weekNumber = weekInput.parse(week);
  const days = (await pool().query<{id:number;week_number:number;weekday:number;title:string}>("SELECT id,week_number,weekday,title FROM assignment_days WHERE assignment_id=$1 AND week_number=$2 ORDER BY weekday",[assignmentId,weekNumber])).rows;
  const result: Day[] = [];
  for (const day of days) {
    const blocks = (await pool().query<{id:number;name:string}>("SELECT id,name FROM assignment_blocks WHERE day_id=$1 ORDER BY position",[day.id])).rows;
    result.push({ ...day, blocks: await Promise.all(blocks.map(async block => ({ ...block, exercises: (await pool().query<Exercise>("SELECT e.id,e.name,e.sets,e.prescription,e.weight,e.rpe,e.rest,e.comments,e.work_type_name,e.description,e.instructions,e.video_url,e.technique_id,t.name AS technique_name,t.simple AS technique_simple,t.technical AS technique_technical,t.example AS technique_example,e.partner_exercise_id,p.name AS partner_exercise_name FROM assignment_exercises e LEFT JOIN techniques t ON t.id=e.technique_id LEFT JOIN assignment_exercises p ON p.id=e.partner_exercise_id WHERE e.block_id=$1 ORDER BY e.position",[block.id])).rows }))) });
  }
  return result;
}
