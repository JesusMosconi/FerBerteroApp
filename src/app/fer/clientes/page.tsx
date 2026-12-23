import { PendingButton } from "@/components/pending-button";
import Link from "next/link";
import { createClientAction, disableClientAction, enableClientAction } from "@/app/auth-actions";
import { BrandHeader } from "@/components/brand-header";
import { ConfirmAction } from "@/components/inline-management";
import { listClientAccounts } from "@/modules/auth/service";
import { requireCoach } from "@/modules/auth/session";
import { listGoals } from "@/modules/goals/service";

export const dynamic = "force-dynamic";

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireCoach();
  const [accounts, params, goals] = await Promise.all([listClientAccounts(), searchParams, listGoals()]);
  const active = accounts.filter(account => !account.disabled_at);
  const disabled = accounts.filter(account => account.disabled_at);
  return <main className="admin-workspace mx-auto min-h-screen w-full max-w-5xl px-5 pb-16 pt-5 sm:px-8 sm:pt-8">
    <BrandHeader view="Fer" />
    <div className="mx-auto max-w-2xl">
      <Link href="/fer" className="text-sm font-bold text-accent-soft">← Volver al panel</Link>
      <h1 className="mt-6 text-2xl font-bold leading-tight">Clientes</h1>
      <p className="mt-2 text-sm text-muted">Creá un usuario y entregale una contraseña temporal por un canal privado. Deberá cambiarla al ingresar.</p>
      {params.error && <p role="alert" className="mt-4 text-sm text-accent-soft">No se pudo completar la operación. Revisá los datos o si el usuario ya existe.</p>}
      <section className="mt-7 space-y-3"><h2 className="text-lg font-black uppercase">Clientes activos</h2>
        {active.length === 0 && <p className="card p-4 text-sm text-muted">Todavía no hay clientes activos.</p>}
        {active.map(account => <div className="card flex items-center gap-3 p-4" key={account.id}>
          <div className="min-w-0 flex-1"><strong className="block truncate">{account.name}</strong><span className="text-sm text-muted">{account.username} · {account.disabled_at ? "Deshabilitado" : "Activo"}</span></div>
          <ConfirmAction label={`Deshabilitar ${account.name}`} message="El cliente no podrá ingresar y sus sesiones actuales se cerrarán." action={disableClientAction} hidden={{ accountId: account.id }} triggerText="Deshabilitar" />
        </div>)}
      </section>
      <details className="card mt-6 p-5"><summary className="cursor-pointer font-bold text-accent-soft">Crear nuevo cliente</summary>
        <form action={createClientAction} className="mt-4 grid gap-3">
          <label className="text-sm">Nombre<input className="field mt-1" name="name" minLength={2} maxLength={120} required /></label>
          <label className="text-sm">Usuario<input className="field mt-1" name="username" pattern="[A-Za-z0-9._-]{3,32}" minLength={3} maxLength={32} required /></label>
          <label className="text-sm">Contraseña temporal<input className="field mt-1" name="temporaryPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
          <label className="text-sm">Objetivo<select className="field mt-1" name="goalId" required><option value="">Seleccioná un objetivo</option>{goals.map(goal => <option key={goal.id} value={goal.id}>{goal.name}</option>)}</select></label>
          <label className="text-sm">Mesociclo actual<select className="field mt-1" name="mesocycle" defaultValue="1">{[1, 2, 3].map(number => <option key={number} value={number}>{number}</option>)}</select></label>
          <label className="text-sm">Semana actual del mesociclo<select className="field mt-1" name="localWeek" defaultValue="1">{[1, 2, 3, 4, 5].map(number => <option key={number} value={number}>{number}</option>)}</select></label>
          <PendingButton className="btn btn-primary" >Crear cliente</PendingButton>
        </form>
      </details>
      {disabled.length > 0 && <section className="mt-7 space-y-3"><h2 className="text-lg font-black uppercase">Clientes deshabilitados</h2>
        {disabled.map(account => <div className="card flex items-center gap-3 p-4" key={account.id}>
          <div className="min-w-0 flex-1"><strong className="block truncate">{account.name}</strong><span className="text-sm text-muted">{account.username} · Deshabilitado</span></div>
          <ConfirmAction label={`Habilitar ${account.name}`} message="El cliente podrá volver a ingresar con su contraseña actual. Sus sesiones anteriores no se restaurarán." action={enableClientAction} hidden={{ accountId: account.id }} triggerText="Habilitar" />
        </div>)}
      </section>}
    </div>
  </main>;
}
