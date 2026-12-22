import assert from "node:assert/strict";
import test from "node:test";
import { pool } from "../src/db/client";
import { authenticate, createClientAccount, createSession, disableClientAccount, enableClientAccount, getSessionAccount, listClientAccounts } from "../src/modules/auth/service";

test("reactivating a client restores login but not revoked sessions", { skip: !process.env.FER_DB_TEST_URL }, async () => {
  process.env.DATABASE_URL = process.env.FER_DB_TEST_URL;
  const username = `reactivation.${Date.now()}`;
  let accountId: number | undefined;
  let studentId: number | undefined;
  try {
    await createClientAccount({ name: "Reactivation test client", username, temporaryPassword: "Temporary-test-passphrase-42" });
    const account = (await listClientAccounts()).find(item => item.username === username);
    assert.ok(account);
    accountId = account.id;
    studentId = account.student_id;
    const login = await authenticate({ username, password: "Temporary-test-passphrase-42" });
    assert.ok(login);
    const token = await createSession(login.id, login.credentialHash);
    await disableClientAccount(account.id);
    assert.equal(await getSessionAccount(token), null);
    assert.equal(await authenticate({ username, password: "Temporary-test-passphrase-42" }), null);
    await enableClientAccount(account.id);
    assert.equal(await getSessionAccount(token), null);
    assert.ok(await authenticate({ username, password: "Temporary-test-passphrase-42" }));
    await assert.rejects(enableClientAccount(account.id));
  } finally {
    if (accountId) await pool().query("DELETE FROM auth_accounts WHERE id=$1", [accountId]);
    if (studentId) await pool().query("DELETE FROM students WHERE id=$1", [studentId]);
    await pool().end();
  }
});
