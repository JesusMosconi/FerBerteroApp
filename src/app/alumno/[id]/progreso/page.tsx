import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandHeader } from "@/components/brand-header";
import { ProgressView } from "@/components/progress-view";
import { getStudentAssignment } from "@/modules/assignments/service";
import { requireClient } from "@/modules/auth/session";

export const dynamic = "force-dynamic";

export default async function ClientProgressPage({ params }: { params: Promise<{ id: string }> }) {
  const studentId = Number((await params).id);
  await requireClient(studentId);
  const assignment = await getStudentAssignment(studentId);
  if (!assignment) notFound();
  return <main className="mx-auto min-h-screen w-full max-w-5xl px-5 pb-20 pt-5 sm:px-8 sm:pt-8"><BrandHeader view="Alumno" /><div className="mx-auto max-w-3xl"><Link href={`/alumno/${studentId}`} className="text-sm text-accent-soft">← Volver a la rutina</Link><h1 className="mt-4 text-3xl font-black uppercase">Tu progreso</h1><ProgressView studentId={studentId} assignmentId={assignment.id} role="student" /></div></main>;
}
