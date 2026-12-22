import assert from "node:assert/strict";
import test from "node:test";
import { addAssignmentExerciseInput, assignmentInput, copyAssignmentDayInput, exerciseInput } from "../src/modules/assignments/service";
import { weekInput } from "../src/modules/routines/repository";

test("assignment requires positive numeric identifiers", () => {
  assert.deepEqual(assignmentInput.parse({studentId:"1",templateId:"2"}), {studentId:1,templateId:2});
  assert.equal(assignmentInput.safeParse({studentId:"0",templateId:"2"}).success,false);
});

test("training week is constrained to the five-week mesocycle", () => {
  assert.equal(weekInput.parse("1"), 1);
  assert.equal(weekInput.parse("5"), 5);
  assert.equal(weekInput.safeParse("0").success, false);
  assert.equal(weekInput.safeParse("6").success, false);
});

test("exercise edit accepts optional fields but rejects empty names and invalid sets", () => {
  const valid = {id:"1",studentId:"2",name:"Press inclinado",sets:"",prescription:"8–12",weight:"",rpe:"",rest:"",comments:""};
  assert.equal(exerciseInput.safeParse(valid).success,true);
  assert.equal(exerciseInput.safeParse({...valid,name:" "}).success,false);
  assert.equal(exerciseInput.safeParse({...valid,sets:"0"}).success,false);
});

test("client-specific additions and day copies require bounded identifiers and weeks", () => {
  assert.equal(addAssignmentExerciseInput.safeParse({ studentId:"1", blockId:"2", catalogExerciseId:"3" }).success, true);
  assert.equal(addAssignmentExerciseInput.safeParse({ studentId:"1", blockId:"0", catalogExerciseId:"3" }).success, false);
  assert.deepEqual(copyAssignmentDayInput.parse({ studentId:"1", sourceDayId:"2", targetWeeks:["3","5"] }).targetWeeks, [3,5]);
  assert.equal(copyAssignmentDayInput.safeParse({ studentId:"1", sourceDayId:"2", targetWeeks:[] }).success, false);
  assert.equal(copyAssignmentDayInput.safeParse({ studentId:"1", sourceDayId:"2", targetWeeks:["6"] }).success, false);
});
