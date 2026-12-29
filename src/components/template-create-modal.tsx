"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { CoachIcon } from "@/components/coach-icons";
import { PendingButton } from "@/components/pending-button";

type Action = (form: FormData) => void | Promise<void>;

export function TemplateCreateModal({ kind, action, hidden = {} }: { kind: "template" | "block"; action: Action; hidden?: Record<string, string | number> }) {
  const [open, setOpen] = useState(false);
  const isTemplate = kind === "template";
  const title = isTemplate ? "Nueva plantilla" : "Agregar bloque";

  return <>
    <button type="button" className={isTemplate ? "template-new-trigger" : "template-add-block-trigger"} onClick={() => setOpen(true)}><CoachIcon name="add" className="size-4" />{title}</button>
    {open && createPortal(<div className="confirm-backdrop" role="presentation" onClick={() => setOpen(false)}><div className="confirm-panel template-create-panel" role="dialog" aria-modal="true" aria-label={title} onKeyDown={event => { if (event.key === "Escape") setOpen(false); }} onClick={event => event.stopPropagation()}>
      <h2 className="text-lg font-black">{title}</h2>
      <form action={action} className="mt-4 grid gap-3">
        {Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
        <label className="text-sm font-bold">{isTemplate ? "Nombre de la plantilla" : "Nombre del bloque"}<input name="name" className="field mt-1" required maxLength={120} placeholder={isTemplate ? "Nombre de la plantilla" : "Ej.: Trabajo principal"} autoFocus /></label>
        <div className="flex gap-2"><PendingButton className="btn btn-primary flex-1">{isTemplate ? "Crear plantilla" : "Guardar bloque"}</PendingButton><button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Cancelar</button></div>
      </form>
    </div></div>, document.body)}
  </>;
}
