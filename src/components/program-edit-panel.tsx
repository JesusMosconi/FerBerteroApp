"use client";

import { useState, type ReactNode } from "react";
import { CoachIcon } from "@/components/coach-icons";

export function ProgramEditPanel({ studentName, summary, children }: { studentName: string; summary: ReactNode; children: ReactNode }) {
  const initials = studentName.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join("");
  const [open, setOpen] = useState(false);
  return <>
    <div className="coach-student-heading"><span className="coach-student-avatar" aria-hidden="true">{initials}</span><div className="min-w-0 flex-1"><p className="coach-section-kicker">Alumno seleccionado</p><h2 className="break-words text-lg font-bold leading-tight">{studentName}</h2></div><button type="button" className="coach-student-edit" aria-label={`Editar programa de ${studentName}`} aria-expanded={open} aria-controls="program-edit-controls" onClick={() => setOpen(!open)}><CoachIcon name="pencil" className="size-5" /></button></div>
    {summary}
    {open && <div id="program-edit-controls" className="coach-student-controls">{children}</div>}
  </>;
}
