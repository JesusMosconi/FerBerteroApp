import { PendingButton } from "@/components/pending-button";
import { redirect } from "next/navigation";
import { changePasswordAction, logoutAction } from "@/app/auth-actions";
import { BrandHeader } from "@/components/brand-header";
import { ConfirmAction } from "@/components/inline-management";
import { currentAccount } from "@/modules/auth/session";

export const dynamic = "force-dynamic";

export default async function ChangePasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const account = await currentAccount();
  if (!account) redirect("/");
  const params = await searchParams;
  return <main className={account.role === "coach" ? "admin-workspace mx-auto min-h-screen w-full max-w-5xl px-5 pb-16 pt-5 sm:px-8 sm:pt-8" : "mx-auto min-h-screen max-w-2xl px-5 py-5 sm:px-8 sm:py-8"}>
    <BrandHeader view={account.role === "coach" ? "Fer" : "Alumno"} />
    <section className="card mx-auto mt-8 max-w-2xl p-5 sm:p-6">
      <h1 className="text-2xl font-black uppercase">Cambiar contraseña</h1>
      <p className="mt-2 text-sm text-muted">{account.must_change_password ? "Cambiá la contraseña temporal para continuar." : "Usá una contraseña nueva de al menos 12 caracteres."}</p>
      {params.error && <p role="alert" className="mt-3 text-sm text-accent-soft">No se pudo cambiar. Revisá la contraseña actual y la nueva.</p>}
      <form action={changePasswordAction} className="mt-5 grid gap-4">
        <label className="text-sm font-semibold">Contraseña actual<input className="field mt-1" name="currentPassword" type="password" autoComplete="current-password" required /></label>
        <label className="text-sm font-semibold">Contraseña nueva<input className="field mt-1" name="newPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
        <PendingButton className="btn btn-primary" >Guardar contraseña</PendingButton>
      </form>
      <div className="mt-4"><ConfirmAction label="Cerrar sesión" message="¿Querés cerrar tu sesión ahora?" action={logoutAction} hidden={{}} triggerText="⎋ Cerrar sesión" danger /></div>
    </section>
  </main>;
}
