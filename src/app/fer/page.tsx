import Link from "next/link";
import { assignAction, updateExerciseAction } from "@/app/actions";
import { BrandHeader } from "@/components/brand-header";
import { getStudentGoal, listStudents } from "@/modules/students/repository";
import { clientInitials, pageClients } from "@/modules/students/dashboard";
import { getStudentAssignment } from "@/modules/assignments/service";
import { getAssignmentDays, listAssignableTemplates, weekInput, weekdayNames } from "@/modules/routines/repository";
import { getCoachAdherence, getStudentCompletions } from "@/modules/tracking/service";
import { CoachClientOverview } from "@/components/coach-client-overview";
import { requireCoach } from "@/modules/auth/session";
import { logoutAction } from "@/app/auth-actions";
import { listTechniques } from "@/modules/techniques/service";
import { assignStudentGoalAction } from "@/app/fer/goal-actions";
import { getEffectiveGoalDefinition, listGoals } from "@/modules/goals/service";

export const dynamic = "force-dynamic";

export default async function FerPage({ searchParams }: { searchParams: Promise<{ student?: string; day?: string; week?: string; edit?: string; q?: string; page?: string }> }) {
  await requireCoach();
  const params = await searchParams;
  const week = weekInput.safeParse(params.week).success ? weekInput.parse(params.week) : 1;
  const students = await listStudents();
  const adherence = await getCoachAdherence();
  const clientPage = pageClients(students, params.q ?? "", Number(params.page ?? 1));
  const adherenceByStudent = new Map(adherence.map(item => [item.student_id, item]));
  const goals = await listGoals();
  const templates = await listAssignableTemplates();
  const techniques = await listTechniques();
  const chosen = students.find(student => student.id === Number(params.student)) ?? clientPage.items[0] ?? (!params.q ? students[0] : undefined);
  const assignment = chosen ? await getStudentAssignment(chosen.id) : null;
  const days = assignment ? await getAssignmentDays(assignment.id, week) : [];
  const day = days.find(item => item.weekday === Number(params.day)) ?? days[0];
  const completions = chosen ? await getStudentCompletions(chosen.id) : [];
  const studentGoal = chosen ? await getStudentGoal(chosen.id) : null;

  return <main className="mx-auto min-h-screen w-full max-w-5xl px-5 pb-16 pt-5 sm:px-8 sm:pt-8">
    <BrandHeader view="Fer" />
    <div className="mx-auto max-w-4xl">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-accent">Panel del entrenador</p>
      <h1 className="mt-2 text-3xl font-black uppercase leading-none sm:text-4xl">Rutinas y seguimiento</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">Asigná una plantilla y adaptá la copia de cada alumno.</p>
      <nav className="mt-4 flex flex-wrap gap-2" aria-label="Herramientas de Fer"><Link className="btn btn-secondary text-sm" href="/fer/ejercicios">Biblioteca de ejercicios</Link><Link className="btn btn-secondary text-sm" href="/fer/plantillas">Editar plantillas</Link><Link className="btn btn-secondary text-sm" href="/fer/tecnicas">Técnicas</Link><Link className="btn btn-secondary text-sm" href="/fer/clientes">Clientes</Link><Link className="btn btn-secondary text-sm" href="/change-password">Contraseña</Link><form action={logoutAction}><button className="btn btn-secondary text-sm" type="submit">Salir</button></form></nav>

      <div className="mt-7 grid min-w-0 gap-5 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-7">
        <aside className="space-y-4">
          <section className="coach-client-list rounded-3xl p-4">
            <h2 className="text-sm font-black">Clientes — {students.length}</h2>
            <form method="get" className="mt-3"><label className="sr-only" htmlFor="client-search">Buscar cliente</label><input id="client-search" name="q" type="search" defaultValue={params.q ?? ""} placeholder="Buscar cliente…" className="coach-search w-full" /></form>
            <nav className="mt-3 space-y-2" aria-label="Elegir alumno">{clientPage.items.map(student => {
              const item = adherenceByStudent.get(student.id);
              const percent = item?.planned_days ? Math.round(100 * item.closed_days / item.planned_days) : 0;
              return <Link key={student.id} href={`/fer?student=${student.id}${params.q ? `&q=${encodeURIComponent(params.q)}` : ""}&page=${clientPage.page}`} className={`coach-client flex items-center gap-3 ${chosen?.id === student.id && params.edit !== "1" ? "coach-client-selected" : ""}`}><span aria-hidden="true" className="coach-avatar">{clientInitials(student.name)}</span><span className="min-w-0"><strong className="block truncate text-sm">{student.name}</strong><small className="text-xs">{item?.planned_days ? `${percent}% adherencia del mesociclo` : "Sin rutina asignada"}</small></span></Link>;
            })}</nav>
            {!clientPage.total && <p className="mt-3 text-sm text-gray-600">No se encontraron clientes.</p>}
            {clientPage.pages > 1 && <nav className="mt-4 flex items-center justify-between gap-2 text-xs" aria-label="Páginas de clientes"><Link aria-disabled={clientPage.page === 1} className={clientPage.page === 1 ? "pointer-events-none opacity-40" : ""} href={`/fer?q=${encodeURIComponent(params.q ?? "")}&page=${clientPage.page - 1}`}>← Anterior</Link><span>{clientPage.page} de {clientPage.pages}</span><Link aria-disabled={clientPage.page === clientPage.pages} className={clientPage.page === clientPage.pages ? "pointer-events-none opacity-40" : ""} href={`/fer?q=${encodeURIComponent(params.q ?? "")}&page=${clientPage.page + 1}`}>Siguiente →</Link></nav>}
          </section>
          <section className="card p-4"><h2 className="text-xs font-black uppercase tracking-wider text-muted">Resumen — Adherencia</h2><ul className="mt-3 space-y-2">{clientPage.items.map(student => { const item = adherenceByStudent.get(student.id); const percent = item?.planned_days ? Math.round(100 * item.closed_days / item.planned_days) : 0; return <li key={student.id} className="grid grid-cols-[minmax(0,1fr)_4rem_2rem] items-center gap-2 text-xs"><span className="truncate">{student.name}</span><span className="h-1.5 rounded-full bg-gray-700"><span className="block h-full rounded-full bg-orange-500" style={{ width: `${percent}%` }} /></span><strong>{percent}%</strong></li>; })}</ul><p className="mt-3 text-[11px] text-muted">Clientes de esta página · días finalizados / días planificados del mesociclo.</p></section>
        </aside>

        <div className="min-w-0 space-y-4 lg:max-w-2xl">
          {chosen && (params.edit === "1" ? <>
            <section className="card p-4 sm:p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-accent-soft">Alumno seleccionado</p>
              <h2 className="mt-1 text-xl font-bold">{chosen.name}</h2>
              <form action={assignStudentGoalAction} className="mt-4 grid gap-3 border-t border-line pt-4 sm:max-w-lg">
                <input type="hidden" name="studentId" value={chosen.id} />
                <label className="text-sm font-semibold" htmlFor="goalId">Objetivo</label>
                <select id="goalId" name="goalId" className="field" defaultValue={goals.some(goal => goal.id === studentGoal?.goal_id) ? studentGoal!.goal_id : ""} required>
                  <option value="" disabled>Seleccioná un objetivo</option>
                  {goals.map(goal => <option key={goal.id} value={goal.id}>{goal.name}</option>)}
                </select>
                <details className="rounded-lg border border-line p-3 text-sm"><summary className="cursor-pointer font-semibold text-accent-soft">Ver definiciones de objetivos</summary><ul className="mt-3 space-y-2 text-muted">{goals.map(goal => <li key={goal.id}><strong className="text-ink">{goal.name}:</strong> {goal.default_definition}</li>)}</ul></details>
                <label className="text-sm font-semibold" htmlFor="definitionOverride">Definición personalizada (opcional)</label>
                <textarea id="definitionOverride" name="definitionOverride" className="field" maxLength={1000} defaultValue={studentGoal?.definition_override ?? ""} placeholder="Dejá vacío para usar la definición predeterminada" />
                <button className="btn btn-primary w-full" type="submit">Guardar objetivo</button>
                {studentGoal && <p className="text-sm text-muted"><strong>{studentGoal.goal_name}:</strong> {getEffectiveGoalDefinition(studentGoal)}</p>}
              </form>
              {assignment ? <><p className="mt-2 text-sm text-muted">{assignment.template_name} · copia editable independiente</p><Link href={`/fer/progreso?student=${chosen.id}`} className="btn btn-secondary mt-3 text-sm">Ver progreso</Link></> : templates.length ?
                <form action={assignAction} className="mt-5 grid gap-3 sm:max-w-sm">
                  <input type="hidden" name="studentId" value={chosen.id} />
                  <label className="text-sm font-semibold" htmlFor="templateId">Asignar plantilla</label>
                  <select id="templateId" name="templateId" className="field" required>{templates.map(template => <option key={template.id} value={template.id}>{template.name}</option>)}</select>
                  <button className="btn btn-primary w-full" type="submit">Asignar rutina</button>
                </form> : <p className="mt-3 text-sm text-muted">Creá una plantilla con al menos un ejercicio antes de asignarla.</p>}
            </section>

            {assignment && day && <section className="card min-w-0 p-4 sm:p-5">
              <h2 className="text-lg font-black uppercase">Personalizar rutina</h2>
              <nav className="day-strip mt-3 flex max-w-full gap-2 overflow-x-auto pb-2" aria-label="Semanas del mesociclo">
                {[1, 2, 3, 4, 5].map(number => <Link key={number} href={`/fer?student=${chosen.id}&edit=1&week=${number}&day=${day.weekday}`} className={`btn shrink-0 text-sm ${number === week ? "btn-primary" : "btn-secondary"}`}>Semana {number}</Link>)}
              </nav>
              <nav className="day-strip mt-3 flex max-w-full gap-2 overflow-x-auto pb-2" aria-label="Días de la rutina">
                {days.map(item => <Link key={item.id} href={`/fer?student=${chosen.id}&edit=1&week=${week}&day=${item.weekday}`} className={`btn shrink-0 text-sm ${item.id === day.id ? "btn-primary" : "btn-secondary"}`}>{weekdayNames[item.weekday]}</Link>)}
              </nav>
              <h3 className="mt-3 border-l-2 border-accent pl-3 text-base font-bold">{day.title}</h3>
              <div className="mt-4 space-y-5">
                {day.blocks.map(block => <section key={block.id}>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-widest text-accent-soft">{block.name}</h4>
                  <div className="space-y-2">{block.exercises.map(exercise => <details key={exercise.id} className="min-w-0 rounded-lg border border-line bg-panel-raised p-3 sm:p-4">
                    <summary className="cursor-pointer text-sm font-semibold leading-snug">{exercise.name}<span className="mt-1 block text-xs font-normal text-muted">{exercise.sets ? `${exercise.sets} series` : ""} {exercise.prescription}</span></summary>
                    <form action={updateExerciseAction} className="mt-4 grid min-w-0 gap-3 border-t border-line pt-4 md:grid-cols-2">
                      <input type="hidden" name="id" value={exercise.id} /><input type="hidden" name="studentId" value={chosen.id} /><input type="hidden" name="day" value={day.weekday} /><input type="hidden" name="week" value={week} />
                      <label className="min-w-0 text-sm md:col-span-2">Ejercicio<input className="field mt-1" name="name" defaultValue={exercise.name} required maxLength={120} /></label>
                      <label className="min-w-0 text-sm">Series<input className="field mt-1" name="sets" type="number" min="1" max="100" defaultValue={exercise.sets ?? ""} /></label>
                      <label className="min-w-0 text-sm">Repeticiones o tiempo<input className="field mt-1" name="prescription" defaultValue={exercise.prescription ?? ""} /></label>
                      <label className="min-w-0 text-sm">Peso<input className="field mt-1" name="weight" defaultValue={exercise.weight ?? ""} /></label>
                      <label className="min-w-0 text-sm">RPE<input className="field mt-1" name="rpe" defaultValue={exercise.rpe ?? ""} /></label>
                      <label className="min-w-0 text-sm">Descanso (ej. 90 s)<input className="field mt-1" name="rest" defaultValue={exercise.rest ?? ""} /></label>
                      <label className="min-w-0 text-sm md:col-span-2">Descripción<textarea className="field mt-1" name="description" defaultValue={exercise.description ?? ""} /></label>
                      <label className="min-w-0 text-sm md:col-span-2">Instrucciones<textarea className="field mt-1" name="instructions" defaultValue={exercise.instructions ?? ""} /></label>
                      <label className="min-w-0 text-sm md:col-span-2">Comentarios<textarea className="field mt-1" name="comments" defaultValue={exercise.comments ?? ""} /></label>
                      <label className="min-w-0 text-sm">Técnica<select className="field mt-1" name="techniqueId" defaultValue={exercise.technique_id ?? ""}><option value="">Sin técnica</option>{techniques.map(technique => <option key={technique.id} value={technique.id}>{technique.name}</option>)}</select></label>
                      <label className="min-w-0 text-sm">Ejercicio asociado<select className="field mt-1" name="partnerExerciseId" defaultValue={exercise.partner_exercise_id ?? ""}><option value="">Sin asociación</option>{block.exercises.filter(other => other.id !== exercise.id).map(other => <option key={other.id} value={other.id}>{other.name}</option>)}</select></label>
                      <button className="btn btn-primary w-full md:col-span-2" type="submit">Guardar cambios</button>
                    </form>
                  </details>)}</div>
                </section>)}
              </div>
            </section>}

            <section className="card p-4 sm:p-5">
              <h2 className="text-lg font-black uppercase">Seguimiento</h2>
              {completions.length ? <ul className="mt-3 space-y-2">{completions.map((completion, index) => <li key={index} className="rounded-lg border border-line bg-panel-raised p-3 text-sm"><strong className="text-accent-soft">Semana {completion.week_number} · {weekdayNames[completion.weekday]} planificado</strong><span className="mt-1 block text-muted">{completion.title} · realizado el {completion.performed_on} · {completion.done_count ? `${completion.done_count}/${completion.total_count} ejercicios registrados` : "sin detalle de ejercicios"} · {completion.finalized_at ? "día cerrado" : "en curso"}</span></li>)}</ul> : <p className="mt-3 text-sm text-muted">Todavía no hay entrenamientos completados.</p>}
            </section>
          </> : <CoachClientOverview student={chosen} assignmentId={assignment?.id ?? null} goalName={studentGoal?.goal_name ?? null} />)}
        </div>
      </div>
    </div>
  </main>;
}
