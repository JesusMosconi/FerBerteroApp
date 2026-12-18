"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCoach } from "@/modules/auth/session";
import { assignStudentGoal } from "@/modules/goals/service";

export async function assignStudentGoalAction(form: FormData) {
  await requireCoach();
  const studentId = String(form.get("studentId") ?? "");
  const destination = `/fer?student=${encodeURIComponent(studentId)}&edit=1`;
  try {
    await assignStudentGoal({ studentId, goalId: form.get("goalId"), definitionOverride: form.get("definitionOverride") ?? "" });
  } catch {
    redirect(`${destination}&error=goal`);
  }
  revalidatePath("/fer");
  redirect(destination);
}
