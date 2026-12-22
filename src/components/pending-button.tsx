"use client";

import { useFormStatus } from "react-dom";
import type { ComponentProps } from "react";

export function PendingButton({ children, disabled, className = "", ...props }: ComponentProps<"button">) {
  const { pending } = useFormStatus();
  return <button {...props} type="submit" disabled={disabled || pending} aria-busy={pending} className={className}>
    {pending && <span className="button-spinner" aria-hidden="true" />}
    {pending ? "Procesando…" : children}
  </button>;
}
