import Link from "next/link";
import { BrandHeader } from "@/components/brand-header";
import { CatalogLibrary } from "@/components/catalog-library";
import { listCatalogExercises, listWorkTypes } from "@/modules/exercises/service";
import { createCatalogAction, updateCatalogAction, archiveCatalogAction } from "@/app/fer/manage-actions";
import { requireCoach } from "@/modules/auth/session";

export const dynamic = "force-dynamic";

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireCoach();
  const [types, exercises, params] = await Promise.all([listWorkTypes(), listCatalogExercises(), searchParams]);

  return <main className="admin-workspace catalog-workspace mx-auto min-h-screen w-full max-w-5xl px-5 pb-16 pt-5 sm:px-8 sm:pt-8">
    <BrandHeader view="Fer" />
    <div className="mx-auto max-w-2xl">
      <Link href="/fer" className="text-sm font-bold text-accent-soft">← Volver al panel</Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-accent">Biblioteca de Fer</p>
      <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">Ejercicios</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">Creá ejercicios reutilizables. Editar esta ficha no cambia las rutinas que ya los copiaron.</p>
      {params.error && <p role="alert" className="mt-4 rounded-lg border border-accent p-3 text-sm text-accent-soft">No se pudo guardar. Revisá los campos o si ya existe un ejercicio con ese nombre y tipo.</p>}
      <CatalogLibrary types={types} exercises={exercises} createAction={createCatalogAction} updateAction={updateCatalogAction} archiveAction={archiveCatalogAction} />
    </div>
  </main>;
}
