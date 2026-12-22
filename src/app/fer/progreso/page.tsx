import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandHeader } from "@/components/brand-header";
import { ProgressView } from "@/components/progress-view";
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
  return <main className="admin-workspace mx-auto min-h-screen w-full max-w-5xl px-5 pb-20 pt-5 sm:px-8 sm:pt-8"><BrandHeader view="Fer" /><div className="mx-auto max-w-3xl"><Link href={`/fer?student=${studentId}`} className="text-sm text-accent-soft">← Volver al cliente</Link><h1 className="mt-4 text-2xl font-bold leading-tight">Progreso de {student.name}</h1><ProgressView studentId={studentId} assignmentId={assignment.id} role="coach" /></div></main>;
}
