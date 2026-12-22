import assert from "node:assert/strict";
import test from "node:test";
import { isActivationBlock } from "../src/modules/tracking/activation";
import { exerciseRecords, groupPerformance, performanceMetrics, weeklyPerformance } from "../src/modules/tracking/progress";
import { suggestedSetNumber } from "../src/modules/tracking/sets";

const entries = [
  { performed_on: "2026-12-07", assignment_day_id: 1, week_number: 1, weekday: 1, day_title: "Day A", exercise_id: 8, exercise_name: "Press", mode: "per_set", set_number: 1, weight: "60", reps: 8, rpe: "8", rir: "2" },
  { performed_on: "2026-12-07", assignment_day_id: 1, week_number: 1, weekday: 1, day_title: "Day A", exercise_id: 8, exercise_name: "Press", mode: "per_set", set_number: 2, weight: "65", reps: 6, rpe: "9", rir: "1" },
  { performed_on: "2026-12-08", assignment_day_id: 2, week_number: 1, weekday: 2, day_title: "Day B", exercise_id: 9, exercise_name: "Squat", mode: "representative", set_number: null, weight: "100", reps: 5, rpe: "8", rir: "2" },
];

test("activation block identification is independent of case and surrounding space", () => {
  assert.equal(isActivationBlock(" Activación "), true);
  assert.equal(isActivationBlock("Main work"), false);
});

test("next set is unavailable after all prescribed sets are recorded", () => {
  assert.equal(suggestedSetNumber([1, 2, 3], 3), null);
  assert.equal(suggestedSetNumber([1, 2], 3), 3);
  assert.equal(suggestedSetNumber([], 3), 1);
});

test("performance groups sets under their day and exercise", () => {
  const groups = groupPerformance(entries);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].exercises.length, 1);
  assert.deepEqual(groups[0].exercises[0].entries.map(entry => entry.set_number), [1, 2]);
});

test("volume excludes representative sets and weekly RPE uses recorded values", () => {
  assert.equal(performanceMetrics(entries).volume, 60 * 8 + 65 * 6);
  const weeks = weeklyPerformance(entries);
  assert.equal(weeks[0].week, "2026-12-07");
  assert.equal(weeks[0].volume, 870);
  assert.equal(weeks[0].rpeSum / weeks[0].rpeCount, 25 / 3);
  assert.equal(exerciseRecords(entries).find(record => record.name === "Press")?.weight, 65);
});

test("records combine weekly copies of the same named exercise", () => {
  const weeklyCopy = { ...entries[0], assignment_day_id: 11, week_number: 2, exercise_id: 18, weight: "70" };
  const records = exerciseRecords([...entries, weeklyCopy]);
  assert.equal(records.filter(record => record.name === "Press").length, 1);
  assert.equal(records.find(record => record.name === "Press")?.weight, 70);
});
