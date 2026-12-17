"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCoach } from "@/modules/auth/session";
import { createCatalogExercise, updateCatalogExercise, archiveCatalogExercise } from "@/modules/exercises/service";
import { createTemplate, renameTemplate, addTemplateDay, renameTemplateDay, removeTemplateDay, addTemplateBlock, renameTemplateBlock, removeTemplateBlock, addTemplateExercise, updateTemplateExercise, removeTemplateExercise } from "@/modules/routines/service";
import { createTechnique, updateTechnique } from "@/modules/techniques/service";

const catalogPath = "/fer/ejercicios";
const templatePath = "/fer/plantillas";
const techniquePath = "/fer/tecnicas";
const value = (form: FormData, key: string) => String(form.get(key) ?? "");
const templateUrl = (form: FormData) => `${templatePath}?template=${encodeURIComponent(value(form, "templateId"))}&day=${encodeURIComponent(value(form, "weekday"))}`;

export async function createCatalogAction(form: FormData) {
  await requireCoach();
  try { await createCatalogExercise(Object.fromEntries(form)); }
  catch { redirect(`${catalogPath}?error=save`); }
  revalidatePath(catalogPath);
  redirect(catalogPath);
}

export async function updateCatalogAction(form: FormData) {
  await requireCoach();
  try { await updateCatalogExercise(form.get("exerciseId"), Object.fromEntries(form)); }
  catch { redirect(`${catalogPath}?error=save`); }
  revalidatePath(catalogPath);
  redirect(catalogPath);
}

export async function archiveCatalogAction(form: FormData) {
  await requireCoach();
  try { await archiveCatalogExercise(form.get("exerciseId")); }
  catch { redirect(`${catalogPath}?error=save`); }
  revalidatePath(catalogPath);
  redirect(catalogPath);
}

export async function createTemplateAction(form: FormData) {
  await requireCoach();
  let id: number;
  try { id = await createTemplate({ name: form.get("name") }); }
  catch { redirect(`${templatePath}?error=save`); }
  revalidatePath(templatePath);
  redirect(`${templatePath}?template=${id}`);
}

export async function renameTemplateAction(form: FormData) {
  await requireCoach();
  const url = templateUrl(form);
  try { await renameTemplate(form.get("templateId"), { name: form.get("name") }); }
  catch { redirect(`${url}&error=save`); }
  revalidatePath(templatePath);
  redirect(url);
}

export async function addTemplateDayAction(form: FormData) {
  await requireCoach();
  const url = templateUrl(form);
  try { await addTemplateDay({ templateId: form.get("templateId"), weekday: form.get("weekday"), title: form.get("title") }); }
  catch { redirect(`${url}&error=save`); }
  revalidatePath(templatePath);
  redirect(url);
}

export async function renameTemplateDayAction(form: FormData) {
  await requireCoach();
  const url = templateUrl(form);
  try { await renameTemplateDay(form.get("dayId"), form.get("title")); }
  catch { redirect(`${url}&error=save`); }
  revalidatePath(templatePath);
  redirect(url);
}

export async function removeTemplateDayAction(form: FormData) {
  await requireCoach();
  const url = `${templatePath}?template=${encodeURIComponent(value(form, "templateId"))}`;
  try { await removeTemplateDay(form.get("dayId")); }
  catch { redirect(`${url}&error=save`); }
  revalidatePath(templatePath);
  redirect(url);
}

export async function addTemplateBlockAction(form: FormData) {
  await requireCoach();
  const url = templateUrl(form);
  try { await addTemplateBlock({ dayId: form.get("dayId"), name: form.get("name") }); }
  catch { redirect(`${url}&error=save`); }
  revalidatePath(templatePath);
  redirect(url);
}

export async function renameTemplateBlockAction(form: FormData) {
  await requireCoach();
  const url = templateUrl(form);
  try { await renameTemplateBlock(form.get("blockId"), form.get("name")); }
  catch { redirect(`${url}&error=save`); }
  revalidatePath(templatePath);
  redirect(url);
}

export async function removeTemplateBlockAction(form: FormData) {
  await requireCoach();
  const url = templateUrl(form);
  try { await removeTemplateBlock(form.get("blockId")); }
  catch { redirect(`${url}&error=save`); }
  revalidatePath(templatePath);
  redirect(url);
}

export async function addTemplateExerciseAction(form: FormData) {
  await requireCoach();
  const url = templateUrl(form);
  try { await addTemplateExercise(Object.fromEntries(form)); }
  catch { redirect(`${url}&error=save`); }
  revalidatePath(templatePath);
  redirect(url);
}

export async function updateTemplateExerciseAction(form: FormData) {
  await requireCoach();
  const url = templateUrl(form);
  try { await updateTemplateExercise(Object.fromEntries(form)); }
  catch { redirect(`${url}&error=save`); }
  revalidatePath(templatePath);
  redirect(url);
}

export async function removeTemplateExerciseAction(form: FormData) {
  await requireCoach();
  const url = templateUrl(form);
  try { await removeTemplateExercise(form.get("exerciseId")); }
  catch { redirect(`${url}&error=save`); }
  revalidatePath(templatePath);
  redirect(url);
}

export async function createTechniqueAction(form: FormData) {
  await requireCoach();
  try { await createTechnique(Object.fromEntries(form)); }
  catch { redirect(`${techniquePath}?error=save`); }
  revalidatePath(techniquePath);
  redirect(techniquePath);
}

export async function updateTechniqueAction(form: FormData) {
  await requireCoach();
  try { await updateTechnique(Object.fromEntries(form)); }
  catch { redirect(`${techniquePath}?error=save`); }
  revalidatePath(techniquePath);
  redirect(techniquePath);
}
