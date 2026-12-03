import { redirect } from "next/navigation";
import { changePasswordAction, logoutAction } from "@/app/auth-actions";
import { BrandHeader } from "@/components/brand-header";
import { currentAccount } from "@/modules/auth/session";

export const dynamic = "force-dynamic";

export default async function ChangePasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const account = await currentAccount();
  if (!account) redirect("/");
  const params = await searchParams;
  return <main className="mx-auto min-h-screen max-w-2xl px-5 py-5 sm:px-8 sm:py-8">
    <BrandHeader />
    <section className="card mt-8 p-5 sm:p-6">
      <h1 className="text-2xl font-black uppercase">Cambiar contraseña</h1>
      <p className="mt-2 text-sm text-muted">{account.must_change_password ? "Cambiá la contraseña temporal para continuar." : "Usá una contraseña nueva de al menos 12 caracteres."}</p>
      {params.error && <p role="alert" className="mt-3 text-sm text-accent-soft">No se pudo cambiar. Revisá la contraseña actual y la nueva.</p>}
      <form action={changePasswordAction} className="mt-5 grid gap-4">
        <label className="text-sm font-semibold">Contraseña actual<input className="field mt-1" name="currentPassword" type="password" autoComplete="current-password" required /></label>
        <label className="text-sm font-semibold">Contraseña nueva<input className="field mt-1" name="newPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
        <button className="btn btn-primary" type="submit">Guardar contraseña</button>
      </form>
      <form action={logoutAction} className="mt-4"><button className="text-sm font-semibold text-muted underline" type="submit">Cerrar sesión</button></form>
    </section>
  </main>;
}
