"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import type { CatalogExercise, WorkType } from "@/modules/exercises/service";
import { youtubeThumbnailUrl } from "@/modules/exercises/media";
import { CoachIcon } from "@/components/coach-icons";
import { ConfirmAction } from "@/components/inline-management";
import { ModalSelect } from "@/components/modal-select";
import { PendingButton } from "@/components/pending-button";

type Action = (form: FormData) => void | Promise<void>;

function CatalogForm({ types, exercise, action }: { types: WorkType[]; exercise?: CatalogExercise; action: Action }) {
  return <form action={action} className="catalog-edit-form">
    {exercise && <input type="hidden" name="exerciseId" value={exercise.id} />}
    {exercise?.video_url && <a href={exercise.video_url} target="_blank" rel="noopener noreferrer" className="catalog-video-preview"><img src={youtubeThumbnailUrl(exercise.video_url) ?? ""} alt={`Video de ${exercise.name}`} /></a>}
    <label>Nombre<input name="name" className="field" defaultValue={exercise?.name ?? ""} required maxLength={120} placeholder="Ej.: Press banca con barra" /></label>
    <div className="catalog-form-pair">
      <ModalSelect compact name="workTypeId" label="Tipo de trabajo" defaultValue={exercise?.work_type_id} options={types.map(type => ({ value: type.id, label: type.name }))} required />
      <label>Descanso (seg)<input name="defaultRestSeconds" className="field" type="number" min="0" max="3600" defaultValue={exercise?.default_rest_seconds ?? ""} placeholder="90" /></label>
    </div>
    <label>Descripción<textarea name="description" className="field" defaultValue={exercise?.description ?? ""} maxLength={1000} rows={2} placeholder="Ej.: Pecho plano con barra" /></label>
    <label>Instrucciones<textarea name="instructions" className="field" defaultValue={exercise?.instructions ?? ""} maxLength={2000} rows={2} placeholder="Indicaciones técnicas, agarre o tempo..." /></label>
    <label>Video de YouTube<span className="catalog-video-field"><CoachIcon name="video" className="size-4" /><input name="videoUrl" type="url" defaultValue={exercise?.video_url ?? ""} maxLength={300} placeholder="https://youtube.com/watch?v=..." /></span></label>
    <PendingButton className="btn btn-primary w-full">{exercise ? "Guardar cambios" : "Crear ejercicio"}</PendingButton>
  </form>;
}

export function CatalogLibrary({ types, exercises, createAction, updateAction, archiveAction }: { types: WorkType[]; exercises: CatalogExercise[]; createAction: Action; updateAction: Action; archiveAction: Action }) {
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const normalizedQuery = query.trim().toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const matches = (name: string) => name.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(normalizedQuery);
  const groups = types.map(type => ({ type, items: exercises.filter(exercise => exercise.work_type_id === type.id && matches(exercise.name)) })).filter(group => group.items.length > 0);

  return <section className="catalog-library">
    <div className="catalog-library-toolbar">
      <div className="catalog-library-heading"><h2>Biblioteca</h2><span>{exercises.length}</span></div>
      <button type="button" className="catalog-new-trigger" onClick={() => setCreating(true)}><CoachIcon name="add" className="size-4" />Nuevo ejercicio</button>
      <label className="catalog-search"><CoachIcon name="search" className="size-4" /><span className="sr-only">Buscar ejercicio</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Buscar ejercicio..." /></label>
    </div>
    {exercises.length === 0 ? <p className="catalog-empty">Todavía no hay ejercicios. Creá el primero para usarlo en una plantilla.</p> : groups.length === 0 ? <p className="catalog-empty">No se encontraron ejercicios.</p> :
      <div className="catalog-groups">{groups.map(({ type, items }) => <section key={type.id} aria-label={type.name}>
        <div className="catalog-group-heading"><h3>{type.name}</h3><span>{items.length}</span></div>
        <div className="catalog-group-items">{items.map(exercise => <div key={exercise.id} className="catalog-entry">
          <details><summary><span className="catalog-entry-title"><strong>{exercise.name}</strong><small>{exercise.work_type_name}</small></span><CoachIcon name="chevron" className="catalog-entry-chevron" /></summary><CatalogForm types={types} exercise={exercise} action={updateAction} /></details>
          <div className="catalog-archive"><ConfirmAction label={`Archivar ${exercise.name}`} message="Dejará de aparecer para plantillas nuevas. Las copias existentes se conservan." action={archiveAction} hidden={{ exerciseId: exercise.id }} icon={<CoachIcon name="trash" className="size-4" />} /></div>
        </div>)}</div>
      </section>)}</div>}
    {creating && createPortal(<div className="confirm-backdrop" role="presentation" onClick={() => setCreating(false)}><div className="confirm-panel catalog-create-panel" role="dialog" aria-modal="true" aria-label="Nuevo ejercicio" onKeyDown={event => { if (event.key === "Escape") setCreating(false); }} onClick={event => event.stopPropagation()}>
      <div className="catalog-create-heading"><h2>Nuevo ejercicio</h2><button type="button" aria-label="Cerrar" onClick={() => setCreating(false)}>×</button></div>
      <CatalogForm types={types} action={createAction} />
    </div></div>, document.body)}
  </section>;
}
