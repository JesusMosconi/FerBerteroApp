"use client";

import { useEffect, useRef, useState } from "react";
import { CoachIcon } from "@/components/coach-icons";

type Option = { value: string | number; label: string };

function normalize(text: string) {
  return text.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function ModalSelect({ name, label, options, defaultValue, selectedValue, required = false, compact = false, onSelect }: { name: string; label: string; options: Option[]; defaultValue?: string | number; selectedValue?: string | number; required?: boolean; compact?: boolean; onSelect?: (value: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [value, setValue] = useState(String(defaultValue ?? options[0]?.value ?? ""));
  const [draft, setDraft] = useState(value);
  const [query, setQuery] = useState("");
  const shownValue = selectedValue === undefined ? value : String(selectedValue);
  const selected = options.find(option => String(option.value) === shownValue);
  const searchable = options.length > 6;
  const visibleOptions = searchable ? options.filter(option => normalize(option.label).includes(normalize(query.trim()))) : options;
  const isCatalog = label === "Ejercicio de la biblioteca";

  function openDialog() {
    setDraft(shownValue);
    setQuery("");
    dialog.current?.showModal();
  }

  useEffect(() => {
    if (!required) return;
    const form = trigger.current?.closest("form");
    if (!form) return;
    const validate = (event: Event) => {
      if (shownValue) return;
      event.preventDefault();
      event.stopPropagation();
      openDialog();
    };
    form.addEventListener("submit", validate, true);
    return () => form.removeEventListener("submit", validate, true);
  }, [required, shownValue]);

  function choose() {
    if (!options.some(option => String(option.value) === draft)) return;
    if (onSelect) onSelect(draft);
    else setValue(draft);
    dialog.current?.close();
  }

  return <div className={compact ? "modal-select modal-select-compact" : "modal-select"}>
    <span className="modal-select-label">{label}</span>
    <input type="hidden" name={name} value={shownValue} />
    <button ref={trigger} type="button" className="field modal-select-trigger" aria-label={label} onClick={openDialog}>
      <span>{selected?.label ?? `Seleccionar ${label.toLowerCase()}`}</span><svg className="select-chevron" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    <dialog ref={dialog} className={compact ? "selection-dialog selection-dialog-compact" : "selection-dialog"} aria-label={label} onClick={event => { if (event.target === dialog.current) dialog.current?.close(); }}>
      <div className="selection-dialog-content">
        <div className="selection-dialog-heading"><div>{isCatalog && <p>Biblioteca de Fer</p>}<h2>{label}</h2></div><button type="button" aria-label="Cerrar" onClick={() => dialog.current?.close()}>×</button></div>
        {searchable && <label className="selection-search"><CoachIcon name="search" className="size-4" /><span className="sr-only">Buscar {label.toLowerCase()}</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={isCatalog ? "Buscar ejercicio..." : "Buscar opción..."} /></label>}
        <div className="selection-options">{visibleOptions.length ? visibleOptions.map(option => {
          const [primary, ...rest] = option.label.split(" · ");
          const active = String(option.value) === draft;
          return <button type="button" key={option.value} className={active ? "selection-option selected" : "selection-option"} aria-pressed={active} onClick={() => setDraft(String(option.value))}><span><strong>{primary}</strong>{rest.length > 0 && <small>{rest.join(" · ")}</small>}</span><span className="selection-radio" aria-hidden="true">{active && <CoachIcon name="tick" className="size-3.5" />}</span></button>;
        }) : <p className="selection-empty">No se encontraron opciones.</p>}</div>
        <div className="selection-footer"><button type="button" onClick={() => dialog.current?.close()}>Cancelar</button><button type="button" disabled={!options.some(option => String(option.value) === draft)} onClick={choose}>{isCatalog ? "Agregar" : "Seleccionar"}</button></div>
      </div>
    </dialog>
  </div>;
}
