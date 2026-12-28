"use client";

import { createPortal } from "react-dom";
import { useRef, useState, type FormEvent, type ReactNode } from "react";

export function ConfirmSubmit({ message, action, children, className }: { message: string; action: (form: FormData) => void | Promise<void>; children: ReactNode; className?: string }) {
  const form = useRef<HTMLFormElement>(null);
  const approved = useRef(false);
  const [confirming, setConfirming] = useState(false);

  function requestConfirmation(event: FormEvent<HTMLFormElement>) {
    if (approved.current) { approved.current = false; return; }
    event.preventDefault();
    setConfirming(true);
  }

  return <>
    <form ref={form} action={action} onSubmit={requestConfirmation} className={className}>{children}</form>
    {confirming && createPortal(<div className="confirm-backdrop" role="presentation" onClick={() => setConfirming(false)}><div className="confirm-panel" role="alertdialog" aria-modal="true" aria-label="Confirmar cambio" onClick={event => event.stopPropagation()}>
      <h2 className="text-lg font-black">Confirmar cambio</h2><p className="mt-2 text-sm text-muted">{message}</p>
      <div className="mt-5 flex gap-2"><button type="button" className="btn btn-primary" onClick={() => { approved.current = true; setConfirming(false); form.current?.requestSubmit(); }}>Confirmar</button><button type="button" className="btn btn-secondary" autoFocus onClick={() => setConfirming(false)}>Cancelar</button></div>
    </div></div>, document.body)}
  </>;
}
