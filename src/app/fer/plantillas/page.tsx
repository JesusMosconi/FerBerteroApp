import { PendingButton } from "@/components/pending-button";
import Link from "next/link";
import { BrandHeader } from "@/components/brand-header";
import { ModalSelect } from "@/components/modal-select";
import { listCatalogExercises } from "@/modules/exercises/service";
import { listTemplates, weekdayNames } from "@/modules/routines/repository";
import { listTemplateDays } from "@/modules/routines/service";
import { createTemplateAction, renameTemplateAction, addTemplateDayAction, renameTemplateDayAction, removeTemplateDayAction, addTemplateBlockAction, renameTemplateBlockAction, removeTemplateBlockAction, addTemplateExerciseAction, updateTemplateExerciseAction, removeTemplateExerciseAction } from "@/app/fer/manage-actions";
import { requireCoach } from "@/modules/auth/session";
import { listTechniques } from "@/modules/techniques/service";
import { CreateDay, EditableTitle, ConfirmAction } from "@/components/inline-management";
import { RoutineExerciseSummary } from "@/components/routine-exercise-summary";
import { CoachIcon } from "@/components/coach-icons";
import { TemplateCreateModal } from "@/components/template-create-modal";

export const dynamic = "force-dynamic";

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<{ template?: string; day?: string; error?: string }> }) {
  await requireCoach();
  const params = await searchParams;
  const [templates, catalog, techniques] = await Promise.all([listTemplates(), listCatalogExercises(), listTechniques()]);
  const selected = templates.find(template => template.id === Number(params.template)) ?? templates[0];
  const days = selected ? await listTemplateDays(selected.id) : [];
  const day = days.find(item => item.weekday === Number(params.day)) ?? days[0];

  return <main className="admin-workspace template-workspace mx-auto min-h-screen w-full max-w-5xl px-5 pb-16 pt-5 sm:px-8 sm:pt-8">
    <BrandHeader view="Fer" />
    <div className="mx-auto max-w-4xl">
      <Link href="/fer" className="text-sm font-bold text-accent-soft">← Volver al panel</Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-accent">Planificación reutilizable</p>
      <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">Plantillas</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Armá días y bloques reutilizables. Los cambios aplican solo a nuevas asignaciones.</p>
      {params.error && <p role="alert" className="mt-4 rounded-lg border border-accent p-3 text-sm text-accent-soft">No se pudo guardar. Revisá los campos o si ya existe un día con ese número.</p>}

      <div className="mt-4 grid min-w-0 gap-3 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-5">
        <aside className="card template-list-card h-fit p-4">
          <div className="template-list-heading"><h2>Mis plantillas ({templates.length})</h2><TemplateCreateModal kind="template" action={createTemplateAction} /></div>
          <nav className="template-list-nav" aria-label="Elegir plantilla">{templates.map(template => <Link key={template.id} href={`/fer/plantillas?template=${template.id}`} aria-current={selected?.id === template.id ? "page" : undefined} className={`template-list-item ${selected?.id === template.id ? "template-list-item-active" : ""}`}><span>{template.name}</span>{selected?.id === template.id ? <CoachIcon name="check" className="size-4" /> : <CoachIcon name="chevron" className="template-list-chevron size-4" />}</Link>)}</nav>
        </aside>

        <div className="min-w-0 space-y-4">
          {selected ? <>
            <section className="card template-editor-card min-w-0 p-4 sm:p-5">
              <p className="template-kicker">Editando plantilla</p>
              <EditableTitle title={selected.name} field="name" action={renameTemplateAction} hidden={{ templateId: selected.id, weekday: day?.weekday ?? "" }} className="text-lg font-black uppercase" templateStyle />
              <h2 className="template-days-label">Días de entrenamiento</h2>
              <nav className="template-days" aria-label="Días de la plantilla">{[1, 2, 3, 4, 5, 6, 7].map(weekday => {
                const item = days.find(candidate => candidate.weekday === weekday);
                return item ? <Link key={weekday} href={`/fer/plantillas?template=${selected.id}&day=${weekday}`} aria-current={day?.id === item.id ? "page" : undefined} className={`template-day ${day?.id === item.id ? "template-day-active" : ""}`}>{weekdayNames[weekday].slice(0, 3)}</Link> : <CreateDay key={weekday} weekday={weekday} name={weekdayNames[weekday]} shortName={weekdayNames[weekday].slice(0, 3)} templateId={selected.id} action={addTemplateDayAction} />;
              })}</nav>
              {!day && <p className="mt-4 text-sm text-muted">Agregá un día para empezar a armar la plantilla.</p>}
              {day && <div className="template-day-content">
              <p className="template-kicker">{weekdayNames[day.weekday]}</p>
              <div className="template-day-heading"><div className="min-w-0 flex-1"><EditableTitle title={day.title} field="title" action={renameTemplateDayAction} hidden={{ templateId: selected.id, weekday: day.weekday, dayId: day.id }} className="text-base font-black uppercase" templateStyle /></div><ConfirmAction label={`Eliminar ${weekdayNames[day.weekday]}`} message="Se eliminarán el día y todos sus bloques y ejercicios de esta plantilla." action={removeTemplateDayAction} hidden={{ templateId: selected.id, dayId: day.id }} /></div>

              <div className="mt-5 space-y-5">{day.blocks.map(block => <section key={block.id} className="min-w-0">
                <div className="template-block-heading"><div className="min-w-0 flex-1"><EditableTitle title={block.name} field="name" action={renameTemplateBlockAction} hidden={{ templateId: selected.id, weekday: day.weekday, blockId: block.id }} className="text-xs font-bold uppercase tracking-widest text-accent-soft" templateStyle /></div><ConfirmAction label={`Eliminar ${block.name}`} message="Se eliminarán este bloque y sus ejercicios de la plantilla." action={removeTemplateBlockAction} hidden={{ templateId: selected.id, weekday: day.weekday, blockId: block.id }} /></div>
                <div className="template-exercises">{block.exercises.map((exercise, index) => <details name="template-exercises" key={exercise.id} className="template-exercise-card exercise-card group min-w-0">
                  <RoutineExerciseSummary index={index} name={exercise.name} sets={exercise.sets} prescription={exercise.prescription} techniqueName={exercise.technique_name} rest={exercise.rest} />
                  <div className="template-exercise-context">{exercise.work_type_name && <p className="text-accent-soft">{exercise.work_type_name}</p>}{exercise.description && <p>{exercise.description}</p>}{exercise.instructions && <p>{exercise.instructions}</p>}</div>
                  <form action={updateTemplateExerciseAction} className="template-exercise-form">
                    <input type="hidden" name="templateId" value={selected.id} /><input type="hidden" name="weekday" value={day.weekday} /><input type="hidden" name="exerciseId" value={exercise.id} />
                    <div className="template-metrics">
                      <label>Series<input className="field" name="sets" type="number" min="1" max="100" defaultValue={exercise.sets ?? ""} /></label>
                      <label>Reps / tiempo<input className="field" name="prescription" defaultValue={exercise.prescription ?? ""} maxLength={100} /></label>
                      <label>Peso (kg)<input className="field" name="weight" defaultValue={exercise.weight ?? ""} maxLength={60} /></label>
                    </div>
                    <div className="template-pairs">
                      <label>RPE<input className="field" name="rpe" defaultValue={exercise.rpe ?? ""} maxLength={60} placeholder="Ej.: 8" /></label>
                      <label>Pausa<input className="field" name="rest" defaultValue={exercise.rest ?? ""} maxLength={60} placeholder="Ej.: 90s" /></label>
                      <ModalSelect compact name="techniqueId" label="Técnica" defaultValue={exercise.technique_id ?? ""} options={[{ value: "", label: "Sin técnica" }, ...techniques.map(technique => ({ value: technique.id, label: technique.name }))]} />
                      <ModalSelect compact name="partnerExerciseId" label="Ejercicio asociado" defaultValue={exercise.partner_exercise_id ?? ""} options={[{ value: "", label: "Sin asociación" }, ...block.exercises.filter(other => other.id !== exercise.id).map(other => ({ value: other.id, label: other.name }))]} />
                    </div>
                    <label>Notas<textarea className="field" name="comments" defaultValue={exercise.comments ?? ""} maxLength={500} placeholder="Indicaciones para el alumno..." /></label>
                    <div className="template-exercise-actions"><PendingButton className="btn btn-primary">Guardar indicaciones</PendingButton><ConfirmAction label={`Quitar ${exercise.name} de este bloque`} message="Se quitará el ejercicio de este bloque de la plantilla." action={removeTemplateExerciseAction} hidden={{ templateId: selected.id, weekday: day.weekday, exerciseId: exercise.id }} /></div>
                  </form>
                </details>)}</div>
                {catalog.length > 0 ? <details className="template-add-exercise">
                  <summary><CoachIcon name="add" className="size-4" />Agregar ejercicio</summary>
                  <form action={addTemplateExerciseAction} className="template-add-exercise-form">
                    <input type="hidden" name="templateId" value={selected.id} /><input type="hidden" name="weekday" value={day.weekday} /><input type="hidden" name="blockId" value={block.id} />
                    <ModalSelect name="catalogExerciseId" label="Ejercicio" options={catalog.map(item => ({ value: item.id, label: `${item.name} · ${item.work_type_name}` }))} required />
                    <div className="template-metrics">
                      <label>Series<input className="field" name="sets" type="number" min="1" max="100" /></label>
                      <label>Reps / tiempo<input className="field" name="prescription" maxLength={100} placeholder="8–12" /></label>
                      <label>Peso (kg)<input className="field" name="weight" maxLength={60} /></label>
                    </div>
                    <div className="template-pairs">
                      <label>RPE<input className="field" name="rpe" maxLength={60} placeholder="Ej.: 8" /></label>
                      <label>Pausa<input className="field" name="rest" maxLength={60} placeholder="Ej.: 90s" /></label>
                    </div>
                    <ModalSelect compact name="techniqueId" label="Técnica" defaultValue="" options={[{ value: "", label: "Sin técnica" }, ...techniques.filter(item => !item.pair_required).map(technique => ({ value: technique.id, label: technique.name }))]} />
                    <label>Notas<textarea className="field" name="comments" maxLength={500} placeholder="Indicaciones para el alumno..." /></label>
                    <PendingButton className="btn btn-primary">Agregar al bloque</PendingButton>
                  </form>
                </details> : <p className="mt-3 text-xs text-muted">Para agregar ejercicios, primero <Link className="text-accent-soft underline" href="/fer/ejercicios">creá uno en la biblioteca</Link>.</p>}
              </section>)}</div>
              <TemplateCreateModal kind="block" action={addTemplateBlockAction} hidden={{ templateId: selected.id, weekday: day.weekday, dayId: day.id }} />
              </div>}
            </section>
          </> : <p className="card p-4 text-sm text-muted">Creá una plantilla para comenzar.</p>}
        </div>
      </div>
    </div>
  </main>;
}
