import { PendingButton } from "@/components/pending-button";
import Link from "next/link";
import { addAssignmentExerciseAction, assignAction, copyAssignmentDayAction, removeAssignmentExerciseAction, updateExerciseAction } from "@/app/actions";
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
import { AutoConfirmSelect } from "@/components/auto-confirm-select";
import { InitialProgramPosition } from "@/components/initial-program-position";
import { ProgramEditPanel } from "@/components/program-edit-panel";
import { RoutineExerciseSummary } from "@/components/routine-exercise-summary";
import { ConfirmAction } from "@/components/inline-management";
import { CoachIcon } from "@/components/coach-icons";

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
  const availableTemplates = templates.filter(template => template.id === assignment?.template_id || !assignmentHistory.some(previous => previous.mesocycle_number === (program ? mesocycleForWeek(program.current_week) : 1) && previous.template_id === template.id));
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
            <section className="card coach-student-card p-4 sm:p-5">
              {assignment && <Link href={`/fer/progreso?student=${chosen.id}`} className="coach-progress-link"><CoachIcon name="chart" className="size-3.5" /> Ver progreso</Link>}
              <ProgramEditPanel studentName={chosen.name} summary={<>
              <div className="coach-student-pills"><span className="coach-student-pill">{program ? `Mesociclo ${mesocycleForWeek(program.current_week)} · Sem ${localWeek(program.current_week)}` : "Sin posición de programa"}</span>{studentGoal && <span className="coach-student-pill coach-student-pill-accent">Objetivo: {studentGoal.goal_name}</span>}</div>
              </>}>
              {program ? <div className="grid grid-cols-2 gap-2">
                <AutoConfirmSelect key={`mesocycle-${chosen.id}-${program.current_week}`} name="value" label="Mesociclo" currentValue={mesocycleForWeek(program.current_week)} options={[1, 2, 3].map(number => ({ value: number, label: `Mesociclo ${number}` }))} action={editProgramWeekAction} hidden={{ studentId: chosen.id, expectedWeek: program.current_week, part: 3 }} message="La posición actual del alumno cambiará. ¿Confirmás el nuevo mesociclo?" />
                <AutoConfirmSelect key={`week-${chosen.id}-${program.current_week}`} name="value" label="Semana" currentValue={localWeek(program.current_week)} options={[1, 2, 3, 4, 5].map(number => ({ value: number, label: `Semana ${number}` }))} action={editProgramWeekAction} hidden={{ studentId: chosen.id, expectedWeek: program.current_week, part: 5 }} message="La posición actual del alumno cambiará. ¿Confirmás la nueva semana?" />
              </div> : <InitialProgramPosition studentId={chosen.id} action={setProgramPositionAction} />}
              {availableTemplates.length ? <div className="coach-template-select"><AutoConfirmSelect key={`template-${chosen.id}-${assignment?.id ?? "none"}`} name="templateId" label="Plantilla asignada" currentValue={assignment?.template_id ?? ""} options={[...(!assignment ? [{ value: "", label: "Seleccionar plantilla" }] : []), ...availableTemplates.map(template => ({ value: template.id, label: template.id === assignment?.template_id ? `${template.name} (en uso)` : template.name }))]} action={assignAction} hidden={{ studentId: chosen.id }} message={assignment ? "ATENCIÓN: al cambiar la plantilla se perderán los cambios personalizados de la rutina que ves ahora. La rutina anterior y el historial de entrenamiento se conservarán, pero dejarán de ser la rutina activa. ¿Confirmás el cambio?" : "¿Confirmás la asignación de esta plantilla?"} /></div> : <p className="mt-3 text-sm text-muted">{templates.length ? "Las plantillas disponibles ya se usaron en este mesociclo. Para volver a una anterior se necesita una opción de reutilización que conserve el historial." : "Creá una plantilla con al menos un ejercicio antes de asignarla."}</p>}
              <details className="coach-goal-panel"><summary><CoachIcon name="pencil" className="size-4" />{studentGoal ? "Editar objetivo" : "Elegir objetivo"}<CoachIcon name="chevron" className="coach-summary-chevron" /></summary>
               <ConfirmSubmit action={assignStudentGoalAction} message="¿Confirmás el cambio de objetivo?" className="coach-goal-form grid gap-3">
                <input type="hidden" name="studentId" value={chosen.id} />
                <ModalSelect name="goalId" label="Objetivo" defaultValue={goals.some(goal => goal.id === studentGoal?.goal_id) ? studentGoal!.goal_id : ""} options={goals.map(goal => ({ value: goal.id, label: goal.name }))} required />
                <details className="coach-definitions"><summary>Ver definiciones de objetivos<CoachIcon name="chevron" className="coach-summary-chevron" /></summary><ul className="space-y-2 text-muted">{goals.map(goal => <li key={goal.id}><strong className="text-ink">{goal.name}:</strong> {goal.default_definition}</li>)}</ul></details>
                <label className="text-sm font-semibold" htmlFor="definitionOverride">Definición personalizada (opcional)<textarea id="definitionOverride" name="definitionOverride" className="field" maxLength={1000} defaultValue={studentGoal?.definition_override ?? ""} placeholder="Dejá vacío para usar la definición predeterminada" /></label>
                 <PendingButton className="btn btn-primary w-full" >Guardar objetivo</PendingButton>
                {studentGoal && <p className="text-sm text-muted"><strong>{studentGoal.goal_name}:</strong> {getEffectiveGoalDefinition(studentGoal)}</p>}
              </ConfirmSubmit></details>
              </ProgramEditPanel>
            </section>

            {assignment && day && <section id="personalizar-rutina" className="card coach-routine-card min-w-0 p-4 sm:p-5">
              <h2 className="text-lg font-black uppercase">Personalizar rutina</h2>
              <nav className="coach-tabs day-strip mt-4" aria-label="Semanas del mesociclo">
                {[1, 2, 3, 4, 5].map(number => <Link key={number} href={`/fer?student=${chosen.id}&edit=1&week=${number}&day=${day.weekday}`} aria-current={number === week ? "page" : undefined} className={`coach-tab ${number === week ? "coach-tab-active" : ""}`}>Sem {number}</Link>)}
              </nav>
              <nav className="coach-tabs coach-tabs-days day-strip mt-2" aria-label="Días de la rutina">
                {days.map(item => <Link key={item.id} href={`/fer?student=${chosen.id}&edit=1&week=${week}&day=${item.weekday}`} aria-current={item.id === day.id ? "page" : undefined} className={`coach-tab ${item.id === day.id ? "coach-tab-active" : ""}`}>{weekdayNames[item.weekday].slice(0, 3)}</Link>)}
              </nav>
              <div className="coach-day-heading"><h3>{day.title}</h3><span>{day.blocks.reduce((total, block) => total + block.exercises.length, 0)} ejercicios</span></div>
              <div className="mt-4 space-y-5">
                {day.blocks.map(block => <section key={block.id}>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-widest text-accent-soft">{block.name}</h4>
                  <div className="space-y-2">{block.exercises.map((exercise, index) => <details name="coach-exercises" key={exercise.id} className="exercise-card group min-w-0">
                    <RoutineExerciseSummary index={index} name={exercise.name} sets={exercise.sets} prescription={exercise.prescription} techniqueName={exercise.technique_name} rest={exercise.rest} />
                   <form action={updateExerciseAction} className="coach-exercise-form min-w-0 border-t border-line pt-4">
                      <input type="hidden" name="id" value={exercise.id} /><input type="hidden" name="studentId" value={chosen.id} /><input type="hidden" name="day" value={day.weekday} /><input type="hidden" name="week" value={week} />
                      <label className="min-w-0 text-sm">Ejercicio<input className="field mt-1" name="name" defaultValue={exercise.name} required maxLength={120} /></label>
                       <div className="coach-metrics"><label className="min-w-0 text-sm">Series<input className="field mt-1" name="sets" type="number" min="1" max="100" defaultValue={exercise.sets ?? ""} /></label>
                       <label className="min-w-0 text-sm">Reps / tiempo<input className="field mt-1" name="prescription" defaultValue={exercise.prescription ?? ""} /></label>
                       <label className="min-w-0 text-sm">Peso (kg)<input className="field mt-1" name="weight" defaultValue={exercise.weight ?? ""} /></label></div>
                       <div className="coach-secondary-fields"><label className="min-w-0 text-sm">Descanso<input className="field mt-1" name="rest" defaultValue={exercise.rest ?? ""} placeholder="Ej.: 90 s" /></label>
                       <label className="min-w-0 text-sm">RPE<input className="field mt-1" name="rpe" defaultValue={exercise.rpe ?? ""} /></label>
                       <ModalSelect compact name="techniqueId" label="Técnica" defaultValue={exercise.technique_id ?? ""} options={[{ value: "", label: "Sin técnica" }, ...techniques.map(technique => ({ value: technique.id, label: technique.name }))]} />
                       <ModalSelect compact name="partnerExerciseId" label="Ejercicio asociado" defaultValue={exercise.partner_exercise_id ?? ""} options={[{ value: "", label: "Sin asociación" }, ...block.exercises.filter(other => other.id !== exercise.id).map(other => ({ value: other.id, label: other.name }))]} /></div>
                      <label className="min-w-0 text-sm">Descripción<textarea className="field mt-1" name="description" defaultValue={exercise.description ?? ""} placeholder="Detalle técnico o variante del ejercicio..." /></label>
                      <div className="coach-notes"><label className="min-w-0 text-sm">Instrucciones<textarea className="field mt-1" name="instructions" defaultValue={exercise.instructions ?? ""} placeholder="Tempo, pausa, agarre..." /></label>
                      <label className="min-w-0 text-sm">Notas<textarea className="field mt-1" name="comments" defaultValue={exercise.comments ?? ""} placeholder="Nota para el alumno..." /></label></div>
                      <div className="coach-exercise-actions"><PendingButton className="btn btn-primary">Guardar cambios</PendingButton><ConfirmAction label={`Quitar ${exercise.name} de esta rutina`} message={exercise.partner_exercise_id ? "Se quitará este ejercicio solo de la rutina del alumno. La asociación y técnica del ejercicio vinculado se desactivarán. La plantilla original no cambiará. Esta acción no se permite si el día ya tiene registros." : "Se quitará este ejercicio solo de la rutina del alumno. La plantilla original no cambiará. Esta acción no se permite si el día ya tiene registros."} action={removeAssignmentExerciseAction} hidden={{ studentId: chosen.id, exerciseId: exercise.id, week, day: day.weekday }} /></div>
                    </form>
                  </details>)}</div>
                  <details className="coach-add-exercise"><summary><CoachIcon name="add" className="size-4" />Agregar ejercicio de la biblioteca</summary><form action={addAssignmentExerciseAction} className="mt-3 grid gap-2"><input type="hidden" name="studentId" value={chosen.id} /><input type="hidden" name="blockId" value={block.id} /><input type="hidden" name="week" value={week} /><input type="hidden" name="day" value={day.weekday} /><ModalSelect name="catalogExerciseId" label="Ejercicio de la biblioteca" defaultValue="" options={catalog.map(item => ({ value: item.id, label: `${item.name} · ${item.work_type_name}` }))} required /><PendingButton className="btn btn-primary w-full">Agregar ejercicio</PendingButton></form></details>
                </section>)}
              </div>
              <CopyAssignmentDay key={`${chosen.id}:${day.id}`} studentId={chosen.id} sourceDayId={day.id} week={week} weekday={day.weekday} action={copyAssignmentDayAction} />
            </section>}

            <section className="card coach-tracking-card p-4 sm:p-5">
              <div className="coach-tracking-heading"><h2>Seguimiento</h2><span>{completions.length} registros</span></div>
              {completions.length ? <ul className="coach-tracking-list">{completions.map((completion, index) => <li key={index} className="coach-tracking-entry"><strong>Semana {completion.week_number} · {weekdayNames[completion.weekday]} planificado</strong><p>{completion.title}</p><div className="coach-tracking-meta"><span><CoachIcon name="calendar" className="size-3" />Realizado el {completion.performed_on}</span><span><CoachIcon name="list" className="size-3" />{completion.done_count ? `${completion.done_count}/${completion.total_count} ejercicios registrados` : "Sin detalle de ejercicios"}</span></div></li>)}</ul> : <p className="mt-3 text-sm text-muted">Todavía no hay entrenamientos completados.</p>}
            </section>
          </> : <>{program && <p className="card p-4 text-sm text-muted">Mesociclo {mesocycleForWeek(program.current_week)} · Semana {localWeek(program.current_week)}</p>}<CoachClientOverview student={chosen} assignmentId={assignment?.id ?? null} goalName={studentGoal?.goal_name ?? null} /></>)}
        </div>
      </div>
    </div>
  </main>;
}
