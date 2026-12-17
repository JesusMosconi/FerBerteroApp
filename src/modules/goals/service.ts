import { pool } from "@/db/client";
import { z } from "zod";

const positiveId = z.coerce.number().int().positive();
const override = z.string().trim().max(1000);

export const defaultGoals = [
  { name: "Hipertrofia", definition: "Aumentar la masa muscular mediante entrenamiento de fuerza progresivo y una recuperación adecuada." },
  { name: "Bajar de peso", definition: "Reducir el peso corporal de forma gradual y sostenible, combinando entrenamiento, hábitos de alimentación y descanso." },
  { name: "Definir/Tonificar", definition: "Mejorar la apariencia y visibilidad muscular mediante trabajo de fuerza y una reducción gradual de grasa corporal, según cada caso." },
  { name: "Fuerza/Potencia", definition: "Mejorar la capacidad de mover cargas y de aplicar fuerza con rapidez, respetando la técnica y una progresión adecuada." },
  { name: "Resistencia", definition: "Mejorar la capacidad de sostener un esfuerzo durante más tiempo y recuperarse entre esfuerzos." },
] as const;

export const goalAssignmentInput = z.object({
  studentId: positiveId,
  goalId: positiveId,
  definitionOverride: override,
});

export type Goal = { id: number; name: string; default_definition: string };
export type StudentGoal = { goal_id: number; goal_name: string; default_definition: string; definition_override: string | null };

export function getEffectiveGoalDefinition(goal: Pick<StudentGoal, "default_definition" | "definition_override">) {
  return goal.definition_override ?? goal.default_definition;
}

export async function listGoals(): Promise<Goal[]> {
  return (await pool().query<Goal>("SELECT id,name,default_definition FROM goals ORDER BY id")).rows;
}

export async function assignStudentGoal(input: unknown): Promise<void> {
  const data = goalAssignmentInput.parse(input);
  const result = await pool().query(
    `INSERT INTO student_goals (student_id,goal_id,definition_override)
     SELECT s.id,g.id,$3 FROM students s CROSS JOIN goals g WHERE s.id=$1 AND g.id=$2
     ON CONFLICT (student_id) DO UPDATE SET goal_id=EXCLUDED.goal_id,
       definition_override=EXCLUDED.definition_override, updated_at=now()
     RETURNING student_id`,
    [data.studentId, data.goalId, data.definitionOverride || null],
  );
  if (!result.rowCount) throw new Error("Student or goal not found");
}
