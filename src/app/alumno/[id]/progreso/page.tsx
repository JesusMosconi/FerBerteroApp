import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandHeader } from "@/components/brand-header";
import { ProgressView } from "@/components/progress-view";
import { getStudentAssignment, listStudentAssignments } from "@/modules/assignments/service";
import { requireClient } from "@/modules/auth/session";

export const dynamic = "force-dynamic";

export default async function ClientProgressPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ assignment?: string }> }) {
  const studentId = Number((await params).id);
  await requireClient(studentId);
  const assignments = await listStudentAssignments(studentId);
  const current = await getStudentAssignment(studentId);
  const query = await searchParams;
  const assignment = assignments.find(item => item.id === Number(query.assignment)) ?? assignments.find(item => item.id === current?.id) ?? assignments[0];
  if (!assignment) notFound();
  return <main className="mx-auto min-h-screen w-full max-w-5xl px-5 pb-20 pt-5 sm:px-8 sm:pt-8"><BrandHeader view="Alumno" /><div className="mx-auto max-w-3xl"><Link href={`/alumno/${studentId}`} className="text-sm text-accent-soft">← Volver a la rutina</Link><h1 className="mt-4 text-3xl font-black uppercase">Tu progreso</h1><nav aria-label="Rutinas anteriores" className="mt-4 flex flex-wrap gap-2">{assignments.map(item => <Link key={item.id} href={`/alumno/${studentId}/progreso?assignment=${item.id}`} className={`btn text-xs ${item.id === assignment.id ? "btn-primary" : "btn-secondary"}`}>{item.template_name} · Mesociclo {item.mesocycle_number}</Link>)}</nav><ProgressView studentId={studentId} assignmentId={assignment.id} role="student" /></div></main>;
}
