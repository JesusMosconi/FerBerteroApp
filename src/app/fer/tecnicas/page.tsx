import { PendingButton } from "@/components/pending-button";
import Link from "next/link";
import { BrandHeader } from "@/components/brand-header";
import { requireCoach } from "@/modules/auth/session";
import { listTechniques } from "@/modules/techniques/service";
import { createTechniqueAction } from "@/app/fer/manage-actions";

export const dynamic = "force-dynamic";

const techniqueIcons: Record<string, string> = {
  "Isométricos": "⏸️", "Tempo 3-1-1": "⏱️", "Serie extendida": "💪", "Superserie agonista/antagonista": "⚡",
  "Rest-Pause": "🔁", Dropset: "⬇️", "Cluster sets": "🧩", "Contrast Training": "🚀",
  "Excéntricas sobrecargadas": "🏋️", "Circuito metabólico": "🔄", "Descarga activa": "🌿",
};

export default async function TechniquesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireCoach();
  const [techniques, params] = await Promise.all([listTechniques(), searchParams]);
  return <main className="admin-workspace mx-auto min-h-screen w-full max-w-5xl px-5 pb-16 pt-5 sm:px-8 sm:pt-8">
    <BrandHeader view="Fer" />
    <div className="mx-auto max-w-4xl">
      <Link href="/fer" className="text-sm font-bold text-accent-soft">← Volver al panel</Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-accent">Biblioteca de entrenamiento</p>
      <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">Técnicas</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">Consulta explicaciones breves y agrega técnicas propias. Las técnicas emparejadas requieren dos ejercicios del mismo bloque.</p>
      {params.error && <p role="alert" className="mt-4 rounded-lg border border-accent p-3 text-sm text-accent-soft">No se pudo guardar. Revisá que los campos sean válidos.</p>}
      <section className="mt-6 grid gap-3 sm:grid-cols-2">{techniques.map(technique => <details key={technique.id} className="technique-card card group p-4">
        <summary className="flex cursor-pointer list-none items-start gap-3 [&::-webkit-details-marker]:hidden">
          <span aria-hidden="true" className="technique-icon">{techniqueIcons[technique.name] ?? "💡"}</span>
          <span className="min-w-0 flex-1"><strong className="block text-sm font-black uppercase">{technique.name}</strong><span className="mt-1 block text-xs leading-relaxed text-muted">{technique.simple}</span>{technique.pair_required && <span className="mt-1 block text-xs font-semibold text-accent-soft">Requiere pareja</span>}</span>
          <span aria-hidden="true" className="text-muted group-open:rotate-180">⌄</span>
        </summary>
        <div className="technique-definition mt-4 space-y-3 rounded-2xl p-4 text-sm">
          <div><strong className="technique-label">Simple</strong><p className="mt-1">{technique.simple}</p></div>
          <div className="border-t border-gray-200 pt-3"><strong className="technique-label technique-label-orange">Técnico</strong><p className="mt-1">{technique.technical}</p></div>
          <div className="border-t border-gray-200 pt-3"><strong className="technique-label">Ejemplo</strong><p className="mt-1">{technique.example}</p></div>
        </div>
      </details>)}</section>
      <details className="card mt-6 p-4"><summary className="cursor-pointer font-bold text-accent-soft">Agregar técnica</summary><form action={createTechniqueAction} className="mt-4 grid gap-3">
        <label className="text-sm">Nombre<input className="field mt-1" name="name" required maxLength={100} /></label>
        <label className="text-sm">Explicación breve<textarea className="field mt-1" name="simple" required maxLength={180} /></label>
        <label className="text-sm">Definición técnica<textarea className="field mt-1" name="technical" required maxLength={360} /></label>
        <label className="text-sm">Ejemplo<textarea className="field mt-1" name="example" required maxLength={180} /></label>
        <PendingButton className="btn btn-primary" >Guardar técnica</PendingButton>
      </form></details>
    </div>
  </main>;
}
