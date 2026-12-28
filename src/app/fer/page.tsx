import { PendingButton } from "@/components/pending-button";
import Link from "next/link";
import { addAssignmentExerciseAction, assignAction, copyAssignmentDayAction, updateExerciseAction } from "@/app/actions";
import { CopyAssignmentDay } from "@/components/copy-assignment-day";
import { listCatalogExercises } from "@/modules/exercises/service";
import { BrandHeader } from "@/components/brand-header";
import { getStudentGoal, listStudents } from "@/modules/students/repository";
import { CoachClientList } from "@/components/coach-client-list";
import { getStudentAssignment, listStudentAssignments } from "@/modules/assignments/service";
import { getAssignmentDays, listAssignableTemplates, weekInput, weekdayNames } from "@/modules/routines/repository";
import { getCoachAdherence, getStudentCompletions } from "@/modules/tracking/service";
import { CoachClientOverview } from "@/components/coach-client-overview";
import { requireCoach } from "@/modules/auth/session";
import { listTechniques } from "@/modules/techniques/service";
import { assignStudentGoalAction } from "@/app/fer/goal-actions";
import { getEffectiveGoalDefinition, listGoals } from "@/modules/goals/service";
import { getProgramPosition, localWeek, mesocycleForWeek } from "@/modules/program/service";
import { ModalSelect } from "@/components/modal-select";
import { editProgramWeekAction, setProgramPositionAction } from "@/app/fer/program-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";

export const dynamic = "force-dynamic";

export default async function FerPage({ searchParams }: { searchParams: Promise<{ student?: string; day?: string; week?: string; edit?: string; q?: string; page?: string }> }) {
  await requireCoach();
  const params = await searchParams;
  const students = await listStudents();
  const adherence = await getCoachAdherence();
  const goals = await listGoals();
  const templates = await listAssignableTemplates();
  const techniques = await listTechniques();
  const catalog = await listCatalogExercises();
  const chosen = students.find(student => student.id === Number(params.student)) ?? students[0];
  const program = chosen ? await getProgramPosition(chosen.id) : null;
  const week = weekInput.safeParse(params.week).success ? weekInput.parse(params.week) : program ? localWeek(program.current_week) : 1;
  const assignment = chosen ? await getStudentAssignment(chosen.id) : null;
  const assignmentHistory = chosen ? await listStudentAssignments(chosen.id) : [];
  const availableTemplates = templates.filter(template => !assignmentHistory.some(previous => previous.mesocycle_number === (program ? mesocycleForWeek(program.current_week) : 1) && previous.template_id === template.id));
  const days = assignment ? await getAssignmentDays(assignment.id, week) : [];
  const day = days.find(item => item.weekday === Number(params.day)) ?? days[0];
  const completions = chosen ? await getStudentCompletions(chosen.id) : [];
  const studentGoal = chosen ? await getStudentGoal(chosen.id) : null;

  return <main className="admin-workspace mx-auto min-h-screen w-full max-w-5xl px-5 pb-16 pt-5 sm:px-8 sm:pt-8">
    <BrandHeader view="Fer" />
    <div className="mx-auto max-w-4xl">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-accent">Panel del entrenador</p>
      <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">Rutinas y seguimiento</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">Asigná una plantilla y adaptá la copia de cada alumno.</p>

      <div className={`mt-7 grid min-w-0 gap-5 ${params.edit === "1" ? "" : "lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-7"}`}>
        {params.edit !== "1" && <CoachClientList clients={students} adherence={adherence} selectedId={chosen?.id} initialQuery={params.q ?? ""} />}

        <div className={`min-w-0 space-y-4 ${params.edit === "1" ? "" : "lg:max-w-2xl"}`}>
          {chosen && (params.edit === "1" ? <>
            <Link href={`/fer?student=${chosen.id}`} className="inline-block text-sm font-bold text-accent-soft">← Volver al resumen de {chosen.name}</Link>
            <section className="card p-4 sm:p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-accent-soft">Alumno seleccionado</p>
              <div className="flex items-center gap-2"><h2 className="text-xl font-bold">{chosen.name}</h2><a href="#editar-programa" className="icon-button" aria-label="Editar programa de {chosen.name}" title="Editar programa">✎</a></div>
              {program ? <p className="mt-2 text-xs text-muted">Mesociclo {mesocycleForWeek(program.current_week)} · Semana {localWeek(program.current_week)}</p> : <p className="mt-2 text-xs text-muted">Sin posición de programa</p>}
              {studentGoal && <p className="mt-2 text-sm text-muted"><strong>Objetivo:</strong> {studentGoal.goal_name}</p>}
              {assignment && <p className="mt-1 text-sm text-muted"><strong>Rutina:</strong> {assignment.template_name}</p>}
              <details id="editar-programa" className="mt-4 border-t border-line pt-4"><summary className="cursor-pointer text-sm font-bold text-accent-soft">Editar programa</summary>
              {program ? <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <ConfirmSubmit action={editProgramWeekAction} message="¿Confirmás el cambio de mesociclo? La posición actual del alumno cambiará." className="grid gap-2"><input type="hidden" name="studentId" value={chosen.id} /><input type="hidden" name="expectedWeek" value={program.current_week} /><input type="hidden" name="part" value="3" /><ModalSelect name="value" label="Mesociclo" defaultValue={mesocycleForWeek(program.current_week)} options={[1, 2, 3].map(number => ({ value: number, label: `Mesociclo ${number}` }))} /><PendingButton className="btn btn-secondary text-sm">Cambiar mesociclo</PendingButton></ConfirmSubmit>
                <ConfirmSubmit action={editProgramWeekAction} message="¿Confirmás el cambio de semana? La posición actual del alumno cambiará." className="grid gap-2"><input type="hidden" name="studentId" value={chosen.id} /><input type="hidden" name="expectedWeek" value={program.current_week} /><input type="hidden" name="part" value="5" /><ModalSelect name="value" label="Semana" defaultValue={localWeek(program.current_week)} options={[1, 2, 3, 4, 5].map(number => ({ value: number, label: `Semana ${number}` }))} /><PendingButton className="btn btn-secondary text-sm">Cambiar semana</PendingButton></ConfirmSubmit>
              </div> : <ConfirmSubmit action={setProgramPositionAction} message="¿Confirmás la posición inicial del alumno?" className="mt-3 grid gap-2"><input type="hidden" name="studentId" value={chosen.id} /><ModalSelect name="mesocycle" label="Mesociclo" defaultValue="1" options={[1, 2, 3].map(number => ({ value: number, label: `Mesociclo ${number}` }))} /><ModalSelect name="localWeek" label="Semana" defaultValue="1" options={[1, 2, 3, 4, 5].map(number => ({ value: number, label: `Semana ${number}` }))} /><PendingButton className="btn btn-secondary">Guardar posición inicial</PendingButton></ConfirmSubmit>}
              <details className="mt-4 border-t border-line pt-4"><summary className="cursor-pointer text-sm font-bold text-accent-soft">{studentGoal ? "✎ Editar objetivo" : "+ Elegir objetivo"}</summary>
              <ConfirmSubmit action={assignStudentGoalAction} message="¿Confirmás el cambio de objetivo?" className="mt-3 grid gap-3 sm:max-w-lg">
                <input type="hidden" name="studentId" value={chosen.id} />
                <ModalSelect name="goalId" label="Objetivo" defaultValue={goals.some(goal => goal.id === studentGoal?.goal_id) ? studentGoal!.goal_id : ""} options={goals.map(goal => ({ value: goal.id, label: goal.name }))} required />
                <details className="rounded-lg border border-line p-3 text-sm"><summary className="cursor-pointer font-semibold text-accent-soft">Ver definiciones de objetivos</summary><ul className="mt-3 space-y-2 text-muted">{goals.map(goal => <li key={goal.id}><strong className="text-ink">{goal.name}:</strong> {goal.default_definition}</li>)}</ul></details>
                <label className="text-sm font-semibold" htmlFor="definitionOverride">Definición personalizada (opcional)</label>
                <textarea id="definitionOverride" name="definitionOverride" className="field" maxLength={1000} defaultValue={studentGoal?.definition_override ?? ""} placeholder="Dejá vacío para usar la definición predeterminada" />
                <PendingButton className="btn btn-primary w-full" >Guardar objetivo</PendingButton>
                {studentGoal && <p className="text-sm text-muted"><strong>{studentGoal.goal_name}:</strong> {getEffectiveGoalDefinition(studentGoal)}</p>}
              </ConfirmSubmit></details>
              {availableTemplates.length ?
                <details className="mt-4"><summary className="cursor-pointer text-sm font-bold text-accent-soft">+ Elegir plantilla</summary>
                <ConfirmSubmit action={assignAction} message={assignment ? "ATENCIÓN: al cambiar la plantilla se perderán los cambios personalizados de la rutina que ves ahora. La rutina anterior y el historial de entrenamiento se conservarán, pero dejarán de ser la rutina activa. ¿Confirmás el cambio?" : "¿Confirmás la asignación de esta plantilla?"} className="mt-5 grid gap-3 sm:max-w-sm">
                  <input type="hidden" name="studentId" value={chosen.id} />
                  <ModalSelect name="templateId" label="Plantilla" options={availableTemplates.map(template => ({ value: template.id, label: template.name }))} required />
                  <PendingButton className="btn btn-primary w-full" >{assignment ? "Cambiar plantilla" : "Asignar rutina"}</PendingButton>
                </ConfirmSubmit></details> : <p className="mt-3 text-sm text-muted">{templates.length ? "Las plantillas disponibles ya se usaron en este mesociclo. Para volver a una anterior se necesita una opción de reutilización que conserve el historial." : "Creá una plantilla con al menos un ejercicio antes de asignarla."}</p>}
              {assignment && <Link href={`/fer/progreso?student=${chosen.id}`} className="btn btn-secondary mt-3 text-sm">Ver progreso</Link>}
              </details>
            </section>

            {assignment && day && <section id="personalizar-rutina" className="card min-w-0 p-4 sm:p-5">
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
                  <div className="space-y-2">{block.exercises.map((exercise, index) => <details key={exercise.id} className="exercise-card group min-w-0">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold leading-snug"><span className="exercise-number grid size-10 shrink-0 place-items-center rounded-full text-xs font-black">{index + 1}</span><span className="min-w-0 flex-1"><strong className="block">{exercise.name}</strong><span className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold text-muted">{(exercise.sets || exercise.prescription) && <span className="exercise-prescription">{exercise.sets && exercise.prescription ? `${exercise.sets} × ${exercise.prescription}` : exercise.sets ? `${exercise.sets} series` : exercise.prescription}</span>}{exercise.technique_name && <span className="technique-pill">{exercise.technique_name}</span>}{exercise.rest && <span>◷ {exercise.rest}</span>}</span></span><svg aria-hidden="true" className="exercise-chevron size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></summary>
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
                      <ModalSelect compact name="techniqueId" label="Técnica" defaultValue={exercise.technique_id ?? ""} options={[{ value: "", label: "Sin técnica" }, ...techniques.map(technique => ({ value: technique.id, label: technique.name }))]} />
                      <ModalSelect compact name="partnerExerciseId" label="Ejercicio asociado" defaultValue={exercise.partner_exercise_id ?? ""} options={[{ value: "", label: "Sin asociación" }, ...block.exercises.filter(other => other.id !== exercise.id).map(other => ({ value: other.id, label: other.name }))]} />
                      <PendingButton className="btn btn-primary w-full md:col-span-2" >Guardar cambios</PendingButton>
                    </form>
                  </details>)}</div>
                  <details className="mt-3 rounded-lg border border-line p-3"><summary className="cursor-pointer text-sm font-bold text-accent-soft">+ Agregar ejercicio de la biblioteca</summary><form action={addAssignmentExerciseAction} className="mt-3 grid gap-2"><input type="hidden" name="studentId" value={chosen.id} /><input type="hidden" name="blockId" value={block.id} /><input type="hidden" name="week" value={week} /><input type="hidden" name="day" value={day.weekday} /><ModalSelect name="catalogExerciseId" label="Ejercicio de la biblioteca" defaultValue="" options={catalog.map(item => ({ value: item.id, label: `${item.name} · ${item.work_type_name}` }))} required /><PendingButton className="btn btn-primary w-fit">Agregar ejercicio</PendingButton></form></details>
                </section>)}
              </div>
              <CopyAssignmentDay key={`${chosen.id}:${day.id}`} studentId={chosen.id} sourceDayId={day.id} week={week} weekday={day.weekday} action={copyAssignmentDayAction} />
            </section>}

            <section className="card p-4 sm:p-5">
              <h2 className="text-lg font-black uppercase">Seguimiento</h2>
              {completions.length ? <ul className="mt-3 space-y-2">{completions.map((completion, index) => <li key={index} className="rounded-lg border border-line bg-panel-raised p-3 text-sm"><strong className="text-accent-soft">Semana {completion.week_number} · {weekdayNames[completion.weekday]} planificado</strong><span className="mt-1 block text-muted">{completion.title} · realizado el {completion.performed_on} · {completion.done_count ? `${completion.done_count}/${completion.total_count} ejercicios registrados` : "sin detalle de ejercicios"} · {completion.finalized_at ? "día cerrado" : "en curso"}</span></li>)}</ul> : <p className="mt-3 text-sm text-muted">Todavía no hay entrenamientos completados.</p>}
            </section>
          </> : <>{program && <p className="card p-4 text-sm text-muted">Mesociclo {mesocycleForWeek(program.current_week)} · Semana {localWeek(program.current_week)}</p>}<CoachClientOverview student={chosen} assignmentId={assignment?.id ?? null} goalName={studentGoal?.goal_name ?? null} /></>)}
        </div>
      </div>
    </div>
  </main>;
}
