"use client";

import { useEffect, useRef, useState } from "react";

type Option = { value: string | number; label: string };

export function ModalSelect({ name, label, options, defaultValue, required = false, compact = false }: { name: string; label: string; options: Option[]; defaultValue?: string | number; required?: boolean; compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [value, setValue] = useState(String(defaultValue ?? options[0]?.value ?? ""));
  const selected = options.find(option => String(option.value) === value);

  useEffect(() => {
    if (!required) return;
    const form = trigger.current?.closest("form");
    if (!form) return;
    const validate = (event: Event) => {
      if (value) return;
      event.preventDefault();
      event.stopPropagation();
      dialog.current?.showModal();
    };
    form.addEventListener("submit", validate, true);
    return () => form.removeEventListener("submit", validate, true);
  }, [required, value]);

  return <div className={compact ? "modal-select modal-select-compact" : "modal-select"}>
    <span className="modal-select-label">{label}</span>
    <input type="hidden" name={name} value={value} />
    <button ref={trigger} type="button" className="field modal-select-trigger" aria-label={label} onClick={() => dialog.current?.showModal()}>
      <span>{selected?.label ?? `Seleccionar ${label.toLowerCase()}`}</span><svg className="select-chevron" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    <dialog ref={dialog} className={compact ? "selection-dialog selection-dialog-compact" : "selection-dialog"} aria-label={label} onClick={event => { if (event.target === dialog.current) dialog.current?.close(); }}>
      <div className="selection-dialog-content">
        <div className="selection-dialog-heading"><h2>{label}</h2><button type="button" aria-label="Cerrar" onClick={() => dialog.current?.close()}>×</button></div>
        <div className="selection-options">{options.map(option => <button type="button" key={option.value} className={String(option.value) === value ? "selection-option selected" : "selection-option"} aria-pressed={String(option.value) === value} onClick={() => { setValue(String(option.value)); dialog.current?.close(); }}>{option.label}</button>)}</div>
      </div>
    </dialog>
  </div>;
}
