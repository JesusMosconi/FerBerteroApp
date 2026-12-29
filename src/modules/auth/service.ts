import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";
import { pool } from "@/db/client";

const scrypt = promisify(scryptCallback);
const username = z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{3,32}$/);
const password = z.string().min(12).max(128);
const id = z.coerce.number().int().positive();
export const accountInput = z.object({ name: z.string().trim().min(2).max(120), username, temporaryPassword: password, goalId: id.optional(), programWeek: z.coerce.number().int().min(1).max(15).optional() }).refine(data => (data.goalId === undefined) === (data.programWeek === undefined));
export const loginInput = z.object({ username, password: z.string().min(1).max(128) });
export const passwordChangeInput = z.object({ currentPassword: z.string().min(1), newPassword: password });

export type Account = { id: number; student_id: number | null; role: "coach" | "client"; username: string; must_change_password: boolean };
export type AuthenticatedAccount = Account & { credentialHash: string };

export async function hashPassword(plain: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = await scrypt(plain, Buffer.from(salt, "hex"), 64) as Buffer;
  return `scrypt-v1$${salt}$${key.toString("hex")}`;
}

export async function verifyPassword(plain: string, encoded: string): Promise<boolean> {
  const [version, salt, digest] = encoded.split("$");
  if (version !== "scrypt-v1" || !salt || !digest || !/^[0-9a-f]{32}$/.test(salt) || !/^[0-9a-f]{128}$/.test(digest)) return false;
  const actual = await scrypt(plain, Buffer.from(salt, "hex"), 64) as Buffer;
  return timingSafeEqual(actual, Buffer.from(digest, "hex"));
}

const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createClientAccount(input: unknown): Promise<void> {
  const data = accountInput.parse(input);
  const hash = await hashPassword(data.temporaryPassword);
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const student = await client.query<{ id: number }>("INSERT INTO students(name) VALUES($1) RETURNING id", [data.name]);
    await client.query("INSERT INTO auth_accounts(student_id,role,username,password_hash,must_change_password) VALUES($1,'client',$2,$3,true)", [student.rows[0].id, data.username, hash]);
    if (data.goalId !== undefined && data.programWeek !== undefined) {
      const goal = await client.query("INSERT INTO student_goals(student_id,goal_id) SELECT $1,id FROM goals WHERE id=$2 RETURNING student_id", [student.rows[0].id, data.goalId]);
      if (!goal.rowCount) throw new Error("Goal not found");
      await client.query("INSERT INTO student_programs(student_id,current_week,entry_week) VALUES($1,$2,$2)", [student.rows[0].id, data.programWeek]);
    }
    await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function bootstrapCoach(usernameValue: unknown, passwordValue: unknown): Promise<void> {
  const name = username.parse(usernameValue);
  const secret = password.parse(passwordValue);
  const hash = await hashPassword(secret);
  const result = await pool().query("INSERT INTO auth_accounts(role,username,password_hash) SELECT 'coach',$1,$2 WHERE NOT EXISTS(SELECT 1 FROM auth_accounts WHERE role='coach') RETURNING id", [name, hash]);
  if (!result.rowCount) throw new Error("A coach account already exists");
}

export async function authenticate(input: unknown): Promise<AuthenticatedAccount | null> {
  const data = loginInput.safeParse(input);
  if (!data.success) return null;
  const result = await pool().query<Account & { password_hash: string; locked_until: Date | null }>("SELECT id,student_id,role,username,password_hash,must_change_password,locked_until FROM auth_accounts WHERE username=$1 AND disabled_at IS NULL", [data.data.username]);
  const account = result.rows[0];
  if (!account) { await hashPassword(data.data.password); return null; }
  if (account.locked_until && account.locked_until > new Date()) return null;
  if (!await verifyPassword(data.data.password, account.password_hash)) {
    await pool().query("UPDATE auth_accounts SET failed_attempts=failed_attempts+1, locked_until=CASE WHEN failed_attempts+1 >= 5 THEN now()+interval '15 minutes' ELSE NULL END WHERE id=$1", [account.id]);
    return null;
  }
  await pool().query("UPDATE auth_accounts SET failed_attempts=0,locked_until=NULL WHERE id=$1", [account.id]);
  return { id: account.id, student_id: account.student_id, role: account.role, username: account.username, must_change_password: account.must_change_password, credentialHash: account.password_hash };
}

export async function createSession(accountId: number, credentialHash: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const account = await client.query("SELECT id FROM auth_accounts WHERE id=$1 AND password_hash=$2 AND disabled_at IS NULL FOR SHARE", [accountId, credentialHash]);
    if (!account.rowCount) throw new Error("Account credentials changed before session creation");
    await client.query("INSERT INTO auth_sessions(token_hash,account_id,expires_at) VALUES($1,$2,now()+interval '30 days')", [tokenHash(token), accountId]);
    await client.query("COMMIT");
    return token;
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function getSessionAccount(token: string | undefined): Promise<Account | null> {
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
  const result = await pool().query<Account>("SELECT a.id,a.student_id,a.role,a.username,a.must_change_password FROM auth_sessions s JOIN auth_accounts a ON a.id=s.account_id WHERE s.token_hash=$1 AND s.expires_at>now() AND a.disabled_at IS NULL", [tokenHash(token)]);
  return result.rows[0] ?? null;
}

export async function revokeSession(token: string | undefined): Promise<void> {
  if (token && /^[0-9a-f]{64}$/.test(token)) await pool().query("DELETE FROM auth_sessions WHERE token_hash=$1", [tokenHash(token)]);
}

export async function changePassword(accountId: number, input: unknown): Promise<string> {
  const data = passwordChangeInput.parse(input);
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const current = await client.query<{ password_hash: string }>("SELECT password_hash FROM auth_accounts WHERE id=$1 AND disabled_at IS NULL FOR UPDATE", [accountId]);
    if (!current.rows[0] || !await verifyPassword(data.currentPassword, current.rows[0].password_hash)) throw new Error("Current password is incorrect");
    if (data.currentPassword === data.newPassword) throw new Error("New password must differ");
    const hash = await hashPassword(data.newPassword);
    await client.query("UPDATE auth_accounts SET password_hash=$1,must_change_password=false,failed_attempts=0,locked_until=NULL WHERE id=$2 AND disabled_at IS NULL", [hash, accountId]);
    await client.query("DELETE FROM auth_sessions WHERE account_id=$1", [accountId]);
    await client.query("COMMIT");
    return hash;
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function disableClientAccount(accountId: unknown): Promise<void> {
  const account = id.parse(accountId);
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const result = await client.query("UPDATE auth_accounts SET disabled_at=now() WHERE id=$1 AND role='client' AND disabled_at IS NULL RETURNING id", [account]);
    if (!result.rowCount) throw new Error("Active client account not found");
    await client.query("DELETE FROM auth_sessions WHERE account_id=$1", [account]);
    await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function enableClientAccount(accountId: unknown): Promise<void> {
  const account = id.parse(accountId);
  const result = await pool().query("UPDATE auth_accounts SET disabled_at=NULL WHERE id=$1 AND role='client' AND disabled_at IS NOT NULL RETURNING id", [account]);
  if (!result.rowCount) throw new Error("Disabled client account not found");
}

export async function listClientAccounts() {
  return (await pool().query<{ id: number; student_id: number; name: string; username: string; disabled_at: Date | null; has_assignments: boolean }>("SELECT a.id,a.student_id,s.name,a.username,a.disabled_at,EXISTS(SELECT 1 FROM assignments assigned WHERE assigned.student_id=a.student_id) AS has_assignments FROM auth_accounts a JOIN students s ON s.id=a.student_id WHERE a.role='client' ORDER BY s.name")).rows;
}
