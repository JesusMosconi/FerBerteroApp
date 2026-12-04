"use client";

import { useEffect, useState } from "react";

export function RestTimer({ seconds }: { seconds: number }) {
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => setRemaining(value => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(interval);
  }, [running]);
  useEffect(() => { if (remaining === 0) setRunning(false); }, [remaining]);

  const time = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
  return <div className="mt-4 rounded-2xl border border-line bg-panel-raised p-3">
    <p className="text-xs font-bold uppercase tracking-wider text-muted">Descanso opcional</p>
    <div className="mt-2 flex items-center justify-between gap-3">
      <span role="timer" className="text-2xl font-black tabular-nums text-ink">{time}</span>
      <div className="flex gap-2">
        <button className="btn btn-secondary min-h-10 text-xs" type="button" onClick={() => setRunning(value => !value)} disabled={remaining === 0}>{running ? "Pausar" : "Iniciar"}</button>
        <button className="btn btn-secondary min-h-10 text-xs" type="button" onClick={() => { setRunning(false); setRemaining(seconds); }}>Reiniciar</button>
      </div>
    </div>
  </div>;
}
