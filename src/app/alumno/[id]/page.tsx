import { PendingButton } from "@/components/pending-button";
import Link from "next/link";
import { notFound } from "next/navigation";
import { completeDayAction, saveExerciseResultAction } from "@/app/actions";
import { BrandHeader } from "@/components/brand-header";
import { getStudent, getStudentGoal } from "@/modules/students/repository";
import { getEffectiveGoalDefinition } from "@/modules/goals/service";
import { getStudentAssignment } from "@/modules/assignments/service";
import { getAssignmentDays, weekInput, weekdayNames } from "@/modules/routines/repository";
import { getDayResults, getStudentCompletions } from "@/modules/tracking/service";
import { requireClient } from "@/modules/auth/session";
import { ConfirmAction } from "@/components/inline-management";
import { isActivationBlock } from "@/modules/tracking/activation";
import { parseRestSeconds, youtubeThumbnailUrl } from "@/modules/exercises/media";
import { ExerciseResultForms } from "@/components/exercise-result-forms";
import { getProgramPosition, getWeeklyDayStatus, localWeek } from "@/modules/program/service";
import { ProgramOverview } from "@/components/program-overview";
import { advanceProgramWeekAction } from "@/app/fer/program-actions";

export const dynamic = "force-dynamic";

function ExerciseCheckIcon() {
  return <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg>;
}

export default async function StudentPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ day?: string; week?: string; date?: string; exercise?: string }> }) {
  const { id } = await params;
  await requireClient(Number(id));
  const query = await searchParams;
  const student = await getStudent(Number(id));
  if (!student) notFound();
  const goal = await getStudentGoal(student.id);
  const program = await getProgramPosition(student.id);
  const weeklyDays = program && program.current_week < 15 ? await getWeeklyDayStatus(student.id, program.current_week) : [];
  const unfinishedDays = weeklyDays.filter(day => !day.completed);
  const week = weekInput.safeParse(query.week).success ? weekInput.parse(query.week) : program ? localWeek(program.current_week) : 1;
  const assignment = await getStudentAssignment(student.id);
  const days = assignment ? await getAssignmentDays(assignment.id, week) : [];
  const today = new Intl.DateTimeFormat("en-US", { timeZone: "America/Argentina/Buenos_Aires", weekday: "long" }).format(new Date());
  const todayIndex = ["", "monday", "tuesday", "wednesday", "thursday", "friday"].indexOf(today.toLowerCase());
  const selected = days.find(day => day.weekday === Number(query.day)) ?? days.find(day => day.weekday === todayIndex) ?? days[0];
  const completions = await getStudentCompletions(student.id);
  const todayDate = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const performedOn = /^\d{4}-\d{2}-\d{2}$/.test(query.date ?? "") ? query.date! : todayDate;
  const results = selected ? await getDayResults(student.id, selected.id, performedOn) : [];
  const selectedSession = completions.find(completion => completion.assignment_day_id === selected?.id && completion.performed_on === performedOn);

  return <main className="client-workspace mx-auto min-h-screen w-full max-w-5xl px-5 pb-20 pt-5 sm:px-8 sm:pt-8">
    <BrandHeader view="Alumno" />
    <div className="mx-auto w-full max-w-2xl">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-accent">Hola, {student.name}</p>
      <h1 className="mt-2 text-3xl font-black uppercase leading-none sm:text-4xl">Tu entrenamiento</h1>
      {!assignment && <p className="mt-3 text-sm text-muted">Tu rutina aparecerá cuando Fer la asigne.</p>}
      {goal && <section className="card mt-4 p-4" aria-label="Tu objetivo"><p className="text-xs font-bold uppercase tracking-widest text-accent-soft">Tu objetivo</p><h2 className="mt-1 text-lg font-black">{goal.goal_name}</h2><p className="mt-2 text-sm leading-relaxed text-muted">{getEffectiveGoalDefinition(goal)}</p></section>}
      {program && <ProgramOverview week={program.current_week} goalName={goal?.goal_name} />}
      {!program && assignment && <p className="card mt-4 p-4 text-sm text-muted">La finalización semanal estará disponible cuando Fer configure tu posición en el programa.</p>}

      {selected ? <>
        <nav aria-label="Semanas del mesociclo" className="day-strip mt-6 flex max-w-full gap-2 overflow-x-auto pb-2">
          {[1, 2, 3, 4, 5].map(number => <Link key={number} href={`/alumno/${student.id}?week=${number}&day=${selected.weekday}`} className={`btn shrink-0 text-sm ${number === week ? "btn-primary" : "btn-secondary"}`}>Semana {number}</Link>)}
        </nav>
        {program && program.current_week < 15 && <section className="weekly-close-action mt-3" aria-label="Finalización de la semana"><ConfirmAction label={`Finalizar semana ${program.current_week}`} message={`Semana ${program.current_week}: ${weeklyDays.length - unfinishedDays.length} de ${weeklyDays.length} días finalizados. ${unfinishedDays.length ? `Quedarán registrados como no realizados: ${unfinishedDays.map(day => weekdayNames[day.weekday]).join(", ")}.` : "Todos los días planificados están finalizados."} ¿Confirmás el avance a la semana ${program.current_week + 1}?`} action={advanceProgramWeekAction} hidden={{ studentId: student.id, expectedWeek: program.current_week }} triggerText={`Finalizar semana ${program.current_week} y avanzar`} /><p className="mt-2 text-xs text-muted">Los días no realizados quedarán registrados al confirmar.</p></section>}
        <nav aria-label="Días de entrenamiento" className="day-strip mt-6 flex max-w-full gap-2 overflow-x-auto pb-2">
          {days.map(day => <Link key={day.id} href={`/alumno/${student.id}?week=${week}&day=${day.weekday}`} className={`btn shrink-0 text-sm ${selected.id === day.id ? "btn-primary" : "btn-secondary"}`}>{weekdayNames[day.weekday]}</Link>)}
        </nav>
        <section className="training-day-hero mt-4 p-4 sm:p-5">
          <p className="text-xs font-black uppercase tracking-wider">Semana {week} · {weekdayNames[selected.weekday]} · día planificado</p>
          <h2 className="mt-1 text-xl font-black leading-tight sm:text-2xl">{selected.title}</h2>
          <form method="get" className="mt-3 flex flex-wrap items-end gap-2"><input type="hidden" name="week" value={week} /><input type="hidden" name="day" value={selected.weekday} /><label className="text-xs font-bold">Fecha realizada<input className="field training-day-date mt-1" type="date" name="date" defaultValue={performedOn} required /></label><PendingButton className="btn training-day-button text-xs" >Ver fecha</PendingButton></form>
          <p className="mt-2 text-xs">Si entrenás otro día, la fecha real queda registrada por separado.</p>
        </section>

        <div className="mt-6 space-y-7">
          {selected.blocks.map((block, blockIndex) => { const blockLetter = String.fromCharCode(65 + blockIndex); return <section key={block.id} className={`training-block mx-auto w-full min-w-0 max-w-xl ${blockIndex % 2 === 0 ? "training-block-orange" : "training-block-gray"}`}>
            <h3 className="training-block-title flex items-baseline gap-2 px-1 text-xs font-black uppercase leading-relaxed tracking-widest"><span aria-hidden="true" className="size-1.5 shrink-0 self-center rounded-full bg-current" />BLOQUE {blockLetter} — {block.name}</h3>
            <ol className="mt-3 space-y-2.5 sm:space-y-3">{block.exercises.map((exercise, index) => {
              const exerciseResults = results.filter(result => result.exercise_id === exercise.id);
              const activation = isActivationBlock(block.name);
              const completed = exerciseResults.length > 0;
              const canToggle = !activation && !selectedSession?.finalized_at && (!completed || exerciseResults[0].mode === "completed");
              const showCheck = !activation && (canToggle || completed);
              return <li key={exercise.id} className="min-w-0">
              <div className="exercise-card"><details name="client-exercises" className="group min-w-0" open={query.exercise === String(exercise.id)}>
                <summary className={`flex min-h-11 cursor-pointer list-none items-center gap-2 ${showCheck ? "pr-13" : ""}`}>
                  <span className="exercise-number grid size-10 shrink-0 place-items-center rounded-full text-xs font-black">{blockLetter}{index + 1}</span>
                  <span className="min-w-0 flex-1 wrap-anywhere"><strong className="block text-sm font-black leading-snug">{exercise.name}</strong><span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-muted">{(exercise.sets || exercise.prescription) && <span className="exercise-prescription">{exercise.sets && exercise.prescription ? `${exercise.sets} × ${exercise.prescription}` : exercise.sets ? `${exercise.sets} series` : exercise.prescription}</span>}{exercise.technique_name && <span className="technique-pill">{exercise.technique_name}</span>}{exercise.rest && <span>◷ {exercise.rest}</span>}</span></span>
                  <svg aria-hidden="true" className="exercise-chevron size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                </summary>
                <div className="exercise-detail mt-3 w-full min-w-0">
                  {exercise.video_url && <a href={exercise.video_url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl"><img src={youtubeThumbnailUrl(exercise.video_url) ?? ""} alt={`Video de ${exercise.name}`} className="aspect-video w-full object-cover" /><span className="block bg-panel-raised p-2 text-center text-xs font-semibold text-accent-soft">Ver video en YouTube ↗</span></a>}
                  {exercise.work_type_name && <p className="mt-3 text-xs font-bold uppercase text-accent-soft">{exercise.work_type_name}</p>}
                  {exercise.description && <p className="mt-2 text-sm leading-relaxed text-muted">{exercise.description}</p>}
                  {exercise.instructions && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink">{exercise.instructions}</p>}
                  {activation && exercise.technique_name && <details className="technique-details mt-3"><summary>{exercise.technique_name}</summary><div className="mt-3 space-y-2 text-xs leading-relaxed"><p><strong>Simple:</strong> {exercise.technique_simple}</p><p><strong>Técnico:</strong> {exercise.technique_technical}</p><p><strong>Ejemplo:</strong> {exercise.technique_example}</p>{exercise.partner_exercise_name && <p><strong>Ejercicio asociado:</strong> {exercise.partner_exercise_name}</p>}</div></details>}
                  {(exercise.weight || exercise.rpe || exercise.rest || exercise.comments) && <p className="mt-3 text-xs leading-relaxed text-muted">{[exercise.weight && `Peso indicado: ${exercise.weight}`, exercise.rpe && `RPE indicado: ${exercise.rpe}`, exercise.rest && `Descanso: ${exercise.rest}`, exercise.comments].filter(Boolean).join(" · ")}</p>}
                  {activation ? <p className="mt-4 text-xs text-muted">Activación · seguí las indicaciones, sin registro individual.</p> : <ExerciseResultForms studentId={student.id} dayId={selected.id} exerciseId={exercise.id} week={week} day={selected.weekday} performedOn={performedOn} sets={exercise.sets} restSeconds={parseRestSeconds(exercise.rest)} results={exerciseResults} finalized={!!selectedSession?.finalized_at} technique={exercise.technique_name ? { name: exercise.technique_name, simple: exercise.technique_simple, technical: exercise.technique_technical, example: exercise.technique_example, partner: exercise.partner_exercise_name } : null} />}
                </div>
              </details>{showCheck && <div className="exercise-card-check">
                {canToggle ? <form action={saveExerciseResultAction}>
                  <input type="hidden" name="studentId" value={student.id} /><input type="hidden" name="dayId" value={selected.id} /><input type="hidden" name="exerciseId" value={exercise.id} /><input type="hidden" name="week" value={week} /><input type="hidden" name="day" value={selected.weekday} /><input type="hidden" name="performedOn" value={performedOn} /><input type="hidden" name="mode" value="completed" /><input type="hidden" name="quickComplete" value="true" />
                  <PendingButton name="undoQuickComplete" value={completed ? "true" : "false"} aria-label={`Completado sin datos: ${exercise.name}`} aria-pressed={completed} title={completed ? "Desmarcar completado" : "Completar sin datos"} className={`exercise-check ${completed ? "exercise-check-done" : ""}`}><ExerciseCheckIcon /></PendingButton>
                </form> : <span role="img" aria-label={`${exercise.name}: completado (solo lectura)`} title="Resultados registrados" className="exercise-check exercise-check-done"><ExerciseCheckIcon /></span>}
              </div>}</div>
            </li>;
            })}</ol>
          </section>; })}
        </div>

        {selectedSession?.finalized_at ? <section className="card mx-auto mt-6 w-full max-w-xl p-4 text-center"><strong className="text-accent-soft">Día finalizado</strong><p className="mt-2 text-xs text-muted">{selectedSession.done_count} de {selectedSession.total_count} ejercicios registrados · podés consultar el entrenamiento, pero no editarlo.</p></section> : <div className="mx-auto mt-6 w-full max-w-xl">
          <div className="finalize-day-action"><ConfirmAction label="Finalizar día" message="¿Confirmás que querés finalizar este día? Los ejercicios pendientes no se marcarán como completados." action={completeDayAction} hidden={{ studentId: student.id, dayId: selected.id, day: selected.weekday, week, performedOn }} triggerText="Finalizar día (sin completar ejercicios pendientes)" /></div>
          <p className="mt-2 text-center text-xs text-muted">{selectedSession ? `${selectedSession.done_count} de ${selectedSession.total_count} ejercicios completados${selectedSession.finalized_at ? " · día cerrado" : " · día abierto"}` : "Los ejercicios no cargados quedarán pendientes."}</p>
        </div>}
      </> : <p className="card mt-6 p-4 text-sm">Todavía no tenés una rutina asignada.</p>}
    </div>
  </main>;
}
