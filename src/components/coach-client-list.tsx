"use client";

import Link from "next/link";
import { useState } from "react";
import { clientInitials, pageClients } from "@/modules/students/dashboard";

type Client = { id: number; name: string };
type Adherence = { student_id: number; planned_days: number; closed_days: number };

export function CoachClientList({ clients, adherence, selectedId, initialQuery }: { clients: Client[]; adherence: Adherence[]; selectedId?: number; initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [requestedPage, setRequestedPage] = useState(1);
  const { items, page, pages, total } = pageClients(clients, query, requestedPage);
  const adherenceByStudent = new Map(adherence.map(item => [item.student_id, item]));
  const percentFor = (id: number) => { const item = adherenceByStudent.get(id); return item?.planned_days ? Math.round(100 * item.closed_days / item.planned_days) : 0; };

  return <aside className="space-y-4">
    <section className="coach-client-list rounded-3xl p-4">
      <h2 className="text-sm font-black">Clientes — {clients.length}</h2>
      <label className="sr-only" htmlFor="client-search">Buscar cliente</label><input id="client-search" type="search" value={query} onChange={event => { setQuery(event.target.value); setRequestedPage(1); }} placeholder="Buscar cliente…" className="coach-search mt-3 w-full" />
      <nav className="mt-3 space-y-2" aria-label="Elegir alumno">{items.map(client => {
        const item = adherenceByStudent.get(client.id);
        return <Link key={client.id} href={`/fer?student=${client.id}&q=${encodeURIComponent(query)}`} className={`coach-client flex items-center gap-3 ${selectedId === client.id ? "coach-client-selected" : ""}`}><span aria-hidden="true" className="coach-avatar">{clientInitials(client.name)}</span><span className="min-w-0"><strong className="block truncate text-sm">{client.name}</strong><small className="text-xs">{item?.planned_days ? `${percentFor(client.id)}% adherencia del mesociclo` : "Sin rutina asignada"}</small></span></Link>;
      })}</nav>
      {!total && <p className="mt-3 text-sm text-gray-600">No se encontraron clientes.</p>}
      {pages > 1 && <nav className="mt-4 flex items-center justify-between gap-2 text-xs" aria-label="Páginas de clientes"><button type="button" disabled={page === 1} onClick={() => setRequestedPage(page - 1)}>← Anterior</button><span>{page} de {pages}</span><button type="button" disabled={page === pages} onClick={() => setRequestedPage(page + 1)}>Siguiente →</button></nav>}
    </section>
    <section className="card p-4"><h2 className="text-xs font-black uppercase tracking-wider text-muted">Resumen — Adherencia</h2><ul className="mt-3 space-y-2">{items.map(client => <li key={client.id} className="grid grid-cols-[minmax(0,1fr)_4rem_2rem] items-center gap-2 text-xs"><span className="truncate">{client.name}</span><span className="h-1.5 rounded-full bg-gray-700"><span className="block h-full rounded-full bg-orange-500" style={{ width: `${percentFor(client.id)}%` }} /></span><strong>{percentFor(client.id)}%</strong></li>)}</ul><p className="mt-3 text-[11px] text-muted">Clientes de esta página · días finalizados / días planificados del mesociclo.</p></section>
  </aside>;
}
