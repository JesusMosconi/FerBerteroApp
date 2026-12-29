"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireClient, requireCoach } from "@/modules/auth/session";
import { advanceProgramWeek, editProgramWeek, setProgramPosition, weekInput } from "@/modules/program/service";

export async function setProgramPositionAction(form: FormData) {
  await requireCoach();
  const studentId = String(form.get("studentId") ?? "");
  const mesocycle = Number(form.get("mesocycle"));
  const localWeek = Number(form.get("localWeek"));
  if (!Number.isInteger(mesocycle) || mesocycle < 1 || mesocycle > 3 || !Number.isInteger(localWeek) || localWeek < 1 || localWeek > 5) throw new Error("Invalid program position");
  await setProgramPosition({ studentId, week: (mesocycle - 1) * 5 + localWeek });
  revalidatePath("/fer");
  revalidatePath(`/alumno/${studentId}`);
  redirect(`/fer?student=${studentId}`);
}

export async function editProgramWeekAction(form: FormData) {
  await requireCoach();
  const studentId = String(form.get("studentId") ?? "");
  const current = weekInput.parse(form.get("expectedWeek"));
  const part = Number(form.get("part"));
  const value = Number(form.get("value"));
  if (!Number.isInteger(value) || !((part === 5 && value >= 1 && value <= 5) || (part === 3 && value >= 1 && value <= 3))) throw new Error("Invalid program position");
  const week = part === 5 ? (Math.floor((current - 1) / 5) * 5 + value) : ((value - 1) * 5 + ((current - 1) % 5) + 1);
  if (!await editProgramWeek({ studentId, expectedWeek: current, week })) throw new Error("Program position changed or precedes the entry week");
  revalidatePath("/fer");
  revalidatePath(`/alumno/${studentId}`);
  redirect(`/fer?student=${studentId}`);
}

export async function advanceProgramWeekAction(form: FormData) {
  const studentId = Number(form.get("studentId"));
  await requireClient(studentId);
  if (!await advanceProgramWeek({ studentId, expectedWeek: form.get("expectedWeek") })) throw new Error("Program week changed before confirmation");
  revalidatePath("/fer");
  revalidatePath(`/alumno/${studentId}`);
  redirect(`/alumno/${studentId}`);
}
