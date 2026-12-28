"use client";

import type { FormEvent, ReactNode } from "react";

export function ConfirmSubmit({ message, action, children, className }: { message: string; action: (form: FormData) => void | Promise<void>; children: ReactNode; className?: string }) {
  function confirm(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm(message)) event.preventDefault();
  }
  return <form action={action} onSubmit={confirm} className={className}>{children}</form>;
}
