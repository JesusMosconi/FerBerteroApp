import { PendingButton } from "@/components/pending-button";
import Link from "next/link";
import { BrandHeader } from "@/components/brand-header";
import { ModalSelect } from "@/components/modal-select";
import { listCatalogExercises, listWorkTypes } from "@/modules/exercises/service";
import { createCatalogAction, updateCatalogAction, archiveCatalogAction } from "@/app/fer/manage-actions";
import { requireCoach } from "@/modules/auth/session";
import { youtubeThumbnailUrl } from "@/modules/exercises/media";
import { ConfirmAction } from "@/components/inline-management";

export const dynamic = "force-dynamic";

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireCoach();
  const [types, exercises, params] = await Promise.all([listWorkTypes(), listCatalogExercises(), searchParams]);
  const groupedExercises = types.map(type => ({ type, items: exercises.filter(exercise => exercise.work_type_id === type.id) })).filter(group => group.items.length > 0);
  return <main className="admin-workspace mx-auto min-h-screen w-full max-w-5xl px-5 pb-16 pt-5 sm:px-8 sm:pt-8">
    <BrandHeader view="Fer" />
    <div className="mx-auto max-w-2xl">
      <Link href="/fer" className="text-sm font-bold text-accent-soft">← Volver al panel</Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-accent">Biblioteca de Fer</p>
      <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">Ejercicios</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">Creá ejercicios reutilizables. Editar esta ficha no cambia las rutinas que ya los copiaron.</p>
      {params.error && <p role="alert" className="mt-4 rounded-lg border border-accent p-3 text-sm text-accent-soft">No se pudo guardar. Revisá los campos o si ya existe un ejercicio con ese nombre y tipo.</p>}

      <section className="mt-7">
        <div className="flex items-end justify-between gap-3"><h2 className="text-lg font-black uppercase">Biblioteca</h2><span className="text-sm text-muted">{exercises.length} ejercicios</span></div>
        {exercises.length === 0 ? <p className="card mt-3 p-4 text-sm text-muted">Todavía no hay ejercicios. Creá el primero para usarlo en una plantilla.</p> :
          <div className="mt-5 space-y-7">{groupedExercises.map(({ type, items }) => <section key={type.id} aria-label={type.name}><div className="mb-3 flex items-center justify-between gap-2"><h3 className="text-sm font-black uppercase tracking-wide text-accent-soft">{type.name}</h3><span className="text-xs font-bold text-muted">{items.length}</span></div><div className="space-y-2">{items.map(exercise => <div key={exercise.id} className="catalog-exercise-card card p-4"><div className="flex items-start gap-2"><details className="min-w-0 flex-1">
            <summary className="cursor-pointer text-sm font-bold">{exercise.name}<span className="mt-1 block text-xs font-normal text-accent-soft">{exercise.work_type_name}</span></summary>
            <form action={updateCatalogAction} className="mt-4 grid gap-3 border-t border-line pt-4">
              <input type="hidden" name="exerciseId" value={exercise.id} />
              {exercise.video_url && <a href={exercise.video_url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl"><img src={youtubeThumbnailUrl(exercise.video_url) ?? ""} alt={`Video de ${exercise.name}`} className="aspect-video w-full object-cover" /></a>}
              <label className="text-sm">Nombre<input name="name" className="field mt-1" defaultValue={exercise.name} required maxLength={120} /></label>
              <ModalSelect compact name="workTypeId" label="Tipo de trabajo" defaultValue={exercise.work_type_id} options={types.map(type => ({ value: type.id, label: type.name }))} required />
              <label className="text-sm">Descripción<textarea name="description" className="field mt-1" defaultValue={exercise.description} maxLength={1000} rows={2} /></label>
              <label className="text-sm">Instrucciones<textarea name="instructions" className="field mt-1" defaultValue={exercise.instructions} maxLength={2000} rows={3} /></label>
              <label className="text-sm">Video de YouTube<input name="videoUrl" className="field mt-1" type="url" defaultValue={exercise.video_url ?? ""} maxLength={300} /></label>
              <label className="text-sm">Descanso predeterminado (segundos)<input name="defaultRestSeconds" className="field mt-1" type="number" min="0" max="3600" defaultValue={exercise.default_rest_seconds ?? ""} /></label>
              <PendingButton  className="btn btn-primary w-full">Guardar cambios</PendingButton>
            </form>
          </details><ConfirmAction label={`Archivar ${exercise.name}`} message="Dejará de aparecer para plantillas nuevas. Las copias existentes se conservan." action={archiveCatalogAction} hidden={{ exerciseId: exercise.id }} /></div></div>)}</div></section>)}</div>}
      </section>
      <details className="card mt-6 p-4 sm:p-5"><summary className="cursor-pointer text-sm font-bold text-accent-soft">Crear nuevo ejercicio</summary>
        <h2 className="text-lg font-black uppercase">Nuevo ejercicio</h2>
        <form action={createCatalogAction} className="mt-4 grid gap-3">
          <label className="text-sm">Nombre<input name="name" className="field mt-1" required maxLength={120} /></label>
          <ModalSelect compact name="workTypeId" label="Tipo de trabajo" options={types.map(type => ({ value: type.id, label: type.name }))} required />
          <label className="text-sm">Descripción<textarea name="description" className="field mt-1" maxLength={1000} rows={2} /></label>
          <label className="text-sm">Instrucciones<textarea name="instructions" className="field mt-1" maxLength={2000} rows={3} /></label>
          <label className="text-sm">Video de YouTube<input name="videoUrl" className="field mt-1" type="url" placeholder="https://youtu.be/..." maxLength={300} /></label>
          <label className="text-sm">Descanso predeterminado (segundos)<input name="defaultRestSeconds" className="field mt-1" type="number" min="0" max="3600" /></label>
          <PendingButton  className="btn btn-primary w-full">Crear ejercicio</PendingButton>
        </form>
      </details>

    </div>
  </main>;
}
