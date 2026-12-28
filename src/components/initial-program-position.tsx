"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { ModalSelect } from "@/components/modal-select";
import { PendingButton } from "@/components/pending-button";

export function InitialProgramPosition({ studentId, action }: { studentId: number; action: (form: FormData) => void | Promise<void> }) {
  const [mesocycle, setMesocycle] = useState("");
  const [week, setWeek] = useState("");
  const [pending, setPending] = useState<{ mesocycle: string; week: string; previousMesocycle: string; previousWeek: string } | null>(null);

  function cancel() {
    if (pending) {
      setMesocycle(pending.previousMesocycle);
      setWeek(pending.previousWeek);
    }
    setPending(null);
  }

  function choose(part: "mesocycle" | "week", value: string) {
    if (!value) return;
    const nextMesocycle = part === "mesocycle" ? value : mesocycle;
    const nextWeek = part === "week" ? value : week;
    setMesocycle(nextMesocycle);
    setWeek(nextWeek);
    if (nextMesocycle && nextWeek) setPending({ mesocycle: nextMesocycle, week: nextWeek, previousMesocycle: mesocycle, previousWeek: week });
  }

  return <>
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <ModalSelect name="mesocycle" label="Mesociclo" selectedValue={mesocycle} options={[{ value: "", label: "Seleccionar mesociclo" }, ...[1, 2, 3].map(number => ({ value: String(number), label: `Mesociclo ${number}` }))]} onSelect={value => choose("mesocycle", value)} />
      <ModalSelect name="localWeek" label="Semana" selectedValue={week} options={[{ value: "", label: "Seleccionar semana" }, ...[1, 2, 3, 4, 5].map(number => ({ value: String(number), label: `Semana ${number}` }))]} onSelect={value => choose("week", value)} />
    </div>
    {pending && createPortal(<div className="confirm-backdrop" role="presentation" onClick={cancel}><div className="confirm-panel" role="alertdialog" aria-modal="true" aria-label="Confirmar posición inicial" onClick={event => event.stopPropagation()}>
      <h2 className="text-lg font-black">Confirmar posición inicial</h2><p className="mt-2 text-sm text-muted">¿Confirmás que el alumno comienza en el mesociclo {pending.mesocycle}, semana {pending.week}?</p>
      <form action={action} className="mt-5 flex gap-2"><input type="hidden" name="studentId" value={studentId} /><input type="hidden" name="mesocycle" value={pending.mesocycle} /><input type="hidden" name="localWeek" value={pending.week} /><PendingButton className="btn btn-primary">Confirmar</PendingButton><button type="button" className="btn btn-secondary" autoFocus onClick={cancel}>Cancelar</button></form>
    </div></div>, document.body)}
  </>;
}
