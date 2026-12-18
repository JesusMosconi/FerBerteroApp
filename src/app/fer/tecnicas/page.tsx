import Link from "next/link";
import { BrandHeader } from "@/components/brand-header";
import { requireCoach } from "@/modules/auth/session";
import { listTechniques } from "@/modules/techniques/service";
import { createTechniqueAction } from "@/app/fer/manage-actions";

export const dynamic = "force-dynamic";

export default async function TechniquesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireCoach();
  const [techniques, params] = await Promise.all([listTechniques(), searchParams]);
  return <main className="mx-auto min-h-screen w-full max-w-5xl px-5 pb-16 pt-5 sm:px-8 sm:pt-8">
    <BrandHeader view="Fer" />
    <div className="mx-auto max-w-4xl">
      <Link href="/fer" className="text-sm font-bold text-accent-soft">← Volver al panel</Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-accent">Biblioteca de entrenamiento</p>
      <h1 className="mt-2 text-3xl font-black uppercase leading-none sm:text-4xl">Técnicas</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">Consulta explicaciones breves y agrega técnicas propias. Las técnicas emparejadas requieren dos ejercicios del mismo bloque.</p>
      {params.error && <p role="alert" className="mt-4 rounded-lg border border-accent p-3 text-sm text-accent-soft">No se pudo guardar. Revisá que los campos sean válidos.</p>}
      <section className="mt-6 grid gap-3 sm:grid-cols-2">{techniques.map(technique => <article key={technique.id} className="card p-4">
        <h2 className="font-black">{technique.name}{technique.pair_required && <span className="ml-2 text-xs font-semibold text-accent-soft">· requiere pareja</span>}</h2>
        <p className="mt-2 text-sm text-muted">{technique.simple}</p>
        <details className="mt-3 text-sm"><summary className="cursor-pointer font-semibold text-accent-soft">Ver definición y ejemplo</summary><p className="mt-2 leading-relaxed text-muted">{technique.technical}</p><p className="mt-2 text-muted"><strong className="text-foreground">Ejemplo:</strong> {technique.example}</p></details>
      </article>)}</section>
      <details className="card mt-6 p-4"><summary className="cursor-pointer font-bold text-accent-soft">Agregar técnica</summary><form action={createTechniqueAction} className="mt-4 grid gap-3">
        <label className="text-sm">Nombre<input className="field mt-1" name="name" required maxLength={100} /></label>
        <label className="text-sm">Explicación breve<textarea className="field mt-1" name="simple" required maxLength={180} /></label>
        <label className="text-sm">Definición técnica<textarea className="field mt-1" name="technical" required maxLength={360} /></label>
        <label className="text-sm">Ejemplo<textarea className="field mt-1" name="example" required maxLength={180} /></label>
        <button className="btn btn-primary" type="submit">Guardar técnica</button>
      </form></details>
    </div>
  </main>;
}
