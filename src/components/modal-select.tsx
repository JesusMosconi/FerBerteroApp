"use client";

import { useRef, useState } from "react";

type Option = { value: string | number; label: string };

export function ModalSelect({ name, label, options, defaultValue, required = false }: { name: string; label: string; options: Option[]; defaultValue?: string | number; required?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState(String(defaultValue ?? (required ? options[0]?.value ?? "" : "")));
  const selected = options.find(option => String(option.value) === value);

  return <div className="modal-select">
    <span className="modal-select-label">{label}</span>
    <input type="hidden" name={name} value={value} />
    <button type="button" className="field modal-select-trigger" aria-label={label} onClick={() => dialog.current?.showModal()}>
      <span>{selected?.label ?? `Seleccionar ${label.toLowerCase()}`}</span><span aria-hidden="true">⌄</span>
    </button>
    <dialog ref={dialog} className="selection-dialog" aria-label={label} onClick={event => { if (event.target === dialog.current) dialog.current?.close(); }}>
      <div className="selection-dialog-content">
        <div className="selection-dialog-heading"><h2>{label}</h2><button type="button" aria-label="Cerrar" onClick={() => dialog.current?.close()}>×</button></div>
        <div className="selection-options">{options.map(option => <button type="button" key={option.value} className={String(option.value) === value ? "selection-option selected" : "selection-option"} onClick={() => { setValue(String(option.value)); dialog.current?.close(); }}>{option.label}<span aria-hidden="true">{String(option.value) === value ? "✓" : ""}</span></button>)}</div>
      </div>
    </dialog>
  </div>;
}
