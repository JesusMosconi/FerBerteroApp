import assert from "node:assert/strict";
import test from "node:test";
import { defaultGoals, goalAssignmentInput, getEffectiveGoalDefinition } from "../src/modules/goals/service";

test("the goal catalog exposes the five approved defaults", () => {
  assert.deepEqual(defaultGoals.map(goal => goal.name), ["Hipertrofia", "Bajar de peso", "Definir/Tonificar", "Fuerza/Potencia", "Resistencia"]);
  assert.ok(defaultGoals.every(goal => goal.definition.trim().length > 0));
});

test("goal assignment accepts an optional per-student definition override", () => {
  const assignment = { studentId: "4", goalId: "2", definitionOverride: " Enfoque personalizado " };
  assert.equal(goalAssignmentInput.parse(assignment).definitionOverride, "Enfoque personalizado");
  assert.equal(goalAssignmentInput.safeParse({ ...assignment, studentId: "0" }).success, false);
  assert.equal(goalAssignmentInput.safeParse({ ...assignment, definitionOverride: "x".repeat(1001) }).success, false);
});

test("effective goal definition prefers a non-empty student override", () => {
  assert.equal(getEffectiveGoalDefinition({ default_definition: "Default", definition_override: "Personal" }), "Personal");
  assert.equal(getEffectiveGoalDefinition({ default_definition: "Default", definition_override: null }), "Default");
});
