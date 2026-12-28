"use client";

import { useState, type ReactNode } from "react";

export function ProgramEditPanel({ studentName, summary, children }: { studentName: string; summary: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <>
    <div className="flex items-center gap-2"><h2 className="min-w-0 flex-1 text-xl font-bold">{studentName}</h2><button type="button" className="icon-button" aria-label={`Editar programa de ${studentName}`} title="Editar programa" aria-expanded={open} aria-controls="program-edit-controls" onClick={() => setOpen(!open)}>✎</button></div>
    {summary}
    {open && <div id="program-edit-controls" className="mt-4 border-t border-line pt-4">{children}</div>}
  </>;
}
