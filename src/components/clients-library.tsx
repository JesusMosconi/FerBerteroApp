"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import type { Goal } from "@/modules/goals/service";
import { clientInitials } from "@/modules/students/dashboard";
import { CoachIcon } from "@/components/coach-icons";
import { ConfirmAction } from "@/components/inline-management";
import { ModalSelect } from "@/components/modal-select";
import { PendingButton } from "@/components/pending-button";

type Action = (form: FormData) => void | Promise<void>;
type ClientAccount = { id: number; student_id: number; name: string; username: string; disabled: boolean; has_assignments: boolean };

function ClientCard({ account, disabled, action }: { account: ClientAccount; disabled: boolean; action: Action }) {
  return <div className="clients-card">
    <div className="clients-card-top">
      <span className="clients-avatar" aria-hidden="true">{clientInitials(account.name)}</span>
      <div className="clients-identity"><strong>{account.name}</strong><span>@{account.username} · <b className={disabled ? "clients-status-disabled" : "clients-status-active"}>{disabled ? "Deshabilitado" : "Activo"}</b></span></div>
      <div className="clients-status-action"><ConfirmAction label={`${disabled ? "Habilitar" : "Deshabilitar"} ${account.name}`} message={disabled ? "El cliente podrá volver a ingresar con su contraseña actual. Sus sesiones anteriores no se restaurarán." : "El cliente no podrá ingresar y sus sesiones actuales se cerrarán."} action={action} hidden={{ accountId: account.id }} triggerText={disabled ? "Habilitar" : "Deshabilitar"} triggerIcon={<CoachIcon name="ban" className="size-3.5" />} /></div>
    </div>
    <div className="clients-card-actions">
      {account.has_assignments ? <Link href={`/fer/progreso?student=${account.student_id}`}><CoachIcon name="chart" className="size-4" />Ver progreso</Link> : <span title="Aún no tiene un plan asignado" aria-disabled="true"><CoachIcon name="chart" className="size-4" />Ver progreso</span>}
      <Link href={`/fer?student=${account.student_id}&edit=1`}><CoachIcon name="plan" className="size-4" />Ver plan</Link>
    </div>
  </div>;
}

export function ClientsLibrary({ accounts, goals, createAction, disableAction, enableAction }: { accounts: ClientAccount[]; goals: Goal[]; createAction: Action; disableAction: Action; enableAction: Action }) {
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const normalizedQuery = query.trim().toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const visible = accounts.filter(account => `${account.name} ${account.username}`.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(normalizedQuery));
  const active = visible.filter(account => !account.disabled);
  const disabled = visible.filter(account => account.disabled);
  const activeCount = accounts.filter(account => !account.disabled).length;

  return <>
    <section className="clients-toolbar">
      <div className="clients-toolbar-heading"><h2>Clientes activos <span>{activeCount}</span></h2><button type="button" className="clients-new-trigger" onClick={() => setCreating(true)}><CoachIcon name="userAdd" className="size-4" />Nuevo</button></div>
      <label className="clients-search"><CoachIcon name="search" className="size-4" /><span className="sr-only">Buscar alumno o usuario</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Buscar alumno o usuario..." /></label>
    </section>
    <section className="clients-list-section"><div className="clients-list-heading"><h2>Lista de alumnos</h2><span>{active.length} activos</span></div>
      {active.length ? <div className="clients-cards">{active.map(account => <ClientCard key={account.id} account={account} disabled={false} action={disableAction} />)}</div> : <p className="clients-empty">{query ? "No se encontraron clientes activos." : "Todavía no hay clientes activos."}</p>}
    </section>
    {disabled.length > 0 && <section className="clients-list-section"><div className="clients-list-heading"><h2>Clientes deshabilitados</h2><span>{disabled.length}</span></div><div className="clients-cards">{disabled.map(account => <ClientCard key={account.id} account={account} disabled action={enableAction} />)}</div></section>}
    {creating && createPortal(<div className="confirm-backdrop" role="presentation" onClick={() => setCreating(false)}><div className="confirm-panel clients-create-panel" role="dialog" aria-modal="true" aria-label="Crear nuevo cliente" onKeyDown={event => { if (event.key === "Escape") setCreating(false); }} onClick={event => event.stopPropagation()}>
      <div className="clients-create-heading"><h2><CoachIcon name="userAdd" className="size-5" />Crear nuevo cliente</h2><button type="button" aria-label="Cerrar" onClick={() => setCreating(false)}>×</button></div>
      <form action={createAction} className="clients-create-form">
        <label>Nombre<input className="field" name="name" minLength={2} maxLength={120} placeholder="Ej.: Valentina Ríos" required autoFocus /></label>
        <label>Usuario<input className="field" name="username" pattern="[A-Za-z0-9._-]{3,32}" minLength={3} maxLength={32} placeholder="Ej.: valen.rios" required /></label>
        <label>Contraseña temporal<span className="clients-password-field"><input name="temporaryPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={12} maxLength={128} placeholder="Mínimo 12 caracteres" required /><button type="button" aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"} onClick={() => setShowPassword(current => !current)}><CoachIcon name={showPassword ? "eyeOff" : "eye"} className="size-4" /></button></span></label>
        <ModalSelect name="goalId" label="Objetivo" options={goals.map(goal => ({ value: goal.id, label: goal.name }))} required />
        <div className="clients-position-fields"><ModalSelect name="mesocycle" label="Mesociclo actual" defaultValue="1" options={[1, 2, 3].map(number => ({ value: number, label: `Mesociclo ${number}` }))} /><ModalSelect name="localWeek" label="Semana actual" defaultValue="1" options={[1, 2, 3, 4, 5].map(number => ({ value: number, label: `Semana ${number}` }))} /></div>
        <PendingButton className="btn btn-primary w-full">Crear cliente</PendingButton>
      </form>
    </div></div>, document.body)}
  </>;
}
