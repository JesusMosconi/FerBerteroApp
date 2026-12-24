"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCoach } from "@/modules/auth/session";
import { advanceProgramWeek, setProgramPosition } from "@/modules/program/service";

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

export async function advanceProgramWeekAction(form: FormData) {
  await requireCoach();
  const studentId = String(form.get("studentId") ?? "");
  await advanceProgramWeek({ studentId, expectedWeek: form.get("expectedWeek") });
  revalidatePath("/fer");
  revalidatePath(`/alumno/${studentId}`);
  redirect(`/fer?student=${studentId}`);
}
