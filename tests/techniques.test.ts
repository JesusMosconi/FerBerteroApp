import assert from "node:assert/strict";
import test from "node:test";
import { techniqueInput, techniquePairInput, techniqueSeed } from "../src/modules/techniques/service";

test("technique catalog seeds the eleven agreed names with concise safe explanations", () => {
  assert.equal(techniqueSeed.length, 11);
  assert.deepEqual(techniqueSeed.map(item => item.name), [
    "Isométricos", "Tempo 3-1-1", "Serie extendida", "Superserie agonista/antagonista", "Rest-Pause", "Dropset", "Cluster sets", "Contrast Training", "Excéntricas sobrecargadas", "Circuito metabólico", "Descarga activa",
  ]);
  for (const technique of techniqueSeed) {
    assert.ok(technique.simple.length <= 180);
    assert.ok(technique.technical.length <= 360);
    assert.ok(technique.example.length <= 180);
    assert.doesNotMatch(`${technique.simple} ${technique.technical} ${technique.example}`, /maximum hypertrophy|quema de grasa|50.?60.?%|fallo técnico/i);
  }
});

test("technique forms validate bounded explanations and reciprocal pairing inputs", () => {
  const valid = { name: "Tempo 3-1-1", simple: "Controla el ritmo", technical: "Se indica la duración de cada fase", example: "3 s bajar, 1 s pausa, 1 s subir" };
  assert.equal(techniqueInput.safeParse(valid).success, true);
  assert.equal(techniqueInput.safeParse({ ...valid, name: " " }).success, false);
  assert.equal(techniquePairInput.safeParse({ exerciseId: "1", partnerExerciseId: "2" }).success, true);
  assert.equal(techniquePairInput.safeParse({ exerciseId: "1", partnerExerciseId: "1" }).success, false);
});
