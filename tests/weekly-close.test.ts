import assert from "node:assert/strict";
import test from "node:test";
import { completeDay, saveExerciseResult } from "../src/modules/tracking/service";

test("a closed week rejects late day completion and exercise edits without writing", async () => {
  const originalUrl = process.env.DATABASE_URL;
  const globalPool = globalThis as unknown as { ferPool?: unknown };
  const originalPool = globalPool.ferPool;
  const statements: string[] = [];
  process.env.DATABASE_URL = "postgresql://unused/unused";
  globalPool.ferPool = { connect: async () => ({
    query: async (sql: string) => {
      statements.push(sql);
      if (sql.includes("AS closed")) return { rowCount: 1, rows: [{ closed: true }] };
      return { rowCount: 1, rows: [] };
    }, release: () => {},
  }) };
  try {
    await assert.rejects(completeDay({ studentId: 7, dayId: 31, performedOn: "2026-12-29" }), /already closed/);
    await assert.rejects(saveExerciseResult({ studentId: 7, dayId: 31, exerciseId: 55, performedOn: "2026-12-29", mode: "completed" }), /already closed/);
    assert.equal(statements.filter(sql => sql.includes("INSERT INTO completions")).length, 0);
    assert.equal(statements.filter(sql => sql.includes("INSERT INTO exercise_results")).length, 0);
    assert.equal(statements.filter(sql => sql === "ROLLBACK").length, 2);
  } finally {
    globalPool.ferPool = originalPool;
    if (originalUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = originalUrl;
  }
});
