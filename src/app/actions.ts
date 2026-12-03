"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { assignTemplate, updateExercise } from "@/modules/assignments/service";
import { completeDay } from "@/modules/tracking/service";

export async function assignAction(form:FormData) {
  const studentId = String(form.get("studentId") ?? "");
  await assignTemplate({studentId,templateId:form.get("templateId")});
  revalidatePath("/fer");
  redirect(`/fer?student=${studentId}`);
}

export async function updateExerciseAction(form:FormData) {
  const studentId = String(form.get("studentId") ?? "");
  await updateExercise(Object.fromEntries(form));
  revalidatePath("/fer");
  redirect(`/fer?student=${studentId}&week=${form.get("week") ?? 1}&day=${form.get("day")}`);
}

export async function completeDayAction(form:FormData) {
  const studentId = String(form.get("studentId") ?? "");
  await completeDay({studentId,dayId:form.get("dayId")});
  revalidatePath(`/alumno/${studentId}`);
  revalidatePath("/fer");
  redirect(`/alumno/${studentId}?week=${form.get("week") ?? 1}&day=${form.get("day")}`);
}
