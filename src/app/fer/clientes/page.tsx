import Link from "next/link";
import { createClientAction, disableClientAction, enableClientAction } from "@/app/auth-actions";
import { BrandHeader } from "@/components/brand-header";
import { ClientsLibrary } from "@/components/clients-library";
import { listClientAccounts } from "@/modules/auth/service";
import { requireCoach } from "@/modules/auth/session";
import { listGoals } from "@/modules/goals/service";

export const dynamic = "force-dynamic";

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireCoach();
  const [accounts, params, goals] = await Promise.all([listClientAccounts(), searchParams, listGoals()]);
  return <main className="admin-workspace clients-workspace mx-auto min-h-screen w-full max-w-5xl px-5 pb-16 pt-5 sm:px-8 sm:pt-8">
    <BrandHeader view="Fer" />
    <div className="mx-auto max-w-2xl">
      <Link href="/fer" className="text-sm font-bold text-accent-soft">← Volver al panel</Link>
      <h1 className="mt-4 text-2xl font-bold leading-tight">Clientes</h1>
      <p className="mt-2 text-sm text-muted">Creá un usuario y entregale una contraseña temporal por un canal privado. Deberá cambiarla al ingresar.</p>
      {params.error && <p role="alert" className="mt-4 text-sm text-accent-soft">No se pudo completar la operación. Revisá los datos o si el usuario ya existe.</p>}
      <ClientsLibrary accounts={accounts.map(account => ({ id: account.id, student_id: account.student_id, name: account.name, username: account.username, disabled: Boolean(account.disabled_at), has_assignments: account.has_assignments }))} goals={goals} createAction={createClientAction} disableAction={disableClientAction} enableAction={enableClientAction} />
    </div>
  </main>;
}
