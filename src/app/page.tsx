import { PendingButton } from "@/components/pending-button";
import { redirect } from "next/navigation";
import { loginAction } from "@/app/auth-actions";
import { BrandHeader } from "@/components/brand-header";
import { currentAccount } from "@/modules/auth/session";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const account = await currentAccount();
  if (account) redirect(account.must_change_password ? "/change-password" : account.role === "coach" ? "/fer" : `/alumno/${account.student_id}`);
  const params = await searchParams;
  return <main className="mx-auto min-h-screen w-full max-w-5xl px-5 py-5 sm:px-8 sm:py-8">
    <BrandHeader />
    <section className="mx-auto max-w-xl py-8 sm:py-14">
      <p className="text-xs font-bold uppercase tracking-[.22em] text-accent">Entrenamiento real, progreso visible</p>
      <h1 className="mt-3 text-4xl font-black uppercase leading-none tracking-tight text-ink sm:text-6xl">Cada sesión cuenta.</h1>
      <p className="mt-4 text-base leading-relaxed text-muted">Ingresá para ver tu entrenamiento o gestionar a tus clientes.</p>
      <form action={loginAction} className="card mt-8 grid gap-4 p-5 sm:p-6">
        <h2 className="text-xl font-black uppercase">Ingresar</h2>
        {params.error && <p role="alert" className="text-sm text-accent-soft">Usuario o contraseña incorrectos.</p>}
        <label className="text-sm font-semibold">Usuario<input className="field mt-1" name="username" autoComplete="username" required minLength={3} maxLength={32} /></label>
        <label className="text-sm font-semibold">Contraseña<input className="field mt-1" name="password" type="password" autoComplete="current-password" required /></label>
        <PendingButton className="btn btn-primary w-full" >Ingresar</PendingButton>
      </form>
    </section>
  </main>;
}
