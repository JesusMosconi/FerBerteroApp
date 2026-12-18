import assert from "node:assert/strict";
import test from "node:test";
import { pool } from "../src/db/client";
import { assignStudentGoal, getEffectiveGoalDefinition, listGoals } from "../src/modules/goals/service";
import { getStudentGoal } from "../src/modules/students/repository";

test("a student sees the assigned goal and optional personal definition", { skip: !process.env.FER_DB_TEST_URL }, async () => {
  process.env.DATABASE_URL = process.env.FER_DB_TEST_URL;
  const student = (await pool().query<{ id: number }>("INSERT INTO students(name) VALUES($1) RETURNING id", [`Goal test ${Date.now()}`])).rows[0];
  const goal = (await listGoals()).find(item => item.name === "Hipertrofia");
  assert.ok(goal);
  assert.equal(await getStudentGoal(student.id), null);
  await assignStudentGoal({ studentId: student.id, goalId: goal.id, definitionOverride: "" });
  assert.equal(getEffectiveGoalDefinition((await getStudentGoal(student.id))!), goal.default_definition);
  await assignStudentGoal({ studentId: student.id, goalId: goal.id, definitionOverride: "Definición individual" });
  assert.equal(getEffectiveGoalDefinition((await getStudentGoal(student.id))!), "Definición individual");
  await assignStudentGoal({ studentId: student.id, goalId: goal.id, definitionOverride: "" });
  assert.equal(getEffectiveGoalDefinition((await getStudentGoal(student.id))!), goal.default_definition);
});
