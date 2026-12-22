import assert from "node:assert/strict";
import test from "node:test";
import { clientInitials, pageClients } from "../src/modules/students/dashboard";

const clients = ["Ana López", "Bea", "Carlos Ruiz", "Dana Pérez", "Eva Sol"].map((name, id) => ({ id, name }));

test("client initials use the first and last word, with a single-name fallback", () => {
  assert.equal(clientInitials("Ana María López"), "AL");
  assert.equal(clientInitials("Bea"), "BE");
});

test("client search filters before pagination and clamps stale pages", () => {
  assert.deepEqual(pageClients(clients, "a", 1, 2).items.map(item => item.name), ["Ana López", "Bea"]);
  assert.deepEqual(pageClients(clients, "a", 10, 2).items.map(item => item.name), ["Eva Sol"]);
  assert.equal(pageClients(clients, "nobody", 3, 2).page, 1);
});
