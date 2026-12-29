"use client";

import { PendingButton } from "@/components/pending-button";
import { TrashIcon } from "@/components/trash-icon";
import { CoachIcon } from "@/components/coach-icons";
import { createPortal } from "react-dom";

import { useState, type ReactNode } from "react";

type Action = (form: FormData) => void | Promise<void>;

export function EditableTitle({ title, field, action, hidden, className = "", templateStyle = false }: { title: string; field: string; action: Action; hidden: Record<string, string | number>; className?: string; templateStyle?: boolean }) {
  const [editing, setEditing] = useState(false);
  return <div className="flex min-w-0 items-center gap-2">
    {editing ? <form action={action} className="flex min-w-0 flex-1 items-center gap-2">
      {Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      <input aria-label={`Editar ${title}`} className={`field min-w-0 flex-1 ${className}`} name={field} defaultValue={title} required maxLength={120} autoFocus />
      <PendingButton className="btn btn-primary compact-action text-xs" >Guardar</PendingButton>
      <button className="btn btn-secondary compact-action text-xs" type="button" onClick={() => setEditing(false)}>Cancelar</button>
    </form> : <><h2 className={`min-w-0 flex-1 ${className}`}>{title}</h2><button className={templateStyle ? "template-edit-button" : "icon-button"} type="button" aria-label={`Editar ${title}`} title="Editar" onClick={() => setEditing(true)}>{templateStyle ? <CoachIcon name="pencil" className="size-4" /> : "✎"}</button></>}
  </div>;
}

export function ConfirmAction({ label, message, action, hidden, triggerText, triggerIcon, icon, danger = false }: { label: string; message: string; action: Action; hidden: Record<string, string | number>; triggerText?: string; triggerIcon?: ReactNode; icon?: ReactNode; danger?: boolean }) {
  const [confirming, setConfirming] = useState(false);
  return <>
    <button className={triggerText ? `btn compact-action text-xs ${danger ? "logout-trigger" : "btn-secondary"}` : "icon-button icon-button-danger"} type="button" aria-label={label} title={label} onClick={() => setConfirming(true)}>{triggerText ? <>{triggerIcon}{triggerText}</> : icon ?? <TrashIcon />}</button>
    {confirming && createPortal(<div className="confirm-backdrop" role="presentation" onClick={() => setConfirming(false)}><div className="confirm-panel" role="alertdialog" aria-modal="true" aria-label={label} onKeyDown={event => { if (event.key === "Escape") setConfirming(false); }} onClick={event => event.stopPropagation()}>
      <h2 className="text-lg font-black">{label}</h2><p className="mt-2 text-sm text-muted">{message}</p>
      <form action={action} className="mt-5 flex flex-wrap gap-2">{Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}<PendingButton className="btn btn-primary">Confirmar</PendingButton><button className="btn btn-secondary" type="button" autoFocus onClick={() => setConfirming(false)}>Cancelar</button></form>
    </div></div>, document.body)}
  </>;
}

export function CreateDay({ weekday, name, shortName, templateId, action }: { weekday: number; name: string; shortName?: string; templateId: number; action: Action }) {
  const [creating, setCreating] = useState(false);
  return <>
    <button type="button" className="btn day-inactive shrink-0 text-sm" aria-label={`Agregar ${name}`} onClick={() => setCreating(true)}>{shortName ?? name}</button>
    {creating && <div className="confirm-backdrop" role="presentation" onClick={() => setCreating(false)}><div className="confirm-panel create-day-panel" role="dialog" aria-modal="true" aria-label={`Agregar ${name}`} onClick={event => event.stopPropagation()}>
      <h2 className="text-lg font-black">Agregar {name}</h2><form action={action} className="mt-4 grid gap-3"><input type="hidden" name="templateId" value={templateId} /><input type="hidden" name="weekday" value={weekday} /><label className="text-sm">Enfoque del día<input className="field mt-1" name="title" required maxLength={120} placeholder="Ej.: Tren superior" autoFocus /></label><div className="flex gap-2"><PendingButton className="btn btn-primary" >Guardar día</PendingButton><button className="btn btn-secondary" type="button" onClick={() => setCreating(false)}>Cancelar</button></div></form>
    </div></div>}
  </>;
}
