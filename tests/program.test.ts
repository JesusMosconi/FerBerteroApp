import assert from "node:assert/strict";
import test from "node:test";
import { accountInput } from "../src/modules/auth/service";
import { programContent } from "../src/modules/program/content";
import { advanceInput, advanceProgramWeek, editPositionInput, editProgramWeek, localWeek, mesocycleForWeek, positionInput, weekInput } from "../src/modules/program/service";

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
  assert.deepEqual(advanceInput.parse({ studentId: "7", expectedWeek: "5" }), { studentId: 7, expectedWeek: 5 });
  assert.equal(advanceInput.safeParse({ studentId: "7" }).success, false);
  assert.equal(editPositionInput.safeParse({ studentId: 7, expectedWeek: 5, week: 16 }).success, false);
});

test("coach edits preserve the entry boundary and reject a stale position", async () => {
  const originalUrl = process.env.DATABASE_URL;
  const globalPool = globalThis as unknown as { ferPool?: unknown };
  const originalPool = globalPool.ferPool;
  process.env.DATABASE_URL = "postgresql://unused/unused";
  globalPool.ferPool = { query: async (sql: string, args: unknown[]) => {
    assert.match(sql, /current_week=\$2 AND entry_week<=\$3/);
    assert.deepEqual(args, [7, 8, 9]);
    return { rowCount: 0 };
  } };
  try {
    assert.equal(await editProgramWeek({ studentId: 7, expectedWeek: 8, week: 9 }), false);
  } finally {
    globalPool.ferPool = originalPool;
    if (originalUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = originalUrl;
  }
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

test("a retried client advance snapshots unfinished days only once", async () => {
  const originalUrl = process.env.DATABASE_URL;
  const globalPool = globalThis as unknown as { ferPool?: unknown };
  const originalPool = globalPool.ferPool;
  const calls: unknown[][] = [];
  process.env.DATABASE_URL = "postgresql://unused/unused";
  globalPool.ferPool = { connect: async () => ({
    query: async (sql: string, args?: unknown[]) => {
      calls.push([sql, args]);
      if (sql.includes("SELECT current_week")) return { rows: [{ current_week: calls.filter(([statement]) => String(statement).includes("SELECT current_week")).length === 1 ? 5 : 6 }] };
      if (sql.includes("FROM assignments")) return { rows: [{ id: 31 }] };
      if (sql.includes("FROM assignment_days")) return { rows: [{ weekday: 1, title: "Lower body", completed: true }, { weekday: 3, title: "Upper body", completed: false }] };
      return { rowCount: 1, rows: [] };
    }, release: () => {},
  }) };
  try {
    assert.equal(await advanceProgramWeek({ studentId: 7, expectedWeek: 5 }), true);
    assert.equal(await advanceProgramWeek({ studentId: 7, expectedWeek: 5 }), false);
    assert.deepEqual(calls.filter(([sql]) => String(sql).includes("INSERT INTO weekly_day_outcomes")).map(([, args]) => args),
      [[7, 5, 1, "Lower body", true], [7, 5, 3, "Upper body", false]]);
    assert.equal(calls.filter(([sql]) => String(sql).includes("INSERT INTO weekly_closures")).length, 1);
    assert.deepEqual(calls.find(([sql]) => String(sql).includes("INSERT INTO weekly_closures"))?.[1], [7, 5, 31]);
    assert.equal(calls.filter(([sql]) => String(sql).includes("COMMIT")).length, 1);
    assert.equal(calls.filter(([sql]) => String(sql).includes("ROLLBACK")).length, 1);
  } finally {
    globalPool.ferPool = originalPool;
    if (originalUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = originalUrl;
  }
});
