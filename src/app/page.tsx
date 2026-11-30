import Link from "next/link";
import { BrandHeader } from "@/components/brand-header";
import { listStudents } from "@/modules/students/repository";

export const dynamic = "force-dynamic";

export default async function Home() {
  let students: Awaited<ReturnType<typeof listStudents>> = [];
  let unavailable = false;
  try { students = await listStudents(); } catch { unavailable = true; }
  return <main className="mx-auto min-h-screen w-full max-w-5xl px-5 py-5 sm:px-8 sm:py-8">
    <BrandHeader />
    <section className="mx-auto max-w-2xl border-l-4 border-accent py-4 pl-4 sm:py-8 sm:pl-7">
      <p className="text-xs font-bold uppercase tracking-[.22em] text-accent">Entrenamiento real, progreso visible</p>
      <h1 className="mt-3 text-4xl font-black uppercase leading-none tracking-tight text-ink sm:text-6xl">Cada sesión cuenta.</h1>
      <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">Rutinas claras para entrenar. Seguimiento simple para avanzar juntos.</p>
    </section>
    {unavailable && <p className="card mx-auto mt-5 max-w-2xl p-4 text-accent-soft">No se pudo conectar con PostgreSQL. Configurá DATABASE_URL y ejecutá las migraciones y el seed según el README.</p>}
    <section className="mx-auto mt-8 max-w-2xl sm:mt-10">
      <h2 className="text-xl font-black uppercase tracking-wide">Elegí una vista de prueba</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">Este selector es solo para la demo; no es autenticación. Usalo únicamente en una red privada.</p>
      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        <Link className="card flex min-w-0 items-center gap-4 p-4 hover:border-accent" href="/fer"><span className="grid size-11 shrink-0 place-items-center rounded-md bg-accent text-xl font-black text-black">F</span><span className="min-w-0"><strong className="block text-base">Vista Fer</strong><small className="block text-muted">Asignar y seguir rutinas</small></span><span className="ml-auto text-accent" aria-hidden="true">→</span></Link>
        {students.map(s=><Link key={s.id} className="card flex min-w-0 items-center gap-4 p-4 hover:border-accent" href={`/alumno/${s.id}`}><span className="grid size-11 shrink-0 place-items-center rounded-md bg-panel-raised text-lg font-black text-accent">{s.name.charAt(0)}</span><span className="min-w-0"><strong className="block truncate text-base">{s.name}</strong><small className="block text-muted">Vista alumno · ficticio</small></span><span className="ml-auto text-accent" aria-hidden="true">→</span></Link>)}
      </div>
    </section>
  </main>;
}
