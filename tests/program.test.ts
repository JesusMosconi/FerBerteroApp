import assert from "node:assert/strict";
import test from "node:test";
import { accountInput } from "../src/modules/auth/service";
import { programContent } from "../src/modules/program/content";
import { localWeek, mesocycleForWeek, positionInput, weekInput } from "../src/modules/program/service";

test("program maps fifteen weeks to three consecutive mesocycles", () => {
  assert.deepEqual([1, 5, 6, 10, 11, 15].map(week => [mesocycleForWeek(week), localWeek(week)]),
    [[1, 1], [1, 5], [2, 1], [2, 5], [3, 1], [3, 5]]);
  assert.deepEqual([5, 10, 15].map(week => programContent(week).deload), [true, true, true]);
  assert.equal(programContent(15).name, "Descarga y evaluación");
});

test("program position accepts only valid weeks and student ids", () => {
  assert.deepEqual(positionInput.parse({ studentId: "7", week: "12" }), { studentId: 7, week: 12 });
  assert.equal(weekInput.safeParse(0).success, false);
  assert.equal(weekInput.safeParse(16).success, false);
  assert.equal(positionInput.safeParse({ studentId: 0, week: 1 }).success, false);
});

test("client creation accepts a goal and entry week together without breaking legacy input", () => {
  const base = { name: "Test client", username: "test.client", temporaryPassword: "Long-test-passphrase-42" };
  assert.equal(accountInput.safeParse(base).success, true);
  assert.equal(accountInput.safeParse({ ...base, goalId: "1", programWeek: "8" }).success, true);
  assert.equal(accountInput.safeParse({ ...base, goalId: "1" }).success, false);
  assert.equal(accountInput.safeParse({ ...base, goalId: "1", programWeek: "16" }).success, false);
});

test("goal-specific guidance is shown only when Fer supplied it", () => {
  assert.match(programContent(8, "Resistencia").goalFocus ?? "", /repeticiones/);
  assert.match(programContent(8, "Resistencia").goalWeekFocus ?? "", /menos tiempo/);
  assert.equal(programContent(8, "Fuerza/Potencia").goalFocus, null);
  assert.equal(programContent(8, "Fuerza/Potencia").goalWeekFocus, null);
});
