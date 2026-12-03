import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getSessionAccount, type Account } from "./service";

const cookieName = "fer_session";

export async function currentAccount(): Promise<Account | null> {
  return getSessionAccount((await cookies()).get(cookieName)?.value);
}

export async function setSessionCookie(token: string): Promise<void> {
  (await cookies()).set(cookieName, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax",
    path: "/", maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(cookieName);
}

export async function sessionToken(): Promise<string | undefined> {
  return (await cookies()).get(cookieName)?.value;
}

export async function requireAccount(): Promise<Account> {
  const account = await currentAccount();
  if (!account) redirect("/");
  if (account.must_change_password) redirect("/change-password");
  return account;
}

export async function requireCoach(): Promise<Account> {
  const account = await requireAccount();
  if (account.role !== "coach") notFound();
  return account;
}

export async function requireClient(studentId: number): Promise<Account> {
  const account = await requireAccount();
  if (account.role !== "client" || account.student_id !== studentId) notFound();
  return account;
}
