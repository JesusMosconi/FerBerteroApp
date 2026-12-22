"use client";

import { useState } from "react";

type Action = (form: FormData) => void | Promise<void>;

export function EditableTitle({ title, field, action, hidden, className = "" }: { title: string; field: string; action: Action; hidden: Record<string, string | number>; className?: string }) {
  const [editing, setEditing] = useState(false);
  return <div className="flex min-w-0 items-center gap-2">
    {editing ? <form action={action} className="flex min-w-0 flex-1 items-center gap-2">
      {Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      <input aria-label={`Editar ${title}`} className={`field min-w-0 flex-1 ${className}`} name={field} defaultValue={title} required maxLength={120} autoFocus />
      <button className="btn btn-primary text-xs" type="submit">Guardar</button>
      <button className="btn btn-secondary text-xs" type="button" onClick={() => setEditing(false)}>Cancelar</button>
    </form> : <><h2 className={`min-w-0 flex-1 ${className}`}>{title}</h2><button className="icon-button" type="button" aria-label={`Editar ${title}`} title="Editar" onClick={() => setEditing(true)}>✎</button></>}
  </div>;
}

export function ConfirmAction({ label, message, action, hidden }: { label: string; message: string; action: Action; hidden: Record<string, string | number> }) {
  const [confirming, setConfirming] = useState(false);
  return <>
    <button className="icon-button" type="button" aria-label={label} title={label} onClick={() => setConfirming(true)}>×</button>
    {confirming && <div className="confirm-backdrop" role="presentation" onClick={() => setConfirming(false)}><div className="confirm-panel" role="alertdialog" aria-modal="true" aria-label={label} onClick={event => event.stopPropagation()}>
      <h2 className="text-lg font-black">{label}</h2><p className="mt-2 text-sm text-muted">{message}</p>
      <form action={action} className="mt-5 flex flex-wrap gap-2">{Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}<button className="btn btn-primary" type="submit">Confirmar</button><button className="btn btn-secondary" type="button" onClick={() => setConfirming(false)}>Cancelar</button></form>
    </div></div>}
  </>;
}

export function CreateDay({ weekday, name, templateId, action }: { weekday: number; name: string; templateId: number; action: Action }) {
  const [creating, setCreating] = useState(false);
  return <>
    <button type="button" className="btn day-inactive shrink-0 text-sm" aria-label={`Agregar ${name}`} onClick={() => setCreating(true)}>{name}</button>
    {creating && <div className="confirm-backdrop" role="presentation" onClick={() => setCreating(false)}><div className="confirm-panel" role="dialog" aria-modal="true" aria-label={`Agregar ${name}`} onClick={event => event.stopPropagation()}>
      <h2 className="text-lg font-black">Agregar {name}</h2><form action={action} className="mt-4 grid gap-3"><input type="hidden" name="templateId" value={templateId} /><input type="hidden" name="weekday" value={weekday} /><label className="text-sm">Enfoque del día<input className="field mt-1" name="title" required maxLength={120} placeholder="Ej.: Tren superior" autoFocus /></label><div className="flex gap-2"><button className="btn btn-primary" type="submit">Guardar día</button><button className="btn btn-secondary" type="button" onClick={() => setCreating(false)}>Cancelar</button></div></form>
    </div></div>}
  </>;
}
