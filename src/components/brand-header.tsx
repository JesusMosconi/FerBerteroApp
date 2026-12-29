"use client";

import { ConfirmAction } from "@/components/inline-management";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logoutAction } from "@/app/auth-actions";
import { CoachIcon } from "@/components/coach-icons";

const navigationIcons: Record<string, string> = {
  Panel: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z",
  Ejercicios: "M4 9v6m3-9v12m10-12v12m3-9v6M7 12h10",
  Plantillas: "M5 3h11l3 3v15H5zM8 10h8M8 14h8M8 18h5",
  Técnicas: "M12 3 4 8v8l8 5 8-5V8zM9 12l2 2 4-4",
  Clientes: "M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8 1a3 3 0 1 0 0-6m-14 15v-2a6 6 0 0 1 12 0v2zm14-7a5 5 0 0 1 6 5v2h-5",
  Contraseña: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4m-4 4v2",
  "Mi rutina": "M4 5h16v14H4zM8 9h8M8 13h8",
  "Mi progreso": "M4 19V5m0 14h16M7 15l4-5 3 2 5-6",
};

export function BrandHeader({view}:{view?:string}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const scrollY = window.scrollY;
    const previous = { position: document.body.style.position, top: document.body.style.top, width: document.body.style.width, overflow: document.body.style.overflow };
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.position = previous.position;
      document.body.style.top = previous.top;
      document.body.style.width = previous.width;
      document.body.style.overflow = previous.overflow;
      window.scrollTo(0, scrollY);
    };
  }, [open]);
  const pathname = usePathname();
  const studentPath = pathname.match(/^\/alumno\/\d+/)?.[0];
  const links = view === "Fer" ? [["Panel", "/fer"], ["Ejercicios", "/fer/ejercicios"], ["Plantillas", "/fer/plantillas"], ["Técnicas", "/fer/tecnicas"], ["Clientes", "/fer/clientes"], ["Contraseña", "/change-password"]] : [["Mi rutina", studentPath ?? "/"], ...(studentPath ? [["Mi progreso", `${studentPath}/progreso`]] : []), ["Contraseña", "/change-password"]];
  return <header className={`sticky top-0 z-40 -mx-5 mb-6 border-b border-line bg-canvas px-5 py-3 sm:-mx-8 sm:px-8 ${view === "Fer" ? "coach-header" : ""}`}>
    <div className="flex min-w-0 items-center justify-between gap-3">
    <Link href="/" className="flex min-w-0 items-center gap-2" aria-label="FerBerteroApp, inicio">
      <Image src="/imagenes/Logo-Manny.avif" alt="" width={68} height={46} priority className="h-11 w-16 shrink-0 object-contain" />
      <span className="truncate text-sm font-black uppercase tracking-wider text-ink">FerBertero<span className="text-accent">App</span></span>
    </Link>
    {view ? <><span className="ml-auto shrink-0 rounded-md border border-accent/50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-accent-soft sm:text-xs">{view}</span><button type="button" className={`menu-toggle ${open ? "menu-toggle-open" : ""}`} aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}><span /><span /><span /></button></> : <span className="text-xs font-semibold uppercase tracking-wider text-muted">Entrenamiento</span>}
    </div>
    {view && <>{open && <button type="button" className="menu-backdrop" aria-label="Cerrar menú" onClick={() => setOpen(false)} />}<nav id="main-navigation" aria-label="Navegación principal" className={`header-menu ${open ? "header-menu-open" : ""}`}><div className="menu-brand"><Image src="/imagenes/Logo-Manny.avif" alt="" width={62} height={48} className="h-12 w-16 object-contain" /><span><strong>FerBertero<span className="text-accent">App</span></strong><small>{view === "Fer" ? "Panel del entrenador" : "Espacio del alumno"}</small></span><button type="button" className="menu-close" aria-label="Cerrar menú" onClick={() => setOpen(false)}>×</button></div><div className="menu-links">{links.map(([label, href]) => <Link key={href} href={href} className={pathname === href || (href === "/fer" && pathname === "/fer") ? "menu-link-active" : ""} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={navigationIcons[label]} /></svg><span>{label}</span></Link>)}</div><div className="menu-footer">{view === "Fer" && <div className="menu-profile"><span>FER</span><div><strong>Fer Bertero</strong><small>Entrenador</small></div></div>}<ConfirmAction label="Cerrar sesión" message="¿Querés cerrar tu sesión ahora?" action={logoutAction} hidden={{}} triggerText="Cerrar sesión" triggerIcon={<CoachIcon name="logout" className="size-4" />} danger /></div></nav></>}
  </header>;
}
