import type { ReactNode } from "react";

export function ProgramEditPanel({ studentName, summary, children }: { studentName: string; summary: ReactNode; children: ReactNode }) {
  const initials = studentName.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join("");
  return <>
    <div className="coach-student-heading"><span className="coach-student-avatar" aria-hidden="true">{initials}</span><div className="min-w-0 flex-1"><p className="coach-section-kicker">Alumno seleccionado</p><h2 className="break-words text-lg font-bold leading-tight">{studentName}</h2></div></div>
    {summary}
    <div className="coach-student-controls">{children}</div>
  </>;
}
