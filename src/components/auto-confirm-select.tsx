"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { ModalSelect } from "@/components/modal-select";
import { PendingButton } from "@/components/pending-button";

type Option = { value: string | number; label: string };
type Action = (form: FormData) => void | Promise<void>;

export function AutoConfirmSelect({ name, label, options, currentValue, action, hidden, message }: { name: string; label: string; options: Option[]; currentValue: string | number; action: Action; hidden: Record<string, string | number>; message: string }) {
  const [pending, setPending] = useState<string | null>(null);
  return <>
    <ModalSelect name={name} label={label} options={options} defaultValue={currentValue} onSelect={value => { if (value !== String(currentValue)) setPending(value); }} />
    {pending !== null && createPortal(<div className="confirm-backdrop" role="presentation" onClick={() => setPending(null)}><div className="confirm-panel" role="alertdialog" aria-modal="true" aria-label={`Confirmar ${label.toLowerCase()}`} onClick={event => event.stopPropagation()}>
      <h2 className="text-lg font-black">Confirmar {label.toLowerCase()}</h2><p className="mt-2 text-sm font-bold">{options.find(option => String(option.value) === pending)?.label}</p><p className="mt-2 text-sm text-muted">{message}</p>
      <form action={action} className="mt-5 flex flex-wrap gap-2">{Object.entries(hidden).map(([key, value]) => <input key={key} type="hidden" name={key} value={value} />)}<input type="hidden" name={name} value={pending} /><PendingButton className="btn btn-primary">Confirmar</PendingButton><button type="button" className="btn btn-secondary" autoFocus onClick={() => setPending(null)}>Cancelar</button></form>
    </div></div>, document.body)}
  </>;
}
