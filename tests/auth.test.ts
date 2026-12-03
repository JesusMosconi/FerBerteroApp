import assert from "node:assert/strict";
import test from "node:test";
import { accountInput, hashPassword, verifyPassword } from "../src/modules/auth/service";

test("client credentials require a valid username and a strong temporary password", () => {
  const valid = { name: "Test client", username: "test.client", temporaryPassword: "Long-test-passphrase-42" };
  assert.equal(accountInput.safeParse(valid).success, true);
  assert.equal(accountInput.safeParse({ ...valid, username: "x" }).success, false);
  assert.equal(accountInput.safeParse({ ...valid, temporaryPassword: "short" }).success, false);
});

test("password hashes are salted and reject the wrong password", async () => {
  const first = await hashPassword("Long-test-passphrase-42");
  const second = await hashPassword("Long-test-passphrase-42");
  assert.notEqual(first, second);
  assert.equal(await verifyPassword("Long-test-passphrase-42", first), true);
  assert.equal(await verifyPassword("Wrong-test-passphrase-42", first), false);
});
