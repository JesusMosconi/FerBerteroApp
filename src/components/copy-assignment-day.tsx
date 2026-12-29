"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { PendingButton } from "@/components/pending-button";
import { CoachIcon } from "@/components/coach-icons";

type Action = (form: FormData) => void | Promise<void>;

export function CopyAssignmentDay({ studentId, sourceDayId, week, weekday, action }: { studentId: number; sourceDayId: number; week: number; weekday: number; action: Action }) {
  const [weeks, setWeeks] = useState<number[]>([]);
  const [confirming, setConfirming] = useState(false);
  return <div className="coach-copy-card">
    <p className="coach-copy-title"><CoachIcon name="copy" className="size-4" />Copiar este día a otras semanas</p>
    <p className="coach-copy-description">Se reemplazará el mismo día en las semanas elegidas. Los días con entrenamientos registrados no se modificarán.</p>
    <div className="coach-copy-weeks">{[1, 2, 3, 4, 5].filter(number => number !== week).map(number => <label key={number} className="coach-copy-week"><input type="checkbox" checked={weeks.includes(number)} onChange={() => setWeeks(current => current.includes(number) ? current.filter(item => item !== number) : [...current, number])} />Semana {number}</label>)}</div>
    <button type="button" disabled={!weeks.length} className="coach-copy-button" onClick={() => setConfirming(true)}><CoachIcon name="copy" className="size-4" />Copiar día</button>
    {confirming && createPortal(<div className="confirm-backdrop" role="presentation" onClick={() => setConfirming(false)}><div className="confirm-panel" role="alertdialog" aria-modal="true" aria-label="Confirmar copia del día" onClick={event => event.stopPropagation()}>
      <h2 className="text-lg font-black">Confirmar copia del día</h2><p className="mt-2 text-sm text-muted">Se reemplazará el día de las semanas {weeks.join(", ")}. Esta acción no modifica la plantilla original.</p>
      <form action={action} className="mt-5 flex flex-wrap gap-2"><input type="hidden" name="studentId" value={studentId} /><input type="hidden" name="sourceDayId" value={sourceDayId} /><input type="hidden" name="week" value={week} /><input type="hidden" name="day" value={weekday} />{weeks.map(number => <input key={number} type="hidden" name="targetWeeks" value={number} />)}<PendingButton className="btn btn-primary">Confirmar</PendingButton><button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)}>Cancelar</button></form>
    </div></div>, document.body)}
  </div>;
}
