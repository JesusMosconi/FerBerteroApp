import { pool } from "@/db/client";

export type Exercise = { id:number; name:string; sets:number|null; prescription:string|null; weight:string|null; rpe:string|null; rest:string|null; comments:string|null; work_type_name:string|null; description:string|null; instructions:string|null };
export type Block = { id:number; name:string; exercises:Exercise[] };
export type Day = { id:number; weekday:number; title:string; blocks:Block[] };
export const weekdayNames = ["", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];

export async function listTemplates() { return (await pool().query<{id:number;name:string}>("SELECT id,name FROM routine_templates ORDER BY id")).rows; }
export async function listAssignableTemplates() { return (await pool().query<{id:number;name:string}>("SELECT DISTINCT t.id,t.name FROM routine_templates t JOIN template_days d ON d.template_id=t.id JOIN template_blocks b ON b.day_id=d.id JOIN template_exercises e ON e.block_id=b.id ORDER BY t.id")).rows; }

export async function getAssignmentDays(assignmentId:number): Promise<Day[]> {
  const days = (await pool().query<{id:number;weekday:number;title:string}>("SELECT id,weekday,title FROM assignment_days WHERE assignment_id=$1 ORDER BY weekday",[assignmentId])).rows;
  const result: Day[] = [];
  for (const day of days) {
    const blocks = (await pool().query<{id:number;name:string}>("SELECT id,name FROM assignment_blocks WHERE day_id=$1 ORDER BY position",[day.id])).rows;
    result.push({ ...day, blocks: await Promise.all(blocks.map(async block => ({ ...block, exercises: (await pool().query<Exercise>("SELECT id,name,sets,prescription,weight,rpe,rest,comments,work_type_name,description,instructions FROM assignment_exercises WHERE block_id=$1 ORDER BY position",[block.id])).rows }))) });
  }
  return result;
}
