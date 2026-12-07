import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandHeader } from "@/components/brand-header";
import { ProgressView } from "@/components/progress-view";
import { getCoachAdherence } from "@/modules/tracking/service";
import { getStudentAssignment } from "@/modules/assignments/service";
import { requireCoach } from "@/modules/auth/session";
import { getStudent } from "@/modules/students/repository";

export const dynamic = "force-dynamic";

export default async function CoachProgressPage({ searchParams }: { searchParams: Promise<{ student?: string }> }) {
  await requireCoach();
  const studentId = Number((await searchParams).student);
  const student = await getStudent(studentId);
  if (!student) notFound();
  const assignment = await getStudentAssignment(studentId);
  if (!assignment) notFound();
  const adherence = await getCoachAdherence();
  return <main className="mx-auto min-h-screen w-full max-w-5xl px-5 pb-20 pt-5 sm:px-8 sm:pt-8"><BrandHeader view="Fer" /><div className="mx-auto max-w-3xl"><Link href={`/fer?student=${studentId}`} className="text-sm text-accent-soft">← Volver al cliente</Link><h1 className="mt-4 text-3xl font-black uppercase">Progreso de {student.name}</h1><section className="card mt-6 p-4"><h2 className="text-lg font-black uppercase">Adherencia de clientes</h2><div className="mt-3 space-y-2">{adherence.map(item => <Link key={item.student_id} href={`/fer/progreso?student=${item.student_id}`} className="flex justify-between rounded-lg border border-line p-2 text-sm"><span>{item.name}</span><strong>{item.planned_days ? Math.round(100 * item.closed_days / item.planned_days) : 0}%</strong></Link>)}</div><p className="mt-2 text-xs text-muted">Días finalizados / días planificados del último mesociclo asignado.</p></section><ProgressView studentId={studentId} assignmentId={assignment.id} role="coach" /></div></main>;
}
