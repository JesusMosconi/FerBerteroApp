"use client";

import { ConfirmAction } from "@/components/inline-management";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logoutAction } from "@/app/auth-actions";

export function BrandHeader({view}:{view?:string}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const studentPath = pathname.match(/^\/alumno\/\d+/)?.[0];
  const links = view === "Fer" ? [["Panel", "/fer"], ["Ejercicios", "/fer/ejercicios"], ["Plantillas", "/fer/plantillas"], ["Técnicas", "/fer/tecnicas"], ["Clientes", "/fer/clientes"], ["Contraseña", "/change-password"]] : [["Mi rutina", studentPath ?? "/"], ...(studentPath ? [["Mi progreso", `${studentPath}/progreso`]] : []), ["Contraseña", "/change-password"]];
  return <header className={`sticky top-0 z-40 -mx-5 mb-6 border-b border-line bg-canvas/95 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8 ${view === "Fer" ? "coach-header" : ""}`}>
    <div className="flex min-w-0 items-center justify-between gap-3">
    <Link href="/" className="flex min-w-0 items-center gap-2" aria-label="FerBerteroApp, inicio">
      <Image src="/imagenes/Logo-Manny.avif" alt="" width={68} height={46} priority className="h-11 w-16 shrink-0 object-contain" />
      <span className="truncate text-sm font-black uppercase tracking-wider text-ink">FerBertero<span className="text-accent">App</span></span>
    </Link>
    {view ? <><span className="ml-auto shrink-0 rounded-md border border-accent/50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-accent-soft sm:text-xs">{view}</span><button type="button" className={`menu-toggle ${open ? "menu-toggle-open" : ""}`} aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}><span /><span /><span /></button></> : <span className="text-xs font-semibold uppercase tracking-wider text-muted">Entrenamiento</span>}
    </div>
    {view && <>{open && <button type="button" className="menu-backdrop" aria-label="Cerrar menú" onClick={() => setOpen(false)} />}<nav id="main-navigation" aria-label="Navegación principal" className={`header-menu ${open ? "header-menu-open" : ""}`}>{links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}<ConfirmAction label="Cerrar sesión" message="¿Querés cerrar tu sesión ahora?" action={logoutAction} hidden={{}} triggerText="⎋ Cerrar sesión" danger /></nav></>}
  </header>;
}
