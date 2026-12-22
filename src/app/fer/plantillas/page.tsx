import Link from "next/link";
import { BrandHeader } from "@/components/brand-header";
import { listCatalogExercises } from "@/modules/exercises/service";
import { listTemplates, weekdayNames } from "@/modules/routines/repository";
import { listTemplateDays } from "@/modules/routines/service";
import { createTemplateAction, renameTemplateAction, addTemplateDayAction, renameTemplateDayAction, removeTemplateDayAction, addTemplateBlockAction, renameTemplateBlockAction, removeTemplateBlockAction, addTemplateExerciseAction, updateTemplateExerciseAction, removeTemplateExerciseAction } from "@/app/fer/manage-actions";
import { requireCoach } from "@/modules/auth/session";
import { listTechniques } from "@/modules/techniques/service";

export const dynamic = "force-dynamic";

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<{ template?: string; day?: string; error?: string }> }) {
  await requireCoach();
  const params = await searchParams;
  const [templates, catalog, techniques] = await Promise.all([listTemplates(), listCatalogExercises(), listTechniques()]);
  const selected = templates.find(template => template.id === Number(params.template)) ?? templates[0];
  const days = selected ? await listTemplateDays(selected.id) : [];
  const day = days.find(item => item.weekday === Number(params.day)) ?? days[0];
  const unusedWeekdays = [1, 2, 3, 4, 5].filter(weekday => !days.some(item => item.weekday === weekday));

  return <main className="admin-workspace mx-auto min-h-screen w-full max-w-5xl px-5 pb-16 pt-5 sm:px-8 sm:pt-8">
    <BrandHeader view="Fer" />
    <div className="mx-auto max-w-4xl">
      <Link href="/fer" className="text-sm font-bold text-accent-soft">← Volver al panel</Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-accent">Planificación reutilizable</p>
      <h1 className="mt-2 text-3xl font-black uppercase leading-none sm:text-4xl">Plantillas</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">Armá días y bloques, agregá ejercicios de la biblioteca y definí sus series. Los cambios se usan en asignaciones nuevas; las existentes no se modifican.</p>
      {params.error && <p role="alert" className="mt-4 rounded-lg border border-accent p-3 text-sm text-accent-soft">No se pudo guardar. Revisá los campos o si ya existe un día con ese número.</p>}

      <div className="mt-6 grid min-w-0 gap-5 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-7">
        <aside className="card h-fit p-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-accent-soft">Mis plantillas</h2>
          <nav className="mt-3 grid gap-2" aria-label="Elegir plantilla">{templates.map(template => <Link key={template.id} href={`/fer/plantillas?template=${template.id}`} className={`btn min-w-0 justify-start text-left text-sm ${selected?.id === template.id ? "btn-primary" : "btn-secondary"}`}>{template.name}</Link>)}</nav>
          <form action={createTemplateAction} className="mt-5 grid gap-2 border-t border-line pt-4"><label className="text-sm">Nueva plantilla<input name="name" className="field mt-1" required maxLength={120} placeholder="Nombre de la rutina" /></label><button className="btn btn-primary w-full text-sm" type="submit">Crear plantilla</button></form>
        </aside>

        <div className="min-w-0 space-y-4">
          {selected ? <>
            <section className="card p-4 sm:p-5">
              <h2 className="text-lg font-black uppercase">{selected.name}</h2>
              <details className="mt-3 text-sm"><summary className="cursor-pointer text-accent-soft">Cambiar nombre</summary><form action={renameTemplateAction} className="mt-3 grid gap-2"><input type="hidden" name="templateId" value={selected.id} /><input type="hidden" name="weekday" value={day?.weekday ?? ""} /><input name="name" className="field" defaultValue={selected.name} required maxLength={120} /><button className="btn btn-secondary" type="submit">Guardar nombre</button></form></details>
            </section>

            <section className="card min-w-0 p-4 sm:p-5">
              <h2 className="text-lg font-black uppercase">Días de entrenamiento</h2>
              {days.length > 0 && <nav className="day-strip mt-3 flex max-w-full gap-2 overflow-x-auto pb-2" aria-label="Días de la plantilla">{days.map(item => <Link key={item.id} href={`/fer/plantillas?template=${selected.id}&day=${item.weekday}`} className={`btn shrink-0 text-sm ${day?.id === item.id ? "btn-primary" : "btn-secondary"}`}>{weekdayNames[item.weekday]}</Link>)}</nav>}
              {unusedWeekdays.length > 0 && <details className="mt-4 rounded-lg border border-line p-3"><summary className="cursor-pointer text-sm font-bold text-accent-soft">Agregar día</summary><form action={addTemplateDayAction} className="mt-3 grid gap-3"><input type="hidden" name="templateId" value={selected.id} /><label className="text-sm">Día<select className="field mt-1" name="weekday">{unusedWeekdays.map(weekday => <option key={weekday} value={weekday}>{weekdayNames[weekday]}</option>)}</select></label><label className="text-sm">Enfoque del día<input className="field mt-1" name="title" required maxLength={120} placeholder="Ej.: Tren superior · empuje" /></label><button className="btn btn-primary" type="submit">Guardar día</button></form></details>}
              {!day && <p className="mt-4 text-sm text-muted">Agregá un día para empezar a armar la plantilla.</p>}
            </section>

            {day && <section className="card min-w-0 p-4 sm:p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-accent-soft">{weekdayNames[day.weekday]}</p>
              <h2 className="mt-1 text-lg font-black uppercase">{day.title}</h2>
              <details className="mt-3 text-sm"><summary className="cursor-pointer text-accent-soft">Editar día</summary><form action={renameTemplateDayAction} className="mt-3 grid gap-2"><input type="hidden" name="templateId" value={selected.id} /><input type="hidden" name="weekday" value={day.weekday} /><input type="hidden" name="dayId" value={day.id} /><label>Enfoque<input className="field mt-1" name="title" defaultValue={day.title} required maxLength={120} /></label><button className="btn btn-secondary" type="submit">Guardar enfoque</button></form><form action={removeTemplateDayAction} className="mt-3"><input type="hidden" name="templateId" value={selected.id} /><input type="hidden" name="dayId" value={day.id} /><button className="text-xs text-muted underline" type="submit">Eliminar este día y sus bloques</button></form></details>

              <div className="mt-5 space-y-5">{day.blocks.map(block => <section key={block.id} className="min-w-0 rounded-lg border border-line bg-panel-raised p-3 sm:p-4">
                <h3 className="text-sm font-black uppercase text-accent-soft">{block.name}</h3>
                <details className="mt-2 text-xs"><summary className="cursor-pointer text-muted">Editar bloque</summary><form action={renameTemplateBlockAction} className="mt-3 grid gap-2"><input type="hidden" name="templateId" value={selected.id} /><input type="hidden" name="weekday" value={day.weekday} /><input type="hidden" name="blockId" value={block.id} /><input name="name" className="field" defaultValue={block.name} required maxLength={120} /><button className="btn btn-secondary" type="submit">Guardar bloque</button></form><form action={removeTemplateBlockAction} className="mt-3"><input type="hidden" name="templateId" value={selected.id} /><input type="hidden" name="weekday" value={day.weekday} /><input type="hidden" name="blockId" value={block.id} /><button className="text-xs text-muted underline" type="submit">Eliminar bloque y ejercicios</button></form></details>
                <div className="mt-3 space-y-2">{block.exercises.map(exercise => <details key={exercise.id} className="rounded-lg border border-line bg-panel p-3"><summary className="cursor-pointer text-sm font-semibold">{exercise.name}<span className="mt-1 block text-xs font-normal text-muted">{exercise.sets ? `${exercise.sets} series` : ""} {exercise.prescription}{exercise.technique_name ? ` · ${exercise.technique_name}` : ""}</span></summary><div className="mt-3 border-t border-line pt-3 text-xs leading-relaxed text-muted">{exercise.work_type_name && <p className="text-accent-soft">{exercise.work_type_name}</p>}{exercise.description && <p className="mt-1">{exercise.description}</p>}{exercise.instructions && <p className="mt-1">{exercise.instructions}</p>}</div><form action={updateTemplateExerciseAction} className="mt-3 grid gap-2"><input type="hidden" name="templateId" value={selected.id} /><input type="hidden" name="weekday" value={day.weekday} /><input type="hidden" name="exerciseId" value={exercise.id} /><label className="text-xs">Series<input className="field mt-1" name="sets" type="number" min="1" max="100" defaultValue={exercise.sets ?? ""} /></label><label className="text-xs">Repeticiones o tiempo<input className="field mt-1" name="prescription" defaultValue={exercise.prescription ?? ""} maxLength={100} /></label><label className="text-xs">Peso<input className="field mt-1" name="weight" defaultValue={exercise.weight ?? ""} maxLength={60} /></label><label className="text-xs">RPE<input className="field mt-1" name="rpe" defaultValue={exercise.rpe ?? ""} maxLength={60} /></label><label className="text-xs">Pausa<input className="field mt-1" name="rest" defaultValue={exercise.rest ?? ""} maxLength={60} /></label><label className="text-xs">Notas<textarea className="field mt-1" name="comments" defaultValue={exercise.comments ?? ""} maxLength={500} /></label><label className="text-xs">Técnica<select className="field mt-1" name="techniqueId" defaultValue={exercise.technique_id ?? ""}><option value="">Sin técnica</option>{techniques.map(technique => <option key={technique.id} value={technique.id}>{technique.name}</option>)}</select></label><label className="text-xs">Ejercicio asociado<select className="field mt-1" name="partnerExerciseId" defaultValue={exercise.partner_exercise_id ?? ""}><option value="">Sin asociación</option>{block.exercises.filter(other => other.id !== exercise.id).map(other => <option key={other.id} value={other.id}>{other.name}</option>)}</select></label><button className="btn btn-secondary" type="submit">Guardar indicaciones</button></form><form action={removeTemplateExerciseAction} className="mt-3"><input type="hidden" name="templateId" value={selected.id} /><input type="hidden" name="weekday" value={day.weekday} /><input type="hidden" name="exerciseId" value={exercise.id} /><button className="text-xs text-muted underline" type="submit">Quitar de este bloque</button></form></details>)}</div>
                {catalog.length > 0 ? <details className="mt-3 rounded-lg border border-line p-3"><summary className="cursor-pointer text-sm font-bold text-accent-soft">Agregar ejercicio</summary><form action={addTemplateExerciseAction} className="mt-3 grid gap-3"><input type="hidden" name="templateId" value={selected.id} /><input type="hidden" name="weekday" value={day.weekday} /><input type="hidden" name="blockId" value={block.id} /><label className="text-sm">Ejercicio<select className="field mt-1" name="catalogExerciseId">{catalog.map(item => <option key={item.id} value={item.id}>{item.name} · {item.work_type_name}</option>)}</select></label><label className="text-sm">Series<input className="field mt-1" name="sets" type="number" min="1" max="100" /></label><label className="text-sm">Repeticiones o tiempo<input className="field mt-1" name="prescription" maxLength={100} placeholder="8–12, 20 s por lado…" /></label><label className="text-sm">Peso<input className="field mt-1" name="weight" maxLength={60} /></label><label className="text-sm">RPE<input className="field mt-1" name="rpe" maxLength={60} /></label><label className="text-sm">Pausa<input className="field mt-1" name="rest" maxLength={60} /></label><label className="text-sm">Notas<textarea className="field mt-1" name="comments" maxLength={500} /></label><label className="text-sm">Técnica<select className="field mt-1" name="techniqueId"><option value="">Sin técnica</option>{techniques.filter(item => !item.pair_required).map(technique => <option key={technique.id} value={technique.id}>{technique.name}</option>)}</select></label><button className="btn btn-primary" type="submit">Agregar al bloque</button></form></details> : <p className="mt-3 text-xs text-muted">Para agregar ejercicios, primero <Link className="text-accent-soft underline" href="/fer/ejercicios">creá uno en la biblioteca</Link>.</p>}
              </section>)}</div>
              <details className="mt-5 rounded-lg border border-line p-3"><summary className="cursor-pointer text-sm font-bold text-accent-soft">Agregar bloque</summary><form action={addTemplateBlockAction} className="mt-3 grid gap-3"><input type="hidden" name="templateId" value={selected.id} /><input type="hidden" name="weekday" value={day.weekday} /><input type="hidden" name="dayId" value={day.id} /><label className="text-sm">Nombre del bloque<input name="name" className="field mt-1" required maxLength={120} placeholder="Ej.: Trabajo principal" /></label><button className="btn btn-primary" type="submit">Guardar bloque</button></form></details>
            </section>}
          </> : <p className="card p-4 text-sm text-muted">Creá una plantilla para comenzar.</p>}
        </div>
      </div>
    </div>
  </main>;
}
