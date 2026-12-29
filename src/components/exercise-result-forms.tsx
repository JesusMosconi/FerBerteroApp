"use client";

import { PendingButton } from "@/components/pending-button";
import { useState } from "react";
import { saveExerciseResultAction } from "@/app/actions";
import { RestTimer } from "@/components/rest-timer";
import { suggestedSetNumber } from "@/modules/tracking/sets";

type Result = { mode: string; weight: string | null; reps: number | null; rpe: string | null; rir: string | null; set_number: number | null; set_weight: string | null; set_reps: number | null; set_rpe: string | null; set_rir: string | null };
type Technique = { name: string; simple: string | null; technical: string | null; example: string | null; partner: string | null };

export function ExerciseResultForms({ studentId, dayId, exerciseId, week, day, performedOn, sets, restSeconds, results, finalized, technique }: { studentId: number; dayId: number; exerciseId: number; week: number; day: number; performedOn: string; sets: number | null; restSeconds: number | null; results: Result[]; finalized: boolean; technique: Technique | null }) {
  const [rpe, setRpe] = useState(Number(results.at(-1)?.set_rpe ?? results[0]?.rpe ?? 8));
  const first = results[0];
  const nextSet = first?.mode === "per_set" ? suggestedSetNumber(results.map(result => result.set_number ?? 0), sets) : 1;
  const techniqueDetails = technique && <details className="technique-details"><summary>{technique.name}</summary><div className="mt-3 space-y-2 text-xs leading-relaxed"><p><strong>Simple:</strong> {technique.simple}</p><p><strong>Técnico:</strong> {technique.technical}</p><p><strong>Ejemplo:</strong> {technique.example}</p>{technique.partner && <p><strong>Ejercicio asociado:</strong> {technique.partner}</p>}</div></details>;
  return <section className="mt-4 border-t border-line pt-4">
    <h4 className="text-sm font-bold">Registrar ejercicio</h4>
    <div className="mt-3"><RestTimer seconds={restSeconds ?? 90} /></div>
    {first && <p className="mt-2 text-xs text-accent-soft">{first.mode === "completed" ? "Completado sin valores" : first.mode === "representative" ? `Serie representativa: ${first.weight} kg · ${first.reps} rep · RPE ${first.rpe} · RIR ${first.rir}` : `${results.length} series guardadas`}</p>}
    {first?.mode === "per_set" && <ol className="mt-2 space-y-1 text-xs text-muted">{results.map(result => <li key={result.set_number}>Serie {result.set_number}: {result.set_weight} kg · {result.set_reps} rep · RPE {result.set_rpe} · RIR {result.set_rir}</li>)}</ol>}
    {finalized ? <div className="mt-3 space-y-3"><p className="text-xs text-muted">Día finalizado · registro de solo lectura</p>{techniqueDetails}</div> : <form action={saveExerciseResultAction} className="mt-4 space-y-4">
      <input type="hidden" name="studentId" value={studentId} /><input type="hidden" name="dayId" value={dayId} /><input type="hidden" name="exerciseId" value={exerciseId} /><input type="hidden" name="week" value={week} /><input type="hidden" name="day" value={day} /><input type="hidden" name="performedOn" value={performedOn} />
      <div className="training-metrics grid grid-cols-3 gap-2">
        <label className="min-w-0 text-[10px] font-black uppercase tracking-wider">Peso<input className="field mt-1" name="weight" type="number" min="0" step="0.01" defaultValue={first?.mode === "per_set" ? results.at(-1)?.set_weight ?? "" : first?.weight ?? ""} required /></label>
        <label className="min-w-0 text-[10px] font-black uppercase tracking-wider">Reps<input className="field mt-1" name="reps" type="number" min="1" defaultValue={first?.mode === "per_set" ? results.at(-1)?.set_reps ?? "" : first?.reps ?? ""} required /></label>
        <div className="min-w-0 text-[10px] font-black uppercase tracking-wider">RPE → RIR<div className="rpe-badge mt-1"><span>RPE {rpe}</span><span>{10 - rpe} RIR</span></div></div>
      </div>
      <div className="rpe-slider"><label className="block text-[10px] font-black uppercase tracking-wider">RPE slider 6–10<input className="mt-2 w-full accent-orange-500" name="rpe" type="range" min="6" max="10" step="0.5" value={rpe} onChange={event => setRpe(Number(event.target.value))} /></label><div className="mt-1 flex justify-between gap-2 text-[10px] font-semibold text-muted"><span>6 Muy fácil</span><span>8 Duro controlado</span><span>10 Fallo</span></div></div>
      {techniqueDetails}
      <div className="training-actions grid grid-cols-2 gap-2"><PendingButton  name="mode" value="per_set" disabled={nextSet === null} className="btn btn-primary training-action-button">{nextSet === null ? "Series completas" : `GUARDAR SERIE ${nextSet}`}</PendingButton><PendingButton  name="mode" value="representative" formNoValidate className="btn btn-secondary training-action-button">GUARDAR SERIE REPRESENTATIVA</PendingButton><PendingButton  name="mode" value="completed" formNoValidate className="btn btn-secondary training-action-button">COMPLETAR SIN DATOS</PendingButton></div>
      <p className="text-xs text-muted">Cambiar de modalidad reemplaza los valores anteriores de este ejercicio.</p>
    </form>}
  </section>;
}
