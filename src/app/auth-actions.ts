"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authenticate, changePassword, createClientAccount, createSession, disableClientAccount, enableClientAccount, revokeSession } from "@/modules/auth/service";
import { clearSessionCookie, currentAccount, requireCoach, sessionToken, setSessionCookie } from "@/modules/auth/session";

export async function loginAction(form: FormData) {
  const account = await authenticate({ username: form.get("username"), password: form.get("password") });
  if (!account) redirect("/?error=login");
  await setSessionCookie(await createSession(account.id, account.credentialHash));
  redirect(account.must_change_password ? "/change-password" : account.role === "coach" ? "/fer" : `/alumno/${account.student_id}`);
}

export async function logoutAction() {
  await revokeSession(await sessionToken());
  await clearSessionCookie();
  redirect("/");
}

export async function changePasswordAction(form: FormData) {
  const account = await currentAccount();
  if (!account) redirect("/");
  let credentialHash: string;
  try { credentialHash = await changePassword(account.id, { currentPassword: form.get("currentPassword"), newPassword: form.get("newPassword") }); }
  catch { redirect("/change-password?error=save"); }
  await setSessionCookie(await createSession(account.id, credentialHash));
  redirect(account.role === "coach" ? "/fer" : `/alumno/${account.student_id}`);
}

export async function createClientAction(form: FormData) {
  await requireCoach();
  const mesocycle = Number(form.get("mesocycle"));
  const localWeek = Number(form.get("localWeek"));
  try { await createClientAccount({ name: form.get("name"), username: form.get("username"), temporaryPassword: form.get("temporaryPassword"), goalId: form.get("goalId"), programWeek: (mesocycle - 1) * 5 + localWeek }); }
  catch { redirect("/fer/clientes?error=create"); }
  revalidatePath("/fer/clientes");
  revalidatePath("/fer");
  redirect("/fer/clientes");
}

export async function disableClientAction(form: FormData) {
  await requireCoach();
  try { await disableClientAccount(form.get("accountId")); }
  catch { redirect("/fer/clientes?error=disable"); }
  revalidatePath("/fer/clientes");
  redirect("/fer/clientes");
}

export async function enableClientAction(form: FormData) {
  await requireCoach();
  try { await enableClientAccount(form.get("accountId")); }
  catch { redirect("/fer/clientes?error=enable"); }
  revalidatePath("/fer/clientes");
  redirect("/fer/clientes");
}
