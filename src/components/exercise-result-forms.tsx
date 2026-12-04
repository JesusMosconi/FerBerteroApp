import { saveExerciseResultAction } from "@/app/actions";

type Result = { mode: string; weight: string | null; reps: number | null; rpe: string | null; rir: string | null; set_number: number | null; set_weight: string | null; set_reps: number | null; set_rpe: string | null; set_rir: string | null };

export function ExerciseResultForms({ studentId, dayId, exerciseId, week, day, performedOn, sets, results, finalized }: { studentId: number; dayId: number; exerciseId: number; week: number; day: number; performedOn: string; sets: number | null; results: Result[]; finalized: boolean }) {
  const first = results[0];
  const shared = <><input type="hidden" name="studentId" value={studentId} /><input type="hidden" name="dayId" value={dayId} /><input type="hidden" name="exerciseId" value={exerciseId} /><input type="hidden" name="week" value={week} /><input type="hidden" name="day" value={day} /><input type="hidden" name="performedOn" value={performedOn} /></>;
  return <section className="mt-4 border-t border-line pt-4">
    <h4 className="text-sm font-bold">Cargar datos</h4>
    <p className="mt-1 text-xs text-muted">Elegí una modalidad. Si cambiás de modalidad, los valores anteriores de este ejercicio se reemplazan.</p>
    {first && <p className="mt-2 text-xs text-accent-soft">{first.mode === "completed" ? "Completado sin valores" : first.mode === "representative" ? `Serie representativa: ${first.weight} kg · ${first.reps} rep · RPE ${first.rpe} · RIR ${first.rir}` : `Cargadas ${results.length} series`}</p>}
    {first?.mode === "per_set" && <ul className="mt-2 text-xs text-muted">{results.map(result => <li key={result.set_number}>Serie {result.set_number}: {result.set_weight} kg · {result.set_reps} rep · RPE {result.set_rpe} · RIR {result.set_rir}</li>)}</ul>}
    {finalized ? <p className="mt-3 text-xs text-muted">Este día ya se cerró.</p> : <>
      <form action={saveExerciseResultAction} className="mt-3">{shared}<input type="hidden" name="mode" value="completed" /><button type="submit" className="btn btn-secondary w-full text-xs">Marcar ejercicio completado sin datos</button></form>
      <form action={saveExerciseResultAction} className="mt-3 grid grid-cols-3 gap-2">{shared}<input type="hidden" name="mode" value="representative" /><p className="col-span-3 text-xs font-semibold">Serie más representativa</p><label className="text-xs">Peso (kg)<input className="field mt-1" name="weight" type="number" min="0" step="0.01" required /></label><label className="text-xs">Reps<input className="field mt-1" name="reps" type="number" min="1" required /></label><label className="text-xs">RPE<input className="field mt-1" name="rpe" type="number" min="1" max="10" step="0.5" required /></label><button type="submit" className="btn btn-primary col-span-3 text-xs">Guardar ejercicio</button></form>
      <form action={saveExerciseResultAction} className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{shared}<input type="hidden" name="mode" value="per_set" /><p className="col-span-2 text-xs font-semibold sm:col-span-4">Cargar una serie</p><label className="text-xs">Serie<input className="field mt-1" name="setNumber" type="number" min="1" max={sets ?? 100} required /></label><label className="text-xs">Peso (kg)<input className="field mt-1" name="weight" type="number" min="0" step="0.01" required /></label><label className="text-xs">Reps<input className="field mt-1" name="reps" type="number" min="1" required /></label><label className="text-xs">RPE<input className="field mt-1" name="rpe" type="number" min="1" max="10" step="0.5" required /></label><button type="submit" className="btn btn-secondary col-span-2 text-xs sm:col-span-4">Guardar serie</button></form>
    </>}
  </section>;
}
