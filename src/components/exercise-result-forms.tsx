"use client";

import { useState } from "react";
import { saveExerciseResultAction } from "@/app/actions";
import { RestTimer } from "@/components/rest-timer";
import { suggestedSetNumber } from "@/modules/tracking/sets";

type Result = { mode: string; weight: string | null; reps: number | null; rpe: string | null; rir: string | null; set_number: number | null; set_weight: string | null; set_reps: number | null; set_rpe: string | null; set_rir: string | null };

export function ExerciseResultForms({ studentId, dayId, exerciseId, week, day, performedOn, sets, restSeconds, results, finalized }: { studentId: number; dayId: number; exerciseId: number; week: number; day: number; performedOn: string; sets: number | null; restSeconds: number | null; results: Result[]; finalized: boolean }) {
  const [rpe, setRpe] = useState(Number(results.at(-1)?.set_rpe ?? results[0]?.rpe ?? 8));
  const first = results[0];
  const nextSet = first?.mode === "per_set" ? suggestedSetNumber(results.map(result => result.set_number ?? 0), sets) : 1;
  return <section className="mt-4 border-t border-line pt-4">
    <h4 className="text-sm font-bold">Registrar ejercicio</h4>
    {first && <p className="mt-2 text-xs text-accent-soft">{first.mode === "completed" ? "Completado sin valores" : first.mode === "representative" ? `Serie representativa: ${first.weight} kg · ${first.reps} rep · RPE ${first.rpe} · RIR ${first.rir}` : `${results.length} series guardadas`}</p>}
    {first?.mode === "per_set" && <ol className="mt-2 space-y-1 text-xs text-muted">{results.map(result => <li key={result.set_number}>Serie {result.set_number}: {result.set_weight} kg · {result.set_reps} rep · RPE {result.set_rpe} · RIR {result.set_rir}</li>)}</ol>}
    {finalized ? <p className="mt-3 text-xs text-muted">Día finalizado · registro de solo lectura</p> : <form action={saveExerciseResultAction} className="mt-4 space-y-4">
      <input type="hidden" name="studentId" value={studentId} /><input type="hidden" name="dayId" value={dayId} /><input type="hidden" name="exerciseId" value={exerciseId} /><input type="hidden" name="week" value={week} /><input type="hidden" name="day" value={day} /><input type="hidden" name="performedOn" value={performedOn} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <label className="text-xs font-semibold">Serie<input className="field mt-1" name="setNumber" type="number" min="1" max={sets ?? 100} defaultValue={nextSet} required /></label>
        <label className="text-xs font-semibold">Peso (kg)<input className="field mt-1" name="weight" type="number" min="0" step="0.01" defaultValue={first?.mode === "per_set" ? results.at(-1)?.set_weight ?? "" : first?.weight ?? ""} required /></label>
        <label className="text-xs font-semibold">Repeticiones<input className="field mt-1" name="reps" type="number" min="1" defaultValue={first?.mode === "per_set" ? results.at(-1)?.set_reps ?? "" : first?.reps ?? ""} required /></label>
      </div>
      <div className="rounded-2xl bg-panel-raised p-3"><div className="flex justify-between text-sm font-bold"><span>RPE {rpe}</span><span>{10 - rpe} RIR</span></div><label className="mt-2 block text-xs text-muted">Esfuerzo percibido<input className="mt-2 w-full accent-orange-500" name="rpe" type="range" min="1" max="10" step="0.5" value={rpe} onChange={event => setRpe(Number(event.target.value))} /></label></div>
      {restSeconds && <RestTimer seconds={restSeconds} />}
      <div className="grid gap-2 sm:grid-cols-2"><button type="submit" name="mode" value="per_set" className="btn btn-primary text-xs">Guardar serie</button><button type="submit" name="mode" value="representative" formNoValidate className="btn btn-secondary text-xs">Guardar serie representativa</button><button type="submit" name="mode" value="completed" formNoValidate className="btn btn-secondary text-xs sm:col-span-2">Marcar como completado sin datos</button></div>
      <p className="text-xs text-muted">Cambiar de modalidad reemplaza los valores anteriores de este ejercicio.</p>
    </form>}
  </section>;
}
