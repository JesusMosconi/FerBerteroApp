import assert from "node:assert/strict";
import test from "node:test";
import { catalogExerciseInput } from "../src/modules/exercises/service";
import { templateInput, templateDayInput, templateBlockInput, templateExerciseInput } from "../src/modules/routines/service";

test("catalog exercise requires a name and work type, with bounded descriptive fields", () => {
  const input = { name: "Press inclinado", workTypeId: "1", description: "Pecho", instructions: "Controlar el descenso" };
  assert.equal(catalogExerciseInput.safeParse(input).success, true);
  assert.equal(catalogExerciseInput.safeParse({ ...input, name: " " }).success, false);
  assert.equal(catalogExerciseInput.safeParse({ ...input, workTypeId: "0" }).success, false);
  assert.equal(catalogExerciseInput.safeParse({ ...input, instructions: "x".repeat(2001) }).success, false);
});

test("template composition validates weekdays, block names, and prescriptions", () => {
  assert.equal(templateInput.safeParse({ name: "Plan A" }).success, true);
  assert.equal(templateDayInput.safeParse({ templateId: "1", weekday: "1", title: "Empuje" }).success, true);
  assert.equal(templateDayInput.safeParse({ templateId: "1", weekday: "6", title: "Sábado" }).success, true);
  assert.equal(templateDayInput.safeParse({ templateId: "1", weekday: "7", title: "Domingo" }).success, true);
  assert.equal(templateDayInput.safeParse({ templateId: "1", weekday: "8", title: "Extra" }).success, false);
  assert.equal(templateBlockInput.safeParse({ dayId: "1", name: "Trabajo principal" }).success, true);
  assert.equal(templateExerciseInput.safeParse({ blockId: "1", catalogExerciseId: "2", sets: "4", prescription: "8–12", weight: "", rpe: "", rest: "90 s", comments: "" }).success, true);
  assert.equal(templateExerciseInput.safeParse({ blockId: "1", catalogExerciseId: "2", sets: "0", prescription: "8–12", weight: "", rpe: "", rest: "", comments: "" }).success, false);
});
