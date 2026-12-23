"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCoach } from "@/modules/auth/session";
import { advanceProgramWeek, setProgramPosition } from "@/modules/program/service";

export async function setProgramPositionAction(form: FormData) {
  await requireCoach();
  const studentId = String(form.get("studentId") ?? "");
  await setProgramPosition({ studentId, week: form.get("week") });
  revalidatePath("/fer");
  revalidatePath(`/alumno/${studentId}`);
  redirect(`/fer?student=${studentId}`);
}

export async function advanceProgramWeekAction(form: FormData) {
  await requireCoach();
  const studentId = String(form.get("studentId") ?? "");
  await advanceProgramWeek({ studentId, expectedWeek: form.get("expectedWeek") });
  revalidatePath("/fer");
  revalidatePath(`/alumno/${studentId}`);
  redirect(`/fer?student=${studentId}`);
}
