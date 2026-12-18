import Link from "next/link";
import { clientInitials } from "@/modules/students/dashboard";
import { getStudentProgress } from "@/modules/tracking/service";
import { groupPerformance, performanceMetrics } from "@/modules/tracking/progress";
import { weekdayNames } from "@/modules/routines/repository";

export async function CoachClientOverview({ student, assignmentId, goalName }: { student: { id: number; name: string }; assignmentId: number | null; goalName: string | null }) {
  const progress = assignmentId ? await getStudentProgress(student.id, assignmentId) : null;
  const metrics = progress ? performanceMetrics(progress.performance) : null;
  const logs = progress ? groupPerformance(progress.performance).slice(0, 4) : [];
  const adherence = progress?.plannedDays ? Math.round(100 * progress.closedDays / progress.plannedDays) : 0;

  return <section className="coach-overview rounded-3xl p-5 sm:p-6">
    <div className="flex items-center gap-3"><span aria-hidden="true" className="coach-avatar bg-black text-white">{clientInitials(student.name)}</span><div className="min-w-0"><h2 className="text-lg font-black">{student.name} — Detalle</h2><p className="text-xs text-gray-600">{goalName ? `Objetivo: ${goalName}` : "Objetivo sin definir"}</p></div></div>
    <div className="mt-4 flex flex-wrap gap-2"><Link href={`/fer?student=${student.id}&edit=1`} className="coach-pill coach-pill-orange">Ajustar plan y objetivo</Link><Link href={`/fer/progreso?student=${student.id}`} className="coach-pill coach-pill-dark">Ver progreso completo</Link></div>
    {progress ? <>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <article className="coach-stat bg-gray-100"><h3>RPE promedio</h3><p>{metrics?.averageRpe?.toFixed(1) ?? "—"}</p><small>Registros con valores</small></article>
        <article className="coach-stat bg-black text-white"><h3>Volumen registrado</h3><p>{metrics?.volume ? `${(metrics.volume / 1000).toFixed(1)} t` : "—"}</p><small>Series individuales</small></article>
        <article className="coach-stat bg-orange-500"><h3>Sesiones con detalle</h3><p>{progress.detailedSessions}</p><small>{progress.closedDays} días finalizados</small></article>
      </div>
      <h3 className="mt-6 text-sm font-black">Últimos entrenos</h3>
      {progress.currentSessions.length ? <ul className="mt-3 space-y-2">{progress.currentSessions.slice(0, 5).map(session => {
        const log = logs.find(item => item.date === session.performed_on && item.weekday === session.weekday);
        return <li key={`${session.assignment_day_id}-${session.performed_on}`} className="rounded-2xl border border-gray-200 bg-gray-50 p-3"><strong className="text-sm">Semana {session.week_number} · {weekdayNames[session.weekday]} · {session.title}</strong><p className="mt-1 text-xs text-gray-600">{session.performed_on} · {session.done_count}/{session.total_count} ejercicios registrados · {session.finalized_at ? "Finalizado" : "En curso"}</p>{log && <p className="mt-1 text-xs text-gray-600">{log.exercises.slice(0, 2).map(exercise => `${exercise.name}: ${exercise.entries.map(entry => `${entry.weight} kg × ${entry.reps} · RPE ${entry.rpe}`).join(", ")}`).join(" · ")}</p>}</li>;
      })}</ul> : <p className="mt-3 text-sm text-gray-600">Todavía no hay entrenos registrados.</p>}
      <p className="mt-5 text-xs text-gray-600">Adherencia del mesociclo: {adherence}% ({progress.closedDays} de {progress.plannedDays} días planificados finalizados).</p>
    </> : <p className="mt-5 text-sm text-gray-600">Este cliente aún no tiene una rutina asignada. Podés asignarla desde «Ajustar plan y objetivo».</p>}
  </section>;
}
