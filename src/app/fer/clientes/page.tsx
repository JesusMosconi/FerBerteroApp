import Link from "next/link";
import { createClientAction, disableClientAction } from "@/app/auth-actions";
import { BrandHeader } from "@/components/brand-header";
import { listClientAccounts } from "@/modules/auth/service";
import { requireCoach } from "@/modules/auth/session";

export const dynamic = "force-dynamic";

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireCoach();
  const [accounts, params] = await Promise.all([listClientAccounts(), searchParams]);
  return <main className="admin-workspace mx-auto min-h-screen w-full max-w-5xl px-5 pb-16 pt-5 sm:px-8 sm:pt-8">
    <BrandHeader view="Fer" />
    <div className="mx-auto max-w-2xl">
      <Link href="/fer" className="text-sm font-bold text-accent-soft">← Volver al panel</Link>
      <h1 className="mt-6 text-2xl font-bold leading-tight">Clientes</h1>
      <p className="mt-2 text-sm text-muted">Creá un usuario y entregale una contraseña temporal por un canal privado. Deberá cambiarla al ingresar.</p>
      {params.error && <p role="alert" className="mt-4 text-sm text-accent-soft">No se pudo completar la operación. Revisá los datos o si el usuario ya existe.</p>}
      <form action={createClientAction} className="card mt-6 grid gap-3 p-5">
        <h2 className="text-lg font-black uppercase">Nuevo cliente</h2>
        <label className="text-sm">Nombre<input className="field mt-1" name="name" minLength={2} maxLength={120} required /></label>
        <label className="text-sm">Usuario<input className="field mt-1" name="username" pattern="[A-Za-z0-9._-]{3,32}" minLength={3} maxLength={32} required /></label>
        <label className="text-sm">Contraseña temporal<input className="field mt-1" name="temporaryPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
        <button className="btn btn-primary" type="submit">Crear cliente</button>
      </form>
      <section className="mt-7 space-y-3"><h2 className="text-lg font-black uppercase">Cuentas</h2>
        {accounts.map(account => <div className="card flex items-center gap-3 p-4" key={account.id}>
          <div className="min-w-0 flex-1"><strong className="block truncate">{account.name}</strong><span className="text-sm text-muted">{account.username} · {account.disabled_at ? "Deshabilitado" : "Activo"}</span></div>
          {!account.disabled_at && <form action={disableClientAction}><input type="hidden" name="accountId" value={account.id} /><button className="btn btn-secondary text-xs" type="submit">Deshabilitar</button></form>}
        </div>)}
      </section>
    </div>
  </main>;
}
