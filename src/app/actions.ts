"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addAssignmentExercise, assignTemplate, copyAssignmentDay, removeAssignmentExercise, updateExercise } from "@/modules/assignments/service";
import { completeDay, saveExerciseResult } from "@/modules/tracking/service";
import { requireClient, requireCoach } from "@/modules/auth/session";

export async function assignAction(form:FormData) {
  await requireCoach();
  const studentId = String(form.get("studentId") ?? "");
  await assignTemplate({studentId,templateId:form.get("templateId")});
  revalidatePath("/fer");
  redirect(`/fer?student=${studentId}&edit=1`);
}

export async function updateExerciseAction(form:FormData) {
  await requireCoach();
  const studentId = String(form.get("studentId") ?? "");
  await updateExercise(Object.fromEntries(form));
  revalidatePath("/fer");
  redirect(`/fer?student=${studentId}&edit=1&week=${form.get("week") ?? 1}&day=${form.get("day")}`);
}

export async function addAssignmentExerciseAction(form: FormData) {
  await requireCoach();
  const studentId = String(form.get("studentId") ?? "");
  await addAssignmentExercise(Object.fromEntries(form));
  revalidatePath("/fer");
  redirect(`/fer?student=${studentId}&edit=1&week=${form.get("week") ?? 1}&day=${form.get("day")}`);
}

export async function removeAssignmentExerciseAction(form: FormData) {
  await requireCoach();
  const studentId = String(form.get("studentId") ?? "");
  await removeAssignmentExercise({ studentId, exerciseId: form.get("exerciseId") });
  revalidatePath("/fer");
  revalidatePath(`/alumno/${studentId}`);
  redirect(`/fer?student=${studentId}&edit=1&week=${form.get("week") ?? 1}&day=${form.get("day")}`);
}

export async function copyAssignmentDayAction(form: FormData) {
  await requireCoach();
  const studentId = String(form.get("studentId") ?? "");
  await copyAssignmentDay({ studentId, sourceDayId:form.get("sourceDayId"), targetWeeks:form.getAll("targetWeeks") });
  revalidatePath("/fer");
  redirect(`/fer?student=${studentId}&edit=1&week=${form.get("week") ?? 1}&day=${form.get("day")}`);
}

export async function completeDayAction(form:FormData) {
  const studentId = String(form.get("studentId") ?? "");
  await requireClient(Number(studentId));
  await completeDay({studentId,dayId:form.get("dayId"),performedOn:form.get("performedOn")});
  revalidatePath(`/alumno/${studentId}`);
  revalidatePath("/fer");
  redirect(`/alumno/${studentId}?week=${form.get("week") ?? 1}&day=${form.get("day")}&date=${form.get("performedOn")}`);
}

export async function saveExerciseResultAction(form: FormData) {
  const studentId = String(form.get("studentId") ?? "");
  await requireClient(Number(studentId));
  const quickComplete = form.get("quickComplete") === "true" && form.get("mode") === "completed";
  const undoQuickComplete = quickComplete && form.get("undoQuickComplete") === "true";
  await saveExerciseResult({ quickComplete, undoQuickComplete, studentId, dayId: form.get("dayId"), exerciseId: form.get("exerciseId"), performedOn: form.get("performedOn"), mode: form.get("mode"), weight: form.get("weight"), reps: form.get("reps"), rpe: form.get("rpe") });
  revalidatePath(`/alumno/${studentId}`);
  revalidatePath("/fer");
  redirect(`/alumno/${studentId}?week=${form.get("week") ?? 1}&day=${form.get("day")}&date=${form.get("performedOn")}${quickComplete ? "" : `&exercise=${form.get("exerciseId")}`}`);
}
