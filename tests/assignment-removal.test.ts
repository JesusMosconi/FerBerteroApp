import assert from "node:assert/strict";
import test from "node:test";
import { removeAssignmentExercise, removeAssignmentExerciseInput } from "../src/modules/assignments/service";

test("assignment removal validates student and exercise identifiers", () => {
  assert.equal(removeAssignmentExerciseInput.safeParse({ studentId: 0, exerciseId: 3 }).success, false);
  assert.equal(removeAssignmentExerciseInput.safeParse({ studentId: 7, exerciseId: 0 }).success, false);
});

test("assignment removal does not delete a completed day", async () => {
  const originalUrl = process.env.DATABASE_URL;
  const globalPool = globalThis as unknown as { ferPool?: unknown };
  const originalPool = globalPool.ferPool;
  const queries: string[] = [];
  process.env.DATABASE_URL = "postgresql://unused/unused";
  globalPool.ferPool = { connect: async () => ({
    query: async (sql: string) => {
      queries.push(sql);
      if (sql.includes("FROM assignment_exercises")) return { rowCount: 1, rows: [{ day_id: 12 }] };
      if (sql.includes("FROM completions")) return { rowCount: 1, rows: [{ id: 22 }] };
      return { rowCount: 0, rows: [] };
    },
    release: () => {},
  }) };
  try {
    await assert.rejects(removeAssignmentExercise({ studentId: 7, exerciseId: 3 }), /training records/);
    assert.equal(queries.some(sql => sql.startsWith("DELETE FROM assignment_exercises")), false);
    assert.equal(queries.at(-1), "ROLLBACK");
  } finally {
    globalPool.ferPool = originalPool;
    if (originalUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = originalUrl;
  }
});

test("assignment removal changes only an unstarted client copy", async () => {
  const originalUrl = process.env.DATABASE_URL;
  const globalPool = globalThis as unknown as { ferPool?: unknown };
  const originalPool = globalPool.ferPool;
  const queries: string[] = [];
  process.env.DATABASE_URL = "postgresql://unused/unused";
  globalPool.ferPool = { connect: async () => ({
    query: async (sql: string) => {
      queries.push(sql);
      if (sql.includes("FROM assignment_exercises e")) return { rowCount: 1, rows: [{ day_id: 12, block_id: 13 }] };
      if (sql.includes("FROM completions")) return { rowCount: 0, rows: [] };
      return { rowCount: 1, rows: [] };
    },
    release: () => {},
  }) };
  try {
    await removeAssignmentExercise({ studentId: 7, exerciseId: 3 });
    assert.equal(queries.some(sql => sql.includes("template_exercises")), false);
    assert.equal(queries.some(sql => sql.startsWith("UPDATE assignment_exercises SET technique_id=NULL")), true);
    assert.equal(queries.some(sql => sql.startsWith("DELETE FROM assignment_exercises WHERE id=$1 AND block_id=$2")), true);
    assert.equal(queries.at(-1), "COMMIT");
  } finally {
    globalPool.ferPool = originalPool;
    if (originalUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = originalUrl;
  }
});
