import assert from "node:assert/strict";
import test from "node:test";
import { pool } from "../src/db/client";
import { createCatalogExercise, updateCatalogExercise, listWorkTypes } from "../src/modules/exercises/service";
import { createTemplate, addTemplateDay, addTemplateBlock, addTemplateExercise, updateTemplateExercise, removeTemplateExercise, listTemplateDays } from "../src/modules/routines/service";
import { assignTemplate, getStudentAssignment, updateExercise } from "../src/modules/assignments/service";
import { getAssignmentDays } from "../src/modules/routines/repository";
import { completeDay } from "../src/modules/tracking/service";

test("catalog and template edits preserve assignment snapshots", { skip: !process.env.FER_DB_TEST_URL }, async () => {
  process.env.DATABASE_URL = process.env.FER_DB_TEST_URL;
  await pool().query("DELETE FROM assignments");
  const students = (await pool().query<{ id: number }>("SELECT id FROM students ORDER BY id LIMIT 2")).rows;
  assert.equal(students.length, 2);
  const type = (await listWorkTypes()).find(item => item.slug === "strength");
  assert.ok(type);

  const catalogId = await createCatalogExercise({ name: `Integration press ${Date.now()}`, workTypeId: type.id, description: "Original description", instructions: "Original instructions" });
  const templateId = await createTemplate({ name: `Integration template ${Date.now()}` });
  await assert.rejects(assignTemplate({ studentId: students[0].id, templateId }));
  assert.equal(await getStudentAssignment(students[0].id), null);
  const dayId = await addTemplateDay({ templateId, weekday: 1, title: "Monday" });
  const blockId = await addTemplateBlock({ dayId, name: "Main work" });
  const exerciseId = await addTemplateExercise({ blockId, catalogExerciseId: catalogId, sets: "4", prescription: "8–12", weight: "", rpe: "", rest: "90 s", comments: "" });
  await assignTemplate({ studentId: students[0].id, templateId });

  await updateCatalogExercise(catalogId, { name: `Integration press ${Date.now()}`, workTypeId: type.id, description: "Changed description", instructions: "Changed instructions" });
  const templateDays = await listTemplateDays(templateId);
  assert.equal(templateDays[0].blocks[0].exercises[0].instructions, "Original instructions");
  await updateTemplateExercise({ exerciseId, sets: "3", prescription: "6–8", weight: "", rpe: "", rest: "120 s", comments: "" });
  await assignTemplate({ studentId: students[1].id, templateId });

  const first = await getStudentAssignment(students[0].id);
  const second = await getStudentAssignment(students[1].id);
  assert.ok(first && second);
  const firstDays = await getAssignmentDays(first.id);
  const secondDays = await getAssignmentDays(second.id);
  const firstExercise = firstDays[0].blocks[0].exercises[0];
  const secondExercise = secondDays[0].blocks[0].exercises[0];
  const firstWeekThree = (await getAssignmentDays(first.id, 3))[0].blocks[0].exercises[0];
  assert.equal((await getAssignmentDays(first.id, 5))[0].blocks[0].exercises[0].name, firstExercise.name);
  await updateExercise({ id: firstWeekThree.id, studentId: students[0].id, name: "Week three press", sets: "4", prescription: "8–12", weight: "", rpe: "", rest: "120 s", comments: "" });
  assert.equal((await getAssignmentDays(first.id, 3))[0].blocks[0].exercises[0].name, "Week three press");
  assert.equal((await getAssignmentDays(first.id, 2))[0].blocks[0].exercises[0].name, firstExercise.name);
  assert.notEqual(firstWeekThree.id, firstExercise.id);
  assert.equal(firstExercise.prescription, "8–12");
  assert.equal(secondExercise.prescription, "6–8");
  assert.equal(firstExercise.description, "Original description");
  assert.equal(secondExercise.instructions, "Original instructions");

  await updateExercise({ id: firstExercise.id, studentId: students[0].id, name: "Personalized press", sets: "4", prescription: "8–12", weight: "", rpe: "", rest: "90 s", comments: "", description: "Original description", instructions: "Personalized instructions" });
  await removeTemplateExercise(exerciseId);
  const afterFirst = await getAssignmentDays(first.id);
  const afterSecond = await getAssignmentDays(second.id);
  assert.equal(afterFirst[0].blocks[0].exercises[0].instructions, "Personalized instructions");
  assert.equal(afterSecond[0].blocks[0].exercises[0].instructions, "Original instructions");
  assert.equal((await listTemplateDays(templateId))[0].blocks[0].exercises.length, 0);
  assert.equal(await completeDay({ studentId: students[0].id, dayId: firstDays[0].id }), true);
  await assert.rejects(updateExercise({ id: firstExercise.id, studentId: students[0].id, name: "Retroactive edit", sets: "4", prescription: "8–12", weight: "", rpe: "", rest: "", comments: "" }));
  assert.equal((await getAssignmentDays(first.id, 1))[0].blocks[0].exercises[0].name, "Personalized press");
  await pool().end();
});
