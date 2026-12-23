import { PendingButton } from "@/components/pending-button";
import Link from "next/link";
import { addAssignmentExerciseAction, assignAction, copyAssignmentDayAction, updateExerciseAction } from "@/app/actions";
import { CopyAssignmentDay } from "@/components/copy-assignment-day";
import { listCatalogExercises } from "@/modules/exercises/service";
import { BrandHeader } from "@/components/brand-header";
import { getStudentGoal, listStudents } from "@/modules/students/repository";
import { CoachClientList } from "@/components/coach-client-list";
import { getStudentAssignment } from "@/modules/assignments/service";
import { getAssignmentDays, listAssignableTemplates, weekInput, weekdayNames } from "@/modules/routines/repository";
import { getCoachAdherence, getStudentCompletions } from "@/modules/tracking/service";
import { CoachClientOverview } from "@/components/coach-client-overview";
import { requireCoach } from "@/modules/auth/session";
import { listTechniques } from "@/modules/techniques/service";
import { assignStudentGoalAction } from "@/app/fer/goal-actions";
import { getEffectiveGoalDefinition, listGoals } from "@/modules/goals/service";
import { getProgramPosition, localWeek } from "@/modules/program/service";
import { ProgramOverview } from "@/components/program-overview";
import { advanceProgramWeekAction, setProgramPositionAction } from "@/app/fer/program-actions";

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
              <h2 className="mt-1 text-xl font-bold">{chosen.name}</h2>
              {program ? <><ProgramOverview week={program.current_week} goalName={studentGoal?.goal_name} /><form action={advanceProgramWeekAction} className="mt-3"><input type="hidden" name="studentId" value={chosen.id} /><input type="hidden" name="expectedWeek" value={program.current_week} /><button className="btn btn-secondary text-sm" disabled={program.current_week >= 15}>Avanzar a la semana siguiente</button></form>{program.current_week % 5 === 0 && program.current_week < 15 && <p className="mt-2 text-xs text-muted">Al avanzar de mesociclo, asigná la rutina de la nueva etapa manualmente.</p>}</> : <form action={setProgramPositionAction} className="mt-4 grid gap-2"><input type="hidden" name="studentId" value={chosen.id} /><label className="text-sm">Incorporar al programa de 15 semanas<select className="field mt-1" name="week">{[1, 2, 3].flatMap(mesocycle => [1, 2, 3, 4, 5].map(local => <option key={`${mesocycle}-${local}`} value={(mesocycle - 1) * 5 + local}>Mesociclo {mesocycle} · semana {local}</option>))}</select></label><button className="btn btn-secondary">Guardar posición inicial</button></form>}
              {studentGoal && <p className="mt-3 text-sm text-muted"><strong>Objetivo:</strong> {studentGoal.goal_name}</p>}
              {assignment && <div className="mt-1 flex items-center gap-2 text-sm text-muted"><p className="flex-1"><strong>Rutina:</strong> {assignment.template_name} · copia editable independiente</p><a href="#personalizar-rutina" className="icon-button" aria-label="Editar rutina del alumno" title="Editar rutina del alumno">✎</a></div>}
              <details className="mt-4 border-t border-line pt-4"><summary className="cursor-pointer text-sm font-bold text-accent-soft">{studentGoal ? "✎ Editar objetivo" : "+ Elegir objetivo"}</summary>
              <form action={assignStudentGoalAction} className="mt-3 grid gap-3 sm:max-w-lg">
                <input type="hidden" name="studentId" value={chosen.id} />
                <label className="text-sm font-semibold" htmlFor="goalId">Objetivo</label>
                <select id="goalId" name="goalId" className="field" defaultValue={goals.some(goal => goal.id === studentGoal?.goal_id) ? studentGoal!.goal_id : ""} required>
                  <option value="" disabled>Seleccioná un objetivo</option>
                  {goals.map(goal => <option key={goal.id} value={goal.id}>{goal.name}</option>)}
                </select>
                <details className="rounded-lg border border-line p-3 text-sm"><summary className="cursor-pointer font-semibold text-accent-soft">Ver definiciones de objetivos</summary><ul className="mt-3 space-y-2 text-muted">{goals.map(goal => <li key={goal.id}><strong className="text-ink">{goal.name}:</strong> {goal.default_definition}</li>)}</ul></details>
                <label className="text-sm font-semibold" htmlFor="definitionOverride">Definición personalizada (opcional)</label>
                <textarea id="definitionOverride" name="definitionOverride" className="field" maxLength={1000} defaultValue={studentGoal?.definition_override ?? ""} placeholder="Dejá vacío para usar la definición predeterminada" />
                <PendingButton className="btn btn-primary w-full" >Guardar objetivo</PendingButton>
                {studentGoal && <p className="text-sm text-muted"><strong>{studentGoal.goal_name}:</strong> {getEffectiveGoalDefinition(studentGoal)}</p>}
              </form></details>
              {assignment ? <Link href={`/fer/progreso?student=${chosen.id}`} className="btn btn-secondary mt-3 text-sm">Ver progreso</Link> : templates.length ?
                <details className="mt-4"><summary className="cursor-pointer text-sm font-bold text-accent-soft">+ Elegir plantilla</summary>
                <form action={assignAction} className="mt-5 grid gap-3 sm:max-w-sm">
                  <input type="hidden" name="studentId" value={chosen.id} />
                  <label className="text-sm font-semibold" htmlFor="templateId">Asignar plantilla</label>
                  <select id="templateId" name="templateId" className="field" required>{templates.map(template => <option key={template.id} value={template.id}>{template.name}</option>)}</select>
                  <PendingButton className="btn btn-primary w-full" >Asignar rutina</PendingButton>
                </form></details> : <p className="mt-3 text-sm text-muted">Creá una plantilla con al menos un ejercicio antes de asignarla.</p>}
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
                      <label className="min-w-0 text-sm">Técnica<select className="field mt-1" name="techniqueId" defaultValue={exercise.technique_id ?? ""}><option value="">Sin técnica</option>{techniques.map(technique => <option key={technique.id} value={technique.id}>{technique.name}</option>)}</select></label>
                      <label className="min-w-0 text-sm">Ejercicio asociado<select className="field mt-1" name="partnerExerciseId" defaultValue={exercise.partner_exercise_id ?? ""}><option value="">Sin asociación</option>{block.exercises.filter(other => other.id !== exercise.id).map(other => <option key={other.id} value={other.id}>{other.name}</option>)}</select></label>
                      <PendingButton className="btn btn-primary w-full md:col-span-2" >Guardar cambios</PendingButton>
                    </form>
                  </details>)}</div>
                  <details className="mt-3 rounded-lg border border-line p-3"><summary className="cursor-pointer text-sm font-bold text-accent-soft">+ Agregar ejercicio de la biblioteca</summary><form action={addAssignmentExerciseAction} className="mt-3 grid gap-2"><input type="hidden" name="studentId" value={chosen.id} /><input type="hidden" name="blockId" value={block.id} /><input type="hidden" name="week" value={week} /><input type="hidden" name="day" value={day.weekday} /><select className="field" name="catalogExerciseId" aria-label="Ejercicio de la biblioteca" required defaultValue=""><option value="" disabled>Seleccioná un ejercicio</option>{catalog.map(item => <option key={item.id} value={item.id}>{item.name} · {item.work_type_name}</option>)}</select><PendingButton className="btn btn-primary w-fit">Agregar ejercicio</PendingButton></form></details>
                </section>)}
              </div>
              <CopyAssignmentDay key={`${chosen.id}:${day.id}`} studentId={chosen.id} sourceDayId={day.id} week={week} weekday={day.weekday} action={copyAssignmentDayAction} />
            </section>}

            <section className="card p-4 sm:p-5">
              <h2 className="text-lg font-black uppercase">Seguimiento</h2>
              {completions.length ? <ul className="mt-3 space-y-2">{completions.map((completion, index) => <li key={index} className="rounded-lg border border-line bg-panel-raised p-3 text-sm"><strong className="text-accent-soft">Semana {completion.week_number} · {weekdayNames[completion.weekday]} planificado</strong><span className="mt-1 block text-muted">{completion.title} · realizado el {completion.performed_on} · {completion.done_count ? `${completion.done_count}/${completion.total_count} ejercicios registrados` : "sin detalle de ejercicios"} · {completion.finalized_at ? "día cerrado" : "en curso"}</span></li>)}</ul> : <p className="mt-3 text-sm text-muted">Todavía no hay entrenamientos completados.</p>}
            </section>
          </> : <>{program && <ProgramOverview week={program.current_week} goalName={studentGoal?.goal_name} />}<CoachClientOverview student={chosen} assignmentId={assignment?.id ?? null} goalName={studentGoal?.goal_name ?? null} /></>)}
        </div>
      </div>
    </div>
  </main>;
}
