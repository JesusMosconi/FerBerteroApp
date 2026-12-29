import { getStudentProgress } from "@/modules/tracking/service";
import { exerciseRecords, groupPerformance, performanceMetrics, weeklyPerformance } from "@/modules/tracking/progress";
import { weekdayNames } from "@/modules/routines/repository";
import { getWeeklyOutcomes } from "@/modules/program/service";

export async function ProgressView({ studentId, assignmentId, role }: { studentId: number; assignmentId: number; role: "student" | "coach" }) {
  const progress = await getStudentProgress(studentId, assignmentId);
  const weeklyOutcomes = await getWeeklyOutcomes(studentId, assignmentId);
  const metrics = performanceMetrics(progress.performance);
  const weeks = weeklyPerformance(progress.performance).reverse();
  const records = exerciseRecords(progress.performance);
  const coachHistory = role === "coach" ? groupPerformance(progress.performance) : [];
  const adherence = progress.plannedDays ? Math.round(100 * progress.closedDays / progress.plannedDays) : 0;
  const maxVolume = Math.max(...weeks.map(week => week.volume), 0);

  return <div className="mt-6 space-y-4">
    <section className="grid gap-4 md:grid-cols-3" aria-label="Resumen del progreso">
      <article className="progress-tile progress-tile-light"><p className="progress-eyebrow">Adherencia del mesociclo</p><div className="mt-4 flex items-center gap-4"><div className="progress-ring" style={{ background: `conic-gradient(#ff6b00 ${adherence}%, #e5e5e5 0)` }}><span>{adherence}%</span></div><p className="text-sm font-semibold">{progress.closedDays} de {progress.plannedDays} días planificados finalizados</p></div></article>
      <article className="progress-tile"><p className="progress-eyebrow">{role === "student" ? "Volumen registrado" : "Sesiones con detalle"}</p><p className="mt-5 text-3xl font-black">{role === "student" ? `${Math.round(metrics.volume)} kg` : progress.detailedSessions}</p><p className="mt-2 text-xs text-muted">{role === "student" ? "Solo series individuales con peso y repeticiones" : "Sesiones con al menos un ejercicio registrado"}</p></article>
      <article className="progress-tile progress-tile-light"><p className="progress-eyebrow">{role === "student" ? "RPE promedio" : "Sesiones sin detalle"}</p><p className="mt-5 text-3xl font-black">{role === "student" ? metrics.averageRpe?.toFixed(1) ?? "—" : progress.withoutDetail}</p><p className="mt-2 text-xs">{role === "student" ? "Solo registros con valores cargados" : "Finalizadas sin ejercicios registrados"}</p></article>
    </section>
    {role === "student" ? <section className="grid gap-4 md:grid-cols-2">
      <article className="progress-tile"><h2 className="progress-eyebrow">Volumen semanal registrado</h2>{weeks.length && maxVolume > 0 ? <div className="mt-5 flex min-h-40 items-end gap-2 overflow-x-auto" aria-label="Volumen por semana">{weeks.map(week => <div key={week.week} className="flex min-w-10 flex-1 flex-col items-center gap-2"><span className="text-xs font-bold">{Math.round(week.volume)}</span><div className="w-full rounded-t-md bg-accent" style={{ height: `${Math.max(8, week.volume / maxVolume * 110)}px` }} /><span className="text-center text-[10px] text-muted">{week.week.slice(5)}</span></div>)}</div> : <p className="mt-5 text-sm text-muted">Aún no hay series individuales con valores.</p>}<p className="mt-3 text-xs text-muted">Peso × repeticiones de series individuales; no incluye series representativas.</p></article>
      <article className="progress-tile progress-tile-light"><h2 className="progress-eyebrow">Récords registrados</h2>{records.length ? <ul className="mt-4 space-y-2">{records.map(record => <li key={record.id} className="rounded-xl bg-black p-3 text-white"><strong className="block text-sm">{record.name}</strong><span className="text-xs text-orange-400">{record.weight} kg{record.estimatedOneRm ? ` · 1RM estimado ${record.estimatedOneRm.toFixed(1)} kg` : ""}</span></li>)}</ul> : <p className="mt-5 text-sm">Aún no hay récords con valores.</p>}<p className="mt-3 text-xs">El 1RM se estima solo con registros de hasta 10 repeticiones; no es un máximo probado.</p></article>
    </section> : <section className="progress-tile"><h2 className="progress-eyebrow">Contexto para planificar</h2><p className="mt-4 text-sm">{progress.modeCounts.per_set ?? 0} ejercicios por serie · {progress.modeCounts.representative ?? 0} con serie representativa · {progress.modeCounts.completed ?? 0} completados sin valores.</p><p className="mt-2 text-xs text-muted">Los registros sin valores cuentan para seguimiento, no para métricas de rendimiento.</p></section>}
    {role === "coach" && <details className="progress-tile group">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
        <span>Rendimiento registrado</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0 group-open:rotate-180"><path d="m6 9 6 6 6-6" /></svg>
      </summary>
      {coachHistory.length ? <div className="mt-3 space-y-3">
        {coachHistory.map(day => <article key={day.key} className="min-w-0 rounded-xl border border-line p-3">
          <h3 className="text-sm font-bold">Semana {day.week} · {weekdayNames[day.weekday]} · {day.date}</h3>
          <p className="break-words text-xs text-muted">{day.title}</p>
          <ul className="mt-3 space-y-3">
            {day.exercises.map(exercise => <li key={exercise.id}>
              <p className="break-words text-sm font-semibold">{exercise.name}</p>
              <ul className="mt-1 space-y-1 text-xs text-muted">
                {exercise.entries.map((entry, index) => <li key={index}>
                  {entry.mode === "per_set" ? 'Serie ' + entry.set_number : "Serie representativa"}: {entry.weight} kg · {entry.reps} rep · RPE {entry.rpe} · RIR {entry.rir}
                </li>)}
              </ul>
            </li>)}
          </ul>
        </article>)}
      </div> : <p className="mt-3 text-sm text-muted">Todavía no hay series con valores registrados.</p>}
    </details>}
    {weeklyOutcomes.length > 0 && <section className="progress-tile"><h2 className="progress-eyebrow">Semanas cerradas</h2><ul className="mt-4 grid gap-2 sm:grid-cols-2">{weeklyOutcomes.map(day => <li key={`${day.global_week}-${day.weekday}`} className="rounded-xl border border-line p-3 text-sm"><strong>Semana {day.global_week} · {weekdayNames[day.weekday]}</strong><span className="mt-1 block text-xs text-muted">{day.title} · {day.completed ? "realizado" : "no realizado"}</span></li>)}</ul></section>}
    <section className="progress-tile"><h2 className="progress-eyebrow">{role === "student" ? "Calendario de entrenos" : "Últimos entrenos"}</h2>{progress.currentSessions.length ? <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{progress.currentSessions.map((session, index) => <li key={`${session.assignment_day_id}-${session.performed_on}-${index}`} className={`progress-session ${session.finalized_at ? "progress-session-done" : ""}`}><strong className="block text-sm">Semana {session.week_number} · {weekdayNames[session.weekday]}</strong><span className="mt-1 block text-xs">{session.performed_on} · {session.finalized_at ? "finalizado" : "en curso"}</span><span className="mt-1 block text-xs">{session.done_count}/{session.total_count} ejercicios registrados</span></li>)}</ul> : <p className="mt-4 text-sm text-muted">Todavía no hay sesiones registradas.</p>}</section>
  </div>;
}
