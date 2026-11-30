import assert from "node:assert/strict";
import test from "node:test";
import { assignmentInput, exerciseInput } from "../src/modules/assignments/service";

test("assignment requires positive numeric identifiers", () => {
  assert.deepEqual(assignmentInput.parse({studentId:"1",templateId:"2"}), {studentId:1,templateId:2});
  assert.equal(assignmentInput.safeParse({studentId:"0",templateId:"2"}).success,false);
});

test("exercise edit accepts optional fields but rejects empty names and invalid sets", () => {
  const valid = {id:"1",studentId:"2",name:"Press inclinado",sets:"",prescription:"8–12",weight:"",rpe:"",rest:"",comments:""};
  assert.equal(exerciseInput.safeParse(valid).success,true);
  assert.equal(exerciseInput.safeParse({...valid,name:" "}).success,false);
  assert.equal(exerciseInput.safeParse({...valid,sets:"0"}).success,false);
});
