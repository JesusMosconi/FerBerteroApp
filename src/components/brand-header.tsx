import Image from "next/image";
import Link from "next/link";

export function BrandHeader({view}:{view?:string}) {
  return <header className="mb-6 flex min-w-0 items-center justify-between gap-3 border-b border-line pb-4">
    <Link href="/" className="flex min-w-0 items-center gap-2" aria-label="FerBerteroApp, inicio">
      <Image src="/imagenes/Logo-Manny.avif" alt="" width={68} height={46} priority className="h-11 w-16 shrink-0 object-contain" />
      <span className="truncate text-sm font-black uppercase tracking-wider text-ink">FerBertero<span className="text-accent">App</span></span>
    </Link>
    {view ? <span className="shrink-0 rounded-md border border-accent/50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-accent-soft sm:text-xs">{view} · demo</span> : <span className="text-xs font-semibold uppercase tracking-wider text-muted">Demo privada</span>}
  </header>;
}
